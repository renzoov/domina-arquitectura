import { Hono } from 'hono';
import { z } from 'zod';
import type { EstadoDelPedido } from '../../../dominio/estado';
import { comoCliente, filtros, type Entorno } from '../../../infraestructura/http';
import { consulta } from '../../../infraestructura/pipeline';
import { porEscribir } from '../../../infraestructura/por-escribir';
const query = z.object({
  pagina: z.string().regex(/^\d{1,4}$/).default('0').transform(Number),
  desde: z.iso.datetime().transform((d) => new Date(d)).optional(),
  hasta: z.iso.datetime().transform((d) => new Date(d)).optional(),
});

export interface RespuestaListar {
  pedidos: { id: string; restaurante: string; totalCentavos: number; estado: EstadoDelPedido }[];
  siguiente?: number;
}

const listarPedidos = consulta('listar-pedidos', query.extend({ clienteId: z.uuid() }), async (_p, _deps): Promise<RespuestaListar> => {
  // Los pedidos de p.clienteId con el nombre del restaurante, del más reciente al más antiguo, de 20 en 20.
  // `siguiente` es el número de la página que sigue, si la hay. Pista: pide 21 filas.
  return porEscribir('listar-pedidos');
});

export const rutaListarPedidos = new Hono<Entorno>().get('/pedidos', comoCliente, filtros(query), async (c) =>
  c.json(await listarPedidos({ ...c.req.valid('query'), clienteId: c.get('clienteId') }, c.get('deps'))));
