import { porEscribir } from '../dominio/por-escribir';
import type { CatalogoDeRestaurantes, GeneradorDeIds, Reloj, RepositorioDePedidos } from './puertos';

export interface PeticionRealizarPedido {
  clienteId: string;
  restauranteId: string;
  platos: { platoId: string; cantidad: number }[];
}
export interface RespuestaRealizarPedido { pedidoId: string; totalCentavos: number; }

// Lección «El caso de uso». Recibe sus puertos y no conoce PostgreSQL ni Express.
export class RealizarPedido {
  constructor(
    private readonly restaurantes: CatalogoDeRestaurantes,
    private readonly pedidos: RepositorioDePedidos,
    private readonly reloj: Reloj,
    private readonly ids: GeneradorDeIds,
  ) {}

  /**
   * 1. Busca el restaurante (RestauranteNoEncontrado) y comprueba que esté abierto a la hora del reloj.
   * 2. Arma las líneas con los precios del MENÚ, no con los de la petición.
   * 3. Crea el pedido con un id nuevo, comprueba el mínimo y guárdalo.
   */
  async ejecutar(p: PeticionRealizarPedido): Promise<RespuestaRealizarPedido> {
    return porEscribir('RealizarPedido');
  }
}
