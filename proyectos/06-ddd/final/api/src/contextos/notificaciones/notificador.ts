// #region notificador
/** Un subdominio genérico: no se construye, se contrata. Esto es todo lo que el sistema sabe de quien envía. */
export interface Notificador { avisar(destinatario: { cliente: string } | { restaurante: string }, mensaje: string): Promise<void> }

/** Por consola. Para enviar correos de verdad, escribe otro con la misma función. */
export const notificadorPorConsola: Notificador = {
  async avisar(destinatario, mensaje) { console.log(`[aviso] ${JSON.stringify(destinatario)}: ${mensaje}`); },
};
// #endregion notificador
