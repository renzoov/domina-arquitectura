import { useCallback, useEffect, useRef, useState } from 'react';

/** Carga algo al abrir la pantalla y lo vuelve a pedir cada tantos segundos: lo que hace un contexto tarda un momento en verse en otro. */
export function useLectura<T>(pedir: () => Promise<T>, cadaSegundos?: number) {
  const [estado, setEstado] = useState<{ datos?: T; error?: string }>({});
  const ultimo = useRef(pedir);
  ultimo.current = pedir;

  const recargar = useCallback(async () => {
    const nuevo = await ultimo.current().then((datos) => ({ datos, error: undefined }), (e: Error) => ({ error: e.message }));
    setEstado((antes) => ({ ...antes, ...nuevo }));
  }, []);
  useEffect(() => {
    void recargar();
    if (!cadaSegundos) return;
    const id = setInterval(recargar, cadaSegundos * 1000);
    return () => clearInterval(id);
  }, [recargar, cadaSegundos]);
  return { ...estado, recargar };
}
