export interface Plato { id: string; nombre: string; precioCentavos: number }
export interface Carrito { restauranteId: string; items: { plato: Plato; cantidad: number }[] }

// El carrito es de un solo restaurante. Funciones puras: reciben un carrito y devuelven otro.
export const vacio = (restauranteId: string): Carrito => ({ restauranteId, items: [] });

export function agregar(c: Carrito, plato: Plato): Carrito {
  const ya = c.items.some((i) => i.plato.id === plato.id);
  return { ...c, items: ya ? c.items.map((i) => (i.plato.id === plato.id ? { ...i, cantidad: Math.min(50, i.cantidad + 1) } : i)) : [...c.items, { plato, cantidad: 1 }] };
}

export const quitar = (c: Carrito, platoId: string): Carrito =>
  ({ ...c, items: c.items.map((i) => (i.plato.id === platoId ? { ...i, cantidad: i.cantidad - 1 } : i)).filter((i) => i.cantidad > 0) });

export const subtotal = (c: Carrito) => c.items.reduce((s, i) => s + i.plato.precioCentavos * i.cantidad, 0);

const CLAVE = 'pedidos:carrito';

/** Lo guardado, si es de este restaurante y se puede leer. */
export function recuperar(restauranteId: string, almacen: Pick<Storage, 'getItem'>): Carrito {
  try {
    const c = JSON.parse(almacen.getItem(CLAVE) ?? 'null') as Carrito | null;
    return c?.restauranteId === restauranteId && Array.isArray(c.items) ? c : vacio(restauranteId);
  } catch {
    return vacio(restauranteId);
  }
}
export const guardar = (c: Carrito, almacen: Pick<Storage, 'setItem'>) => almacen.setItem(CLAVE, JSON.stringify(c));
