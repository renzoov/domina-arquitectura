import type { EstadoDelPedido } from '@pedidos/compartido';
import { useCallback, useEffect, useState } from 'react';
import type { EstadoParaMostrar } from '../../../nucleo/interfaces';
import { useCasos } from '../pantallas/contexto';
import { presentarSeguimiento } from './presentar-seguimiento';

// #region use-seguimiento
const TERMINADOS: EstadoDelPedido[] = ['entregado', 'cancelado'];

export function useSeguimiento(pedidoId: string) {
  const { seguirPedido, cancelarPedido } = useCasos();
  const [estado, setEstado] = useState<EstadoParaMostrar | null>(null);
  const [error, setError] = useState<string>();

  const consultar = useCallback(async () => {
    try {
      const e = await seguirPedido.ejecutar(pedidoId);
      setEstado(e);
      setError(undefined);
      return TERMINADOS.includes(e.estado);
    } catch (e) {
      setError((e as Error).message);              // se muestra, y se vuelve a intentar
      return false;
    }
  }, [pedidoId, seguirPedido]);

  useEffect(() => {
    let vivo = true;
    let id: ReturnType<typeof setTimeout> | undefined;
    const ciclo = async () => {
      const terminado = await consultar();
      if (vivo && !terminado) id = setTimeout(ciclo, 15_000);   // ya no va a cambiar: deja de preguntar
    };
    void ciclo();
    return () => { vivo = false; clearTimeout(id); };
  }, [consultar]);

  return {
    vista: estado ? presentarSeguimiento(estado) : null,
    error,
    cancelar: () => cancelarPedido.ejecutar(pedidoId).then(consultar, (e: Error) => setError(e.message)),
  };
}
// #endregion use-seguimiento
