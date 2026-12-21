import type { EventoDeIntegracion } from '@pedidos/contratos';
import { and, asc, eq, isNull } from 'drizzle-orm';
import type { Deps } from '@pedidos/plataforma/deps';
import { NoPermitidoAhora } from '@pedidos/plataforma/error-de-dominio';
import { anotar } from '@pedidos/plataforma/outbox';
import { entregas, outbox, repartidores } from './esquema';
import type { Mapas } from './mapas';

export interface DepsReparto extends Deps { mapas: Mapas }

class EntregaEnOtroPaso extends NoPermitidoAhora {
  readonly codigo = 'entrega_en_otro_paso';
  constructor() { super('Esa entrega no está en camino'); }
}

// #region asignar
/** La entrega se guarda siempre, haya o no repartidor: que no haya ninguno libre un viernes no es un error. */
export async function crearEntrega(deps: DepsReparto, e: Extract<EventoDeIntegracion, { tipo: 'ComandaLista' }>): Promise<void> {
  const { pedidoId, restauranteId, clienteId, origen, destino } = e;
  await deps.db.insert(entregas).values({ pedidoId, restauranteId, clienteId, origen, destino }).onConflictDoNothing();
  await asignarPendientes(deps);
}

/** Se llama al crear una entrega, al completar otra y cada cierto tiempo. Las más antiguas, primero. */
export async function asignarPendientes(deps: DepsReparto): Promise<void> {
  const pendientes = await deps.db.select().from(entregas).where(isNull(entregas.repartidorId)).orderBy(asc(entregas.creadaEn)).limit(20);
  for (const entrega of pendientes) {
    const cercano = await masCercano(deps, entrega.origen);
    if (!cercano) return;
    await deps.db.transaction(async (tx) => {
      const [suyo] = await tx.update(repartidores).set({ libre: false }).where(and(eq(repartidores.id, cercano.id), eq(repartidores.libre, true))).returning();
      if (!suyo) return;      // lo tomó otra entrega: esta espera a la próxima vuelta
      const [asignada] = await tx.update(entregas).set({ repartidorId: suyo.id }).where(and(eq(entregas.pedidoId, entrega.pedidoId), isNull(entregas.repartidorId))).returning();
      if (!asignada) return tx.rollback();
      const { pedidoId, restauranteId, clienteId } = entrega;
      await anotar(tx, outbox, { tipo: 'RepartidorAsignado', version: 1, pedidoId, restauranteId, clienteId, repartidor: suyo.nombre, ocurrioEn: deps.reloj.ahora().toISOString() });
    });
  }
}

async function masCercano({ db, mapas }: DepsReparto, origen: { latitud: number; longitud: number }) {
  const libres = await db.select().from(repartidores).where(eq(repartidores.libre, true)).limit(20);
  const conTiempo = await Promise.all(libres.map(async (r) => ({
    ...r, ruta: await mapas.route({ lat: r.latitud, lng: r.longitud }, { lat: origen.latitud, lng: origen.longitud }),
  })));
  return conTiempo.sort((a, b) => a.ruta.duration_seconds - b.ruta.duration_seconds)[0];
}
// #endregion asignar

// #region completar
/** El teléfono puede quedarse sin señal: avisa más tarde, con la hora en que ocurrió, y a veces dos veces. La segunda no cambia nada. */
export async function completarEntrega(deps: DepsReparto, pedidoId: string, repartidorId: string, dijoQueFue?: Date): Promise<void> {
  await deps.db.transaction(async (tx) => {
    const [e] = await tx.select().from(entregas).where(and(eq(entregas.pedidoId, pedidoId), eq(entregas.repartidorId, repartidorId))).for('update');
    if (!e) throw new EntregaEnOtroPaso();
    if (e.completadaEn) return;
    const ahora = deps.reloj.ahora();
    const completadaEn = dijoQueFue && dijoQueFue > e.creadaEn && dijoQueFue < ahora ? dijoQueFue : ahora;       // el reloj del teléfono puede estar mal
    await tx.update(entregas).set({ completadaEn }).where(eq(entregas.pedidoId, pedidoId));
    await tx.update(repartidores).set({ libre: true, latitud: e.destino.latitud, longitud: e.destino.longitud }).where(eq(repartidores.id, repartidorId));
    await anotar(tx, outbox, { tipo: 'EntregaCompletada', version: 1, pedidoId, restauranteId: e.restauranteId, clienteId: e.clienteId, ocurrioEn: completadaEn.toISOString() });
  });
  await asignarPendientes(deps);
}
// #endregion completar
