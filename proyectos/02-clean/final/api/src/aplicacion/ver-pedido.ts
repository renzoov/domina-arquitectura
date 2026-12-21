import type { EstadoDelPedido } from '../dominio/pedido';
import { NoEsTuPedido, PedidoNoEncontrado } from './errores';
import type { CatalogoDeRestaurantes, RepositorioDePedidos } from './puertos';

// #region ver-pedido
export interface PeticionVerPedido { pedidoId: string; clienteId: string; }

export interface RespuestaVerPedido {
  id: string;
  estado: EstadoDelPedido;
  restaurante: string;
  lineas: { plato: string; cantidad: number; subtotalCentavos: number }[];
  totalCentavos: number;
  sePuedeCancelar: boolean;
}

export class VerPedido {
  constructor(private readonly pedidos: RepositorioDePedidos, private readonly restaurantes: CatalogoDeRestaurantes) {}

  async ejecutar({ pedidoId, clienteId }: PeticionVerPedido): Promise<RespuestaVerPedido> {
    const pedido = await this.pedidos.buscarPorId(pedidoId);
    if (!pedido) throw new PedidoNoEncontrado(pedidoId);
    if (pedido.clienteId !== clienteId) throw new NoEsTuPedido(pedidoId);
    const restaurante = await this.restaurantes.buscarPorId(pedido.restauranteId);
    return {
      id: pedido.id,
      estado: pedido.estado,
      restaurante: restaurante?.nombre ?? '',
      lineas: pedido.lineas.map((l) => ({ plato: l.nombre, cantidad: l.cantidad.valor, subtotalCentavos: l.subtotal.centavos })),
      totalCentavos: pedido.total.centavos,
      sePuedeCancelar: pedido.sePuedeCancelar(),
    };
  }
}
// #endregion ver-pedido
