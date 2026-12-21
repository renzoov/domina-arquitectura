// Constructores de datos de prueba: cada prueba dice solo lo que le importa y el resto sale de aquí.
import { Cantidad } from '../src/aplicacion/dominio/cantidad';
import { Dinero } from '../src/aplicacion/dominio/dinero';
import { LineaDePedido } from '../src/aplicacion/dominio/linea-de-pedido';
import { Pedido, type DatosPedidoGuardado } from '../src/aplicacion/dominio/pedido';
import { Restaurante } from '../src/aplicacion/dominio/restaurante';
import type { PeticionRealizar } from '../src/aplicacion/puertos/entrada/gestionar-pedidos';

export const DESTINO = { latitud: -12.1191, longitud: -77.0311 };
const PLATO = 'c1111111-1111-4111-8111-111111111111';   // uuid, como en PostgreSQL

export const unaLinea = (precio = 1500, cantidad = 2) =>
  LineaDePedido.reconstruir(PLATO, 'Pollo a la brasa', Cantidad.de(cantidad), Dinero.centavos(precio));

export function unPedido(cambios: Partial<DatosPedidoGuardado> = {}): Pedido {
  return Pedido.reconstruir({
    id: 'p-1', clienteId: 'c-1', restauranteId: 'r-1', destino: DESTINO, estado: 'pendiente', lineas: [unaLinea()], ...cambios,
  });
}

/** El restaurante de las pruebas: abre de 12:00 a 23:00, mínimo US$ 20.00, y un lomo saltado de US$ 12.25. */
export function polleria(cambios: { abre?: number; cierra?: number; minimo?: number } = {}): Restaurante {
  return new Restaurante('r-1', 'Pollería Don Lucho', cambios.abre ?? 12 * 60, cambios.cierra ?? 23 * 60,
    Dinero.centavos(cambios.minimo ?? 2000), [{ id: 'lomo', nombre: 'Lomo saltado', precio: Dinero.centavos(1225) }],
    { latitud: -12.1219, longitud: -77.0297 }, 25);
}

export const unPedidoValido = (cambios: Partial<PeticionRealizar> = {}): PeticionRealizar =>
  ({ clienteId: 'c-1', restauranteId: 'r-1', platos: [{ platoId: 'lomo', cantidad: 2 }], destino: DESTINO, ...cambios });
