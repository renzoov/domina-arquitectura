// #region saga
export type Paso = 'esperando_pago' | 'preparando' | 'anulando' | 'reembolsando' | 'terminada' | 'cancelada' | 'atascada';
export type Orden = 'AnularComanda' | 'Reembolsar';
export type Noticia =
  | 'PedidoRealizado' | 'PagoConfirmado' | 'PedidoCancelado' | 'PedidoRechazado' | 'CancelacionPedida' | 'EntregaCompletada'
  | 'ComandaAnulada' | 'AnulacionRechazada' | 'ReembolsoHecho' | 'ReembolsoNoSePudo' | 'TiempoAgotado';
export interface Saga { pedidoId: string; paso: Paso; intentos: number; venceEn: Date | null }

/** En qué paso está + qué pasó = a dónde va y qué pide. Lo que no está en la tabla no cambia nada: es repetido, o llegó tarde. */
const TABLA: Record<Paso, Partial<Record<Noticia, { a: Paso; pide?: Orden }>>> = {
  esperando_pago: {
    PagoConfirmado: { a: 'preparando' },
    PedidoCancelado: { a: 'cancelada' },
    PedidoRechazado: { a: 'cancelada' },
    CancelacionPedida: { a: 'anulando', pide: 'AnularComanda' },       // solo se pide si está pagado: el aviso del pago viene detrás
  },
  preparando: {
    CancelacionPedida: { a: 'anulando', pide: 'AnularComanda' },       // primero la comanda: la cocina puede decir que no
    PedidoRechazado: { a: 'reembolsando', pide: 'Reembolsar' },
    EntregaCompletada: { a: 'terminada' },
  },
  anulando: {
    ComandaAnulada: { a: 'reembolsando', pide: 'Reembolsar' },
    AnulacionRechazada: { a: 'preparando' },                           // ya se está cocinando: el pedido sigue
    TiempoAgotado: { a: 'anulando', pide: 'AnularComanda' },
  },
  reembolsando: {
    ReembolsoHecho: { a: 'cancelada' },
    ReembolsoNoSePudo: { a: 'atascada' },                              // la tarjeta no lo acepta: lo resuelve una persona
    TiempoAgotado: { a: 'reembolsando', pide: 'Reembolsar' },
  },
  cancelada: { PagoConfirmado: { a: 'reembolsando', pide: 'Reembolsar' } },   // el pago llegó tarde: ese dinero se devuelve
  atascada: { ReembolsoHecho: { a: 'cancelada' } },
  terminada: {},
};
const MINUTO = 60_000;
const ESPERA: Partial<Record<Paso, number>> = { esperando_pago: 15 * MINUTO, anulando: MINUTO, reembolsando: 2 * MINUTO };
const INTENTOS = 5;

export const nuevaSaga = (pedidoId: string, ahora: Date): Saga => ({ pedidoId, paso: 'esperando_pago', intentos: 0, venceEn: vence('esperando_pago', ahora) });

export function avanzar(s: Saga, noticia: Noticia, ahora: Date): { saga: Saga; pide?: Orden } {
  const salto = TABLA[s.paso][noticia];
  if (!salto) return { saga: s };
  const intentos = noticia === 'TiempoAgotado' ? s.intentos + 1 : 0;
  if (intentos >= INTENTOS) return { saga: { ...s, paso: 'atascada', intentos, venceEn: null } };
  return { saga: { ...s, paso: salto.a, intentos, venceEn: vence(salto.a, ahora) }, pide: salto.pide };
}
const vence = (paso: Paso, ahora: Date) => ESPERA[paso] ? new Date(ahora.getTime() + ESPERA[paso]) : null;
// #endregion saga
