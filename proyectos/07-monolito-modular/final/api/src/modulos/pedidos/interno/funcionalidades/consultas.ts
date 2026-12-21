import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import { consulta } from '../../../../compartido/infraestructura/pipeline';
import type { DepsPedidos } from '../deps';
import { PedidoNoEncontrado } from '../dominio/errores';
import type { EstadoDelPedido } from '../dominio/estado';
import { lineas, pedidos, seguimiento } from '../infraestructura/esquema';

// #region mis-pedidos
/** Un join, pero entre tablas del módulo: lo que era de Menú y de Reparto ya está copiado aquí. */
export const misPedidos = consulta('mis-pedidos', z.object({ clienteId: z.uuid() }), async (p, { db }: DepsPedidos) =>
  db.select({ id: pedidos.id, restaurante: pedidos.restaurante, estado: pedidos.estado, entrega: seguimiento.entrega, totalCentavos: pedidos.totalCentavos })
    .from(pedidos).innerJoin(seguimiento, eq(seguimiento.pedidoId, pedidos.id))
    .where(eq(pedidos.clienteId, p.clienteId)).orderBy(desc(pedidos.creadoEn)).limit(50));
// #endregion mis-pedidos

export const verPedido = consulta('ver-pedido', z.object({ pedidoId: z.uuid(), clienteId: z.uuid() }), async (p, { db }: DepsPedidos) => {
  const [f] = await db.select().from(pedidos).innerJoin(seguimiento, eq(seguimiento.pedidoId, pedidos.id))
    .where(and(eq(pedidos.id, p.pedidoId), eq(pedidos.clienteId, p.clienteId)));
  if (!f) throw new PedidoNoEncontrado();
  const estado = f.pedidos.estado as EstadoDelPedido, enPie = estado === 'pendiente' || estado === 'aceptado';
  const { restaurante, envioCentavos, descuentoCentavos, totalCentavos } = f.pedidos;
  const { pago, entrega, repartidor } = f.seguimiento;
  return {
    id: p.pedidoId, estado, restaurante, envioCentavos, descuentoCentavos, totalCentavos, pago, entrega, repartidor,
    lineas: await db.select({ nombre: lineas.nombre, cantidad: lineas.cantidad }).from(lineas).where(eq(lineas.pedidoId, p.pedidoId)).orderBy(asc(lineas.nombre)),
    sePuedeCancelar: enPie,
    sePuedePagar: enPie && (pago === 'sin_pagar' || pago === 'rechazado'),
  };
});

export const pedidosPorResponder = consulta('pedidos-por-responder', z.object({ restauranteId: z.uuid() }), async (p, { db }: DepsPedidos) => {
  const filas = await db.select({ id: pedidos.id, totalCentavos: pedidos.totalCentavos, pago: seguimiento.pago })
    .from(pedidos).innerJoin(seguimiento, eq(seguimiento.pedidoId, pedidos.id))
    .where(and(eq(pedidos.restauranteId, p.restauranteId), eq(pedidos.estado, 'pendiente'))).orderBy(asc(pedidos.creadoEn)).limit(50);
  const platos = filas.length ? await db.select().from(lineas).where(inArray(lineas.pedidoId, filas.map((f) => f.id))) : [];
  return filas.map((f) => ({ ...f, platos: platos.filter((l) => l.pedidoId === f.id).map((l) => ({ nombre: l.nombre, cantidad: l.cantidad })) }));
});
