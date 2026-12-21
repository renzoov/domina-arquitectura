import type { EventoDeIntegracion } from '@pedidos/contratos';
import type { Log } from './deps';

type Evento = EventoDeIntegracion;
type De<T extends Evento['tipo']> = Extract<Evento, { tipo: T }>;

// #region bus
export class Bus {
  private readonly subs = new Map<string, { modulo: string; m: (e: never) => Promise<void> }[]>();
  private readonly oyentes = new Set<(e: Evento) => void>();
  constructor(private readonly log: Log) {}

  al<T extends Evento['tipo']>(tipo: T, modulo: string, m: (e: De<T>) => Promise<void>) {
    this.subs.set(tipo, [...(this.subs.get(tipo) ?? []), { modulo, m }]);
  }

  /** Ejecuta todos los manejadores, y al final informa si alguno falló: uno no tumba a los otros. */
  async publicar(e: Evento): Promise<void> {
    const errores: unknown[] = [];
    for (const { modulo, m } of this.subs.get(e.tipo) ?? []) {
      try { await m(e as never); }
      catch (err) { this.log.error({ error: String(err), evento: e.tipo, pedidoId: e.pedidoId, modulo }, 'falló un manejador'); errores.push(err); }
    }
    if (errores.length > 0) throw new AggregateError(errores, `fallaron manejadores de ${e.tipo}`);
    for (const oyente of this.oyentes) oyente(e);
  }

  /** Para mirar lo que pasa, sin participar: el panel en vivo. Devuelve la función que deja de escuchar. */
  alTodos(oyente: (e: Evento) => void): () => void {
    this.oyentes.add(oyente);
    return () => { this.oyentes.delete(oyente); };
  }
}
// #endregion bus
