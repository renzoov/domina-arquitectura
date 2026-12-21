import type { RestauranteEnLista } from '@pedidos/contratos-app';
import { useQuery } from '@tanstack/react-query';
import { pedir } from '@/shared/api';

export const useRestaurantes = () => useQuery({ queryKey: ['restaurantes'], queryFn: () => pedir<RestauranteEnLista[]>('/pantallas/inicio') });
