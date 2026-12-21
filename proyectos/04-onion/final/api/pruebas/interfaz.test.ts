import { CuponRechazado, DistanciaNoDisponible, NoSePuedeCancelar } from '@pedidos/nucleo';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { crearAppHono } from '../src/interfaz/app-hono';
import { ejecutarCli } from '../src/interfaz/comandos-cli-de-pedidos';
import type { ServiciosDeAplicacion } from '../src/interfaz/servicios';

const CLIENTE = 'd1111111-1111-4111-8111-111111111111';
const ID = 'e1111111-1111-4111-8111-111111111111';
const PETICION = { restauranteId: ID, platos: [{ platoId: ID, cantidad: 2 }], destino: { latitud: -12, longitud: -77 } };
afterEach(() => { vi.restoreAllMocks(); });

/** Los servicios de aplicación, falsos: aquí se prueba la traducción, no las reglas. */
function conServicios(cambios: Partial<ServiciosDeAplicacion> = {}) {
  const nada = { ejecutar: vi.fn() };
  const app = crearAppHono({ realizar: nada, cotizar: nada, cancelar: nada, ver: nada, listar: nada, restaurantes: { todos: vi.fn(), uno: vi.fn() }, ...cambios });
  return (metodo: string, ruta: string, cuerpo?: string, cabeceras: Record<string, string> = { 'x-cliente-id': CLIENTE }) =>
    app.request(`/api${ruta}`, { method: metodo, body: cuerpo, headers: cabeceras });
}

// #region prueba-rutas
describe('las rutas traducen', () => {
  it.each([
    ['DELETE', `/pedidos/${ID}`, { cancelar: { ejecutar: vi.fn().mockRejectedValue(new NoSePuedeCancelar(ID, 'en_cocina')) } }, 409],
    ['POST', '/pedidos', { realizar: { ejecutar: vi.fn().mockRejectedValue(new CuponRechazado('ya_usado')) } }, 422],
    ['POST', '/cotizaciones', { cotizar: { ejecutar: vi.fn().mockRejectedValue(new DistanciaNoDisponible()) } }, 503],
  ])('%s %s', async (metodo, ruta, servicios, estado) => {
    const pedir = conServicios(servicios);
    expect((await pedir(metodo, ruta, metodo === 'POST' ? JSON.stringify(PETICION) : undefined)).status).toBe(estado);
  });
});
// #endregion prueba-rutas

it('el cliente sale de la cabecera, y el cupón llega en mayúsculas', async () => {
  const ejecutar = vi.fn().mockResolvedValue({ pedidoId: ID, totalCentavos: 1 });
  const res = await conServicios({ realizar: { ejecutar } })('POST', '/pedidos', JSON.stringify({ ...PETICION, cupon: ' hola5', clienteId: 'otro' }));
  expect(res.status).toBe(201);
  expect(ejecutar).toHaveBeenCalledWith({ ...PETICION, cupon: 'HOLA5', clienteId: CLIENTE });
});

it('responde 400 a lo mal formado, 401 sin cliente y 404 a otra ruta', async () => {
  const pedir = conServicios();
  expect((await pedir('POST', '/pedidos', '{"platos":[]}')).status).toBe(400);
  expect((await pedir('POST', '/pedidos', '{roto')).status).toBe(400);
  expect((await pedir('GET', '/pedidos', undefined, {})).status).toBe(401);
  expect((await pedir('GET', '/nada')).status).toBe(404);
});

it('no cuenta los detalles de un error desconocido', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const res = await conServicios({ listar: { ejecutar: vi.fn().mockRejectedValue(new Error('relation "pedidos" does not exist')) } })('GET', '/pedidos');
  expect(res.status).toBe(500);
  expect(await res.text()).not.toContain('relation');
});

it('la línea de comandos usa el mismo servicio: 0 si cancela, 1 si una regla lo impide, 2 si faltan datos', async () => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const ejecutar = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new NoSePuedeCancelar(ID, 'en_cocina'));
  expect(await ejecutarCli(['cancelar', ID, '--cliente', CLIENTE], { ejecutar })).toBe(0);
  expect(await ejecutarCli(['cancelar', ID, '--cliente', CLIENTE], { ejecutar })).toBe(1);
  expect(await ejecutarCli(['cancelar', ID], { ejecutar })).toBe(2);
});
