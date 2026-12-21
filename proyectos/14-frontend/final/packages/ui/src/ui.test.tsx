// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { Boton, enDolares, Tarjeta } from './index';

afterEach(cleanup);
it('la insignia aparece solo si hay algo que contar', () => {
  render(<><Boton insignia={3}>Carrito</Boton><Boton insignia={0}>Vacío</Boton></>);
  expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Carrito3', 'Vacío']);
});
it('una tarjeta sin pie no deja un pie vacío', () => {
  const { container } = render(<Tarjeta>Pizza</Tarjeta>);
  expect(container.querySelector('footer')).toBeNull();
});
it('un monto siempre lleva dos decimales', () => expect(enDolares(1_250)).toBe('US$ 12.50'));
