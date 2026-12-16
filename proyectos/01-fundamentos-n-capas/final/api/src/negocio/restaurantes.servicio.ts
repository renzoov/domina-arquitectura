import * as restaurantes from '../datos/restaurantes.repositorio';
import { RestauranteNoEncontrado } from './errores';
import type { Plato, Restaurante } from './tipos';

// Sin reglas: solo lectura. Pasar por el negocio igual deja un lugar para la regla de mañana.
export function listarRestaurantes(): Promise<Restaurante[]> {
  return restaurantes.listar();
}

export async function verRestaurante(id: string): Promise<Restaurante & { menu: Plato[] }> {
  const restaurante = await restaurantes.buscarPorId(id);
  if (!restaurante) throw new RestauranteNoEncontrado(id);
  return { ...restaurante, menu: await restaurantes.platosDe(id) };
}
