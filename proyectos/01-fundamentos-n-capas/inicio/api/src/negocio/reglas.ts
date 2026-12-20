import { porEscribir } from '../compartido/por-escribir';
import type { Restaurante } from './tipos';

// Las reglas que también usa la app viven en @pedidos/compartido; aquí se reexportan para que
// el negocio tenga todas sus reglas en un solo lugar.
export { calcularTotal, llegaAlMinimo, puedeCancelarse } from '@pedidos/compartido';

/** `abre` y `cierra` son minutos desde medianoche. Ojo: un bar puede abrir a las 18:00 y cerrar a las 02:00. */
export function estaAbierto(r: Pick<Restaurante, 'abre' | 'cierra'>, ahora: Date): boolean {
  return porEscribir('saber si el restaurante está abierto');
}
