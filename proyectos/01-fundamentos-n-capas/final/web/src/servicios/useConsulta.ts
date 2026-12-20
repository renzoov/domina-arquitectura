import { useEffect, useState } from 'react';
import { listarPedidos } from '../api/pedidos';
import { listarRestaurantes, verRestaurante } from '../api/restaurantes';

/** Carga algo al abrir la pantalla: los datos, o el mensaje de error. */
function useConsulta<T>(consultar: () => Promise<T>, clave: string) {
  const [estado, setEstado] = useState<{ datos?: T; error?: string }>({});
  useEffect(() => {
    let activo = true;
    setEstado({});
    consultar().then(
      (datos) => activo && setEstado({ datos }),
      (e: Error) => activo && setEstado({ error: e.message }),
    );
    return () => { activo = false; };
  }, [clave]);
  return estado;
}

export const useRestaurantes = () => useConsulta(listarRestaurantes, 'restaurantes');
export const useRestaurante = (id: string) => useConsulta(() => verRestaurante(id), id);
export const useMisPedidos = () => useConsulta(listarPedidos, 'mis-pedidos');
