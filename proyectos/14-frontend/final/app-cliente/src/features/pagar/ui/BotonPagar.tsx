import type { PedidoNuevo } from '@pedidos/contratos-app';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCarrito } from '@/entities/carrito';
import { pedir } from '@/shared/api';
import { irA } from '@/shared/lib';
import { Aviso, Boton, enDolares } from '@/shared/ui';

// #region pagar
/** Manda el total que la persona vio. Si el servidor calcula otro, no cobra: se vuelve a pedir el menú y ella decide. */
export function BotonPagar({ pedido }: { pedido: PedidoNuevo }) {
  const vaciar = useCarrito((s) => s.vaciar), cache = useQueryClient();
  const pagar = useMutation({
    mutationFn: () => pedir<{ id: string }>('/pedidos', { metodo: 'POST', cuerpo: pedido }),
    onSuccess: ({ id }) => { vaciar(); irA(`/pedidos/${id}`); },
    onError: () => cache.invalidateQueries({ queryKey: ['menu', pedido.restauranteId] }),
  });
  return <><Boton onClick={() => pagar.mutate()} disabled={pagar.isPending}>Pagar {enDolares(pedido.totalVistoCentavos)}</Boton><Aviso error={pagar.error} /></>;
}
// #endregion pagar
