import type { BaseDeDatos } from '@pedidos/plataforma/db';
import type { Deps as DepsComunes } from '@pedidos/plataforma/deps';
import type { Avisos } from './avisos';
import type { MemoriaCompartida } from './memoria';
import type { Metricas } from './metricas';

export type { Log } from '@pedidos/plataforma/deps';
/** Lo que reciben todos los módulos. Cada uno le suma lo suyo. */
export interface Deps extends DepsComunes {
  /** Una copia de la base que solo se lee. Puede no haber. */
  replica?: BaseDeDatos;
  memoria: MemoriaCompartida; avisos: Avisos; metricas: Metricas;
}
