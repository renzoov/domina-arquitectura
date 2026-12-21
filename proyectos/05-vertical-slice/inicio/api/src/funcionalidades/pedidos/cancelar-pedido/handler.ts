import { z } from 'zod';
import { comando } from '../../../infraestructura/pipeline';
import { porEscribir } from '../../../infraestructura/por-escribir';
const esquema = z.object({ pedidoId: z.uuid(), clienteId: z.uuid() });

export const cancelarPedido = comando('cancelar-pedido', esquema, async (_p, _deps): Promise<void> => {
  // 1. Lee la fila del pedido, solo si es de este cliente. Si no está: PedidoNoEncontrado.
  // 2. Si ya estaba cancelado, no hagas nada: pulsó dos veces.
  // 3. Pedido.desde(fila).cancelar(): el dominio decide.
  // 4. Guarda el estado solo si la versión sigue siendo la que leíste. Si no: PedidoCambiado.
  // 5. Publica PedidoCancelado, y deja el aviso al restaurante para después de confirmar (deps.despues).
  porEscribir('cancelar-pedido');
});
