import { Cantidad } from '../dominio/cantidad';
import { NoLlegaAlMinimo, PagoRechazado, RestauranteCerrado, RestauranteNoEncontrado } from '../dominio/errores';
import { LineaDePedido } from '../dominio/linea-de-pedido';
import { Pedido } from '../dominio/pedido';
import type { PeticionRealizar } from '../puertos/entrada/gestionar-pedidos';
import type { CatalogoDeRestaurantes } from '../puertos/salida/catalogo-de-restaurantes';
import type { Cobrador } from '../puertos/salida/cobrador';
import type { GeneradorDeIds } from '../puertos/salida/generador-de-ids';
import type { Notificador } from '../puertos/salida/notificador';
import type { Reloj } from '../puertos/salida/reloj';
import type { RepositorioDePedidos } from '../puertos/salida/repositorio-de-pedidos';

// #region realizar-pedido
export class RealizarPedido {
  constructor(
    private readonly restaurantes: CatalogoDeRestaurantes,
    private readonly pedidos: RepositorioDePedidos,
    private readonly cobrador: Cobrador,
    private readonly notificador: Notificador,
    private readonly reloj: Reloj,
    private readonly ids: GeneradorDeIds,
  ) {}

  async ejecutar(p: PeticionRealizar): Promise<{ pedidoId: string; totalCentavos: number }> {
    const restaurante = await this.restaurantes.buscarPorId(p.restauranteId);
    if (!restaurante) throw new RestauranteNoEncontrado(p.restauranteId);
    if (!restaurante.estaAbierto(this.reloj.minutosDelDia())) throw new RestauranteCerrado(restaurante.nombre);

    const lineas = p.platos.map(({ platoId, cantidad }) => {
      const plato = restaurante.plato(platoId);                 // PlatoNoDisponible si no está en el menú
      return LineaDePedido.nueva(plato.id, plato.nombre, Cantidad.de(cantidad), plato.precio);
    });
    const pedido = Pedido.crear({ id: this.ids.nuevo(), clienteId: p.clienteId, restauranteId: restaurante.id, destino: p.destino, lineas });
    if (!restaurante.aceptaTotal(pedido.total)) throw new NoLlegaAlMinimo(restaurante.minimo, pedido.total);

    const cobro = await this.cobrador.cobrar(pedido.id, pedido.total);   // lo último que puede decir que no
    if (!cobro.aprobado) throw new PagoRechazado(cobro.motivo);

    await this.pedidos.guardar(pedido);
    await this.notificador.avisarNuevoPedido(pedido);                    // primero se guarda, después se avisa
    return { pedidoId: pedido.id, totalCentavos: pedido.total.centavos };
  }
}
// #endregion realizar-pedido
// Queda un hueco: si la base falla justo después de cobrar, hay un cobro sin pedido. Cerrarlo pide
// guardar primero «esperando el pago» y coordinar los dos pasos: es la saga del tema de Eventos.
