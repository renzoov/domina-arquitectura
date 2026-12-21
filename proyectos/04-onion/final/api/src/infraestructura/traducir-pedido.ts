import { Cantidad, Dinero, LineaDePedido, Pedido, Ubicacion, type EstadoDelPedido } from '@pedidos/nucleo/modelo';
import type { lineas, pedidos } from './esquema';

type FilaPedidoConLineas = typeof pedidos.$inferSelect & { lineas: (typeof lineas.$inferSelect)[] };

// #region traducir-pedido
export function aPedido(fila: FilaPedidoConLineas): Pedido {
  return Pedido.reconstruir({
    id: fila.id,
    clienteId: fila.clienteId,
    restauranteId: fila.restauranteId,
    destino: Ubicacion.en(fila.destinoLatitud, fila.destinoLongitud),
    estado: fila.estado as EstadoDelPedido,
    envio: Dinero.centavos(fila.envioCentavos),
    descuento: Dinero.centavos(fila.descuentoCentavos),
    lineas: fila.lineas.map((l) => LineaDePedido.reconstruir(l.platoId, l.nombre, Cantidad.de(l.cantidad), Dinero.centavos(l.precioCentavos))),
  });
}

export function aFila(pedido: Pedido) {
  return {
    id: pedido.id, clienteId: pedido.clienteId, restauranteId: pedido.restauranteId, estado: pedido.estado,
    envioCentavos: pedido.envio.centavos, descuentoCentavos: pedido.descuento.centavos, totalCentavos: pedido.total.centavos,
    destinoLatitud: pedido.destino.latitud, destinoLongitud: pedido.destino.longitud,
  };
}
// #endregion traducir-pedido

export function aFilasDeLineas(pedido: Pedido) {
  return pedido.lineas.map((l) => ({
    pedidoId: pedido.id, platoId: l.platoId, nombre: l.nombre, precioCentavos: l.precio.centavos, cantidad: l.cantidad.valor,
  }));
}
