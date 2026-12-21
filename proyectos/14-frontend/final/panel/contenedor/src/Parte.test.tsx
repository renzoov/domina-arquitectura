// @vitest-environment jsdom
import type { Montar } from '@pedidos/contrato-panel';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Parte } from './Parte';

const ctx = { api: '/api', restauranteId: 'r', idioma: 'es' as const };
const quitar = vi.fn();
const bien: Montar = (donde) => { donde.textContent = 'aquí están los pedidos'; return quitar; };
beforeEach(() => { vi.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(() => { cleanup(); vi.clearAllMocks(); });

// #region prueba-parte
it('si una parte no carga, las otras siguen, y se puede reintentar', async () => {
  const menu = vi.fn().mockRejectedValueOnce(new Error('sin red')).mockResolvedValue(((d) => { d.textContent = 'aquí está el menú'; return () => {}; }) as Montar);
  render(<><Parte nombre="menu" ctx={ctx} traer={menu} /><Parte nombre="pedidos" ctx={ctx} traer={bienCargada} /></>);
  await screen.findByText('aquí están los pedidos');
  await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }));
  expect(await screen.findByText('aquí está el menú')).toBeTruthy();
});
it('una que se rompe al montarse tampoco se lleva la página', async () => {
  const rota = async (): Promise<Montar> => () => { throw new Error('ups'); };
  render(<Parte nombre="menu" ctx={ctx} traer={rota} />);
  expect((await screen.findByRole('alert')).textContent).toContain('No pudimos cargar «menu»');
});
it('al irse, le pide a la parte que limpie', async () => {
  const { unmount } = render(<Parte nombre="pedidos" ctx={ctx} traer={bienCargada} />);
  await screen.findByText('aquí están los pedidos');
  unmount();
  expect(quitar).toHaveBeenCalledOnce();
});
// #endregion prueba-parte
async function bienCargada() { return bien; }
