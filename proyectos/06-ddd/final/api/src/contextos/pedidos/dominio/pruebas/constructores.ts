import { Dinero } from '@pedidos/compartido';
import { ClienteId, PedidoId, PlatoId, RestauranteId } from '../../../../compartido/dominio/ids';
import { Cantidad } from '../cantidad';
import { Direccion } from '../direccion';
import type { EstadoDelPedido } from '../estado';
import { Horario } from '../horario';
import { Linea } from '../linea';
import { Pedido, type DatosParaRealizar, type PlatoOfrecido } from '../pedido';

export const ahora = new Date('2026-12-14T18:00Z');
const direccion = Direccion.en('Av. Larco 123', -12.12, -77.03);
export const unaLinea = (precio = Dinero.dolares(10), cantidad = 2) => new Linea(PlatoId.nuevo(), 'Pizza', precio, Cantidad.de(cantidad));

// #region un-pedido
/** Un pedido válido. Cada prueba dice solo lo que importa para su regla. */
export const unPedido = () => {
  let estado: EstadoDelPedido = 'pendiente', pagado = Dinero.cero(), lineas = [unaLinea()];
  const b = {
    enEstado(e: EstadoDelPedido) { estado = e; return b; },
    pagado(d: Dinero) { pagado = d; return b; },
    conLineas(...l: Linea[]) { lineas = l; return b; },
    construir: () => Pedido.reconstruir({
      id: PedidoId.nuevo(), clienteId: ClienteId.nuevo(), restauranteId: RestauranteId.nuevo(), direccion,
      envio: Dinero.dolares(2), descuento: Dinero.cero(), cupon: null, version: 1, estado, pagado, lineas,
    }),
  };
  return b;
};
// #endregion un-pedido

/** Lo que hace falta para realizar un pedido de US$ 20.00, con el restaurante abierto. */
export function paraRealizar({ plato = {}, cantidad = 2, ...cambios }: Partial<Omit<DatosParaRealizar, 'platos'>> & { plato?: Partial<PlatoOfrecido>; cantidad?: number } = {}): DatosParaRealizar {
  const restaurante = {
    id: RestauranteId.nuevo(), nombre: 'La Esquina', minimo: Dinero.dolares(12), tarifaPorKm: Dinero.dolares(1.2),
    horario: Horario.de([{ dia: 1, abre: 12 * 60, cierra: 23 * 60 }]), ...cambios.restaurante,
  };
  return {
    clienteId: ClienteId.nuevo(), direccion, km: 3, ahora, momento: { dia: 1, minutos: 13 * 60 }, ...cambios, restaurante,
    platos: [{ plato: { platoId: PlatoId.nuevo(), restauranteId: restaurante.id, nombre: 'Pizza', precio: Dinero.dolares(10), agotado: false, ...plato }, cantidad: Cantidad.de(cantidad) }],
  };
}
