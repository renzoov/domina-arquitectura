import type { Log } from '@pedidos/plataforma/deps';
import { conInterruptor, conMamparo, reintentar } from '@pedidos/plataforma/reintentar';
import { z } from 'zod';

export type Pedir = (url: string, opciones: RequestInit) => Promise<Response>;

// Solo lo que muestra la pantalla. Si un servicio agrega un campo o quita otro que no está aquí, esto sigue funcionando.
const Pedido = z.object({ restaurante: z.string(), platos: z.array(z.string()), totalCentavos: z.number(), pago: z.string(), cierre: z.string().nullable(), pasos: z.array(z.object({ nombre: z.string(), en: z.string() })) });
const Pago = z.object({ estado: z.string(), pasos: z.array(z.object({ saldoCentavos: z.number() })) }).transform((p) => ({ estado: p.estado, saldoCentavos: p.pasos.at(-1)?.saldoCentavos ?? 0 }));
const Entrega = z.object({ repartidor: z.string().nullable(), completadaEn: z.string().nullable() });

// #region partes
/** Cada servicio tiene su propio máximo de llamadas y su propio interruptor: que uno esté mal no gasta los lugares de los otros. */
export function crearPartes(urls: { pedidos: string; pagos: string; reparto: string }, log: Log, pedir: Pedir = fetch) {
  const de = <E extends z.ZodType>(nombre: string, ruta: (id: string) => string, forma: E) => {
    const preguntar = async (id: string, agente: string): Promise<z.output<E> | null> => {
      const r = await pedir(ruta(id), { headers: { 'x-agente': agente }, signal: AbortSignal.timeout(800) });
      if (r.status === 404) return null;                                 // contestó: no hay. No es una falla
      if (!r.ok) throw new Error(`${nombre} contestó ${r.status}`);
      return forma.parse(await r.json());
    };
    return conMamparo(20, conInterruptor(nombre, (id: string, agente: string) => reintentar(() => preguntar(id, agente)), log));
  };
  return {
    pedido: de('pedidos', (id) => `${urls.pedidos}/api/seguimiento/${id}/soporte`, Pedido),
    pago: de('pagos', (id) => `${urls.pagos}/api/pagos/${id}/historia`, Pago),
    entrega: de('reparto', (id) => `${urls.reparto}/api/reparto/entregas/${id}`, Entrega),
  };
}
// #endregion partes
export type Partes = ReturnType<typeof crearPartes>;
