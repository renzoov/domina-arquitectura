import { useEffect, useState } from 'react';
import { api, leer, restauranteId } from '../compartido/api';
import { aLaVista, juntar, type FilaDeCocina, type Filas } from './filas';
/** La única puerta por donde entran datos a la pantalla. Los botones no tocan este estado. */
export function useFilasDeCocina() {
  const [filas, setFilas] = useState<Filas>(new Map());
  const [conectada, setConectada] = useState(false);
  useEffect(() => {
    // Falta: abrir un EventSource hacia `/api/cocina/pantalla/cambios?restaurante=…` y guardar cada «fila» que llegue, por su comandaId.
    // En `onopen`, que también ocurre al reconectar, pedir la lista y juntarla con lo recibido. En `onerror`, avisar que no hay conexión.
    void api; void leer; void restauranteId; void juntar; void setFilas; void setConectada;
  }, []);
  return { filas: aLaVista(filas), conectada };
}
