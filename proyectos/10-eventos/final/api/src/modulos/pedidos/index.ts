import type { DepsPedidos } from './interno/deps';
import { outbox } from './interno/infraestructura/esquema';
import { RepositorioDePedidosDrizzle } from './interno/infraestructura/repositorio-de-pedidos-drizzle';
import { crearProyeccionDeSeguimiento } from './interno/lectura/proyeccion-seguimiento';
import { rutasDeSeguimiento } from './interno/lectura/rutas';
import { suscribirPedidos } from './interno/reacciones';
import { rutasDePedidos } from './interno/rutas';
import { revisarTiempos, suscribirSaga } from './interno/saga';

export { distanciasEnLineaRecta, distanciasPorMapas, type Distancias } from './interno/infraestructura/distancias';

/** Pedidos casi no expone nada: llama a Menú y a Pagos, y los demás se enteran por sus eventos. */
export function crearPedidos(externos: Omit<DepsPedidos, 'pedidos'>) {
  const deps: DepsPedidos = { ...externos, pedidos: new RepositorioDePedidosDrizzle(externos.db) };
  const { proyeccion, cambios } = crearProyeccionDeSeguimiento();
  return {
    rutas: () => rutasDePedidos(deps),
    seguimiento: () => rutasDeSeguimiento(deps, cambios),
    proyecciones: [proyeccion],
    suscribir() { suscribirPedidos(deps); suscribirSaga(deps); },
    revisarTiempos: () => revisarTiempos(deps),
    outbox,
  };
}
