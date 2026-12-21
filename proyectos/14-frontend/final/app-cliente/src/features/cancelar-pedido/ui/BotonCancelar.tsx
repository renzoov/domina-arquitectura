import { useMutation, useQueryClient } from '@tanstack/react-query';
import { claveDelPedido } from '@/entities/pedido';
import { pedir } from '@/shared/api';
import { Aviso, Boton } from '@/shared/ui';

/** Quien lo muestra ya sabe si se puede: se lo dijo el servidor. Después de cancelar, la copia que hay quedó vieja. */
export function BotonCancelar({ pedidoId }: { pedidoId: string }) {
  const cache = useQueryClient();
  const cancelar = useMutation({ mutationFn: () => pedir<void>(`/pedidos/${pedidoId}/cancelar`, { metodo: 'POST' }), onSettled: () => cache.invalidateQueries({ queryKey: claveDelPedido(pedidoId) }) });
  return <><Boton variante="peligro" onClick={() => cancelar.mutate()} disabled={cancelar.isPending}>Cancelar pedido</Boton><Aviso error={cancelar.error} /></>;
}
