import { useState } from 'react';
import { porEscribir } from '../../compartido/por-escribir';
export function useAplicarCupon(_pedidoId: string, _alAplicar: () => void) {
  const [error, setError] = useState<string>();

  async function aplicar(_codigo: string) {
    setError(undefined);
    try {
      // Manda el código a POST /pedidos/:id/cupon con el cliente de Hono, y avisa que el pedido cambió.
      porEscribir('aplicar el cupón');
    } catch (e) {
      setError((e as Error).message);    // el motivo lo explica la API
    }
  }
  return { aplicar, error };
}
