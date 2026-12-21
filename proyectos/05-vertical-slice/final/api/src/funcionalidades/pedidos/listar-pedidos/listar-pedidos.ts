import { and, desc, eq, gte, lte } from 'drizzle-orm';
import { Hono } from 'hono';
import { z } from 'zod';
import type { EstadoDelPedido } from '../../../dominio/estado';
import { pedidos, restaurantes } from '../../../infraestructura/esquema';
import { comoCliente, filtros, type Entorno } from '../../../infraestructura/http';
import { consulta } from '../../../infraestructura/pipeline';

// #region listar-pedidos
const POR_PAGINA = 20;

const query = z.object({
  pagina: z.string().regex(/^\d{1,4}$/).default('0').transform(Number),
  desde: z.iso.datetime().transform((d) => new Date(d)).optional(),
  hasta: z.iso.datetime().transform((d) => new Date(d)).optional(),
});

export interface RespuestaListar {
  pedidos: { id: string; restaurante: string; totalCentavos: number; estado: EstadoDelPedido }[];
  siguiente?: number;
}

const listarPedidos = consulta('listar-pedidos', query.extend({ clienteId: z.uuid() }), async (p, { db }): Promise<RespuestaListar> => {
  const filas = await db
    .select({ id: pedidos.id, restaurante: restaurantes.nombre, totalCentavos: pedidos.totalCentavos, estado: pedidos.estado })
    .from(pedidos).innerJoin(restaurantes, eq(restaurantes.id, pedidos.restauranteId))
    .where(and(eq(pedidos.clienteId, p.clienteId), p.desde && gte(pedidos.creadoEn, p.desde), p.hasta && lte(pedidos.creadoEn, p.hasta)))
    .orderBy(desc(pedidos.creadoEn)).limit(POR_PAGINA + 1).offset(p.pagina * POR_PAGINA);   // uno de más: dice si hay otra página
  return {
    pedidos: filas.slice(0, POR_PAGINA).map((f) => ({ ...f, estado: f.estado as EstadoDelPedido })),
    siguiente: filas.length > POR_PAGINA ? p.pagina + 1 : undefined,
  };
});

export const rutaListarPedidos = new Hono<Entorno>().get('/pedidos', comoCliente, filtros(query), async (c) =>
  c.json(await listarPedidos({ ...c.req.valid('query'), clienteId: c.get('clienteId') }, c.get('deps'))));
// #endregion listar-pedidos
