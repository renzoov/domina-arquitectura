import type { CancelarPedido, CotizarPedido, ListarPedidos, RealizarPedido, VerPedido, VerRestaurantes } from '@pedidos/nucleo';

/** Los servicios de aplicación que usa la interfaz. Pick deja fuera lo privado: una prueba puede dar un doble. */
export interface ServiciosDeAplicacion {
  realizar: Pick<RealizarPedido, 'ejecutar'>;
  cotizar: Pick<CotizarPedido, 'ejecutar'>;
  cancelar: Pick<CancelarPedido, 'ejecutar'>;
  ver: Pick<VerPedido, 'ejecutar'>;
  listar: Pick<ListarPedidos, 'ejecutar'>;
  restaurantes: Pick<VerRestaurantes, 'todos' | 'uno'>;
}
