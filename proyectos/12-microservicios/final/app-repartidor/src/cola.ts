export interface Entregado { pedidoId: string; en: string }
type Respuesta = { ok: boolean; status: number };
type Guarda = Pick<Storage, 'getItem' | 'setItem'>;
const PASAJERO = [401, 408, 429];

// #region cola
/** Lo que se hizo sin señal. Se guarda en el teléfono antes de enviarlo, así que cerrar la app no lo pierde. */
export class ColaDeEntregas {
  private enviando = false;
  constructor(private readonly guarda: Guarda, private readonly clave: string, private readonly enviar: (e: Entregado) => Promise<Respuesta>, private readonly alRechazar: (e: Entregado) => void) {}

  pendientes(): Entregado[] { return JSON.parse(this.guarda.getItem(this.clave) ?? '[]') as Entregado[]; }

  registrar(pedidoId: string, en = new Date()): void {
    if (!this.pendientes().some((e) => e.pedidoId === pedidoId)) this.escribir([...this.pendientes(), { pedidoId, en: en.toISOString() }]);
  }

  /** En orden, de a una. Sin señal se queda todo como está, para la próxima. Un «no» definitivo se aparta: no puede trabar a las demás. */
  async vaciar(): Promise<void> {
    if (this.enviando) return;
    this.enviando = true;
    try {
      for (let e = this.pendientes()[0]; e; e = this.pendientes()[0]) {
        const r = await this.enviar(e).catch(() => null);
        if (!r || r.status >= 500 || PASAJERO.includes(r.status)) return;
        const { pedidoId } = e;
        this.escribir(this.pendientes().filter((x) => x.pedidoId !== pedidoId));
        if (!r.ok) this.alRechazar(e);
      }
    } finally { this.enviando = false; }
  }

  private escribir(lista: Entregado[]) { this.guarda.setItem(this.clave, JSON.stringify(lista)); }
}
// #endregion cola
