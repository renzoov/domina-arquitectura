import type { BaseDeDatos } from './db';
/** Un número por tarea, igual en todas las copias. */
export const TAREA = { repartir: 4201, pasarela: 4202, asignar: 4203, tiempos: 4204 } as const;

/** De todas las copias, la hace una. Las demás no esperan: lo intentarán en su próxima vuelta.
 *  El candado es de la transacción, así que se suelta solo, también si el proceso muere a la mitad. */
export const soloUna = async (_db: BaseDeDatos, _tarea: number, hacer: () => Promise<unknown>): Promise<boolean> => {
  // Falta: hoy la hacen todas. PostgreSQL tiene candados con número. Usa uno que no espere y que se suelte solo al terminar la transacción.
  await hacer();
  return true;
};
