import { porEscribir } from '../dominio/por-escribir';
import type { Notificador } from '../puertos/salida/notificador';
import type { RepositorioDePedidos } from '../puertos/salida/repositorio-de-pedidos';

// Lección «El núcleo detrás de los puertos»
export class CancelarPedido {
  constructor(private readonly pedidos: RepositorioDePedidos, private readonly notificador: Notificador) {}

  /**
   * 1. Busca el pedido. Si no existe o es de otro cliente, PedidoNoEncontrado: la misma respuesta para los dos.
   * 2. Pídele que se cancele. La regla ya está en la entidad: no la repitas aquí.
   * 3. Guarda, y solo después avisa.
   */
  async ejecutar({ pedidoId, clienteId }: { pedidoId: string; clienteId: string }): Promise<void> {
    return porEscribir('CancelarPedido');
  }
}
