import { RepositorioDePedidosEnMemoria } from '../src/adaptadores/conducidos/memoria/repositorio-de-pedidos-en-memoria';
import { CobradorSimulado } from '../src/adaptadores/conducidos/pagos/cobrador-simulado';
import { CancelarPedido } from '../src/aplicacion/casos-de-uso/cancelar-pedido';
import { RealizarPedido } from '../src/aplicacion/casos-de-uso/realizar-pedido';
import { VerPedido } from '../src/aplicacion/casos-de-uso/ver-pedido';
import { ConsultaDePedidosApp } from '../src/aplicacion/consulta-de-pedidos-app';
import { ConsultaDeRestaurantesApp } from '../src/aplicacion/consulta-de-restaurantes-app';
import { GestionDePedidos } from '../src/aplicacion/gestion-de-pedidos';
import { polleria } from './constructores';
import { CatalogoDeRestaurantesEnMemoria, IdsEnOrden, NotificadorEspia, RelojFijo, viajeDe } from './dobles';

// #region preparar
/** Arma la aplicación como el arranque, pero con dobles. Todo nuevo en cada prueba: nada se comparte. */
export function prepararAplicacion({ hora = '13:00', viaje = viajeDe(10) } = {}) {
  const pedidos = new RepositorioDePedidosEnMemoria();
  const cobrador = new CobradorSimulado();
  const notificador = new NotificadorEspia();
  const restaurantes = new CatalogoDeRestaurantesEnMemoria([polleria()]);

  const gestionar = new GestionDePedidos(
    new RealizarPedido(restaurantes, pedidos, cobrador, notificador, new RelojFijo(hora), new IdsEnOrden()),
    new CancelarPedido(pedidos, notificador),
  );
  const consultar = new ConsultaDePedidosApp({ delCliente: async () => [] }, new VerPedido(pedidos, restaurantes, viaje));
  return { gestionar, consultar, restaurantes: new ConsultaDeRestaurantesApp(restaurantes), pedidos, cobrador, notificador };
}
// #endregion preparar
