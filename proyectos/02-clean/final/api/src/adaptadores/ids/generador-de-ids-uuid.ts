import { randomUUID } from 'node:crypto';
import type { GeneradorDeIds } from '../../aplicacion/puertos';

export class GeneradorDeIdsUuid implements GeneradorDeIds {
  nuevo() { return randomUUID(); }
}
