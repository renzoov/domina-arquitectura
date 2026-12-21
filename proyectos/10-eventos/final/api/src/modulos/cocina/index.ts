import type { Deps } from '../../compartido/infraestructura/deps';
import { conInbox } from '../../compartido/infraestructura/inbox';
import type { DepsCocina } from './interno/comandos';
import { anotarYCrear, anular, descartar } from './interno/crear-comanda';
import { inbox, outbox } from './interno/esquema';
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
      const { bus, db, reloj } = deps;
      bus.al('PedidoAceptado', 'cocina', conInbox(db, inbox, 'comandas', (tx, { pedidoId, restauranteId, clienteId, lineas, notas, origen, destino }) =>
        anotarYCrear(tx, pedidoId, { encargo: { restauranteId, clienteId, lineas, notas, origen, destino } }, reloj.ahora())));
      bus.al('PagoConfirmado', 'cocina', conInbox(db, inbox, 'comandas', (tx, e) => anotarYCrear(tx, e.pedidoId, { pagado: true }, reloj.ahora())));
      bus.al('PedidoCancelado', 'cocina', conInbox(db, inbox, 'comandas', async (tx, e) => { await descartar(tx, e.pedidoId, reloj.ahora()); }));
      bus.al('AnularComanda', 'cocina', conInbox(db, inbox, 'comandas', (tx, c) => anular(tx, c.pedidoId, reloj.ahora())));
    },
    outbox,
  };
}
// #endregion cocina
