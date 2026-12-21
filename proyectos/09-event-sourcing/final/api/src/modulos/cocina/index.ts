import type { Deps } from '../../compartido/infraestructura/deps';
import type { DepsCocina } from './interno/comandos';
import { anotarYCrear, descartar } from './interno/crear-comanda';
import { outbox } from './interno/esquema';
import { crearProyeccionDePantalla } from './interno/lectura/proyeccion-pantalla';
import { rutasDeLectura } from './interno/lectura/rutas';
import { RepositorioDeComandas } from './interno/repositorio-de-comandas';
import { rutasDeComandos } from './interno/rutas';

// #region cocina
export function crearCocina(externos: Deps) {
  const deps: DepsCocina = { ...externos, comandas: new RepositorioDeComandas(externos.db) };
  const { proyeccion, cambios } = crearProyeccionDePantalla();
  return {
    comandos: () => rutasDeComandos(deps),               // escribir: el agregado Comanda
    lectura: () => rutasDeLectura(deps, cambios),        // leer: la tabla de la pantalla
    proyecciones: [proyeccion],
    suscribir() {
      deps.bus.al('PedidoAceptado', 'cocina', ({ pedidoId, restauranteId, clienteId, lineas, notas, origen, destino }) =>
        anotarYCrear(deps, pedidoId, { encargo: { restauranteId, clienteId, lineas, notas, origen, destino } }));
      deps.bus.al('PagoConfirmado', 'cocina', (e) => anotarYCrear(deps, e.pedidoId, { pagado: true }));
      deps.bus.al('PedidoCancelado', 'cocina', (e) => descartar(deps, e.pedidoId));
    },
    outbox,
  };
}
// #endregion cocina
