import { EventEmitter } from 'node:events';
import type { MemoriaCompartida } from './memoria';
/** El cambio lo descubre una copia, y quien lo está mirando puede estar conectado a otra. Pasa por la memoria compartida y llega a todas. */
export class Avisos {
  private readonly locales = new EventEmitter().setMaxListeners(0);
  constructor(private readonly memoria: MemoriaCompartida) {
    // Falta: escuchar lo que publican todas las copias, y contárselo a los de esta.
  }

  avisar(tema: string, fila: unknown): void {
    // Falta: hoy solo se enteran los que están conectados a esta copia. ¿Y si la memoria compartida no está?
    void this.memoria;
    this.locales.emit(tema, fila);
  }

  /** Devuelve la función que deja de escuchar. */
  al<Fila>(tema: string, oyente: (fila: Fila) => void): () => void {
    this.locales.on(tema, oyente);
    return () => { this.locales.off(tema, oyente); };
  }
}
