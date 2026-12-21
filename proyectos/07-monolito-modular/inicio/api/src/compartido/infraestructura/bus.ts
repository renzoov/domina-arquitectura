import type { EventoDeIntegracion } from '@pedidos/contratos';
import type { Log } from './deps';

type Evento = EventoDeIntegracion;
type De<T extends Evento['tipo']> = Extract<Evento, { tipo: T }>;
export class Bus {
  private readonly subs = new Map<string, { modulo: string; m: (e: never) => Promise<void> }[]>();
  private readonly oyentes = new Set<(e: Evento) => void>();
  constructor(private readonly log: Log) {}

  al<T extends Evento['tipo']>(tipo: T, modulo: string, m: (e: De<T>) => Promise<void>) {
    this.subs.set(tipo, [...(this.subs.get(tipo) ?? []), { modulo, m }]);
  }

  /** Ejecuta todos los manejadores, y al final informa si alguno falló: uno no tumba a los otros. */
  async publicar(e: Evento): Promise<void> {
    // Falta: llamar a cada manejador de `this.subs`. Si uno falla, anótalo en el log (con el pedidoId y el módulo) y sigue con los demás.
    // Al final, si hubo fallos, lanza un AggregateError: el despachador tiene que saberlo.
    for (const oyente of this.oyentes) oyente(e);
  }

  /** Para mirar lo que pasa, sin participar: el panel en vivo. Devuelve la función que deja de escuchar. */
  alTodos(oyente: (e: Evento) => void): () => void {
    this.oyentes.add(oyente);
    return () => { this.oyentes.delete(oyente); };
  }
}
