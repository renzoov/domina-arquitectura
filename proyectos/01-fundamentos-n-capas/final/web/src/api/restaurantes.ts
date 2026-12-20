import type { RestauranteDto } from '@pedidos/compartido';
import { pedir } from './http';

export const listarRestaurantes = () => pedir<RestauranteDto[]>('/restaurantes');
export const verRestaurante = (id: string) => pedir<RestauranteDto>(`/restaurantes/${id}`);
