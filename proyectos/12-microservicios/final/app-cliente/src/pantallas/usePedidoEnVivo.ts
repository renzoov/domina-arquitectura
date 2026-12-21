import { useEffect, useState } from 'react';
import type { InferResponseType } from 'hono/client';
import { idDelCliente, type api } from '../compartido/api';

type Seguimiento = Extract<InferResponseType<(typeof api.seguimiento)[':id']['$get']>, { version: number }>;
/** Lo que llega puede repetirse o llegar tarde. Si no es más nuevo, no cambia nada. */
export const masNuevo = <T extends { version: number }>(actual: T | undefined, llego: T): T => (actual && actual.version >= llego.version ? actual : llego);

// #region pedido-en-vivo
/** El servidor manda el pedido completo al conectar y con cada cambio. Si la conexión se corta, el navegador vuelve solo. */
export function usePedidoEnVivo(id: string) {
  const [pedido, setPedido] = useState<Seguimiento>();
  const [conectado, setConectado] = useState(true);
  useEffect(() => {
    setPedido(undefined);
    const canal = new EventSource(`/api/seguimiento/${id}/vivo?cliente=${idDelCliente()}`);
    canal.addEventListener('seguimiento', (e) => { const llego = JSON.parse(e.data) as Seguimiento; setPedido((actual) => masNuevo(actual, llego)); });
    canal.onopen = () => setConectado(true);
    canal.onerror = () => setConectado(false);
    return () => canal.close();
  }, [id]);
  return { pedido, conectado };
}
// #endregion pedido-en-vivo
