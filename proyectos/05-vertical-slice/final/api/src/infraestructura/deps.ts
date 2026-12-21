import type { Evento } from '../dominio/eventos';
import type { Db } from './db';
import type { Distancias } from './distancias';
import type { Notificador } from './notificador';
import type { Reloj } from './reloj';

export interface Log { info(datos: object, mensaje: string): void; warn(datos: object, mensaje: string): void }

// #region deps
/** Lo que recibe cada handler. Las interfaces que quedan protegen de algo que no controlamos: el mapa, el aviso, la hora. */
export interface Deps {
  db: Db;
  distancias: Distancias;
  notificador: Notificador;
  reloj: Reloj;
  eventos: { publicar(evento: Evento, deps: Deps): Promise<void> };
  log: Log;
  /** Deja algo para cuando la transacción ya esté confirmada: un aviso no se puede deshacer. */
  despues(tarea: () => Promise<void>): void;
}
// #endregion deps
