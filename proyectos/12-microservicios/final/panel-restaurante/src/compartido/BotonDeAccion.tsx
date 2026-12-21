import { useState } from 'react';

/** Hace algo contra la API y muestra por qué no se pudo, si no se pudo. */
export function BotonDeAccion({ hacer, despues, children, className }: { hacer: () => Promise<unknown>; despues: () => void; children: React.ReactNode; className?: string }) {
  const [error, setError] = useState<string>();
  const [ocupado, setOcupado] = useState(false);
  const alPulsar = async () => {
    setOcupado(true);
    setError(await hacer().then(() => undefined, (e: Error) => e.message));
    setOcupado(false);
    despues();
  };
  return <>
    <button className={className} disabled={ocupado} onClick={alPulsar}>{children}</button>
    {error && <p role="alert">{error}</p>}
  </>;
}
