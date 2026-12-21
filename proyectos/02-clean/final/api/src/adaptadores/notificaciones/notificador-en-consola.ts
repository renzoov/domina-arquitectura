import type { Notificador } from '../../aplicacion/puertos';

// #region notificador-en-consola
/** Por ahora el aviso al restaurante se escribe en la consola. Un SMS o un correo sería otro adaptador del mismo puerto. */
export class NotificadorEnConsola implements Notificador {
  async avisarRestaurante(restauranteId: string, mensaje: string) {
    console.log(`[aviso al restaurante ${restauranteId}] ${mensaje}`);
  }
}
// #endregion notificador-en-consola
