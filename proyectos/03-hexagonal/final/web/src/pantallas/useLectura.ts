import { useEffect, useState } from 'react';

/** Carga algo al abrir la pantalla: los datos, o el mensaje de error. */
export function useLectura<T>(leer: () => Promise<T>, clave: string) {
  const [estado, setEstado] = useState<{ datos?: T; error?: string }>({});
  useEffect(() => {
    let vivo = true;
    setEstado({});
    leer().then(
      (datos) => vivo && setEstado({ datos }),
      (e: Error) => vivo && setEstado({ error: e.message }),
    );
    return () => { vivo = false; };
  }, [clave]);
  return estado;
}
