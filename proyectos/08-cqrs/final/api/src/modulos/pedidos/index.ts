import type { DepsPedidos } from './interno/deps';
import { outbox } from './interno/infraestructura/esquema';
import { RepositorioDePedidosDrizzle } from './interno/infraestructura/repositorio-de-pedidos-drizzle';
import { proyeccionDeSeguimiento } from './interno/lectura/proyeccion-seguimiento';
import { suscribirPedidos } from './interno/reacciones';
import { rutasDePedidos, rutasDeSeguimiento } from './interno/rutas';

export { distanciasEnLineaRecta, distanciasPorMapas, type Distancias } from './interno/infraestructura/distancias';

/** Pedidos casi no expone nada: llama a Menú y a Pagos, y los demás se enteran por sus eventos. */
export function crearPedidos(externos: Omit<DepsPedidos, 'pedidos'>) {
  const deps: DepsPedidos = { ...externos, pedidos: new RepositorioDePedidosDrizzle(externos.db) };
  return {
    rutas: () => rutasDePedidos(deps),
    seguimiento: () => rutasDeSeguimiento(deps),
    proyecciones: [proyeccionDeSeguimiento],
    suscribir: () => suscribirPedidos(deps),
    outbox,
  };
}
