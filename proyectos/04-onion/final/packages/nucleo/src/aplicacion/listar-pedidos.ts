import type { LecturaDePedidos, ResumenDePedido } from './interfaces';

export class ListarPedidos {
  constructor(private readonly lectura: LecturaDePedidos) {}
  ejecutar(clienteId: string): Promise<ResumenDePedido[]> { return this.lectura.delCliente(clienteId, 50); }
}
