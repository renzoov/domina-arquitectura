import { randomUUID } from 'node:crypto';
import { setTimeout as esperar } from 'node:timers/promises';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MemoriaLocal } from '../../src/compartido/infraestructura/memoria-local';
import { MemoriaValkey } from '../../src/compartido/infraestructura/memoria-valkey';
import { leerConfig } from '../../src/configuracion';

const log = { info() {}, error() {} };
const valkey = new MemoriaValkey(leerConfig().VALKEY_URL, log, 2_000), sinValkey = new MemoriaValkey('redis://localhost:1', log);
afterAll(() => { valkey.cerrar(); sinValkey.cerrar(); });

// #region prueba-contrato
/** Las dos cumplen lo mismo. Si no, las pruebas con la de memoria no demostrarían nada. */
describe.each([['local', new MemoriaLocal()], ['valkey', valkey]] as const)('memoria %s', (_nombre, memoria) => {
  const clave = randomUUID();
  beforeAll(async () => { for (let i = 0; i < 50 && await memoria.leer('x').then(() => false, () => true); i++) await esperar(100); });

  it('guarda por un tiempo, y olvida cuando se le pide', async () => {
    expect(await memoria.leer(clave)).toBeNull();
    await memoria.guardar(clave, 'pizza', 1);
    expect(await memoria.leer(clave)).toBe('pizza');
    await memoria.borrar(clave);
    expect(await memoria.leer(clave)).toBeNull();
    await memoria.guardar(clave, 'pizza', 1);
    await esperar(1_200);
    expect(await memoria.leer(clave)).toBeNull();
  });

  it('el turno es de uno, aunque lleguen diez', async () => {
    expect((await Promise.all(Array.from({ length: 10 }, () => memoria.tomar(`${clave}:turno`, 5)))).filter(Boolean)).toHaveLength(1);
  });

  it('gasta fichas sin repetir ninguna, y se recuperan con el tiempo', async () => {
    const gastar = () => memoria.gastarFicha(`${clave}:fichas`, 5, 2);
    expect((await Promise.all(Array.from({ length: 20 }, gastar))).filter(Boolean)).toHaveLength(5);
    await esperar(600);
    expect(await gastar()).toBe(true);
  });

  it('un aviso les llega a todos los que escuchan', async () => {
    const recibidos: string[] = [];
    memoria.escuchar((t) => recibidos.push(t));
    for (let i = 0; i < 50 && recibidos.length === 0; i++) { await memoria.publicar(clave); await esperar(50); }
    expect(recibidos[0]).toBe(clave);
  });
});
// #endregion prueba-contrato

it('si no está, falla pronto', async () => {
  const t0 = Date.now();
  await expect(sinValkey.leer('x')).rejects.toThrow();
  expect(Date.now() - t0).toBeLessThan(500);
});
