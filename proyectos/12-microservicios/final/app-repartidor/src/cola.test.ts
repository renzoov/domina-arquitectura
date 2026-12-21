import { describe, expect, it } from 'vitest';
import { ColaDeEntregas, type Entregado } from './cola';

/** Un teléfono de mentira: la señal se corta y vuelve cuando la prueba quiere. */
function telefono(estado: (e: Entregado) => number = () => 204) {
  const datos = new Map<string, string>(), enviados: string[] = [], rechazados: string[] = [], red = { haySenal: true };
  const guarda = { getItem: (k: string) => datos.get(k) ?? null, setItem: (k: string, v: string) => { datos.set(k, v); } };
  const abrir = () => new ColaDeEntregas(guarda, 'cola', async (e) => {
    if (!red.haySenal) throw new Error('sin señal');
    enviados.push(e.pedidoId);
    return { ok: estado(e) < 400, status: estado(e) };
  }, (e) => { rechazados.push(e.pedidoId); });
  return { abrir, enviados, rechazados, red };
}

// #region prueba-cola
describe('lo que se hizo sin señal', () => {
  it('se guarda, sobrevive a cerrar la app, y sale en orden cuando vuelve', async () => {
    const { abrir, enviados, red } = telefono(), cola = abrir();
    red.haySenal = false;
    cola.registrar('a'); cola.registrar('b'); cola.registrar('a');       // tocó dos veces
    await cola.vaciar();
    red.haySenal = true;
    const otraVez = abrir();
    expect(otraVez.pendientes().map((e) => e.pedidoId)).toEqual(['a', 'b']);
    await otraVez.vaciar();
    expect([enviados, otraVez.pendientes()]).toEqual([['a', 'b'], []]);
  });

  it('una que el servidor rechaza no traba a las demás', async () => {
    const { abrir, enviados, rechazados } = telefono((e) => (e.pedidoId === 'a' ? 409 : 204)), cola = abrir();
    cola.registrar('a'); cola.registrar('b');
    await cola.vaciar();
    expect([rechazados, enviados, cola.pendientes()]).toEqual([['a'], ['a', 'b'], []]);
  });

  it('si el servidor está mal, espera: no la da por perdida', async () => {
    const { abrir, rechazados } = telefono(() => 503), cola = abrir();
    cola.registrar('a');
    await cola.vaciar();
    expect([cola.pendientes().length, rechazados]).toEqual([1, []]);
  });
});
// #endregion prueba-cola
