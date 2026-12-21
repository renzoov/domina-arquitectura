import { NoLlegaAlMinimo, RestauranteCerrado } from '../dominio/errores';
import type { ArmarPedido } from './armar-pedido';
import type { Notificador, Reloj, UnidadDeTrabajo } from './interfaces';
import type { PeticionRealizar, RespuestaRealizar } from './tipos';

// #region realizar-pedido
export class RealizarPedido {
  constructor(
    private readonly armar: ArmarPedido,
    private readonly unidad: UnidadDeTrabajo,
    private readonly reloj: Reloj,
    private readonly notificador: Notificador,
  ) {}

  async ejecutar(p: PeticionRealizar): Promise<RespuestaRealizar> {
    const { pedido, restaurante, cupon } = await this.armar.ejecutar(p);
    if (!restaurante.estaAbierto(this.reloj.minutosDelDia())) throw new RestauranteCerrado(restaurante.nombre);
    if (!restaurante.aceptaSubtotal(pedido.subtotal)) throw new NoLlegaAlMinimo(restaurante.minimo, pedido.subtotal);

    await this.unidad.ejecutar(async ({ pedidos, cupones }) => {   // las dos cosas, o ninguna
      await pedidos.guardar(pedido);
      if (cupon) await cupones.registrarUso(cupon.codigo, pedido.clienteId, pedido.id);
    });
    await this.notificador.avisarNuevoPedido(pedido);
    return { pedidoId: pedido.id, totalCentavos: pedido.total.centavos };
  }
}
// #endregion realizar-pedido
