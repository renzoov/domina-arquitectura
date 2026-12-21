// Los puertos de salida: lo que los casos de uso necesitan del mundo, dicho en sus términos.
// Las implementaciones viven en adaptadores/ y se eligen en main.ts.
import type { Pedido } from '../dominio/pedido';
import type { Restaurante } from '../dominio/restaurante';

// #region puertos
export interface RepositorioDePedidos {
  buscarPorId(id: string): Promise<Pedido | null>;
  delCliente(clienteId: string): Promise<Pedido[]>;
  guardar(pedido: Pedido): Promise<void>;
}
export interface CatalogoDeRestaurantes {
  buscarPorId(id: string): Promise<Restaurante | null>;
  todos(): Promise<Restaurante[]>;
}
export interface Reloj { minutosDelDia(): number; }
export interface GeneradorDeIds { nuevo(): string; }
export interface Notificador {
  avisarRestaurante(restauranteId: string, mensaje: string): Promise<void>;
}
// #endregion puertos
