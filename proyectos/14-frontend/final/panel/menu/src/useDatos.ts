import { useCallback, useEffect, useState } from 'react';

/** Pide la lista al abrir y cada dos segundos. Cada parte tiene la suya: copiar quince líneas acopla menos que compartirlas. */
export function useDatos<T>(url: string) {
  const [datos, setDatos] = useState<T>(), [error, setError] = useState('');
  const recargar = useCallback(async () => {
    try { const r = await fetch(url); if (!r.ok) throw new Error(); setDatos(await r.json() as T); setError(''); }
    catch { setError('No se pudo actualizar. Reintentando…'); }
  }, [url]);
  useEffect(() => { void recargar(); const id = setInterval(recargar, 2_000); return () => clearInterval(id); }, [recargar]);
  const hacer = async (ruta: string, cuerpo?: unknown, metodo = 'POST') => {
    const r = await fetch(ruta, { method: metodo, headers: { 'content-type': 'application/json' }, body: cuerpo ? JSON.stringify(cuerpo) : undefined }).catch(() => null);
    if (!r?.ok) setError((await r?.json().catch(() => null) as { mensaje?: string } | null)?.mensaje ?? 'No se pudo. Inténtalo de nuevo');
    await recargar();
    return !!r?.ok;
  };
  return { datos, error, hacer, recargar };
}
