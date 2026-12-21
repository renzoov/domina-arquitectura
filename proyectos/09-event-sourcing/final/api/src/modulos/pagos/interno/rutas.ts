import { asc, desc } from 'drizzle-orm';
import { Hono } from 'hono';
import { comoSoporte, cuerpo, type Entorno } from '../../../compartido/infraestructura/http';
import type { DepsPagos } from './deps';
import { confirmar, cuerpoReembolso, solicitarReembolso } from './funcionalidades/comandos';
import { lineaDeTiempo } from './funcionalidades/linea-de-tiempo';
import { listaDePagos, reembolsosPendientes } from './lectura/esquema';

export const rutasDePagos = (deps: DepsPagos) => new Hono<Entorno>()
  .post('/webhook', async (c) => {
    const confirmacion = deps.pasarela.leerConfirmacion(await c.req.text(), c.req.header('x-firma'));
    if (!confirmacion) return c.json({ error: 'firma_invalida', mensaje: 'No reconocemos este mensaje' }, 401);
    await confirmar(deps, confirmacion);
    return c.json({ recibido: true });
  })
  // Lo que sigue es para el equipo de soporte
  .get('/', comoSoporte, async (c) => c.json(await deps.db.select().from(listaDePagos).orderBy(desc(listaDePagos.actualizadoEn)).limit(50)))
  .get('/reembolsos-pendientes', comoSoporte, async (c) => c.json(await deps.db.select().from(reembolsosPendientes).orderBy(asc(reembolsosPendientes.desde)).limit(50)))
  .get('/:id/historia', comoSoporte, async (c) => c.json(await lineaDeTiempo({ pagoId: c.req.param('id') }, deps)))
  .post('/:id/reembolsos', comoSoporte, cuerpo(cuerpoReembolso), async (c) => {
    await solicitarReembolso({ ...c.req.valid('json'), pagoId: c.req.param('id'), agente: c.get('agente') }, deps);
    return c.body(null, 202);
  });
