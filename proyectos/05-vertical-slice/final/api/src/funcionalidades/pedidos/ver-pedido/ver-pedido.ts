import { and, eq } from 'drizzle-orm';
import { Hono } from 'hono';
import { z } from 'zod';
import { PedidoNoEncontrado } from '../../../dominio/errores';
import type { EstadoDelPedido } from '../../../dominio/estado';
import { pedidos } from '../../../infraestructura/esquema';
import { comoCliente, type Entorno } from '../../../infraestructura/http';
import { consulta } from '../../../infraestructura/pipeline';

// #region ver-pedido
export interface RespuestaVerPedido {
  id: string;
  estado: EstadoDelPedido;
  restaurante: string;
  lineas: { nombre: string; cantidad: number }[];
  envioCentavos: number;
  descuentoCentavos: number;
  totalCentavos: number;
  sePuedeModificar: boolean;
  estimadoMin: number | null;
}

const esquema = z.object({ pedidoId: z.uuid(), clienteId: z.uuid() });

const verPedido = consulta('ver-pedido', esquema, async ({ pedidoId, clienteId }, { db, reloj }): Promise<RespuestaVerPedido> => {
  const p = await db.query.pedidos.findFirst({
    where: and(eq(pedidos.id, pedidoId), eq(pedidos.clienteId, clienteId)),   // sin esto, cualquiera ve el pedido de otro
    columns: { id: true, estado: true, envioCentavos: true, descuentoCentavos: true, totalCentavos: true, creadoEn: true },
    with: { restaurante: { columns: { nombre: true, minutosDePreparacion: true } }, lineas: { columns: { nombre: true, cantidad: true } } },
  });
  if (!p) throw new PedidoNoEncontrado(pedidoId);

  const { creadoEn, restaurante, ...datos } = p;
  const estado = p.estado as EstadoDelPedido;
  const pasaron = Math.round((reloj.ahora().getTime() - creadoEn.getTime()) / 60_000);
  return {
    ...datos, estado,
    restaurante: restaurante.nombre,
    sePuedeModificar: estado === 'pendiente',
    estimadoMin: estado === 'entregado' || estado === 'cancelado' ? null : Math.max(0, restaurante.minutosDePreparacion + 20 - pasaron),
  };
});

export const rutaVerPedido = new Hono<Entorno>().get('/pedidos/:id', comoCliente, async (c) =>
  c.json(await verPedido({ pedidoId: c.req.param('id'), clienteId: c.get('clienteId') }, c.get('deps'))));
// #endregion ver-pedido
