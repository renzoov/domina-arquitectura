export interface Entregado { pedidoId: string; en: string }
type Respuesta = { ok: boolean; status: number };
type Guarda = Pick<Storage, 'getItem' | 'setItem'>;
/** Lo que se hizo sin señal. Se guarda en el teléfono antes de enviarlo, así que cerrar la app no lo pierde. */
export class ColaDeEntregas {
  constructor(private readonly guarda: Guarda, private readonly clave: string, private readonly enviar: (e: Entregado) => Promise<Respuesta>, private readonly alRechazar: (e: Entregado) => void) {}

  pendientes(): Entregado[] { return JSON.parse(this.guarda.getItem(this.clave) ?? '[]') as Entregado[]; }

  registrar(pedidoId: string, en = new Date()): void {
    if (!this.pendientes().some((e) => e.pedidoId === pedidoId)) this.escribir([...this.pendientes(), { pedidoId, en: en.toISOString() }]);
  }

  async vaciar(): Promise<void> {
    // Falta: enviarlas en orden, de a una, y quitar cada una cuando el servidor la reciba. Sin señal o con un fallo pasajero, se quedan
    // para la próxima. Un «no» definitivo se aparta y se avisa: no puede trabar a las demás. Y que dos vueltas no se encimen.
    void [this.enviar, this.alRechazar];
  }

  private escribir(lista: Entregado[]) { this.guarda.setItem(this.clave, JSON.stringify(lista)); }
}
