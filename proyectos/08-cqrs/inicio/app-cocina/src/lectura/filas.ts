import type { api } from '../compartido/api';
import type { InferResponseType } from 'hono/client';

export type FilaDeCocina = InferResponseType<typeof api.cocina.pantalla.$get>[number];
export type Filas = ReadonlyMap<string, FilaDeCocina>;

/** La lista que llegó, y encima lo que se recibió mientras tanto: lo recibido es más nuevo. */
export const juntar = (_lista: FilaDeCocina[], _recibidas: Filas): Filas => new Map();      // Falta

/** Lo que se ve: sin las retiradas, y la más antigua primero. */
export const aLaVista = (filas: Filas): FilaDeCocina[] => [...filas.values()];      // Falta
