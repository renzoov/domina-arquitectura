import type { Log } from '@pedidos/plataforma/deps';
import type { Umbral } from '@pedidos/plataforma/reintentar';
import { PagosNoDisponible, type Cobrador } from '../puertos/cobrador';

export type Pedir = (url: string, opciones: RequestInit) => Promise<Response>;
export interface Opciones { url: string; clave: string; log: Log; pedir?: Pedir; umbral?: Umbral }

export function cobradorHttp(_opciones: Opciones): Cobrador {
  return {
    async cobrar() {
      // Falta: `POST {url}/interno/v1/cobros` con el pase de `presentarse`. Un intento no puede esperar para siempre, un 5xx se reintenta, y
      // si Pagos sigue mal hay que dejar de llamarlo por un rato. Al final, `PagosNoDisponible`: el cliente tiene que saber qué pasó.
      throw new PagosNoDisponible();
    },
  };
}
