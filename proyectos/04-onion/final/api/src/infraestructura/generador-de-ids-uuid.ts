import { randomUUID } from 'node:crypto';
import type { GeneradorDeIds } from '@pedidos/nucleo';

export class GeneradorDeIdsUuid implements GeneradorDeIds {
  nuevo() { return randomUUID(); }
}
