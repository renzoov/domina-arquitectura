import type { VerPedido } from './casos-de-uso/ver-pedido';
import type { ConsultarPedidos } from './puertos/entrada/consultar-pedidos';
import type { LecturaDePedidos } from './puertos/salida/lectura-de-pedidos';

// #region consulta-de-pedidos-app
export class ConsultaDePedidosApp implements ConsultarPedidos {
  constructor(private readonly lectura: LecturaDePedidos, private readonly verPedido: VerPedido) {}
  listar(clienteId: string) { return this.lectura.delCliente(clienteId, 50); }
  ver(pedidoId: string, clienteId: string) { return this.verPedido.ejecutar({ pedidoId, clienteId }); }
}
// #endregion consulta-de-pedidos-app
