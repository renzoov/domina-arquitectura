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
import { porEscribir } from '../../../compartido/dominio/por-escribir';
const aComando = (pide: Orden, pedidoId: string, ahora: Date): Mensaje => {
  const base = { version: 1 as const, pedidoId, ocurrioEn: ahora.toISOString() };
  return pide === 'Reembolsar' ? { ...base, tipo: pide, motivo: 'el pedido se canceló' } : { ...base, tipo: pide };
};

/** El paso nuevo y el comando se guardan juntos: si el proceso se cae, o pasaron las dos cosas o ninguna. */
async function contar(_tx: Tx, _pedidoId: string, _noticia: Noticia, _ahora: Date): Promise<void> {
  // Busca la saga bloqueando su fila (o créala, si esta noticia es la primera), avanza, guarda y anota el comando en la bandeja.
  void [sagas, outbox, nuevaSaga, avanzar, anotar, eq, aComando];
  porEscribir('contar');
}

const NOTICIAS = [
  'PedidoRealizado', 'PagoConfirmado', 'PedidoCancelado', 'PedidoRechazado', 'CancelacionPedida', 'EntregaCompletada',
  'ComandaAnulada', 'AnulacionRechazada', 'ReembolsoHecho', 'ReembolsoNoSePudo',
] as const;
export function suscribirSaga({ bus, db, reloj }: DepsPedidos) {
  for (const tipo of NOTICIAS) bus.al(tipo, 'pedidos', conInbox(db, inbox, 'saga', (tx, e: { pedidoId: string } & Mensaje) => contar(tx, e.pedidoId, tipo, reloj.ahora())));
}
/** Se llama cada cierto tiempo. El silencio también es una noticia: alguien tiene que notarlo. */
export async function revisarTiempos(_deps: DepsPedidos): Promise<void> {
  // Falta: busca las sagas vencidas. Si esperaban el pago, `cancelarSinPago`; si no, cuéntales `TiempoAgotado`.
  // Que una falle no debe detener a las demás.
  void [cancelarSinPago, lt];
}

/** No hace falta preguntarle a la pasarela: si el cobro aparece después, la saga lo devuelve. */
const cancelarSinPago = ({ pedidos }: DepsPedidos, id: string, ahora: Date) => conReintento(async () => {
  const pedido = await pedidos.obtener(PedidoId.desde(id));
  if (!pedido.pagado.esCero()) return;                                 // se acaba de pagar: el aviso ya viene
  try { pedido.cancelar('no se pagó a tiempo', ahora); } catch (e) { if (e instanceof NoSePuedeCancelar) return; throw e; }
  await pedidos.guardar(pedido);
});

/** Para soporte: lo que se está deshaciendo, y lo que necesita una persona. */
export const procesosAbiertos = ({ db }: DepsPedidos) =>
  db.select({ pedidoId: sagas.pedidoId, paso: sagas.paso, desde: sagas.desde, intentos: sagas.intentos }).from(sagas)
    .where(and(inArray(sagas.paso, ['anulando', 'reembolsando', 'atascada']))).orderBy(asc(sagas.desde)).limit(50);
