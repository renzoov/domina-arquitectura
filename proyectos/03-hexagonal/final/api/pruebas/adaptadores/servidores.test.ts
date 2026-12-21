// Las mismas pruebas para los dos servidores: si las dos columnas pasan, Express y Hono son intercambiables.
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { getRequestListener } from '@hono/node-server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { crearAppHono } from '../../src/adaptadores/conductores/http/app-hono';
import type { PuertosDeEntrada } from '../../src/adaptadores/conductores/http/puertos-de-entrada';
import { crearServidorExpress } from '../../src/adaptadores/conductores/http/servidor-express';
import { NoSePuedeCancelar, PagoRechazado, PasarelaNoDisponible } from '../../src/aplicacion/dominio/errores';
import { prepararAplicacion } from '../preparar';

const CLIENTE = 'd1111111-1111-4111-8111-111111111111';
const PEDIDO = 'e1111111-1111-4111-8111-111111111111';
const PETICION = { restauranteId: PEDIDO, platos: [{ platoId: PEDIDO, cantidad: 2 }], destino: { latitud: -12, longitud: -77 } };

const abiertos: Server[] = [];
afterEach(() => { abiertos.splice(0).forEach((s) => s.close()); });

// #region los-dos-servidores
describe.each([
  ['Express', (p: PuertosDeEntrada) => createServer(crearServidorExpress(p))],
  ['Hono', (p: PuertosDeEntrada) => createServer(getRequestListener(crearAppHono(p).fetch))],
])('la API con %s', (_nombre, crear) => {
  /** Un puerto de entrada falso: aquí no se prueban las reglas, sino la traducción. */
  async function levantar(gestionar: Partial<PuertosDeEntrada['gestionar']> = {}) {
    const falso = { realizar: vi.fn(), cancelar: vi.fn(), ...gestionar };
    const servidor = crear({ ...prepararAplicacion(), gestionar: falso });
    abiertos.push(servidor);
    await new Promise<void>((listo) => servidor.listen(0, listo));
    const base = `http://localhost:${(servidor.address() as AddressInfo).port}/api`;
    return (metodo: string, ruta: string, cuerpo?: string, cabeceras: Record<string, string> = { 'x-cliente-id': CLIENTE }) =>
      fetch(base + ruta, { method: metodo, body: cuerpo, headers: { 'content-type': 'application/json', ...cabeceras } });
  }

  it('traduce NoSePuedeCancelar a 409', async () => {
    const pedir = await levantar({ cancelar: vi.fn().mockRejectedValue(new NoSePuedeCancelar(PEDIDO, 'en_cocina')) });
    const res = await pedir('DELETE', `/pedidos/${PEDIDO}`);
    expect(res.status).toBe(409);
    expect(await res.json()).toMatchObject({ error: 'no_se_puede_cancelar' });
  });

  it('pasa al puerto el cliente de la sesión, no uno que venga en el cuerpo', async () => {
    const realizar = vi.fn().mockResolvedValue({ pedidoId: PEDIDO, totalCentavos: 2450 });
    const pedir = await levantar({ realizar });
    const res = await pedir('POST', '/pedidos', JSON.stringify({ ...PETICION, clienteId: 'otro' }));
    expect(res.status).toBe(201);
    expect(realizar).toHaveBeenCalledWith({ ...PETICION, clienteId: CLIENTE });
  });
  // #endregion los-dos-servidores

  it('distingue un pago rechazado de uno sin confirmar', async () => {
    const rechazado = await levantar({ realizar: vi.fn().mockRejectedValue(new PagoRechazado('rechazado')) });
    expect((await rechazado('POST', '/pedidos', JSON.stringify(PETICION))).status).toBe(402);
    const sinConfirmar = await levantar({ realizar: vi.fn().mockRejectedValue(new PasarelaNoDisponible()) });
    expect((await sinConfirmar('POST', '/pedidos', JSON.stringify(PETICION))).status).toBe(503);
  });

  it('responde 400 a una petición mal formada y a un JSON roto', async () => {
    const pedir = await levantar();
    expect((await pedir('POST', '/pedidos', '{"platos":[]}')).status).toBe(400);
    expect((await pedir('POST', '/pedidos', '{roto')).status).toBe(400);
    expect((await pedir('DELETE', '/pedidos/p-7')).status).toBe(400);
  });

  it('responde 401 sin cliente y 404 a una ruta que no existe', async () => {
    const pedir = await levantar();
    expect((await pedir('GET', '/pedidos', undefined, {})).status).toBe(401);
    expect((await pedir('GET', '/nada')).status).toBe(404);
  });

  it('no cuenta los detalles de un error desconocido', async () => {
    const consola = vi.spyOn(console, 'error').mockImplementation(() => {});
    const pedir = await levantar({ cancelar: vi.fn().mockRejectedValue(new Error('relation "pedidos" does not exist')) });
    const res = await pedir('DELETE', `/pedidos/${PEDIDO}`);
    expect(res.status).toBe(500);
    expect(await res.text()).not.toContain('relation');
    expect(consola).toHaveBeenCalledOnce();
    consola.mockRestore();
  });
});
