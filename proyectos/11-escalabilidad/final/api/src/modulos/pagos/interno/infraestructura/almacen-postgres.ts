import { asc, eq, gt, sql } from 'drizzle-orm';
import { ConflictoDeConcurrencia } from '../../../../compartido/dominio/error-de-dominio';
import { origenActual } from '../../../../compartido/infraestructura/contexto';
import type { Db } from '../../../../compartido/infraestructura/db';
import { EventoDePago } from '../dominio/eventos';
import type { AlmacenDeEventos, EventoGuardado } from './almacen-de-eventos';
import { eventos as tabla } from './esquema';
import { subir, versionActual } from './upcasters';

// #region almacen-postgres
export class AlmacenPostgres implements AlmacenDeEventos {
  constructor(private readonly db: Db) {}

  async agregar(flujo: string, eventos: EventoDePago[], versionEsperada: number): Promise<number> {
    if (eventos.length === 0) return versionEsperada;
    const filas = eventos.map((e, i) => {
      const { tipo, datos, ocurrioEn } = EventoDePago.parse(e);                       // después de guardarlo ya no se podrá corregir
      return { flujo, version: versionEsperada + i + 1, tipo, datos, ocurrioEn, metadatos: { v: versionActual(tipo), ...origenActual() } };
    });
    await this.db.transaction(async (tx) => {
      // De uno en uno, para que las posiciones se confirmen en orden y ninguna proyección se salte un evento.
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext('pagos.eventos'))`);
      const guardadas = await tx.insert(tabla).values(filas).onConflictDoNothing().returning({ version: tabla.version });
      if (guardadas.length < filas.length) throw new ConflictoDeConcurrencia('El pago', flujo);      // alguien escribió antes: no entra ninguno
    });
    return versionEsperada + eventos.length;
  }

  async leer(flujo: string) {
    return (await this.db.select().from(tabla).where(eq(tabla.flujo, flujo)).orderBy(asc(tabla.version))).map(aEvento);
  }

  async leerTodo(desdePosicion: number, limite: number) {
    return (await this.db.select().from(tabla).where(gt(tabla.posicion, desdePosicion)).orderBy(asc(tabla.posicion)).limit(limite)).map(aEvento);
  }
}

/** Todo lo que sale del almacén tiene la forma de hoy, sin importar cuándo se guardó. */
const aEvento = (f: typeof tabla.$inferSelect): EventoGuardado => ({ ...f, datos: subir(f.tipo, f.datos, f.metadatos) }) as EventoGuardado;
// #endregion almacen-postgres
