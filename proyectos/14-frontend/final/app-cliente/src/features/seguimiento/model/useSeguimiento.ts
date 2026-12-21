import type { PantallaSeguimiento } from '@pedidos/contratos-app';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { claveDelPedido } from '@/entities/pedido';
import { pedir } from '@/shared/api';

// #region use-seguimiento
/** Pide cómo está ahora, y después escucha los cambios. Los dos escriben en la misma copia. */
export function useSeguimiento(pedidoId: string) {
  const cache = useQueryClient(), [enVivo, setEnVivo] = useState(true);
  const consulta = useQuery({ queryKey: claveDelPedido(pedidoId), queryFn: () => pedir<PantallaSeguimiento>(`/pantallas/seguimiento/${pedidoId}`), retry: false });
  const existe = consulta.isSuccess;
  useEffect(() => {
    if (!existe) return;
    const es = new EventSource(`/bff/pantallas/seguimiento/${pedidoId}/eventos`);
    es.onopen = () => setEnVivo(true);
    es.onmessage = (m) => cache.setQueryData(claveDelPedido(pedidoId), JSON.parse(m.data) as PantallaSeguimiento);
    es.onerror = () => setEnVivo(false);                          // se reconecta solo; mientras tanto, se avisa
    return () => es.close();
  }, [pedidoId, existe, cache]);
  return { pedido: consulta.data, error: consulta.error, enVivo };
}
// #endregion use-seguimiento
