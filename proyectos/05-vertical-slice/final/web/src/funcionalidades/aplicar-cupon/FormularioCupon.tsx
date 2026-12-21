import { useState } from 'react';
import { useAplicarCupon } from './useAplicarCupon';

export function FormularioCupon({ pedidoId, alAplicar }: { pedidoId: string; alAplicar: () => void }) {
  const { aplicar, error } = useAplicarCupon(pedidoId, alAplicar);
  const [codigo, setCodigo] = useState('');
  return (
    <form onSubmit={(e) => { e.preventDefault(); void aplicar(codigo); }}>
      <label>¿Tienes un cupón? <input value={codigo} onChange={(e) => setCodigo(e.target.value)} maxLength={20} size={10} required /></label> <button>Aplicar</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
