// El componente Main: el único lugar que conoce las clases concretas. Crea los adaptadores,
// se los pasa a los casos de uso y arranca el servidor. Nada importa este archivo.
import { CancelarPedido } from './aplicacion/cancelar-pedido';
import { ListarPedidos } from './aplicacion/listar-pedidos';
import { RealizarPedido } from './aplicacion/realizar-pedido';
import { VerPedido } from './aplicacion/ver-pedido';
import { ListarRestaurantes, VerRestaurante } from './aplicacion/ver-restaurantes';
import { leerConfiguracion } from './adaptadores/configuracion';
import { identificarPorCabecera } from './adaptadores/http/identificar-cliente';
import { rutasDePedidos } from './adaptadores/http/pedidos.rutas';
import { rutasDeRestaurantes } from './adaptadores/http/restaurantes.rutas';
import { crearServidor } from './adaptadores/http/servidor';
import { GeneradorDeIdsUuid } from './adaptadores/ids/generador-de-ids-uuid';
import { NotificadorEnConsola } from './adaptadores/notificaciones/notificador-en-consola';
import { CatalogoDeRestaurantesPostgres } from './adaptadores/postgres/catalogo-de-restaurantes';
import { conectar } from './adaptadores/postgres/conexion';
import { ConsultaDePedidosPostgres } from './adaptadores/postgres/consulta-de-pedidos';
import { RepositorioDePedidosPostgres } from './adaptadores/postgres/repositorio-de-pedidos';
import { RelojDelSistema } from './adaptadores/reloj/reloj-del-sistema';

// #region main
const config = leerConfiguracion();
const db = conectar(config.DATABASE_URL);

// Adaptadores de salida
const pedidos = new RepositorioDePedidosPostgres(db);
const consulta = new ConsultaDePedidosPostgres(db);
const restaurantes = new CatalogoDeRestaurantesPostgres(db);
const reloj = new RelojDelSistema(config.ZONA_HORARIA);
const ids = new GeneradorDeIdsUuid();
const notificador = new NotificadorEnConsola();

// Casos de uso
const casos = {
  realizar: new RealizarPedido(restaurantes, pedidos, reloj, ids),
  cancelar: new CancelarPedido(pedidos, notificador),
  ver: new VerPedido(pedidos, restaurantes),
  listar: new ListarPedidos(consulta),
};
const lectura = { listar: new ListarRestaurantes(restaurantes), ver: new VerRestaurante(restaurantes) };

// Adaptadores de entrada y arranque
const app = crearServidor([rutasDeRestaurantes(lectura), rutasDePedidos(casos)], identificarPorCabecera);
app.listen(config.PUERTO, () => console.log(`API de Pedidos en http://localhost:${config.PUERTO}`));
// #endregion main
