import { porEscribir } from '../dominio/por-escribir';
import type { Notificador, RepositorioDePedidos } from './puertos';

export interface PeticionCancelar { pedidoId: string; clienteId: string; }

// Lección «Casos de uso de lectura» (y el de cancelar, que es el mismo patrón que realizar).
export class CancelarPedido {
  constructor(
    private readonly pedidos: RepositorioDePedidos,
    private readonly notificador: Notificador,
  ) {}

  /** PedidoNoEncontrado o NoEsTuPedido; luego la entidad decide si se puede. Guarda y avisa al restaurante. */
  async ejecutar({ pedidoId, clienteId }: PeticionCancelar): Promise<void> {
    porEscribir('CancelarPedido');
  }
}
