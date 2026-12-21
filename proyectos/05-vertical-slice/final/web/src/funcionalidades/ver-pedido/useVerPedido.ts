import { useEffect } from 'react';
import { api, leer } from '../../compartido/api';
import { useLectura } from '../../compartido/useLectura';

/** El pedido, y lo vuelve a pedir cada 15 segundos hasta que ya no va a cambiar. */
export function useVerPedido(pedidoId: string) {
  const { datos: pedido, error, recargar } = useLectura(() => leer(api.pedidos[':id'].$get({ param: { id: pedidoId } })), pedidoId);
  const terminado = pedido?.estado === 'entregado' || pedido?.estado === 'cancelado';
  useEffect(() => {
    if (terminado) return;
    const id = setInterval(recargar, 15_000);
    return () => clearInterval(id);
  }, [terminado, recargar]);
  return { pedido, error, recargar };
}
