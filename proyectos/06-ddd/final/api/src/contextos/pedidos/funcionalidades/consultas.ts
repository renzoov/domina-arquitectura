import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import { consulta } from '../../../compartido/infraestructura/pipeline';
import type { DepsPedidos } from '../deps';
import { PedidoNoEncontrado } from '../dominio/errores';
import type { EstadoDelPedido } from '../dominio/estado';
import { lineas, pedidos } from '../infraestructura/esquema';

// Las consultas no cargan agregados: leen las columnas que muestra cada pantalla.
export const verPedido = consulta('ver-pedido', z.object({ pedidoId: z.uuid(), clienteId: z.uuid() }), async (p, { db, menu }: DepsPedidos) => {
  const [f] = await db.select().from(pedidos).where(and(eq(pedidos.id, p.pedidoId), eq(pedidos.clienteId, p.clienteId)));
  if (!f) throw new PedidoNoEncontrado();
  const [platos, restaurante] = await Promise.all([
    db.select({ nombre: lineas.nombre, cantidad: lineas.cantidad }).from(lineas).where(eq(lineas.pedidoId, f.id)).orderBy(asc(lineas.nombre)),
    menu.restaurante(f.restauranteId),
  ]);
  const estado = f.estado as EstadoDelPedido;
  return {
    id: f.id, estado, restaurante: restaurante?.nombre ?? 'Restaurante', lineas: platos,
    envioCentavos: f.envioCentavos, descuentoCentavos: f.descuentoCentavos, totalCentavos: f.totalCentavos, pagado: f.pagadoCentavos > 0, cupon: f.cupon,
    sePuedeCancelar: estado === 'pendiente' || estado === 'aceptado',
    aceptaCupon: estado === 'pendiente' && !f.cupon,
  };
});

export const listarPedidos = consulta('listar-pedidos', z.object({ clienteId: z.uuid() }), async (p, { db }: DepsPedidos) =>
  db.select({ id: pedidos.id, estado: pedidos.estado, totalCentavos: pedidos.totalCentavos, creadoEn: pedidos.creadoEn })
    .from(pedidos).where(eq(pedidos.clienteId, p.clienteId)).orderBy(desc(pedidos.creadoEn)).limit(50));

export const pedidosPorResponder = consulta('pedidos-por-responder', z.object({ restauranteId: z.uuid() }), async (p, { db }: DepsPedidos) => {
  const filas = await db.select({ id: pedidos.id, totalCentavos: pedidos.totalCentavos })
    .from(pedidos).where(and(eq(pedidos.restauranteId, p.restauranteId), eq(pedidos.estado, 'pendiente'))).orderBy(asc(pedidos.creadoEn)).limit(50);
  const platos = filas.length ? await db.select().from(lineas).where(inArray(lineas.pedidoId, filas.map((f) => f.id))) : [];
  return filas.map((f) => ({ ...f, platos: platos.filter((l) => l.pedidoId === f.id).map((l) => ({ nombre: l.nombre, cantidad: l.cantidad })) }));
});
