// #region raiz-de-agregado
/** Un agregado anota lo que le pasó. No sabe quién va a reaccionar. */
export abstract class RaizDeAgregado<E> {
  private pendientes: E[] = [];
  protected registrar(e: E) { this.pendientes.push(e); }
  extraerEventos(): E[] { const e = this.pendientes; this.pendientes = []; return e; }
}
// #endregion raiz-de-agregado
