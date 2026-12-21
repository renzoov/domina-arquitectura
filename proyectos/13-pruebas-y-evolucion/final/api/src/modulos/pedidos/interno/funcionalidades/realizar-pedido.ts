import { Dinero } from '@pedidos/compartido';
import { and, count, eq } from 'drizzle-orm';
import { z } from 'zod';
import { ClienteId, PlatoId, RestauranteId } from '../../../../compartido/dominio/ids';
import { comando } from '../../../../compartido/infraestructura/pipeline';
import type { DepsPedidos } from '../deps';
import { Cantidad } from '../dominio/cantidad';
import { Cupon } from '../dominio/cupon';
import { Direccion } from '../dominio/direccion';
import { CuponRechazado, PlatoNoDisponible, PrecioCambiado, RestauranteNoEncontrado } from '../dominio/errores';
import { Pedido } from '../dominio/pedido';
import { ValidadorDeCupones } from '../dominio/validador-de-cupones';
import { cupones, usosDeCupon } from '../infraestructura/esquema';

export const cuerpoRealizar = z.object({
  restauranteId: z.uuid(),
  platos: z.array(z.object({ platoId: z.uuid(), cantidad: z.number() })).min(1).max(50)
    .refine((ps) => new Set(ps.map((p) => p.platoId)).size === ps.length, 'Cada plato va una sola vez, con su cantidad'),
  direccion: z.object({ calle: z.string().max(200), latitud: z.number(), longitud: z.number() }),
  cupon: z.string().trim().toUpperCase().max(20).optional(),
  /** Lo que el cliente vio en pantalla. Si el menú cambió mientras tanto, se le avisa en lugar de cobrarle otra cosa. */
  subtotalVistoCentavos: z.number().int().optional(),
});
const esquema = cuerpoRealizar.extend({ clienteId: z.uuid() });

// #region realizar
export const realizarPedido = comando('realizar-pedido', esquema, async (p, deps: DepsPedidos) => {
  const [restaurante, ofrecidos] = await Promise.all([deps.menu.restaurante(p.restauranteId), deps.menu.platos(p.platos.map((x) => x.platoId))]);
  if (!restaurante) throw new RestauranteNoEncontrado();

  const ahora = deps.reloj.ahora();
  const direccion = Direccion.en(p.direccion.calle, p.direccion.latitud, p.direccion.longitud);
  const pedido = Pedido.realizar({
    clienteId: ClienteId.desde(p.clienteId), direccion, ahora,
    km: await deps.distancias.entre(restaurante.ubicacion, direccion),
    restaurante: {
      id: RestauranteId.desde(restaurante.id), nombre: restaurante.nombre, ubicacion: restaurante.ubicacion, abierto: restaurante.abiertoA(ahora),
      minimo: Dinero.centavos(restaurante.minimoCentavos), tarifaPorKm: Dinero.centavos(restaurante.tarifaPorKmCentavos),
    },
    platos: p.platos.map(({ platoId, cantidad }) => {
      const plato = ofrecidos.find((o) => o.platoId === platoId);
      if (!plato) throw new PlatoNoDisponible('Uno de los platos');
      return {     // el nombre y el precio son los que respondió Menú, no los que mandó el navegador
        plato: { ...plato, platoId: PlatoId.desde(platoId), restauranteId: RestauranteId.desde(plato.restauranteId), precio: Dinero.centavos(plato.precioCentavos) },
        cantidad: Cantidad.de(cantidad),
      };
    }),
  });
  if (p.subtotalVistoCentavos !== undefined && p.subtotalVistoCentavos !== pedido.subtotal.centavos) throw new PrecioCambiado(pedido.subtotal);
  const { descuentoCentavos } = await deps.precios.calcular({ restauranteId: p.restauranteId, lineas: pedido.resumenDeLineas.map((l) => ({ platoId: l.platoId, precioCentavos: l.precio.centavos, cantidad: l.cantidad })) });
  pedido.aplicarPromociones(Dinero.centavos(descuentoCentavos));
  if (p.cupon) pedido.aplicarCupon(p.cupon, await descuentoDe(deps, p.cupon, pedido, ahora));

  await deps.pedidos.guardar(pedido);
  return { pedidoId: pedido.id, totalCentavos: pedido.total.centavos };
});
// #endregion realizar

async function descuentoDe({ db }: DepsPedidos, codigo: string, pedido: Pedido, ahora: Date): Promise<Dinero> {
  const [f] = await db.select().from(cupones).where(eq(cupones.codigo, codigo));
  if (!f) throw new CuponRechazado('no_existe');
  const [usos] = await db.select({ n: count() }).from(usosDeCupon).where(and(eq(usosDeCupon.codigo, codigo), eq(usosDeCupon.clienteId, pedido.clienteId)));
  const cupon = new Cupon(codigo, f.porcentaje === null ? { fijo: Dinero.centavos(f.fijoCentavos ?? 0) } : { porcentaje: f.porcentaje },
    Dinero.centavos(f.minimoCentavos), f.valeHasta, f.restaurantes as RestauranteId[] | null);
  const r = new ValidadorDeCupones().validar(cupon, { subtotal: pedido.conPromociones, restauranteId: pedido.restaurante.id, usosDelCliente: usos?.n ?? 0, ahora });
  if (!r.aplica) throw new CuponRechazado(r.motivo);
  return r.descuento;
}
