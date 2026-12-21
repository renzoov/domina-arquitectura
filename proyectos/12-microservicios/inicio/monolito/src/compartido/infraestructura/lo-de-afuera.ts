import type { Bus } from '@pedidos/plataforma/bus';
import type { BaseDeDatos } from '@pedidos/plataforma/db';
import type { Outbox } from '@pedidos/plataforma/outbox';
/** Lo que cuentan Pagos y Reparto se copia al registro propio. Las pantallas se arman desde ahí, sin preguntarle nada a nadie. */
export function guardarLoDeAfuera(_externos: { bus: Bus; db: BaseDeDatos }, _salida: Outbox): void {
  // Falta: escuchar en el bus lo que publican Pagos y Reparto, con el nombre «registro», y guardarlo con `registrar`.
  // Cuidado con el orden: un pago puede llegar por la red antes de que nuestro PedidoRealizado salga de la bandeja.
}
