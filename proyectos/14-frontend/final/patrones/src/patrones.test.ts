// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { PIZZA, SOPA } from './carrito';
import { crearDespachador, crearStoreDelCarrito } from './flux';
import { Carrito, ControladorCarrito, VistaCarrito } from './mvc';
import { PresentadorCarrito } from './mvp';
import { crearVistaModelo, enlazar } from './mvvm';
import { agregar, crearStore, reductor, selectTotal } from './redux';

describe('MVC', () => {
  it('dos vistas del mismo modelo se actualizan solas, y la que se va deja de escuchar', () => {
    const carrito = new Carrito(), cabecera = document.createElement('b'), panel = document.createElement('b');
    const v = new VistaCarrito(carrito, cabecera), otra = new VistaCarrito(carrito, panel), dibujar = vi.spyOn(otra, 'dibujar');
    new ControladorCarrito(carrito).alAgregar(PIZZA);
    expect([cabecera.textContent, panel.textContent]).toEqual(['US$ 12.50', 'US$ 12.50']);
    otra.quitar();
    dibujar.mockClear();
    carrito.agregar(PIZZA);
    expect(cabecera.textContent).toBe('US$ 25.00');
    expect(dibujar).not.toHaveBeenCalled();
    v.quitar();
  });
});

// #region prueba-mvp
describe('MVP', () => {
  const preparar = () => { const vista = { mostrarTotal: vi.fn(), mostrarError: vi.fn() }; return { vista, presentador: new PresentadorCarrito(vista, new Carrito()) }; };
  it('se prueba con una vista falsa, sin DOM', () => {
    const { vista, presentador } = preparar();
    presentador.alAgregar(PIZZA);
    expect(vista.mostrarTotal).toHaveBeenCalledWith('US$ 12.50');
  });
  it('un plato agotado muestra un error y no toca el carrito', () => {
    const { vista, presentador } = preparar();
    presentador.alAgregar(SOPA);
    expect(vista.mostrarError).toHaveBeenCalledWith('Ese plato se agotó');
    expect(vista.mostrarTotal).not.toHaveBeenCalled();
  });
});
// #endregion prueba-mvp

it('MVVM: la pantalla dice qué quiere ver, y se mantiene al día', () => {
  const vm = crearVistaModelo(), visto: string[] = [];
  enlazar(() => { visto.push(vm.total); });
  vm.agregar(PIZZA);
  vm.agregar(SOPA);
  expect(visto).toEqual(['US$ 0.00', 'US$ 12.50']);
  expect(vm.error).toBe('Ese plato se agotó');
});

describe('Flux', () => {
  it('todo cambio pasa por el despachador', () => {
    const d = crearDespachador(), carrito = crearStoreDelCarrito(d), vista = vi.fn();
    carrito.alCambiar(vista);
    d.despachar({ tipo: 'carrito/agregar', plato: PIZZA });
    expect(carrito.total()).toBe(1_250);
    d.despachar({ tipo: 'carrito/vaciar' });
    expect([carrito.total(), vista.mock.calls.length]).toEqual([0, 2]);
  });
  it('no deja empezar una cascada', () => {
    const d = crearDespachador();
    d.registrar((a) => { if (a.tipo === 'carrito/agregar') d.despachar({ tipo: 'carrito/vaciar' }); });
    expect(() => d.despachar({ tipo: 'carrito/agregar', plato: PIZZA })).toThrow('cascadas');
    expect(() => d.despachar({ tipo: 'carrito/vaciar' })).not.toThrow();      // y sigue funcionando
  });
});

it('Redux: el reductor devuelve otro estado, y el total se deduce', () => {
  const antes = reductor(undefined, agregar(PIZZA)), despues = reductor(antes, agregar(PIZZA));
  expect([antes.lineas[0]!.cantidad, despues.lineas[0]!.cantidad]).toEqual([1, 2]);
  const store = crearStore();
  store.dispatch(agregar(PIZZA));
  store.dispatch(agregar(SOPA));
  expect(selectTotal(store.getState())).toBe(1_250);
});
