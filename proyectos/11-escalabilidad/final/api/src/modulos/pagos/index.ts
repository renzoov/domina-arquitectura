import type { Deps } from '../../compartido/infraestructura/deps';
import type { DepsPagos } from './interno/deps';
import { cobrar, devolver } from './interno/funcionalidades/comandos';
import { AlmacenPostgres } from './interno/infraestructura/almacen-postgres';
import { repositorioDePagos } from './interno/infraestructura/repositorio-de-pagos';
import { almacenDePagos, proyeccionesDePagos } from './interno/lectura/proyecciones';
import type { Pasarela } from './interno/puertos/pasarela';
import { rutasDePagos } from './interno/rutas';
import { hablarConLaPasarela, publicarPagos } from './interno/seguidores';

export { pasarelaProtegida } from './interno/adaptadores/pasarela-protegida';
export { PasarelaSimulada } from './interno/adaptadores/pasarela-simulada';
export type { Pasarela } from './interno/puertos/pasarela';

// #region api-de-pagos
/** Por dentro cambió todo. Por fuera, nada: Pedidos sigue llamando a `cobrar`, y los demás reciben los mismos eventos. */
export function crearPagos(externos: Deps & { pasarela: Pasarela }) {
  const almacen = new AlmacenPostgres(externos.db);
  const deps: DepsPagos = { ...externos, almacen, pagos: repositorioDePagos(almacen) };
  return {
    cobrar: (c: { pedidoId: string; montoCentavos: number }) => cobrar(deps, c),
    rutas: () => rutasDePagos(deps),
    proyecciones: proyeccionesDePagos,
    suscribir() {
      deps.bus.al('Reembolsar', 'pagos', (c) => devolver(deps, c.pedidoId, c.motivo));       // cuándo toca, lo decide la saga
    },
    ultimaPosicion: () => almacenDePagos.ultimo(deps.db),
    publicar: (hasta: number) => publicarPagos(deps, hasta),
    hablarConLaPasarela: () => hablarConLaPasarela(deps),
  };
}
export type Pagos = ReturnType<typeof crearPagos>;
// #endregion api-de-pagos
