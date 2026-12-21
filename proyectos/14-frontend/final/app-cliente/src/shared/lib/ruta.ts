import { useSyncExternalStore } from 'react';

// #region ruta
/** La dirección también es estado: se comparte, se recarga y el botón «atrás» la entiende. #/r/polleria?categoria=bebidas */
export function leerRuta(hash: string) {
  const [camino = '', consulta = ''] = hash.replace(/^#\/?/, '').split('?');
  return { partes: camino.split('/').filter(Boolean).map(decodeURIComponent), consulta: new URLSearchParams(consulta) };
}
const suscribir = (f: () => void) => { window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); };
export const useRuta = () => leerRuta(useSyncExternalStore(suscribir, () => window.location.hash));
// #endregion ruta
export const irA = (hash: string) => { window.location.hash = hash; };
