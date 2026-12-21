import type { VerPedido } from './casos-de-uso/ver-pedido';
import { porEscribir } from './dominio/por-escribir';
import type { ConsultarPedidos, DetalleDePedido } from './puertos/entrada/consultar-pedidos';
import type { LecturaDePedidos, ResumenDePedido } from './puertos/salida/lectura-de-pedidos';

// Lección «Consultas a través de puertos». VerPedido ya está escrito; el listado trae como mucho cincuenta.
export class ConsultaDePedidosApp implements ConsultarPedidos {
  constructor(private readonly lectura: LecturaDePedidos, private readonly verPedido: VerPedido) {}
  async listar(clienteId: string): Promise<ResumenDePedido[]> { return porEscribir('ConsultaDePedidosApp.listar'); }
  async ver(pedidoId: string, clienteId: string): Promise<DetalleDePedido> { return porEscribir('ConsultaDePedidosApp.ver'); }
}
