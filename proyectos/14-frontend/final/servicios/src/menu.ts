import { Hono } from 'hono';

export interface Plato { id: string; nombre: string; categoria: string; precioCentavos: number; disponible: boolean }
export interface Restaurante { id: string; nombre: string; minimoCentavos: number; platos: Plato[] }

const plato = (id: string, nombre: string, categoria: string, precioCentavos: number): Plato => ({ id, nombre, categoria, precioCentavos, disponible: true });
export const datosDeMenu = (): Restaurante[] => [
  { id: 'polleria', nombre: 'Pollería Don Lucho', minimoCentavos: 1_000, platos: [plato('pollo', 'Pollo a la brasa (1/4)', 'platos', 850), plato('papas', 'Papas fritas', 'acompañamientos', 350), plato('chicha', 'Chicha morada', 'bebidas', 250)] },
  { id: 'pizzeria', nombre: 'Pizzería La Esquina', minimoCentavos: 1_500, platos: [plato('margarita', 'Pizza margarita', 'pizzas', 1_200), plato('casa', 'Pizza de la casa', 'pizzas', 1_500), plato('limonada', 'Limonada', 'bebidas', 300)] },
];

export function servicioDeMenu(restaurantes: Restaurante[]) {
  const buscar = (id: string) => restaurantes.find((r) => r.id === id);
  return new Hono()
    .get('/restaurantes', (c) => c.json(restaurantes.map(({ id, nombre, minimoCentavos }) => ({ id, nombre, minimoCentavos }))))
    .get('/restaurantes/:id', (c) => { const r = buscar(c.req.param('id')); return r ? c.json(r) : c.json({ mensaje: 'Ese restaurante no existe' }, 404); })
    .patch('/restaurantes/:id/platos/:plato', async (c) => {
      const p = buscar(c.req.param('id'))?.platos.find((x) => x.id === c.req.param('plato'));
      if (!p) return c.json({ mensaje: 'Ese plato no existe' }, 404);
      const { precioCentavos, disponible } = await c.req.json<Partial<Plato>>();
      if (precioCentavos !== undefined && !(Number.isInteger(precioCentavos) && precioCentavos > 0)) return c.json({ mensaje: 'El precio no es válido' }, 400);
      Object.assign(p, { precioCentavos: precioCentavos ?? p.precioCentavos, disponible: disponible ?? p.disponible });
      return c.json(p);
    });
}
