import type { Deps } from '../../compartido/infraestructura/deps';
import { anotarYCrear, descartarSiNoEmpezo } from './interno/crear-comanda';
import { outbox } from './interno/esquema';
import { rutasDeCocina } from './interno/rutas';

// #region api-de-cocina
/** Nadie llama a Cocina: solo reacciona. */
export const crearCocina = (deps: Deps) => ({
  rutas: () => rutasDeCocina(deps),      // la tablet de la cocina
  suscribir() {
    deps.bus.al('PedidoAceptado', 'cocina', ({ pedidoId, restauranteId, clienteId, lineas, origen, destino }) =>
      anotarYCrear(deps, pedidoId, { encargo: { restauranteId, clienteId, lineas, origen, destino } }));
    deps.bus.al('PagoConfirmado', 'cocina', (e) => anotarYCrear(deps, e.pedidoId, { pagado: true }));
    deps.bus.al('PedidoCancelado', 'cocina', (e) => descartarSiNoEmpezo(deps, e.pedidoId));
  },
  outbox,
});
// #endregion api-de-cocina
