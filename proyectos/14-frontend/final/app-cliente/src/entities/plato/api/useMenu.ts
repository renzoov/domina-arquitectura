import type { PantallaMenu } from '@pedidos/contratos-app';
import { useQuery } from '@tanstack/react-query';
import { pedir } from '@/shared/api';

// #region use-menu
/** Una foto del menú, que se puede quedar vieja. No se copia a ningún store: quien la necesita la lee de aquí. */
export const useMenu = (restauranteId: string | null) => useQuery({
  queryKey: ['menu', restauranteId],                              // sin el id, se vería el menú del restaurante anterior
  queryFn: () => pedir<PantallaMenu>(`/pantallas/menu/${restauranteId}`),
  staleTime: 60_000,                                              // un minuto sin volver a pedir
  enabled: restauranteId !== null,
});
// #endregion use-menu
