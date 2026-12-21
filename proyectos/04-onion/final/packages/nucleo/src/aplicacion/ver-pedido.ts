import { DistanciaNoDisponible, PedidoNoEncontrado } from '../dominio/errores';
import type { Pedido } from '../dominio/modelo/pedido';
import type { Restaurante } from '../dominio/modelo/restaurante';
import { EstimadorDeLlegada, type Llegada } from '../dominio/servicios/estimador-de-llegada';
import type { CatalogoDeRestaurantes, Distancias, RepositorioDePedidos } from './interfaces';
import type { DetalleDePedido } from './tipos';

export class VerPedido {
  private readonly estimador = new EstimadorDeLlegada();

  constructor(
    private readonly pedidos: RepositorioDePedidos,
    private readonly restaurantes: CatalogoDeRestaurantes,
    private readonly distancias: Distancias,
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
      subtotalCentavos: pedido.subtotal.centavos,
      envioCentavos: pedido.envio.centavos,
      descuentoCentavos: pedido.descuento.centavos,
      totalCentavos: pedido.total.centavos,
      sePuedeCancelar: pedido.sePuedeCancelar(),
      llegada: restaurante && pedido.enCurso() ? await this.llegada(restaurante, pedido) : null,
    };
  }

  /** Sin distancia no se puede cobrar un envío, pero sí mostrar un pedido: solo falta la hora. */
  private async llegada(restaurante: Restaurante, pedido: Pedido): Promise<Llegada | null> {
    try {
      return this.estimador.minutos(restaurante, await this.distancias.entre(restaurante.ubicacion, pedido.destino));
    } catch (e) {
      if (e instanceof DistanciaNoDisponible) return null;
      throw e;
    }
  }
}
