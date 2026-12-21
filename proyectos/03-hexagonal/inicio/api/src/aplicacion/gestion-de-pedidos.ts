import type { CancelarPedido } from './casos-de-uso/cancelar-pedido';
import type { RealizarPedido } from './casos-de-uso/realizar-pedido';
import { porEscribir } from './dominio/por-escribir';
import type { GestionarPedidos, PeticionRealizar } from './puertos/entrada/gestionar-pedidos';

// Lección «Los puertos de entrada». Cumple el puerto pasando cada llamada a su caso de uso.
export class GestionDePedidos implements GestionarPedidos {
  constructor(
    private readonly realizarPedido: RealizarPedido,
    private readonly cancelarPedido: CancelarPedido,
  ) {}

  async realizar(p: PeticionRealizar): Promise<{ pedidoId: string; totalCentavos: number }> { return porEscribir('GestionDePedidos.realizar'); }
  async cancelar(pedidoId: string, clienteId: string): Promise<void> { return porEscribir('GestionDePedidos.cancelar'); }
}
