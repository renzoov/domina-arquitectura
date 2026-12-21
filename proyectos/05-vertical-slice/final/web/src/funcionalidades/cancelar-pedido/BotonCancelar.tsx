import { useState } from 'react';
import { api, leer } from '../../compartido/api';

export function BotonCancelar({ pedidoId, alCancelar }: { pedidoId: string; alCancelar: () => void }) {
  const [error, setError] = useState<string>();
  const cancelar = () => leer(api.pedidos[':id'].$delete({ param: { id: pedidoId } })).then(alCancelar, (e: Error) => { setError(e.message); alCancelar(); });
  return (
    <>
      <p><button onClick={cancelar}>Cancelar pedido</button></p>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
