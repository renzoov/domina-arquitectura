// Las mismas pruebas para el doble y para la implementación real: así el doble no miente.
import { expect, it } from 'vitest';
import type { RepositorioDeCupones, RepositorioDePedidos } from '../../src/aplicacion/interfaces';
import { CuponRechazado } from '../../src/dominio/errores';
import { type Cupon, Dinero } from '../../src/dominio/modelo';
import { unPedido } from '../constructores';

export function contratoRepositorioDePedidos(crear: () => RepositorioDePedidos, nuevoId: () => string) {
  const nuevo = () => unPedido({ id: nuevoId(), clienteId: nuevoId(), restauranteId: nuevoId(), descuento: Dinero.centavos(500) });

  it('devuelve lo que se guardó, con su envío y su descuento', async () => {
    const pedido = nuevo();
    await crear().guardar(pedido);
    expect(await crear().buscarPorId(pedido.id)).toEqual(pedido);
  });
  it('guarda una copia: cambiar el objeto sin guardar no cambia lo guardado', async () => {
    const pedido = nuevo();
    await crear().guardar(pedido);
    pedido.cancelar();
    expect((await crear().buscarPorId(pedido.id))?.estado).toBe('pendiente');
  });
}

// #region contrato-cupones
export function contratoRepositorioDeCupones(crear: () => RepositorioDeCupones, guardado: Cupon, nuevoId: () => string) {
  it('devuelve el cupón como se creó, y null si no existe', async () => {
    expect(await crear().buscar(guardado.codigo)).toEqual(guardado);
    expect(await crear().buscar('NADA')).toBeNull();
  });
  it('cuenta los usos de cada cliente por separado', async () => {
    const repo = crear(), ana = nuevoId();
    await repo.registrarUso(guardado.codigo, ana, nuevoId());
    expect(await repo.usosDe(guardado.codigo, ana)).toBe(1);
    expect(await repo.usosDe(guardado.codigo, nuevoId())).toBe(0);
  });
  it('rechaza el segundo uso del mismo cliente', async () => {
    const repo = crear(), ana = nuevoId();
    await repo.registrarUso(guardado.codigo, ana, nuevoId());
    await expect(repo.registrarUso(guardado.codigo, ana, nuevoId())).rejects.toThrow(new CuponRechazado('ya_usado'));
  });
}
// #endregion contrato-cupones
