import { Cantidad } from '../../dominio/cantidad';
import { Dinero } from '../../dominio/dinero';
import { LineaDePedido } from '../../dominio/linea-de-pedido';
import { Pedido, type EstadoDelPedido } from '../../dominio/pedido';
import type { lineas, pedidos } from './esquema';

type FilaPedidoConLineas = typeof pedidos.$inferSelect & { lineas: (typeof lineas.$inferSelect)[] };

// #region traducir-pedido
export function aPedido(fila: FilaPedidoConLineas): Pedido {
  return Pedido.reconstruir({
    id: fila.id,
    clienteId: fila.clienteId,
    restauranteId: fila.restauranteId,
    estado: fila.estado as EstadoDelPedido,
    lineas: fila.lineas.map((l) => LineaDePedido.reconstruir(l.platoId, l.nombre, Cantidad.de(l.cantidad), Dinero.centavos(l.precioCentavos))),
  });
}

export function aFila(pedido: Pedido) {
  return { id: pedido.id, clienteId: pedido.clienteId, restauranteId: pedido.restauranteId, estado: pedido.estado, totalCentavos: pedido.total.centavos };
}
// #endregion traducir-pedido

export function aFilasDeLineas(pedido: Pedido) {
  return pedido.lineas.map((l) => ({
    pedidoId: pedido.id, platoId: l.platoId, nombre: l.nombre, precioCentavos: l.precio.centavos, cantidad: l.cantidad.valor,
  }));
}
