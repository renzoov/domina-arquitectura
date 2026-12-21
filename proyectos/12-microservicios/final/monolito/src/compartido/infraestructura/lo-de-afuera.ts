import { setTimeout as esperar } from 'node:timers/promises';
import type { Bus } from '@pedidos/plataforma/bus';
import type { BaseDeDatos } from '@pedidos/plataforma/db';
import { registrar, type Outbox } from '@pedidos/plataforma/outbox';
import { and, isNull, sql } from 'drizzle-orm';

// #region lo-de-afuera
const DE_OTROS = ['PagoIniciado', 'PagoConfirmado', 'PagoRechazado', 'ReembolsoHecho', 'ReembolsoNoSePudo', 'RepartidorAsignado', 'EntregaCompletada'] as const;

/** Lo que cuentan Pagos y Reparto se copia al registro propio. Las pantallas se arman desde ahí, sin preguntarle nada a nadie: si esos
 *  servicios están apagados, se ve lo último que se supo. */
export function guardarLoDeAfuera({ bus, db }: { bus: Bus; db: BaseDeDatos }, salida: Outbox): void {
  for (const tipo of DE_OTROS) bus.al(tipo, 'registro', async (_m, sobre) => {
    await queSalgaElPedido(db, salida, sobre.correlacion);
    await registrar(db, sobre);
  });
}

/** El pago puede llegar por la red antes de que nuestro propio «pedido realizado» deje la bandeja. En el registro, primero va la causa. */
async function queSalgaElPedido(db: BaseDeDatos, salida: Outbox, pedidoId: string): Promise<void> {
  const pendiente = () => db.select({ id: salida.id }).from(salida)
    .where(and(isNull(salida.publicadoEn), sql`${salida.mensaje}->>'tipo' = 'PedidoRealizado'`, sql`${salida.mensaje}->>'pedidoId' = ${pedidoId}`)).limit(1);
  for (const limite = Date.now() + 3_000; (await pendiente()).length > 0; await esperar(50)) {
    if (Date.now() > limite) throw new Error('el pedido todavía no salió de la bandeja');        // se intentará más tarde
  }
}
// #endregion lo-de-afuera
