import { useCallback, useEffect, useRef, useState } from 'react';

/** Carga algo al abrir la pantalla. `recargar` lo vuelve a pedir sin borrar lo que ya se ve. */
export function useLectura<T>(pedir: () => Promise<T>, clave: string) {
  const [estado, setEstado] = useState<{ clave: string; datos?: T; error?: string }>({ clave });
  const ultima = useRef({ pedir, clave });
  ultima.current = { pedir, clave };

  const recargar = useCallback(async () => {
    const { pedir, clave } = ultima.current;
    const nuevo = await pedir().then((datos) => ({ datos, error: undefined }), (e: Error) => ({ error: e.message }));
    setEstado((antes) => ultima.current.clave === clave ? { ...(antes.clave === clave ? antes : {}), ...nuevo, clave } : antes);
  }, []);
  useEffect(() => { void recargar(); }, [clave, recargar]);
  return { ...(estado.clave === clave ? estado : { datos: undefined, error: undefined }), recargar };
}
