import { datosDeMenu, servicioDeMenu } from './menu';
import { servicioDePedidos, type Pedido } from './pedidos';
import { servicioDeReparto } from './reparto';

/** Tres servicios de mentira, en memoria: lo justo para que las pantallas tengan con quién hablar. */
export function crearServicios(ahora?: () => number) {
  const restaurantes = datosDeMenu(), pedidos = new Map<string, Pedido>();
  return { menu: servicioDeMenu(restaurantes), pedidos: servicioDePedidos(restaurantes, pedidos, ahora), reparto: servicioDeReparto(pedidos) };
}
