import { eq, max, sql } from 'drizzle-orm';
import type { Tx } from '../../../../compartido/infraestructura/db';
import type { Fuente, Proyeccion } from '../../../../compartido/infraestructura/proyecciones';
import type { EventoGuardado } from '../infraestructura/almacen-de-eventos';
import { AlmacenPostgres } from '../infraestructura/almacen-postgres';
import { eventos } from '../infraestructura/esquema';
import { listaDePagos, reembolsosPendientes } from './esquema';

/** El almacén, visto como lista: el mismo mecanismo de CQRS, con otro origen que además no se borra nunca. */
export const almacenDePagos: Fuente<EventoGuardado> = {
  leer: async (db, desde, limite) => (await new AlmacenPostgres(db).leerTodo(desde, limite)).map((evento) => ({ numero: evento.posicion, evento })),
  ultimo: async (db) => (await db.select({ n: max(eventos.posicion) }).from(eventos))[0]?.n ?? 0,
};

// #region proyeccion-pendientes
export async function aplicarReembolsosPendientes(tx: Tx, e: EventoGuardado): Promise<undefined> {
  switch (e.tipo) {
    case 'ReembolsoSolicitado':
      await tx.insert(reembolsosPendientes).values({ pagoId: e.datos.pagoId, montoCentavos: e.datos.montoCentavos, desde: e.ocurrioEn }).onConflictDoNothing();
      break;
    case 'ReembolsoCompletado':
    case 'ReembolsoFallido':
      await tx.delete(reembolsosPendientes).where(eq(reembolsosPendientes.pagoId, e.datos.pagoId));
      break;
  }
}
// #endregion proyeccion-pendientes

async function aplicarLista(tx: Tx, e: EventoGuardado): Promise<undefined> {
  const { pagoId } = e.datos, comun = { ultimo: e.tipo, actualizadoEn: e.ocurrioEn };
  if (e.tipo === 'PagoIniciado') {
    await tx.insert(listaDePagos).values({ pagoId, montoCentavos: e.datos.montoCentavos, ...comun }).onConflictDoUpdate({ target: listaDePagos.pagoId, set: comun });
    return;
  }
  await tx.update(listaDePagos).set({
    ...comun,
    ...(e.tipo === 'PagoCapturado' && { cobradoCentavos: e.datos.montoCentavos }),
    ...(e.tipo === 'ReembolsoCompletado' && { devueltoCentavos: sql`${listaDePagos.devueltoCentavos} + ${e.datos.montoCentavos}` }),
  }).where(eq(listaDePagos.pagoId, pagoId));
}

export const proyeccionesDePagos: Proyeccion<EventoGuardado>[] = [
  { nombre: 'pagos-lista', fuente: almacenDePagos, aplicar: aplicarLista, vaciar: (tx) => tx.delete(listaDePagos) },
  { nombre: 'pagos-reembolsos-pendientes', fuente: almacenDePagos, aplicar: aplicarReembolsosPendientes, vaciar: (tx) => tx.delete(reembolsosPendientes) },
];
