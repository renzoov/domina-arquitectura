import contrato from '@pedidos/contratos/http/pagos-cobros.json' with { type: 'json' };
import { describe, expect, it, vi } from 'vitest';
import { PagosNoDisponible } from '../puertos/cobrador';
import { cobradorHttp, type Pedir } from './cobrador-http';

const log = { info: vi.fn(), error: vi.fn() }, COBRO = contrato.interacciones[0]!.peticion.cuerpo;
const con = (pedir: Pedir) => cobradorHttp({ url: 'http://pagos', clave: 'clave-de-prueba', log, pedir, umbral: { minimoDeLlamadas: 3, descansoMs: 50 } });
const caido: Pedir = async () => { throw new Error('ECONNREFUSED'); };

// #region contrato-consumidor
/** El lado de Pedidos. El archivo hace de Pagos: si aquí se manda otra cosa, falla. Las mismas interacciones se prueban contra Pagos. */
describe('el contrato con Pagos', () => {
  it.each(contrato.interacciones)('$descripcion', async ({ peticion, respuesta }) => {
    const pedir = vi.fn<Pedir>(async () => Response.json(respuesta.cuerpo, { status: respuesta.estado }));
    expect(await con(pedir).cobrar(peticion.cuerpo)).toEqual({ pagoId: respuesta.cuerpo.pagoId });
    const [url, { method, body, headers }] = pedir.mock.calls[0]!;
    expect([method, new URL(url).pathname, JSON.parse(String(body))]).toEqual([peticion.metodo, peticion.ruta, peticion.cuerpo]);
    expect(headers).toMatchObject({ authorization: expect.stringMatching(/^Bearer /) });
  });
});
// #endregion contrato-consumidor

// #region prueba-cobrador
describe('cuando Pagos falla', () => {
  it('un tropiezo no se nota', async () => {
    let veces = 0;
    const pedir: Pedir = async () => (++veces === 1 ? new Response('', { status: 503 }) : Response.json({ pagoId: COBRO.pedidoId }, { status: 202 }));
    expect(await con(pedir).cobrar(COBRO)).toEqual({ pagoId: COBRO.pedidoId });
  });

  it('si no contesta, se dice; y si sigue así, se deja de llamar por un rato', async () => {
    const pedir = vi.fn(caido), cobrador = con(pedir);
    for (let i = 0; i < 4; i++) await expect(cobrador.cobrar(COBRO)).rejects.toBeInstanceOf(PagosNoDisponible);
    const llamadas = pedir.mock.calls.length;
    await expect(cobrador.cobrar(COBRO)).rejects.toBeInstanceOf(PagosNoDisponible);
    expect(pedir.mock.calls.length).toBe(llamadas);                       // el interruptor está abierto
  });

  it('una petición mal hecha no se repite: es un error nuestro', async () => {
    const pedir = vi.fn<Pedir>(async () => Response.json({ error: 'datos_invalidos' }, { status: 400 }));
    await expect(con(pedir).cobrar(COBRO)).rejects.toThrow('no aceptó la petición');
    expect(pedir).toHaveBeenCalledTimes(1);
  });
});
// #endregion prueba-cobrador
