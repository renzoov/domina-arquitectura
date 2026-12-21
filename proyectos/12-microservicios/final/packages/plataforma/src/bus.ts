import { DESTINO, type EventoDeIntegracion, type Mensaje } from '@pedidos/contratos';
import { alProcesar } from './contexto';
import type { Log } from '@pedidos/plataforma/deps';

type De<T extends Mensaje['tipo']> = Extract<Mensaje, { tipo: T }>;

// #region sobre
/** Lo que permite manejar un mensaje sin abrirlo. Es igual para todos. */
export interface Sobre {
  id: string;                    // «pedidos:27»: nace con el mensaje y no cambia si se envía otra vez. Con él se descartan los repetidos
  correlacion: string;           // a qué proceso pertenece: el pedido
  causa: string | null;          // el id del mensaje que lo provocó
  profundidad: number;           // cuántas causas tiene detrás
  mensaje: Mensaje;
}
// #endregion sobre

// #region bus
export interface Bus {
  al<T extends Mensaje['tipo']>(tipo: T, modulo: string, manejar: (m: De<T>, sobre: Sobre) => Promise<void>): void;
  publicar(sobre: Sobre): Promise<void>;
  /** Para mirar los eventos que pasan, sin participar. Devuelve la función que deja de escuchar. */
  alTodos(oyente: (e: EventoDeIntegracion) => void): () => void;
}
// #endregion bus

export const esComando = (tipo: Mensaje['tipo']): tipo is keyof typeof DESTINO => tipo in DESTINO;
type Manejar = (m: never, sobre: Sobre) => Promise<void>;

/** Quién escucha qué. Es igual para los dos buses; lo que cambia es el camino que recorre el mensaje. */
export abstract class ConSuscripciones {
  /** módulo → tipo → manejadores */
  protected readonly modulos = new Map<string, Map<string, Manejar[]>>();
  constructor(protected readonly log: Log) {}

  al<T extends Mensaje['tipo']>(tipo: T, modulo: string, manejar: (m: De<T>, sobre: Sobre) => Promise<void>) {
    if (esComando(tipo) && DESTINO[tipo] !== modulo) throw new Error(`${tipo} es para ${DESTINO[tipo]}, no para ${modulo}`);
    const suyos = this.modulos.get(modulo) ?? new Map<string, Manejar[]>();
    this.modulos.set(modulo, suyos.set(tipo, [...(suyos.get(tipo) ?? []), manejar as Manejar]));
  }

  protected async entregar(modulo: string, sobre: Sobre): Promise<void> {
    const { id, correlacion, mensaje } = sobre;
    try {
      for (const manejar of this.modulos.get(modulo)?.get(mensaje.tipo) ?? []) await alProcesar(sobre, () => manejar(mensaje as never, sobre));
    } catch (e) {
      this.log.error({ error: String(e), mensaje: mensaje.tipo, id, correlacion, modulo }, 'falló un manejador');
      throw e;
    }
  }
}
