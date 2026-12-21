import { and, asc, eq, isNull, lt, sql } from 'drizzle-orm';
import type { BusDeEventos } from './bus';
import type { BaseDeDatos, Db } from './db';
import type { Log } from './deps';
import { outbox } from './esquema';

// #region outbox
export type EventoPublicado = { tipo: string; version: number; [dato: string]: unknown };

/** Se llama con la transacción que guarda el cambio: o quedan los dos, o ninguno. */
export async function guardarEventos(tx: Db, eventos: EventoPublicado[]) {
  if (eventos.length) await tx.insert(outbox).values(eventos.map((e) => ({ tipo: e.tipo, datos: e })));
}

const INTENTOS = 5;

/** Reparte lo pendiente, en orden. Si se cae después de repartir y antes de marcar, lo repartirá otra vez:
 *  por eso cada reacción tiene que tolerar repetidos. */
export async function publicarPendientes(db: BaseDeDatos, bus: BusDeEventos, log: Log): Promise<void> {
  for (;;) {
    const [f] = await db.select().from(outbox)
      .where(and(isNull(outbox.publicadoEn), lt(outbox.intentos, INTENTOS))).orderBy(asc(outbox.id)).limit(1);
    if (!f) return;
    try {
      await bus.publicar(f.tipo, f.datos);
      await db.update(outbox).set({ publicadoEn: new Date() }).where(eq(outbox.id, f.id));
    } catch (e) {
      log.warn({ evento: f.id, tipo: f.tipo, intento: f.intentos + 1, error: String(e) }, 'una reacción falló');
      await db.update(outbox).set({ intentos: sql`${outbox.intentos} + 1` }).where(eq(outbox.id, f.id));
      return;      // el siguiente intento, en la próxima vuelta: los eventos de un pedido van en orden
    }
  }
}
// #endregion outbox
