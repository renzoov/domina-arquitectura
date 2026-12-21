import { randomUUID } from 'node:crypto';
import { Hono } from 'hono';
import type { Restaurante } from './menu';

export type Estado = 'confirmado' | 'en_cocina' | 'listo' | 'en_camino' | 'entregado' | 'cancelado';
export interface Pedido { id: string; clienteId: string; restauranteId: string; restaurante: string; estado: Estado; lineas: { nombre: string; cantidad: number }[]; totalCentavos: number; creadoEn: number }
export interface Cupon { codigo: string; tipo: 'porcentaje' | 'fijo'; valor: number }

const CUPONES: Cupon[] = [{ codigo: 'HOLA5', tipo: 'fijo', valor: 500 }, { codigo: 'DIEZ', tipo: 'porcentaje', valor: 10 }];
const CINCO_MINUTOS = 5 * 60_000;

export function servicioDePedidos(menu: Restaurante[], pedidos: Map<string, Pedido>, ahora = () => Date.now()) {
  // #region puede-cancelar
  /** La regla vive aquí. Las pantallas reciben la respuesta y muestran el botón, o no. */
  const puedeCancelar = (p: Pedido) => p.estado === 'confirmado' && ahora() - p.creadoEn < CINCO_MINUTOS;
  // #endregion puede-cancelar
  const suyo = (id: string, clienteId?: string) => { const p = pedidos.get(id); return p && p.clienteId === clienteId ? p : undefined; };
  const pasar = (id: string, desde: Estado, hacia: Estado) => { const p = pedidos.get(id); if (p?.estado !== desde) return false; p.estado = hacia; return true; };

  return new Hono()
    .get('/cupones/:codigo', (c) => { const x = CUPONES.find((q) => q.codigo === c.req.param('codigo').toUpperCase()); return x ? c.json(x) : c.json({ mensaje: 'Ese cupón no existe' }, 404); })
    .post('/pedidos', async (c) => {
      const d = await c.req.json<{ restauranteId: string; lineas: { platoId: string; cantidad: number }[]; cupon?: string; totalVistoCentavos: number }>();
      const r = menu.find((x) => x.id === d.restauranteId), lineas = d.lineas.map((l) => ({ ...l, plato: r?.platos.find((p) => p.id === l.platoId) }));
      if (!r || !lineas.length || lineas.some((l) => !l.plato?.disponible || !(l.cantidad >= 1 && l.cantidad <= 20))) return c.json({ mensaje: 'Uno de los platos ya no está disponible' }, 422);
      const bruto = lineas.reduce((s, l) => s + l.plato!.precioCentavos * l.cantidad, 0);
      if (bruto < r.minimoCentavos) return c.json({ mensaje: 'Tu pedido no llega al mínimo del restaurante' }, 422);
      const q = CUPONES.find((x) => x.codigo === d.cupon);
      if (d.cupon && !q) return c.json({ mensaje: 'Ese cupón no existe' }, 422);
      const totalCentavos = Math.max(0, bruto - (!q ? 0 : q.tipo === 'fijo' ? q.valor : Math.floor((bruto * q.valor) / 100)));
      // El total de la pantalla solo sirve para darse cuenta de que algo cambió. Se cobra el de aquí.
      if (d.totalVistoCentavos !== totalCentavos) return c.json({ mensaje: 'Los precios cambiaron. Revisa tu pedido antes de confirmar' }, 409);
      const p: Pedido = { id: randomUUID(), clienteId: c.req.header('x-cliente-id') ?? '', restauranteId: r.id, restaurante: r.nombre, estado: 'confirmado', totalCentavos, creadoEn: ahora(), lineas: lineas.map((l) => ({ nombre: l.plato!.nombre, cantidad: l.cantidad })) };
      pedidos.set(p.id, p);
      return c.json({ id: p.id }, 201);
    })
    .get('/pedidos/:id', (c) => { const p = suyo(c.req.param('id'), c.req.header('x-cliente-id')); return p ? c.json({ ...p, puedeCancelar: puedeCancelar(p) }) : c.json({ mensaje: 'No encontramos ese pedido' }, 404); })
    .post('/pedidos/:id/cancelar', (c) => {
      const p = suyo(c.req.param('id'), c.req.header('x-cliente-id'));
      if (!p) return c.json({ mensaje: 'No encontramos ese pedido' }, 404);
      if (!puedeCancelar(p)) return c.json({ mensaje: 'Ya no se puede cancelar' }, 409);
      p.estado = 'cancelado';
      return c.body(null, 204);
    })
    .get('/restaurantes/:id/pedidos', (c) => c.json([...pedidos.values()].filter((p) => p.restauranteId === c.req.param('id') && ['confirmado', 'en_cocina'].includes(p.estado)).map(({ clienteId: _, ...p }) => p)))
    .post('/pedidos/:id/empezar', (c) => pasar(c.req.param('id'), 'confirmado', 'en_cocina') ? c.body(null, 204) : c.json({ mensaje: 'Ese pedido está en otro paso' }, 409))
    .post('/pedidos/:id/listo', (c) => pasar(c.req.param('id'), 'en_cocina', 'listo') ? c.body(null, 204) : c.json({ mensaje: 'Ese pedido está en otro paso' }, 409));
}
