import { EventEmitter } from 'node:events';
import type { MemoriaCompartida } from './memoria';

// #region avisos
/** El cambio lo descubre una copia, y quien lo está mirando puede estar conectado a otra. Pasa por la memoria compartida y llega a todas. */
export class Avisos {
  private readonly locales = new EventEmitter().setMaxListeners(0);
  constructor(private readonly memoria: MemoriaCompartida) {
    memoria.escuchar((texto) => { const { tema, fila } = JSON.parse(texto) as { tema: string; fila: unknown }; this.locales.emit(tema, fila); });
  }

  /** Sin memoria compartida, al menos se enteran los de esta copia. Los demás lo verán en la próxima lectura. */
  avisar(tema: string, fila: unknown): void {
    this.memoria.publicar(JSON.stringify({ tema, fila })).catch(() => this.locales.emit(tema, fila));
  }

  /** Devuelve la función que deja de escuchar. */
  al<Fila>(tema: string, oyente: (fila: Fila) => void): () => void {
    this.locales.on(tema, oyente);
    return () => { this.locales.off(tema, oyente); };
  }
}
// #endregion avisos
