import type { EventoDePago } from '../dominio/eventos';
import type { Metadatos } from './esquema';

// #region almacen
export type EventoGuardado = EventoDePago & { flujo: string; version: number; posicion: number; metadatos: Metadatos };

export interface AlmacenDeEventos {
  /** Agrega al final del flujo, si nadie escribió desde `versionEsperada`. Devuelve la versión nueva. */
  agregar(flujo: string, eventos: EventoDePago[], versionEsperada: number): Promise<number>;
  /** La historia de un pago, en orden: para decidir. */
  leer(flujo: string): Promise<EventoGuardado[]>;
  /** Los eventos de todos los pagos, en orden: para las proyecciones. */
  leerTodo(desdePosicion: number, limite: number): Promise<EventoGuardado[]>;
}
// #endregion almacen
