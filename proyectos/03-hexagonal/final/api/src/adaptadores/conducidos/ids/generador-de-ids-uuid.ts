import { randomUUID } from 'node:crypto';
import type { GeneradorDeIds } from '../../../aplicacion/puertos/salida/generador-de-ids';

export class GeneradorDeIdsUuid implements GeneradorDeIds {
  nuevo() { return randomUUID(); }
}
