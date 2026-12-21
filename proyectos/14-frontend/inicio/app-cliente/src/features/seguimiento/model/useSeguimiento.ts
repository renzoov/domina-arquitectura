import type { PantallaSeguimiento } from '@pedidos/contratos-app';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { claveDelPedido } from '@/entities/pedido';
import { pedir } from '@/shared/api';
/** Pide cómo está ahora, y después escucha los cambios. Los dos escriben en la misma copia. */
export function useSeguimiento(pedidoId: string) {
  const cache = useQueryClient(), [enVivo, setEnVivo] = useState(true);
  const consulta = useQuery({ queryKey: claveDelPedido(pedidoId), queryFn: () => pedir<PantallaSeguimiento>(`/pantallas/seguimiento/${pedidoId}`), retry: false });
  useEffect(() => {
    // Falta: cuando el pedido exista, abrir un EventSource a /bff/pantallas/seguimiento/<id>/eventos. Lo que llega va a la misma copia
    // (cache.setQueryData). Si se corta, `enVivo` es false. Y al salir, o al cambiar de pedido, se cierra.
    void [cache, setEnVivo];
  }, [pedidoId, cache]);
  return { pedido: consulta.data, error: consulta.error, enVivo };
}
