import { eq } from 'drizzle-orm';
import type { PedidoCancelado } from '../../../dominio/eventos';
import type { Deps } from '../../../infraestructura/deps';
import { usosDeCupon } from '../../../infraestructura/esquema';

// #region reaccion
/** Si el pedido se cancela, el cliente recupera su cupón. Quien cancela no sabe que esto existe. */
export const alCancelar = async (e: PedidoCancelado, { db }: Deps) => {
  await db.delete(usosDeCupon).where(eq(usosDeCupon.pedidoId, e.pedidoId));
};
// #endregion reaccion
