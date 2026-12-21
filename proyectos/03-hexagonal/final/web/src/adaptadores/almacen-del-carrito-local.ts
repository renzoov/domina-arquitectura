import { Carrito } from '../aplicacion/carrito';
import type { AlmacenDelCarrito } from '../aplicacion/puertos';
import { Cantidad, Dinero } from '../aplicacion/valores';

const CLAVE = 'pedidos:carrito';
type Guardado = { plato: { id: string; restauranteId: string; nombre: string; precioCentavos: number }; cantidad: number }[];

/** Guarda el carrito en el navegador, para que no se pierda al recargar la página. */
export class AlmacenDelCarritoLocal implements AlmacenDelCarrito {
  constructor(private readonly almacen: Storage) {}

  leer(): Carrito {
    try {
      const items = JSON.parse(this.almacen.getItem(CLAVE) ?? '[]') as Guardado;
      return items.reduce((c, { plato, cantidad }) =>
        c.agregar({ ...plato, precio: Dinero.centavos(plato.precioCentavos) }, Cantidad.de(cantidad)), Carrito.vacio());
    } catch {
      return Carrito.vacio();   // datos rotos o de otra versión: se empieza de cero
    }
  }

  guardar(carrito: Carrito) {
    const items: Guardado = carrito.lineas.map(({ plato, cantidad }) => ({
      plato: { id: plato.id, restauranteId: plato.restauranteId, nombre: plato.nombre, precioCentavos: plato.precio.centavos },
      cantidad: cantidad.valor,
    }));
    this.almacen.setItem(CLAVE, JSON.stringify(items));
  }
}
