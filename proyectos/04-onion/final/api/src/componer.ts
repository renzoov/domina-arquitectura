import { ArmarPedido, CancelarPedido, CotizarPedido, ListarPedidos, RealizarPedido, VerPedido, VerRestaurantes, type Reloj } from '@pedidos/nucleo';
import type { Config } from './configuracion';
import { CatalogoDeRestaurantesDrizzle } from './infraestructura/catalogo-de-restaurantes-drizzle';
import { conectar } from './infraestructura/conexion';
import { DistanciasEnLineaRecta } from './infraestructura/distancias-en-linea-recta';
import { DistanciasPorMapas } from './infraestructura/distancias-por-mapas';
import { GeneradorDeIdsUuid } from './infraestructura/generador-de-ids-uuid';
import { LecturaDePedidosDrizzle } from './infraestructura/lectura-de-pedidos-drizzle';
import { NotificadorPorConsola } from './infraestructura/notificador-por-consola';
import { RelojDelSistema } from './infraestructura/reloj-del-sistema';
import { RepositorioDeCuponesDrizzle } from './infraestructura/repositorio-de-cupones-drizzle';
import { RepositorioDePedidosDrizzle } from './infraestructura/repositorio-de-pedidos-drizzle';
import { UnidadDeTrabajoDrizzle } from './infraestructura/unidad-de-trabajo-drizzle';

// #region componer
/** La raíz de composición: el único lugar que conoce todos los anillos. La usan el servidor y la línea de comandos. */
export function componer(config: Config, reloj: Reloj = new RelojDelSistema(config.ZONA_HORARIA)) {
  // 1. La infraestructura
  const db = conectar(config.DATABASE_URL);
  const pedidos = new RepositorioDePedidosDrizzle(db);
  const restaurantes = new CatalogoDeRestaurantesDrizzle(db);
  const distancias = config.MAPAS_URL ? new DistanciasPorMapas(config.MAPAS_URL, config.MAPAS_CLAVE) : new DistanciasEnLineaRecta();
  const notificador = new NotificadorPorConsola();

  // 2. Los servicios de aplicación, que la reciben por el constructor
  const armar = new ArmarPedido(restaurantes, distancias, new RepositorioDeCuponesDrizzle(db), reloj, new GeneradorDeIdsUuid());
  return {
    realizar: new RealizarPedido(armar, new UnidadDeTrabajoDrizzle(db), reloj, notificador),
    cotizar: new CotizarPedido(armar),
    cancelar: new CancelarPedido(pedidos, notificador),
    ver: new VerPedido(pedidos, restaurantes, distancias),
    listar: new ListarPedidos(new LecturaDePedidosDrizzle(db)),
    restaurantes: new VerRestaurantes(restaurantes),
    cerrar: () => db.$client.end(),
  };
}
// #endregion componer
