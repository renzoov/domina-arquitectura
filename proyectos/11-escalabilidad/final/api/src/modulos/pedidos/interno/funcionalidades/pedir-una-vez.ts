import { createHash } from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import type { z } from 'zod';
import type { DepsPedidos } from '../deps';
import { ClaveConOtroPedido, IntencionRepetida } from '../dominio/errores';
import { intenciones } from '../infraestructura/esquema';
import { realizarPedido, type cuerpoRealizar } from './realizar-pedido';

// #region una-vez
/** La app no recibió respuesta y vuelve a preguntar con la misma clave. Si ya se hizo, se contesta lo mismo que la primera vez. */
export async function pedirUnaVez(clave: string, clienteId: string, cuerpo: z.input<typeof cuerpoRealizar>, deps: DepsPedidos) {
  const huella = createHash('sha256').update(JSON.stringify(cuerpo)).digest('hex');
  const anterior = async () => {
    const [f] = await deps.db.select().from(intenciones).where(and(eq(intenciones.clienteId, clienteId), eq(intenciones.clave, clave)));
    if (f && f.huella !== huella) throw new ClaveConOtroPedido();        // la misma clave, para pedir otra cosa: es un error de la app
    return f && { pedidoId: f.pedidoId, totalCentavos: f.totalCentavos };
  };
  const yaHecho = await anterior();
  if (yaHecho) return yaHecho;
  try { return await realizarPedido({ ...cuerpo, clienteId, intencion: { clave, huella } }, deps); }
  catch (e) {
    if (!(e instanceof IntencionRepetida)) throw e;                      // llegaron las dos a la vez, y ganó la otra
    return (await anterior())!;
  }
}
// #endregion una-vez
