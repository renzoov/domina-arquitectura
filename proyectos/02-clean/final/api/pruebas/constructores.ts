// Constructores de datos de prueba: cada prueba dice solo lo que le importa y el resto sale de aquí.
import { Cantidad } from '../src/dominio/cantidad';
import { Dinero } from '../src/dominio/dinero';
import { LineaDePedido } from '../src/dominio/linea-de-pedido';
import { Pedido, type DatosPedidoGuardado } from '../src/dominio/pedido';
import { Restaurante } from '../src/dominio/restaurante';

// #region constructores
export const PLATO = 'c1111111-1111-4111-8111-111111111111';   // uuid, como en PostgreSQL

export function unPedido(cambios: Partial<DatosPedidoGuardado> = {}): Pedido {
  return Pedido.reconstruir({
    id: 'p-1',
    clienteId: 'c-1',
    restauranteId: 'r-1',
    estado: 'pendiente',
    lineas: [unaLinea()],
    ...cambios,
  });
}

export const unaLinea = (precio = 1500, cantidad = 2) =>
  LineaDePedido.reconstruir(PLATO, 'Pollo a la brasa', Cantidad.de(cantidad), Dinero.centavos(precio));
// #endregion constructores

/** La pollería de las pruebas: abre de 12:00 a 23:00, mínimo US$ 20.00 y un plato de US$ 12.00. */
export function polleria(cambios: { abre?: number; cierra?: number; minimo?: number } = {}): Restaurante {
  return new Restaurante('r-1', 'Pollería Don Lucho', cambios.abre ?? 12 * 60, cambios.cierra ?? 23 * 60,
    Dinero.centavos(cambios.minimo ?? 2000), [{ id: PLATO, nombre: 'Pollo a la brasa', precio: Dinero.centavos(1200) }]);
}

export const peticionValida = { clienteId: 'c-1', restauranteId: 'r-1', platos: [{ platoId: PLATO, cantidad: 2 }] };
