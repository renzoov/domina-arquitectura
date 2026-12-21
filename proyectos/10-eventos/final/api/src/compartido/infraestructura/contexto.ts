import { AsyncLocalStorage } from 'node:async_hooks';

export interface Origen { causa: string | null; profundidad: number }
const actual = new AsyncLocalStorage<Origen>();
const MAXIMA = 20;

export class CadenaDemasiadoLarga extends Error {}

// #region contexto
/** Mientras se atiende un mensaje, lo que se anote en la bandeja sabe quién lo causó, sin que ningún módulo tenga que pasarlo. */
export const alProcesar = <T>(s: { id: string; profundidad: number }, hacer: () => Promise<T>): Promise<T> =>
  actual.run({ causa: s.id, profundidad: s.profundidad + 1 }, hacer);
/** Para continuar después lo que otro mensaje empezó. */
export const comoParteDe = <T>(o: Origen, hacer: () => Promise<T>): Promise<T> => actual.run(o, hacer);

export function origenActual(): Origen {
  const o = actual.getStore() ?? { causa: null, profundidad: 0 };
  if (o.profundidad > MAXIMA) throw new CadenaDemasiadoLarga(`${o.causa} ya tiene ${o.profundidad} causas detrás: ¿dos módulos se responden sin parar?`);
  return o;
}
// #endregion contexto
