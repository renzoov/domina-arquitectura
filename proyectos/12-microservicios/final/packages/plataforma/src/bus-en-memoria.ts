import type { EventoDeIntegracion } from '@pedidos/contratos';
import { ConSuscripciones, esComando, type Bus, type Sobre } from './bus';

// #region bus-en-memoria
/** Reparte dentro del proceso, en el momento. Para las pruebas, y para levantar todo sin instalar un broker. */
export class BusEnMemoria extends ConSuscripciones implements Bus {
  private readonly oyentes = new Set<(e: EventoDeIntegracion) => void>();

  /** Uno que falla no tumba a los otros. Al final se informa, para que el relé vuelva a intentarlo. */
  async publicar(sobre: Sobre): Promise<void> {
    const errores: unknown[] = [];
    for (const modulo of this.modulos.keys()) await this.entregar(modulo, sobre).catch((e) => errores.push(e));
    if (errores.length > 0) throw new AggregateError(errores, `fallaron manejadores de ${sobre.mensaje.tipo}`);
    const { mensaje } = sobre;
    if (!esComando(mensaje.tipo)) for (const oyente of this.oyentes) oyente(mensaje as EventoDeIntegracion);
  }

  alTodos(oyente: (e: EventoDeIntegracion) => void) {
    this.oyentes.add(oyente);
    return () => { this.oyentes.delete(oyente); };
  }
}
// #endregion bus-en-memoria
