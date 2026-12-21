import { Mensaje } from '@pedidos/contratos';
import { and, asc, eq, isNull, lt, min, sql } from 'drizzle-orm';
import { integer, jsonb, serial, text, timestamp, type PgSchema } from 'drizzle-orm/pg-core';
import { eventos } from './registro';
import type { Bus, Sobre } from './bus';
import { BrokerNoDisponible } from './bus-rabbit';
import { enFila } from './candado';
import { origenActual } from './contexto';
import type { BaseDeDatos, Db } from './db';

// #region outbox
/** Cada módulo tiene su bandeja de salida, en su propio esquema. */
export const tablaOutbox = (esquema: PgSchema) => esquema.table('outbox', {
  id: serial('id').primaryKey(),
  mensaje: jsonb('mensaje').$type<Mensaje>().notNull(),
  causa: text('causa'),                                        // el contexto también se guarda: quien publica es otro, y más tarde
  profundidad: integer('profundidad').notNull().default(0),
  intentos: integer('intentos').notNull().default(0),
  ultimoError: text('ultimo_error'),
  creadoEn: timestamp('creado_en', { withTimezone: true }).notNull().defaultNow(),
  publicadoEn: timestamp('publicado_en', { withTimezone: true }),
});
export type Outbox = ReturnType<typeof tablaOutbox>;

/** Con la transacción que guarda el cambio: o quedan los dos, o ninguno. */
export async function anotar(tx: Db, outbox: Outbox, ...mensajes: Mensaje[]) {
  if (mensajes.length) await tx.insert(outbox).values(mensajes.map((mensaje) => ({ mensaje, ...origenActual() })));
}
// #endregion outbox

// #region rele
const INTENTOS = 10;

/** Lo pendiente de todos los módulos, visto en el mismo instante: si está el efecto, también está la causa. */
const pendientes = (db: BaseDeDatos, bandejas: Record<string, Outbox>) => db.transaction(async (tx) => {
  const todos = [];
  for (const [modulo, outbox] of Object.entries(bandejas)) {
    const suyos = await tx.select().from(outbox).where(and(isNull(outbox.publicadoEn), lt(outbox.intentos, INTENTOS))).orderBy(asc(outbox.id)).limit(50);
    todos.push(...suyos.map((f) => ({ ...f, modulo, outbox })));
  }
  return todos.sort((a, b) => a.creadoEn.getTime() - b.creadoEn.getTime());
}, { isolationLevel: 'repeatable read', accessMode: 'read only' });

/** Guarda el mensaje en el registro de este servicio, que le da su número. De a uno: con dos a la vez, el 8 podría aparecer antes que el 7,
 *  y una proyección que ya pasó por el 8 no vería nunca el 7. */
export const registrar = (db: BaseDeDatos, sobre: Sobre) => enFila(db, (tx) =>
  tx.insert(eventos).values({ origen: sobre.id, causa: sobre.causa, evento: sobre.mensaje }).onConflictDoNothing());         // si se repite, ya está

export async function repartir(db: BaseDeDatos, bus: Bus, sobre: Sobre): Promise<void> {
  await registrar(db, sobre);
  await bus.publicar(sobre);
}

/** Una vuelta del relé. Publica, espera la confirmación y después marca: si se cae en medio, repite, pero no pierde.
 *  Corre uno solo: con dos, los mensajes de un pedido podrían salir desordenados. Devuelve cuántos publicó. */
export async function despacharOutbox(db: BaseDeDatos, bus: Bus, bandejas: Record<string, Outbox>): Promise<number> {
  let repartidos = 0;
  for (const { id, modulo, outbox, mensaje, causa, profundidad } of await pendientes(db, bandejas)) {
    try {
      await repartir(db, bus, { id: `${modulo}:${id}`, correlacion: mensaje.pedidoId, causa, profundidad, mensaje: Mensaje.parse(mensaje) });
      await db.update(outbox).set({ publicadoEn: new Date() }).where(eq(outbox.id, id));
      repartidos++;
    } catch (e) {
      if (e instanceof BrokerNoDisponible) throw e;                    // no es culpa del mensaje: no se cuenta, y los demás esperan su turno
      await db.update(outbox).set({ intentos: sql`${outbox.intentos} + 1`, ultimoError: String(e) }).where(eq(outbox.id, id));
    }
  }
  return repartidos;
}
// #endregion rele

// #region vigilar
/** Desde cuándo espera el mensaje más antiguo. Si pasa de un minuto, el relé se detuvo, y nada más lo va a decir. */
export async function esperandoDesde(db: BaseDeDatos, bandejas: Record<string, Outbox>): Promise<Date | null> {
  const fechas = await Promise.all(Object.values(bandejas).map(async (o) => (await db.select({ en: min(o.creadoEn) }).from(o).where(isNull(o.publicadoEn)))[0]?.en ?? null));
  return fechas.filter((f) => f !== null).sort((a, b) => a.getTime() - b.getTime())[0] ?? null;
}
// #endregion vigilar
