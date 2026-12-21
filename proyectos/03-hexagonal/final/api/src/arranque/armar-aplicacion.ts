import { GeneradorDeIdsUuid } from '../adaptadores/conducidos/ids/generador-de-ids-uuid';
import { CatalogoDeRestaurantesPostgres } from '../adaptadores/conducidos/postgres/catalogo-de-restaurantes-postgres';
import { conectar } from '../adaptadores/conducidos/postgres/conexion';
import { LecturaDePedidosPostgres } from '../adaptadores/conducidos/postgres/lectura-de-pedidos-postgres';
import { RepositorioDePedidosPostgres } from '../adaptadores/conducidos/postgres/repositorio-de-pedidos-postgres';
import { RelojDelSistema } from '../adaptadores/conducidos/reloj/reloj-del-sistema';
import { CancelarPedido } from '../aplicacion/casos-de-uso/cancelar-pedido';
import { RealizarPedido } from '../aplicacion/casos-de-uso/realizar-pedido';
import { VerPedido } from '../aplicacion/casos-de-uso/ver-pedido';
import { ConsultaDePedidosApp } from '../aplicacion/consulta-de-pedidos-app';
import { ConsultaDeRestaurantesApp } from '../aplicacion/consulta-de-restaurantes-app';
import { GestionDePedidos } from '../aplicacion/gestion-de-pedidos';
import type { Reloj } from '../aplicacion/puertos/salida/reloj';
import type { Config } from './configuracion';
import { elegirCobrador, elegirEstimador, elegirNotificador } from './elegir-adaptadores';

// #region armar-aplicacion
/** Crea los adaptadores de salida y arma la aplicación. Lo usan el servidor y la línea de comandos. */
export function armarAplicacion(config: Config, reloj: Reloj = new RelojDelSistema(config.ZONA_HORARIA)) {
  const db = conectar(config.DATABASE_URL);
  const pedidos = new RepositorioDePedidosPostgres(db);
  const restaurantes = new CatalogoDeRestaurantesPostgres(db);
  const notificador = elegirNotificador(config);

  return {
    gestionar: new GestionDePedidos(
      new RealizarPedido(restaurantes, pedidos, elegirCobrador(config), notificador, reloj, new GeneradorDeIdsUuid()),
      new CancelarPedido(pedidos, notificador),
    ),
    consultar: new ConsultaDePedidosApp(new LecturaDePedidosPostgres(db), new VerPedido(pedidos, restaurantes, elegirEstimador(config))),
    restaurantes: new ConsultaDeRestaurantesApp(restaurantes),
    cerrar: () => db.$client.end(),
  };
}
// #endregion armar-aplicacion
