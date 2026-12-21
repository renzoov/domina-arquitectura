import { porEscribir } from '../../../../compartido/dominio/por-escribir';

export type Paso = 'esperando_pago' | 'preparando' | 'anulando' | 'reembolsando' | 'terminada' | 'cancelada' | 'atascada';
export type Orden = 'AnularComanda' | 'Reembolsar';
export type Noticia =
  | 'PedidoRealizado' | 'PagoConfirmado' | 'PedidoCancelado' | 'PedidoRechazado' | 'CancelacionPedida' | 'EntregaCompletada'
  | 'ComandaAnulada' | 'AnulacionRechazada' | 'ReembolsoHecho' | 'ReembolsoNoSePudo' | 'TiempoAgotado';
export interface Saga { pedidoId: string; paso: Paso; intentos: number; venceEn: Date | null }

/** En qué paso está + qué pasó = a dónde va y qué pide. Lo que no está en la tabla no cambia nada: es repetido, o llegó tarde. */
export const TABLA: Record<Paso, Partial<Record<Noticia, { a: Paso; pide?: Orden }>>> = {
  // Falta casi todo. Escribe primero el camino normal, y después el de vuelta: primero la comanda, después el dinero.
  // Piensa también en el pago que llega cuando el pedido ya se canceló, y en qué pasa si nadie contesta.
  esperando_pago: { PagoConfirmado: { a: 'preparando' } },
  preparando: {},
  anulando: {},
  reembolsando: {},
  cancelada: {},
  atascada: {},
  terminada: {},
};
const MINUTO = 60_000;
const ESPERA: Partial<Record<Paso, number>> = { esperando_pago: 15 * MINUTO, anulando: MINUTO, reembolsando: 2 * MINUTO };
export const INTENTOS = 5;

export const nuevaSaga = (pedidoId: string, ahora: Date): Saga => ({ pedidoId, paso: 'esperando_pago', intentos: 0, venceEn: vence('esperando_pago', ahora) });

export function avanzar(_s: Saga, _noticia: Noticia, _ahora: Date): { saga: Saga; pide?: Orden } {
  // Si la tabla no dice nada, devuelve la misma saga. Un `TiempoAgotado` cuenta como otro intento; al llegar a INTENTOS, queda atascada.
  return porEscribir('avanzar');
}
const vence = (paso: Paso, ahora: Date) => ESPERA[paso] ? new Date(ahora.getTime() + ESPERA[paso]) : null;
