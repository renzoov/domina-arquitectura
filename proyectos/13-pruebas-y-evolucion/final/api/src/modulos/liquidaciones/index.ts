import { Hono } from 'hono';
import { z } from 'zod';
import type { Deps } from '../../compartido/infraestructura/deps';
import { comoRestaurante, type Entorno } from '../../compartido/infraestructura/http';
import { ventas } from './interno/esquema';
import { exportarEntregados } from './interno/exportador';
import { liquidarMes } from './interno/liquidar-mes';

/** Cuánto hay que pagarle a cada restaurante. No llama a nadie: anota lo que cuentan los demás. */
export const crearLiquidaciones = ({ db, bus }: Deps) => ({
  rutas: () => new Hono<Entorno>()
    .get('/entregados.csv', comoRestaurante, async (c) => c.text(await exportarEntregados(db, c.get('restauranteId'))))
    .get('/:mes', comoRestaurante, async (c) =>
      c.json(await liquidarMes(db, { restauranteId: c.get('restauranteId'), mes: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).parse(c.req.param('mes')) }))),
  suscribir() {
    const anotar = async (pedidoId: string, datos: Partial<typeof ventas.$inferInsert>) => {
      await db.insert(ventas).values({ pedidoId, ...datos }).onConflictDoUpdate({ target: ventas.pedidoId, set: datos });
    };
    bus.al('PedidoRealizado', 'liquidaciones', (e) => anotar(e.pedidoId, { restauranteId: e.restauranteId, totalCentavos: e.totalCentavos }));
    bus.al('PagoConfirmado', 'liquidaciones', (e) => anotar(e.pedidoId, { pagada: true }));
    bus.al('EntregaCompletada', 'liquidaciones', (e) => anotar(e.pedidoId, { entregadaEn: new Date(e.ocurrioEn) }));
  },
});
