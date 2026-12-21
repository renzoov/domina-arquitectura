import { Cantidad } from '../dominio/cantidad';
import { NoLlegaAlMinimo, RestauranteCerrado } from '../dominio/errores';
import { LineaDePedido } from '../dominio/linea-de-pedido';
import { Pedido } from '../dominio/pedido';
import { RestauranteNoEncontrado } from './errores';
import type { CatalogoDeRestaurantes, GeneradorDeIds, Reloj, RepositorioDePedidos } from './puertos';

// #region realizar-pedido
export interface PeticionRealizarPedido {
  clienteId: string;
  restauranteId: string;
  platos: { platoId: string; cantidad: number }[];
}
export interface RespuestaRealizarPedido { pedidoId: string; totalCentavos: number; }

export class RealizarPedido {
  constructor(
    private readonly restaurantes: CatalogoDeRestaurantes,
    private readonly pedidos: RepositorioDePedidos,
    private readonly reloj: Reloj,
    private readonly ids: GeneradorDeIds,
  ) {}

  async ejecutar(p: PeticionRealizarPedido): Promise<RespuestaRealizarPedido> {
    const restaurante = await this.restaurantes.buscarPorId(p.restauranteId);
    if (!restaurante) throw new RestauranteNoEncontrado(p.restauranteId);
    if (!restaurante.estaAbierto(this.reloj.minutosDelDia())) throw new RestauranteCerrado(restaurante.nombre);

    const lineas = p.platos.map(({ platoId, cantidad }) => {
      const plato = restaurante.plato(platoId);                 // PlatoNoDisponible si no está en el menú
      return LineaDePedido.nueva(plato.id, plato.nombre, Cantidad.de(cantidad), plato.precio);
    });

    const pedido = Pedido.crear({ id: this.ids.nuevo(), clienteId: p.clienteId, restauranteId: restaurante.id, lineas });
    if (!restaurante.aceptaTotal(pedido.total)) throw new NoLlegaAlMinimo(restaurante.minimo, pedido.total);

    await this.pedidos.guardar(pedido);
    return { pedidoId: pedido.id, totalCentavos: pedido.total.centavos };
  }
}
// #endregion realizar-pedido
