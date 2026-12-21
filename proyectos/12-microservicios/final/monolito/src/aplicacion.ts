import { TAREA } from '@pedidos/plataforma/candado';
import type { Deps as DepsComunes } from '@pedidos/plataforma/deps';
import type { BaseDeDatos } from '@pedidos/plataforma/db';
import { despacharOutbox, esperandoDesde } from '@pedidos/plataforma/outbox';
import { atrasos, ejecutarProyeccion, reconstruir, type Proyeccion } from '@pedidos/plataforma/proyecciones';
import { aplicacionBase, type Servicio } from '@pedidos/plataforma/servicio';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { Avisos } from './compartido/infraestructura/avisos';
import { limitarEnCurso } from './compartido/infraestructura/limites';
import { guardarLoDeAfuera } from './compartido/infraestructura/lo-de-afuera';
import type { MemoriaCompartida } from './compartido/infraestructura/memoria';
import { MemoriaLocal } from './compartido/infraestructura/memoria-local';
import { crearMetricas, type Metricas } from './compartido/infraestructura/metricas';
import { marcarEscrituras } from './compartido/infraestructura/replica';
import { crearCocina } from './modulos/cocina';
import { crearMenu } from './modulos/menu';
import { crearPedidos, type Cobrador, type Distancias } from './modulos/pedidos';
import { panelEnVivo } from './panel-en-vivo';

export { cobradorHttp, distanciasEnLineaRecta } from './modulos/pedidos';

export interface Externos extends DepsComunes {
  replica?: BaseDeDatos; distancias: Distancias; cobrador: Cobrador;
  memoria?: MemoriaCompartida; metricas?: Metricas; maximoEnCurso?: number;
}

// #region composicion
/** Lo que se quedó: tres módulos que cambian juntos y se consultan todo el tiempo. De los servicios solo se ven el cobrador y el bus. */
export function crearAplicacion({ distancias, cobrador, maximoEnCurso = 200, memoria = new MemoriaLocal(), metricas = crearMetricas(), ...externos }: Externos) {
  const deps = { ...externos, memoria, metricas, avisos: new Avisos(memoria) };
  const menu = crearMenu(deps);
  const pedidos = crearPedidos({ ...deps, distancias, menu, cobrador });
  const cocina = crearCocina(deps);
  for (const modulo of [pedidos, cocina]) modulo.suscribir();
  guardarLoDeAfuera(deps, pedidos.outbox);

  const api = new Hono()
    .use(limitarEnCurso(maximoEnCurso), marcarEscrituras)
    .use(bodyLimit({ maxSize: 100 * 1024 }))
    .route('/menu', menu.rutas())
    .route('/pedidos', pedidos.rutas())
    .route('/seguimiento', pedidos.seguimiento())
    .route('/cocina', cocina.comandos())
    .route('/cocina', cocina.lectura())
    .route('/panel', panelEnVivo(deps.bus));

  const deCadaUna = <E>(p: Proyeccion<E>) => ({ nombre: p.nombre, fuente: p.fuente, avanzar: () => ejecutarProyeccion(deps.db, p), reconstruir: () => reconstruir(deps.db, p) });
  const proyecciones = [...pedidos.proyecciones.map(deCadaUna), ...cocina.proyecciones.map(deCadaUna)];
  const bandejas = { pedidos: pedidos.outbox, cocina: cocina.outbox };
  const base = aplicacionBase(deps.db, metricas);
  const app = base.app
    .get('/salud', async (c) => c.json({ ok: true, atrasos: await atrasos(deps.db, proyecciones), esperandoDesde: await esperandoDesde(deps.db, bandejas) }))
    .route('/api', api);

  const despachar = () => despacharOutbox(deps.db, deps.bus, bandejas);
  /** Cada proyección avanza por su cuenta: si una falla, las otras siguen. */
  const proyectar = async () => {
    const vueltas = await Promise.allSettled(proyecciones.map((p) => p.avanzar()));
    vueltas.forEach((v, i) => { if (v.status === 'rejected') deps.log.error({ proyeccion: proyecciones[i]?.nombre, error: String(v.reason) }, 'falló una proyección'); });
  };
  return {
    app, prepararCierre: base.prepararCierre, despachar, proyectar, revisarTiempos: pedidos.revisarTiempos,
    async reconstruir() { return Object.fromEntries(await Promise.all(proyecciones.map(async (p) => [p.nombre, await p.reconstruir()] as const))); },
    vueltas: [
      { cadaMs: 200, tarea: TAREA.repartir, hacer: async () => { await despachar(); await proyectar(); } },
      { cadaMs: 5_000, tarea: TAREA.tiempos, hacer: pedidos.revisarTiempos },
    ],
  } satisfies Servicio & Record<string, unknown>;
}
// #endregion composicion

/** Las rutas con sus tipos, para las apps. */
export type AppTipo = ReturnType<typeof crearAplicacion>['app'];
