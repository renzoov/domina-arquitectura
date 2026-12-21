import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ejecutarCli } from '../../src/adaptadores/conductores/cli/comandos-cli-de-pedidos';
import { unPedidoValido } from '../constructores';
import { prepararAplicacion } from '../preparar';

beforeEach(() => { vi.spyOn(console, 'log').mockImplementation(() => {}); vi.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(() => { vi.restoreAllMocks(); });

// #region prueba-cli
it('cancela por el mismo puerto que la web, y avisa igual', async () => {
  const { gestionar, notificador } = prepararAplicacion();
  const { pedidoId } = await gestionar.realizar(unPedidoValido());

  expect(await ejecutarCli(['cancelar', pedidoId, '--cliente', 'c-1'], gestionar)).toBe(0);
  expect(notificador.cancelaciones).toEqual([pedidoId]);
});

it('sale con 1 si una regla lo impide y con 2 si faltan argumentos', async () => {
  const { gestionar, pedidos } = prepararAplicacion();
  const { pedidoId } = await gestionar.realizar(unPedidoValido());
  await pedidos.marcarEnCocina(pedidoId);

  expect(await ejecutarCli(['cancelar', pedidoId, '--cliente', 'c-1'], gestionar)).toBe(1);
  expect(await ejecutarCli(['cancelar', pedidoId], gestionar)).toBe(2);
});
// #endregion prueba-cli
