// Lo que pasó en el negocio y a otras rebanadas les puede importar.
export interface PedidoCancelado { tipo: 'PedidoCancelado'; pedidoId: string; clienteId: string }
export type Evento = PedidoCancelado;
