import type { Evento } from '../dominio/eventos';
import type { Deps } from './deps';

type Reaccion<T extends Evento['tipo']> = (evento: Extract<Evento, { tipo: T }>, deps: Deps) => Promise<void>;

// #region eventos
/** Eventos dentro del mismo proceso. Las reacciones reciben las deps de quien publica: comparten su transacción,
 *  así que si una falla, se deshace todo. */
export class Eventos {
  private readonly reacciones = new Map<string, Reaccion<never>[]>();

  al<T extends Evento['tipo']>(tipo: T, reaccion: Reaccion<T>): this {
    this.reacciones.set(tipo, [...(this.reacciones.get(tipo) ?? []), reaccion as unknown as Reaccion<never>]);
    return this;
  }

  async publicar(evento: Evento, deps: Deps): Promise<void> {
    for (const reaccion of this.reacciones.get(evento.tipo) ?? []) await reaccion(evento as never, deps);
  }
}
// #endregion eventos
