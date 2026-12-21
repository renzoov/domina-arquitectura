import { describe, expect, it } from 'vitest';
import { Carrito, type PlatoDelMenu } from './modelo/carrito';
import { AplicarCupon } from './casos-de-uso/aplicar-cupon';
import { HacerPedido } from './casos-de-uso/hacer-pedido';
import { NoLlegaAlMinimo, OtroRestaurante } from './errores';
import type { AlmacenDelCarrito, ApiDePedidos } from './interfaces';
import { Dinero } from './modelo/valores';

const pizza: PlatoDelMenu = { id: 'pizza', restauranteId: 'r1', nombre: 'Pizza margarita', precio: Dinero.centavos(1200) };
const pollo: PlatoDelMenu = { id: 'pollo', restauranteId: 'r2', nombre: 'Pollo', precio: Dinero.centavos(850) };

describe('Carrito', () => {
  it('agregar dos veces el mismo plato suma la cantidad, sin cambiar el carrito original', () => {
    const uno = Carrito.vacio().agregar(pizza);
    const dos = uno.agregar(pizza);
    expect(dos.lineas).toHaveLength(1);
    expect(dos.total.centavos).toBe(2400);
    expect(uno.total.centavos).toBe(1200);
  });

  it('no mezcla platos de dos restaurantes', () => {
    expect(() => Carrito.vacio().agregar(pizza).agregar(pollo)).toThrow(OtroRestaurante);
  });

  it('quitar el último lo deja vacío y libre para otro restaurante', () => {
    const vacio = Carrito.vacio().agregar(pizza).quitar('pizza');
    expect(vacio.lineas).toEqual([]);
    expect(vacio.agregar(pollo).restauranteId).toBe('r2');
  });

  it('vacío no llega al mínimo, aunque el mínimo sea cero', () => {
    expect(Carrito.vacio().llegaAlMinimo(Dinero.cero())).toBe(false);
  });
});

describe('HacerPedido', () => {
  const enviados: Carrito[] = [];
  const api: ApiDePedidos = {
    cotizar: async (_c, cupon) => ({ subtotalCentavos: 2400, envioCentavos: 200, descuentoCentavos: cupon === 'HOLA5' ? 500 : 0, totalCentavos: 2100 }),
    enviarPedido: async (c) => { enviados.push(c); return { pedidoId: 'p-1' }; },
    verEstado: async () => ({ estado: 'pendiente', sePuedeCancelar: true, restaurante: 'r1', lineas: [], total: 'US$ 0.00', cargos: [], llegada: null }),
    cancelar: async () => {},
  };
  let guardado = Carrito.vacio().agregar(pizza);
  const almacen: AlmacenDelCarrito = { leer: () => guardado, guardar: (c) => { guardado = c; } };

  it('no llama a la API si no llega al mínimo', async () => {
    await expect(new HacerPedido(api, almacen).ejecutar(Carrito.vacio().agregar(pizza), Dinero.centavos(2000))).rejects.toBeInstanceOf(NoLlegaAlMinimo);
    expect(enviados).toHaveLength(0);
  });

  it('envía el pedido y vacía el carrito guardado', async () => {
    const r = await new HacerPedido(api, almacen).ejecutar(Carrito.vacio().agregar(pizza).agregar(pizza), Dinero.centavos(2000));
    expect(r.pedidoId).toBe('p-1');
    expect(guardado.lineas).toHaveLength(0);
  });

  it('AplicarCupon limpia el texto y devuelve el precio de la API', async () => {
    const r = await new AplicarCupon(api).ejecutar(Carrito.vacio().agregar(pizza), ' hola5 ');
    expect(r).toMatchObject({ codigo: 'HOLA5', cotizacion: { descuentoCentavos: 500 } });
    await expect(new AplicarCupon(api).ejecutar(Carrito.vacio(), '  ')).rejects.toThrow('Escribe el código');
  });
});
