import { useState } from 'react';
import { api, leer } from '../../compartido/api';

export function FormularioCupon({ pedidoId, alAplicar }: { pedidoId: string; alAplicar: () => void }) {
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState<string>();
  const aplicar = () => leer(api.pedidos[':id'].cupon.$post({ param: { id: pedidoId }, json: { codigo } })).then(alAplicar, (e: Error) => setError(e.message));
  return (
    <form onSubmit={(e) => { e.preventDefault(); setError(undefined); void aplicar(); }}>
      <label>¿Tienes un cupón? <input value={codigo} onChange={(e) => setCodigo(e.target.value)} maxLength={20} size={10} required /></label> <button>Aplicar</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
