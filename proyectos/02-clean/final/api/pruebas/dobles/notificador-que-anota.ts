import type { Notificador } from '../../src/aplicacion/puertos';

// #region notificador-que-anota
export class NotificadorQueAnota implements Notificador {
  readonly enviados: { restauranteId: string; mensaje: string }[] = [];
  async avisarRestaurante(restauranteId: string, mensaje: string) { this.enviados.push({ restauranteId, mensaje }); }
}
// #endregion notificador-que-anota
