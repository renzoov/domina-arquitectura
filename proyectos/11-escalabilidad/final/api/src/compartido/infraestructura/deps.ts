import type { Avisos } from './avisos';
import type { Bus } from './bus';
import type { BaseDeDatos } from './db';
import type { MemoriaCompartida } from './memoria';
import type { Metricas } from './metricas';
import type { Reloj } from './reloj';

export interface Log { info(datos: object, mensaje: string): void; error(datos: object, mensaje: string): void }
/** Lo que reciben todos los módulos. Cada uno le suma lo suyo. */
export interface Deps {
  db: BaseDeDatos;
  /** Una copia de la base que solo se lee. Puede no haber. */
  replica?: BaseDeDatos;
  bus: Bus; memoria: MemoriaCompartida; avisos: Avisos; metricas: Metricas; reloj: Reloj; log: Log;
}
