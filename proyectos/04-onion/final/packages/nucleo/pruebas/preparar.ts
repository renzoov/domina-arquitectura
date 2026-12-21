import { ArmarPedido } from '../src/aplicacion/armar-pedido';
import { CancelarPedido } from '../src/aplicacion/cancelar-pedido';
import { CotizarPedido } from '../src/aplicacion/cotizar-pedido';
import { RealizarPedido } from '../src/aplicacion/realizar-pedido';
import { VerPedido } from '../src/aplicacion/ver-pedido';
import { hola5, unRestaurante } from './constructores';
import { CuponesEnMemoria, DistanciasFijas, IdsEnOrden, NotificadorEspia, PedidosEnMemoria, RelojFijo, RestaurantesEnMemoria, UnidadDirecta } from './dobles';

// #region preparar-nucleo
/** La composición de las pruebas: arma el núcleo con dobles y deja cambiar solo los que la prueba necesita. */
export function prepararNucleo({
  reloj = new RelojFijo(),
  distancias = new DistanciasFijas(),
  cupones = new CuponesEnMemoria().con(hola5),
} = {}) {
  const pedidos = new PedidosEnMemoria();
  const notificador = new NotificadorEspia();
  const restaurantes = new RestaurantesEnMemoria(unRestaurante());
  const armar = new ArmarPedido(restaurantes, distancias, cupones, reloj, new IdsEnOrden());
  return {
    realizar: new RealizarPedido(armar, new UnidadDirecta({ pedidos, cupones }), reloj, notificador),
    cotizar: new CotizarPedido(armar),
    cancelar: new CancelarPedido(pedidos, notificador),
    ver: new VerPedido(pedidos, restaurantes, distancias),
    pedidos, cupones, distancias, notificador,
  };
}
// #endregion preparar-nucleo
