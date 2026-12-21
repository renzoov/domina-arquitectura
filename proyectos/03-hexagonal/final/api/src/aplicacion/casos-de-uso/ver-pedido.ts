import { PedidoNoEncontrado } from '../dominio/errores';
import type { Pedido } from '../dominio/pedido';
import type { Restaurante } from '../dominio/restaurante';
import type { DetalleDePedido } from '../puertos/entrada/consultar-pedidos';
import type { CatalogoDeRestaurantes } from '../puertos/salida/catalogo-de-restaurantes';
import type { EstimadorDeEntrega } from '../puertos/salida/estimador-de-entrega';
import type { RepositorioDePedidos } from '../puertos/salida/repositorio-de-pedidos';

export class VerPedido {
  constructor(
    private readonly pedidos: RepositorioDePedidos,
    private readonly restaurantes: CatalogoDeRestaurantes,
    private readonly estimador: EstimadorDeEntrega,
  ) {}

  async ejecutar({ pedidoId, clienteId }: { pedidoId: string; clienteId: string }): Promise<DetalleDePedido> {
    const pedido = await this.pedidos.buscarPorId(pedidoId);
    if (!pedido || pedido.clienteId !== clienteId) throw new PedidoNoEncontrado(pedidoId);
    const restaurante = await this.restaurantes.buscarPorId(pedido.restauranteId);
    return {
      id: pedido.id,
      estado: pedido.estado,
      restaurante: restaurante?.nombre ?? '',
      lineas: pedido.lineas.map((l) => ({ plato: l.nombre, cantidad: l.cantidad.valor, subtotalCentavos: l.subtotal.centavos })),
      totalCentavos: pedido.total.centavos,
      sePuedeCancelar: pedido.sePuedeCancelar(),
      llegada: restaurante && pedido.enCurso() ? await this.llegada(restaurante, pedido) : null,
    };
  }

  // #region llegada
  /** La regla, adentro: el mapa solo sabe cuánto dura el viaje; la preparación y el margen son del negocio. */
  private async llegada(restaurante: Restaurante, pedido: Pedido) {
    const viaje = await this.estimador.estimar(restaurante.ubicacion, pedido.destino);
    const minimo = restaurante.minutosDePreparacion + viaje.minutos;
    return { minimo, maximo: minimo + (viaje.aproximado ? 15 : 10), aproximada: viaje.aproximado };
  }
  // #endregion llegada
}
