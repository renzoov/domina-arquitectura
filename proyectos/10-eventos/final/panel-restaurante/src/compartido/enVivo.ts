import { useEffect } from 'react';
import { restauranteId } from './api';
import { useLectura } from './useLectura';

const oyentes = new Set<() => void>();
let canal: EventSource | undefined;

/** Un solo canal para todo el panel, aunque lo usen varios módulos. */
function escuchar(alCambiar: () => void): () => void {
  oyentes.add(alCambiar);
  if (!canal) {
    const avisar = () => { for (const o of oyentes) o(); };
    canal = new EventSource(`/api/panel/eventos?restaurante=${restauranteId}`);
    canal.onopen = avisar;                       // al abrir y en cada reconexión: lo que pasó durante un corte no llegó
    canal.addEventListener('cambio', avisar);
  }
  return () => {
    oyentes.delete(alCambiar);
    if (oyentes.size === 0) { canal?.close(); canal = undefined; }
  };
}

// #region lectura-en-vivo
/** Pide la lista, y la vuelve a pedir cuando algo cambia. El evento avisa; la verdad la tiene la consulta. */
export function useLecturaEnVivo<T>(pedir: () => Promise<T>) {
  const lectura = useLectura(pedir);
  const { recargar } = lectura;
  useEffect(() => escuchar(recargar), [recargar]);
  return lectura;
}
// #endregion lectura-en-vivo
