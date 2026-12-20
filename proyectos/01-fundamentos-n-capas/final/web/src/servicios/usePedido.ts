import { puedeCancelarse, type PedidoDto } from '@pedidos/compartido';
import { useEffect, useState } from 'react';
import * as api from '../api/pedidos';

// #region use-pedido
const TERMINADOS = ['entregado', 'cancelado'];

export function usePedido(id: string) {
  const [pedido, setPedido] = useState<PedidoDto>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    let activo = true;
    let temporizador: ReturnType<typeof setTimeout> | undefined;
    const cargar = async () => {
      let terminado = false;
      try {
        const p = await api.verPedido(id);
        if (!activo) return;
        setPedido(p);
        setError(undefined);
        terminado = TERMINADOS.includes(p.estado);
      } catch (e) {
        if (!activo) return;
        setError((e as Error).message);            // se muestra, y se vuelve a intentar
      }
      if (!terminado) temporizador = setTimeout(cargar, 10_000);
    };
    void cargar();
    return () => { activo = false; clearTimeout(temporizador); };
  }, [id]);

  const cancelar = () => api.cancelarPedido(id).then(setPedido, (e: Error) => setError(e.message));
  return { pedido, error, cancelar, puedeCancelar: pedido ? puedeCancelarse(pedido) : false };
}
// #endregion use-pedido
