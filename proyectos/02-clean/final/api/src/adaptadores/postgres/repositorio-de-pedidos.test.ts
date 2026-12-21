import { randomUUID } from 'node:crypto';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
import { unPedido } from '../../../pruebas/constructores';
import { contratoRepositorioDePedidos } from '../../../pruebas/contratos/repositorio-de-pedidos.contrato';
import { abrirTransaccionDePrueba, db, deshacer } from '../../../pruebas/integracion/base-de-prueba';
import type { Db } from './conexion';
import { RepositorioDePedidosPostgres } from './repositorio-de-pedidos';

afterAll(() => db.$client.end());

// #region prueba-repositorio
describe('RepositorioDePedidosPostgres', () => {
  let tx: Db;
  beforeEach(async () => { tx = await abrirTransaccionDePrueba(); });
  afterEach(async () => { await deshacer(tx); });

  contratoRepositorioDePedidos(async () => new RepositorioDePedidosPostgres(tx));

  it('delCliente solo devuelve los del cliente', async () => {
    const repo = new RepositorioDePedidosPostgres(tx);
    const [propio, ajeno, ana, luis, restauranteId] = [randomUUID(), randomUUID(), randomUUID(), randomUUID(), randomUUID()];   // la columna es uuid: 'a' daría error
    await repo.guardar(unPedido({ id: propio, clienteId: ana, restauranteId }));
    await repo.guardar(unPedido({ id: ajeno, clienteId: luis, restauranteId }));
    expect((await repo.delCliente(ana)).map((p) => p.id)).toEqual([propio]);
  });
});
// #endregion prueba-repositorio
