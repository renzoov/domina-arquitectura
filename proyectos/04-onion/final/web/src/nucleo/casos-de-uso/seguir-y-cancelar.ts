import type { ApiDePedidos, EstadoParaMostrar } from '../interfaces';

export class SeguirPedido {
  constructor(private readonly api: ApiDePedidos) {}
  ejecutar(pedidoId: string): Promise<EstadoParaMostrar> { return this.api.verEstado(pedidoId); }
}

export class CancelarPedido {
  constructor(private readonly api: ApiDePedidos) {}
  ejecutar(pedidoId: string): Promise<void> { return this.api.cancelar(pedidoId); }
}
