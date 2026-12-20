import type { NuevoPedidoDto, PedidoDto } from '@pedidos/compartido';
import { pedir } from './http';

// #region api-pedidos
export const crearPedido = (nuevo: NuevoPedidoDto) =>
  pedir<PedidoDto>('/pedidos', { method: 'POST', body: JSON.stringify(nuevo) });

export const cancelarPedido = (id: string) =>
  pedir<PedidoDto>(`/pedidos/${id}/cancelar`, { method: 'POST' });

export const verPedido = (id: string) => pedir<PedidoDto>(`/pedidos/${id}`);

export const listarPedidos = () => pedir<PedidoDto[]>('/pedidos');
// #endregion api-pedidos
