import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { rutaAplicarCupon } from './funcionalidades/cupones/aplicar-cupon/endpoint';
import { alCancelar } from './funcionalidades/cupones/devolver-cupon/reaccion';
import { rutaCancelarPedido } from './funcionalidades/pedidos/cancelar-pedido/endpoint';
import { rutaListarPedidos } from './funcionalidades/pedidos/listar-pedidos/listar-pedidos';
import { rutaRealizarPedido } from './funcionalidades/pedidos/realizar-pedido/endpoint';
import { rutaVerPedido } from './funcionalidades/pedidos/ver-pedido/ver-pedido';
import { rutaCambiarHorario } from './funcionalidades/restaurantes/cambiar-horario/cambiar-horario';
import { rutaPanelDelDia } from './funcionalidades/restaurantes/panel-del-dia/panel-del-dia';
import { rutasVerRestaurantes } from './funcionalidades/restaurantes/ver-restaurantes/ver-restaurantes';
import type { Deps } from './infraestructura/deps';
import { Eventos } from './infraestructura/eventos';
import { traducirError, type Entorno } from './infraestructura/http';

// #region app
/** Monta las rebanadas. Agregar una funcionalidad es agregar su carpeta y una línea aquí. */
export function crearApp(externos: Omit<Deps, 'eventos' | 'despues'>) {
  const eventos = new Eventos().al('PedidoCancelado', alCancelar);
  const deps: Deps = { ...externos, eventos, despues: (tarea) => { void tarea(); } };

  const api = new Hono<Entorno>()
    .use(bodyLimit({ maxSize: 100 * 1024 }), async (c, siguiente) => { c.set('deps', deps); await siguiente(); })
    .route('/', rutaRealizarPedido)
    .route('/', rutaCancelarPedido)
    .route('/', rutaVerPedido)
    .route('/', rutaListarPedidos)
    .route('/', rutaAplicarCupon)
    .route('/', rutasVerRestaurantes)
    .route('/', rutaCambiarHorario)
    .route('/', rutaPanelDelDia);

  const app = new Hono().get('/salud', (c) => c.json({ ok: true })).route('/api', api);
  app.notFound((c) => c.json({ error: 'ruta_no_encontrada', mensaje: 'Esa ruta no existe' }, 404));
  app.onError((e, c) => { const r = traducirError(e); return c.json(r.cuerpo, r.estado); });   // uno solo para todas
  return app;
}

/** Las rutas con sus tipos: la app web las usa sin escribir ningún DTO a mano. */
export type AppTipo = ReturnType<typeof crearApp>;
// #endregion app
