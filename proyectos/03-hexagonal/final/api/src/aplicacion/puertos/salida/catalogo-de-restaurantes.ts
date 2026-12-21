import type { Restaurante } from '../../dominio/restaurante';

export interface CatalogoDeRestaurantes {
  buscarPorId(id: string): Promise<Restaurante | null>;
  todos(): Promise<Restaurante[]>;
}
