import { asc, eq, gt } from 'drizzle-orm';
import type { Db } from '../../../../compartido/infraestructura/db';
import type { EventoDePago } from '../dominio/eventos';
import type { AlmacenDeEventos, EventoGuardado } from './almacen-de-eventos';
import { eventos as tabla } from './esquema';
import { subir } from './upcasters';
import { porEscribir } from '../../../../compartido/dominio/por-escribir';
export class AlmacenPostgres implements AlmacenDeEventos {
  constructor(private readonly db: Db) {}

  async agregar(_flujo: string, _eventos: EventoDePago[], _versionEsperada: number): Promise<number> {
    // Revisar cada evento con el esquema, numerarlo desde la versión esperada e insertarlos todos juntos. Si alguna versión ya
    // existe, otro escribió antes: `ConflictoDeConcurrencia`, y no entra ninguno. Que las posiciones se confirmen en orden.
    return porEscribir('AlmacenPostgres.agregar');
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
