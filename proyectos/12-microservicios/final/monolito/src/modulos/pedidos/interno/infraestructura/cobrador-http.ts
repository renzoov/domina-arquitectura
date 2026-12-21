import type { Log } from '@pedidos/plataforma/deps';
import { presentarse } from '@pedidos/plataforma/identidad';
import { conInterruptor, conMamparo, reintentar, type Umbral } from '@pedidos/plataforma/reintentar';
import { z } from 'zod';
import { PagosNoDisponible, type Cobrador } from '../puertos/cobrador';

export type Pedir = (url: string, opciones: RequestInit) => Promise<Response>;
export interface Opciones { url: string; clave: string; log: Log; pedir?: Pedir; umbral?: Umbral }

const Aceptado = z.object({ pagoId: z.uuid() });               // solo lo que se usa de la respuesta

// #region cobrador-http
/** De fuera hacia dentro: un máximo de llamadas a la vez, un interruptor, y dos intentos con límite de tiempo. */
export function cobradorHttp({ url, clave, log, pedir = fetch, umbral }: Opciones): Cobrador {
  const intentar = async (cobro: { pedidoId: string; montoCentavos: number }, senal: AbortSignal) => {
    const r = await pedir(`${url}/interno/v1/cobros`, {
      method: 'POST', signal: senal, body: JSON.stringify(cobro),
      headers: { 'content-type': 'application/json', authorization: `Bearer ${await presentarse('pedidos', 'pagos', clave)}` },
    });
    if (r.status >= 500) throw new Error(`Pagos contestó ${r.status}`);
    return { estado: r.status, cuerpo: await r.json() as unknown };
  };
  // Repetir es seguro porque Pagos reconoce el pedido: no hay dos cobros en marcha para el mismo
  const llamar = conMamparo(20, conInterruptor('pagos', (c: { pedidoId: string; montoCentavos: number }) => reintentar((senal) => intentar(c, senal), { limiteMs: 1_000 }), log, umbral));
  return {
    async cobrar({ pedidoId, montoCentavos }) {
      const { estado, cuerpo } = await llamar({ pedidoId, montoCentavos }).catch((e: unknown) => {
        log.error({ correlacion: pedidoId, error: String(e) }, 'Pagos no contesta');
        throw new PagosNoDisponible();
      });
      if (estado !== 202) throw new Error(`Pagos no aceptó la petición (${estado}): ${JSON.stringify(cuerpo)}`);       // es un error nuestro: repetir no ayuda
      return Aceptado.parse(cuerpo);
    },
  };
}
// #endregion cobrador-http
