import { z } from 'zod';
import { comando } from '../../../infraestructura/pipeline';
import { porEscribir } from '../../../infraestructura/por-escribir';
export const cuerpoCupon = z.object({ codigo: z.string().trim().toUpperCase().min(1).max(20) });
const esquema = cuerpoCupon.extend({ pedidoId: z.uuid(), clienteId: z.uuid() });

export const aplicarCupon = comando('aplicar-cupon', esquema, async (_p, _deps): Promise<{ totalCentavos: number }> => {
  // 1. Carga el pedido del cliente y el cupón (datos.ts). Si falta uno: PedidoNoEncontrado o CuponRechazado('no_existe').
  // 2. ValidadorDeCupones dice si aplica. Si no: CuponRechazado con su motivo.
  // 3. pedido.aplicarDescuento: el pedido revisa si todavía se puede cambiar.
  // 4. Guarda los totales y registra el uso. El pipeline ya abrió la transacción.
  return porEscribir('aplicar-cupon');
});
