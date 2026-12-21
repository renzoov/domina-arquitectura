import type { Cupon } from '@pedidos/contratos-app';

export interface Linea { platoId: string; cantidad: number }
export interface LineaConPrecio extends Linea { nombre: string; precioCentavos: number }
interface PlatoDelMenu { id: string; nombre: string; precioCentavos: number; disponible: boolean }
export const MAXIMO = 20;
/** Sin React y sin store: la misma pizza dos veces es una línea con cantidad 2. */
export function agregarLinea(lineas: Linea[], _platoId: string): Linea[] {
  return lineas;      // Falta: con un máximo por plato, y sin modificar la lista que llegó
}
export const quitarLinea = (lineas: Linea[], _platoId: string): Linea[] => lineas;      // Falta: de a una; la última se va de la lista

/** El carrito recuerda qué y cuánto. Los precios son siempre los del menú de ahora; lo que ya no se vende, no aparece. */
export const conPrecios = (_lineas: Linea[], _platos: PlatoDelMenu[]): LineaConPrecio[] => [];      // Falta

/** Es para mostrar. El que se cobra lo calcula el servidor. */
export const totalCentavos = (_lineas: LineaConPrecio[], _cupon: Cupon | null = null) => 0;      // Falta: con el cupón, y nunca menos de cero
