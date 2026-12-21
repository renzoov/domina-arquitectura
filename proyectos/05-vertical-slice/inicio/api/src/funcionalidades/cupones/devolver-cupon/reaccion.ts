import type { PedidoCancelado } from '../../../dominio/eventos';
import type { Deps } from '../../../infraestructura/deps';
/** Si el pedido se cancela, el cliente recupera su cupón. Quien cancela no sabe que esto existe. */
export const alCancelar = async (_e: PedidoCancelado, _deps: Deps) => {
  // Falta: borrar el uso del cupón de ese pedido. Usa la base de las deps: es la misma transacción que cancela.
};
