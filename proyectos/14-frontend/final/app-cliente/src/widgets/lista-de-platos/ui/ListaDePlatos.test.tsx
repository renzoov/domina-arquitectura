import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { useCarrito } from '@/entities/carrito';
import { ListaDePlatos } from './ListaDePlatos';

const menu = { id: 'r', nombre: 'La Esquina', minimoCentavos: 0, platos: [
  { id: 'pizza', nombre: 'Pizza', categoria: 'pizzas', precioCentavos: 1_250, disponible: true },
  { id: 'limonada', nombre: 'Limonada', categoria: 'bebidas', precioCentavos: 300, disponible: false },
] };
const mostrar = (categoria: string | null = null) => {
  vi.stubGlobal('fetch', async () => Response.json(menu));
  render(<QueryClientProvider client={new QueryClient()}><ListaDePlatos restauranteId="r" categoria={categoria} /></QueryClientProvider>);
};
afterEach(() => { cleanup(); vi.unstubAllGlobals(); useCarrito.getState().vaciar(); });

it('agrega al carrito y muestra cuántos van', async () => {
  mostrar();
  const boton = await screen.findByRole('button', { name: 'Agregar Pizza' });
  await userEvent.dblClick(boton);
  expect(boton.textContent).toBe('Agregar2');
});
it('lo agotado no se puede agregar', async () => {
  mostrar();
  expect(await screen.findByText('Agotado')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Agregar Limonada' })).toBeNull();
});
it('la categoría viene de la dirección', async () => {
  mostrar('bebidas');
  await screen.findByText('Limonada');
  expect(screen.queryByText('Pizza')).toBeNull();
});
