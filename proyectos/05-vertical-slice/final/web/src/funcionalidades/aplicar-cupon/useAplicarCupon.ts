import { useState } from 'react';
import { api, leer } from '../../compartido/api';

// #region use-aplicar-cupon
export function useAplicarCupon(pedidoId: string, alAplicar: () => void) {
  const [error, setError] = useState<string>();

  async function aplicar(codigo: string) {
    setError(undefined);
    try {
      await leer(api.pedidos[':id'].cupon.$post({ param: { id: pedidoId }, json: { codigo } }));
      alAplicar();                       // no sabe qué hay en la pantalla: solo avisa que el pedido cambió
    } catch (e) {
      setError((e as Error).message);    // el motivo lo explica la API
    }
  }
  return { aplicar, error };
}
// #endregion use-aplicar-cupon
