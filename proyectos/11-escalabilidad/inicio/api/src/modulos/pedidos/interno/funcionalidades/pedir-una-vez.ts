import type { z } from 'zod';
import type { DepsPedidos } from '../deps';
import { realizarPedido, type cuerpoRealizar } from './realizar-pedido';
/** La app no recibió respuesta y vuelve a preguntar con la misma clave. Si ya se hizo, se contesta lo mismo que la primera vez. */
export async function pedirUnaVez(_clave: string, clienteId: string, cuerpo: z.input<typeof cuerpoRealizar>, deps: DepsPedidos) {
  // Falta: buscar la clave en `intenciones`. Si ya está, contestar lo mismo; si se usó para otra cosa, `ClaveConOtroPedido`.
  // Al realizar el pedido, pasa `intencion: { clave, huella }`: el repositorio la guarda en la misma transacción, y si dos llegaron a la vez
  // lanza `IntencionRepetida`. La huella es un resumen de lo que se pidió (sha256).
  return realizarPedido({ ...cuerpo, clienteId }, deps);
}
