import { Hono } from 'hono';
import { z } from 'zod';
import { soloPara } from '@pedidos/plataforma/identidad';
import type { DepsPagos } from './deps';
import { cobrar } from './funcionalidades/comandos';

const cuerpoCobro = z.object({ pedidoId: z.uuid(), montoCentavos: z.number().int().positive() });

// #region rutas-internas
/** Para otros servicios. La versión va en la dirección: una forma nueva convive con esta hasta que nadie use la vieja. */
export const rutasInternas = (deps: DepsPagos, clave: string) => new Hono()
  .use(soloPara('pagos', clave, ['pedidos']))
  .post('/v1/cobros', async (c) => c.json({ ...await cobrar(deps, cuerpoCobro.parse(await c.req.json())), estado: 'en_proceso' as const }, 202));
// #endregion rutas-internas
