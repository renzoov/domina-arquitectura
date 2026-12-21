// Constructores de datos de prueba: cada prueba dice solo lo que le importa y el resto sale de aquí.
import type { PeticionRealizar } from '../src/aplicacion/tipos';
import { Cantidad, Cupon, Dinero, LineaDePedido, Pedido, Restaurante, Ubicacion } from '../src/dominio/modelo';
import type { DatosPedidoGuardado } from '../src/dominio/modelo/pedido';

export const DESTINO = Ubicacion.en(-12.1191, -77.0311);
const PLATO = 'c1111111-1111-4111-8111-111111111111';   // uuid, como en PostgreSQL

export const unaLinea = (precio = 1500, cantidad = 2) =>
  LineaDePedido.reconstruir(PLATO, 'Pollo a la brasa', Cantidad.de(cantidad), Dinero.centavos(precio));

export function unPedido(cambios: Partial<DatosPedidoGuardado> = {}): Pedido {
  return Pedido.reconstruir({
    id: 'p-1', clienteId: 'c-1', restauranteId: 'r-1', destino: DESTINO, estado: 'pendiente', lineas: [unaLinea()],
    envio: Dinero.centavos(250), descuento: Dinero.cero(), ...cambios,
  });
}

/** Abre de 12:00 a 23:00, mínimo US$ 20.00, un lomo saltado de US$ 12.25 y US$ 1.50 por kilómetro. */
export function unRestaurante(cambios: { abre?: number; cierra?: number; minimo?: number; tarifaPorKm?: number } = {}): Restaurante {
  return new Restaurante('r-1', 'Pollería Don Lucho', cambios.abre ?? 12 * 60, cambios.cierra ?? 23 * 60,
    Dinero.centavos(cambios.minimo ?? 2000), [{ id: 'lomo', nombre: 'Lomo saltado', precio: Dinero.centavos(1225) }],
    Ubicacion.en(-12.1219, -77.0297), 25, Dinero.centavos(cambios.tarifaPorKm ?? 150));
}

/** US$ 5.00 de descuento desde US$ 15.00, hasta el 31 de enero de 2027 inclusive. */
export const hola5 = Cupon.crear({
  codigo: 'HOLA5', descuento: Dinero.centavos(500), minimo: Dinero.centavos(1_500), valeHasta: new Date('2027-02-01T00:00Z'),
});

export const unaPeticion = (cambios: Partial<PeticionRealizar> = {}): PeticionRealizar =>
  ({ clienteId: 'c-1', restauranteId: 'r-1', platos: [{ platoId: 'lomo', cantidad: 2 }], destino: { latitud: -12.1191, longitud: -77.0311 }, ...cambios });
