import type { PedidoPorCalcular, Precio } from './tipos';
export function calcular(_pedido: PedidoPorCalcular): Precio {
  // Falta: los porcentajes y los montos fijos, con pruebas y con nombres. Tiene que dar lo mismo que el viejo, también en sus rarezas:
  // cómo redondea, cuál elige si hay varias, y cuánto es lo máximo que descuenta.
  return { subtotalCentavos: 0, descuentoCentavos: 0 };
}
