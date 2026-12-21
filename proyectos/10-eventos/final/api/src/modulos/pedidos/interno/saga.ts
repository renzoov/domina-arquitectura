import type { Mensaje } from '@pedidos/contratos';
import { and, asc, eq, inArray, lt } from 'drizzle-orm';
import { PedidoId } from '../../../compartido/dominio/ids';
import type { Tx } from '../../../compartido/infraestructura/db';
import { conInbox } from '../../../compartido/infraestructura/inbox';
import { anotar } from '../../../compartido/infraestructura/outbox';
import { conReintento } from '../../../compartido/infraestructura/pipeline';
import type { DepsPedidos } from './deps';
import { NoSePuedeCancelar } from './dominio/errores';
import { avanzar, nuevaSaga, type Noticia, type Orden } from './dominio/saga-del-pedido';
import { inbox, outbox, sagas } from './infraestructura/esquema';

// #region coordinador
const aComando = (pide: Orden, pedidoId: string, ahora: Date): Mensaje => {
  const base = { version: 1 as const, pedidoId, ocurrioEn: ahora.toISOString() };
  return pide === 'Reembolsar' ? { ...base, tipo: pide, motivo: 'el pedido se canceló' } : { ...base, tipo: pide };
};

/** El paso nuevo y el comando se guardan juntos: si el proceso se cae, o pasaron las dos cosas o ninguna. */
async function contar(tx: Tx, pedidoId: string, noticia: Noticia, ahora: Date): Promise<void> {
  const nueva = nuevaSaga(pedidoId, ahora);
  // Los avisos pueden llegar desordenados: la crea el primero que diga algo de un pedido nuevo. Un reembolso suelto, de un pago antiguo, no.
  if (noticia === 'PedidoRealizado' || avanzar(nueva, noticia, ahora).saga !== nueva) await tx.insert(sagas).values({ ...nueva, desde: ahora }).onConflictDoNothing();
  const [actual] = await tx.select().from(sagas).where(eq(sagas.pedidoId, pedidoId)).for('update');
  if (!actual) return;
  const { saga, pide } = avanzar(actual, noticia, ahora);
  if (saga === actual) return;
  await tx.update(sagas).set({ paso: saga.paso, intentos: saga.intentos, venceEn: saga.venceEn, ...(saga.paso !== actual.paso && { desde: ahora }) }).where(eq(sagas.pedidoId, pedidoId));
  if (pide) await anotar(tx, outbox, aComando(pide, pedidoId, ahora));
}

const NOTICIAS = [
  'PedidoRealizado', 'PagoConfirmado', 'PedidoCancelado', 'PedidoRechazado', 'CancelacionPedida', 'EntregaCompletada',
  'ComandaAnulada', 'AnulacionRechazada', 'ReembolsoHecho', 'ReembolsoNoSePudo',
] as const;
export function suscribirSaga({ bus, db, reloj }: DepsPedidos) {
  for (const tipo of NOTICIAS) bus.al(tipo, 'pedidos', conInbox(db, inbox, 'saga', (tx, e: { pedidoId: string } & Mensaje) => contar(tx, e.pedidoId, tipo, reloj.ahora())));
}
// #endregion coordinador

// #region tiempos
/** Se llama cada cierto tiempo. El silencio también es una noticia: alguien tiene que notarlo. */
export async function revisarTiempos(deps: DepsPedidos): Promise<void> {
  const ahora = deps.reloj.ahora();
  for (const { pedidoId, paso } of await deps.db.select().from(sagas).where(lt(sagas.venceEn, ahora)).orderBy(asc(sagas.venceEn)).limit(50)) {
    try {
      if (paso === 'esperando_pago') await cancelarSinPago(deps, pedidoId, ahora);
      else await deps.db.transaction((tx) => contar(tx, pedidoId, 'TiempoAgotado', ahora));
    } catch (e) { deps.log.error({ correlacion: pedidoId, paso, error: String(e) }, 'no se pudo revisar un pedido'); }      // los demás no esperan por este
  }
}

/** No hace falta preguntarle a la pasarela: si el cobro aparece después, la saga lo devuelve. */
const cancelarSinPago = ({ pedidos }: DepsPedidos, id: string, ahora: Date) => conReintento(async () => {
  const pedido = await pedidos.obtener(PedidoId.desde(id));
  if (!pedido.pagado.esCero()) return;                                 // se acaba de pagar: el aviso ya viene
  try { pedido.cancelar('no se pagó a tiempo', ahora); } catch (e) { if (e instanceof NoSePuedeCancelar) return; throw e; }
  await pedidos.guardar(pedido);
});
// #endregion tiempos

/** Para soporte: lo que se está deshaciendo, y lo que necesita una persona. */
export const procesosAbiertos = ({ db }: DepsPedidos) =>
  db.select({ pedidoId: sagas.pedidoId, paso: sagas.paso, desde: sagas.desde, intentos: sagas.intentos }).from(sagas)
    .where(and(inArray(sagas.paso, ['anulando', 'reembolsando', 'atascada']))).orderBy(asc(sagas.desde)).limit(50);
