import { useEffect, useState } from 'react';
import { api, leer, restauranteId } from '../compartido/api';
import { aLaVista, juntar, type FilaDeCocina, type Filas } from './filas';

// #region use-filas
/** La única puerta por donde entran datos a la pantalla. Los botones no tocan este estado. */
export function useFilasDeCocina() {
  const [filas, setFilas] = useState<Filas>(new Map());
  const [conectada, setConectada] = useState(false);
  useEffect(() => {
    const recibidas = new Map<string, FilaDeCocina>();                 // lo que llega mientras se carga la lista
    const es = new EventSource(`/api/cocina/pantalla/cambios?restaurante=${restauranteId}`);
    es.addEventListener('fila', (m) => {
      const f = JSON.parse(m.data) as FilaDeCocina;
      recibidas.set(f.comandaId, f);
      setFilas((antes) => new Map(antes).set(f.comandaId, f));
    });
    es.onopen = async () => {                                          // al abrir y en cada reconexión
      recibidas.clear();
      const lista = await leer(api.cocina.pantalla.$get()).catch(() => null);
      if (lista) setFilas(juntar(lista, recibidas));
      setConectada(lista !== null);
    };
    es.onerror = () => setConectada(false);                            // el navegador reintenta solo
    return () => es.close();
  }, []);
  return { filas: aLaVista(filas), conectada };
}
// #endregion use-filas
