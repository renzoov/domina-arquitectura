import { crearBffDeSoporte, crearPartes } from '@pedidos/bff-soporte';
import { cobradorHttp, crearAplicacion, type Externos } from '@pedidos/monolito';
import { crearNotificaciones, type Correo } from '@pedidos/notificaciones';
import { crearPagos, type Pasarela } from '@pedidos/pagos';
import type { Bus } from '@pedidos/plataforma/bus';
import type { Deps } from '@pedidos/plataforma/deps';
import { crearReparto, mapasSimulados } from '@pedidos/reparto';
import type { Bases } from './bases';

type App = { request(ruta: string, opciones?: RequestInit): Response | Promise<Response> };
const CLAVE = 'solo-para-desarrollo';

export interface Afuera extends Pick<Deps, 'reloj' | 'log'> {
  bases: Bases; busDe: (servicio: string) => Bus; pasarela: Pasarela; correo: Correo;
  monolito: Pick<Externos, 'distancias'> & Partial<Externos>;
}

// #region armar
/** Los servicios de verdad, en un solo proceso. Se siguen hablando por HTTP y por mensajes: lo único que falta es la red. */
export function armar({ bases, busDe, pasarela, correo, monolito: suyo, ...comun }: Afuera) {
  const de = (nombre: keyof Bases) => ({ ...comun, db: bases[nombre], bus: busDe(nombre) });
  const pagos = crearPagos({ ...de('pagos'), pasarela, clave: CLAVE });
  const reparto = crearReparto({ ...de('reparto'), mapas: mapasSimulados });
  const notificaciones = crearNotificaciones({ ...de('notificaciones'), correo });

  const apps: Record<string, App> = { pagos: pagos.app, reparto: reparto.app };
  const pedir = async (url: string, opciones: RequestInit) => { const { hostname, pathname } = new URL(url); return apps[hostname]!.request(pathname, opciones); };
  const monolito = crearAplicacion({ ...de('monolito'), cobrador: cobradorHttp({ url: 'http://pagos', clave: CLAVE, log: comun.log, pedir }), ...suyo });
  apps.monolito = monolito.app;
  const soporte = crearBffDeSoporte({ log: comun.log, partes: crearPartes({ pedidos: 'http://monolito', pagos: 'http://pagos', reparto: 'http://reparto' }, comun.log, pedir) });

  /** Lo mismo que hace el gateway: mirar la ruta y elegir a quién mandarla. */
  const entrada = (ruta: string): App =>
    ruta.startsWith('/api/pagos') ? pagos.app : ruta.startsWith('/api/reparto') ? reparto.app : ruta.startsWith('/api/soporte') ? soporte : monolito.app;
  return { monolito, pagos, reparto, notificaciones, soporte, entrada };
}
// #endregion armar
