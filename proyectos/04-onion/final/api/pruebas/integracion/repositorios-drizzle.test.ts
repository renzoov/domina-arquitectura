import { randomUUID } from 'node:crypto';
import { CuponRechazado } from '@pedidos/nucleo';
import { Cupon, Dinero } from '@pedidos/nucleo/modelo';
import { afterAll, describe, expect, it } from 'vitest';
import { unPedido } from '../../../packages/nucleo/pruebas/constructores';
import { contratoRepositorioDeCupones, contratoRepositorioDePedidos } from '../../../packages/nucleo/pruebas/contrato/repositorios.contrato';
import { leerConfig } from '../../src/configuracion';
import { conectar } from '../../src/infraestructura/conexion';
import { RepositorioDeCuponesDrizzle } from '../../src/infraestructura/repositorio-de-cupones-drizzle';
import { RepositorioDePedidosDrizzle } from '../../src/infraestructura/repositorio-de-pedidos-drizzle';
import { CUPONES } from '../../src/infraestructura/semilla';
import { UnidadDeTrabajoDrizzle } from '../../src/infraestructura/unidad-de-trabajo-drizzle';

const db = conectar(leerConfig().DATABASE_URL);
afterAll(() => db.$client.end());
const semilla = CUPONES[0]!;
const hola5 = Cupon.crear({ ...semilla, descuento: Dinero.centavos(semilla.descuentoCentavos), minimo: Dinero.centavos(semilla.minimoCentavos) });

describe('RepositorioDePedidosDrizzle', () => contratoRepositorioDePedidos(() => new RepositorioDePedidosDrizzle(db), randomUUID));
describe('RepositorioDeCuponesDrizzle', () => contratoRepositorioDeCupones(() => new RepositorioDeCuponesDrizzle(db), hola5, randomUUID));

// #region prueba-simultanea
it('la base rechaza un segundo uso simultáneo del mismo cupón', async () => {
  const repo = new RepositorioDeCuponesDrizzle(db);
  const ana = randomUUID();
  const resultados = await Promise.allSettled([
    repo.registrarUso('HOLA5', ana, randomUUID()),
    repo.registrarUso('HOLA5', ana, randomUUID()),
  ]);
  expect(resultados.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
});

it('si el cupón ya se usó, tampoco queda el pedido', async () => {
  const ana = randomUUID();
  await new RepositorioDeCuponesDrizzle(db).registrarUso('HOLA5', ana, randomUUID());
  const pedido = unPedido({ id: randomUUID(), clienteId: ana, restauranteId: randomUUID() });

  await expect(new UnidadDeTrabajoDrizzle(db).ejecutar(async ({ pedidos, cupones }) => {
    await pedidos.guardar(pedido);
    await cupones.registrarUso('HOLA5', ana, pedido.id);
  })).rejects.toThrow(new CuponRechazado('ya_usado'));

  expect(await new RepositorioDePedidosDrizzle(db).buscarPorId(pedido.id)).toBeNull();
});
// #endregion prueba-simultanea
