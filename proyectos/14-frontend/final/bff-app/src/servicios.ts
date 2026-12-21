import type { Cupon, EstadoPedido, PantallaMenu, PedidoNuevo, RestauranteEnLista } from '@pedidos/contratos-app';

export class NoEncontrado extends Error {}
/** El servicio contestó que no, y explicó por qué. */
export class Rechazado extends Error { constructor(mensaje: string, readonly estado: 409 | 422) { super(mensaje); } }
export class NoDisponible extends Error {}

interface Opciones { clienteId?: string; timeoutMs: number; metodo?: string; cuerpo?: unknown }
export type Pedir = (ruta: string, opciones: RequestInit) => Promise<Response>;

const cliente = (pedir: Pedir) => async <T>(ruta: string, { clienteId, timeoutMs, metodo = 'GET', cuerpo }: Opciones): Promise<T> => {
  const r = await pedir(ruta, {
    method: metodo, signal: AbortSignal.timeout(timeoutMs), body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    headers: { 'content-type': 'application/json', ...(clienteId ? { 'x-cliente-id': clienteId } : {}) },
  }).catch(() => { throw new NoDisponible(ruta); });
  if (r.ok) return (r.status === 204 ? undefined : await r.json()) as T;
  const { mensaje = '' } = await r.json().catch(() => ({})) as { mensaje?: string };
  if (r.status === 404) throw new NoEncontrado(mensaje);
  if (r.status === 409 || r.status === 422) throw new Rechazado(mensaje, r.status);
  throw new NoDisponible(ruta);
};

export interface PedidoDelServicio { id: string; restaurante: string; estado: EstadoPedido; lineas: { nombre: string; cantidad: number }[]; totalCentavos: number; puedeCancelar: boolean }
export interface EntregaDelServicio { nombre: string; etaMin: number }

export function crearServicios(rutas: { menu: Pedir; pedidos: Pedir; reparto: Pedir }) {
  const menu = cliente(rutas.menu), pedidos = cliente(rutas.pedidos), reparto = cliente(rutas.reparto);
  return {
    menu: {
      restaurantes: () => menu<RestauranteEnLista[]>('/restaurantes', { timeoutMs: 800 }),
      restaurante: (id: string) => menu<PantallaMenu>(`/restaurantes/${encodeURIComponent(id)}`, { timeoutMs: 800 }),
    },
    pedidos: {
      cupon: (codigo: string) => pedidos<Cupon>(`/cupones/${encodeURIComponent(codigo)}`, { timeoutMs: 800 }),
      realizar: (clienteId: string, cuerpo: PedidoNuevo) => pedidos<{ id: string }>('/pedidos', { clienteId, timeoutMs: 3_000, metodo: 'POST', cuerpo }),
      cancelar: (id: string, clienteId: string) => pedidos<void>(`/pedidos/${encodeURIComponent(id)}/cancelar`, { clienteId, timeoutMs: 3_000, metodo: 'POST' }),
      obtener: (id: string, o: { clienteId: string; timeoutMs: number }) => pedidos<PedidoDelServicio>(`/pedidos/${encodeURIComponent(id)}`, o),
    },
    reparto: { entregaDe: (id: string, o: { timeoutMs: number }) => reparto<EntregaDelServicio>(`/entregas/${encodeURIComponent(id)}`, o) },
  };
}
export type Servicios = ReturnType<typeof crearServicios>;
