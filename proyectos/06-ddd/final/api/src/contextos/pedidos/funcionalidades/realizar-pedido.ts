import { Dinero } from '@pedidos/compartido';
import { z } from 'zod';
import { ClienteId, PlatoId, RestauranteId } from '../../../compartido/dominio/ids';
import { comando } from '../../../compartido/infraestructura/pipeline';
import { enLaZona } from '../../../compartido/infraestructura/reloj';
import type { DepsPedidos } from '../deps';
import { Cantidad } from '../dominio/cantidad';
import { Direccion } from '../dominio/direccion';
import { PlatoNoDisponible, RestauranteNoEncontrado } from '../dominio/errores';
import { Horario } from '../dominio/horario';
import { Pedido } from '../dominio/pedido';

export const cuerpoRealizar = z.object({
  restauranteId: z.uuid(),
  platos: z.array(z.object({ platoId: z.uuid(), cantidad: z.number() })).min(1).max(50)
    .refine((ps) => new Set(ps.map((p) => p.platoId)).size === ps.length, 'Cada plato va una sola vez, con su cantidad'),
  direccion: z.object({ calle: z.string().max(200), latitud: z.number(), longitud: z.number() }),
});
const esquema = cuerpoRealizar.extend({ clienteId: z.uuid() });

// #region realizar
/** El servicio de aplicación: junta lo que el pedido necesita y lo guarda. No tiene ni una regla. */
export const realizarPedido = comando('realizar-pedido', esquema, async (p, { menu, distancias, pedidos, reloj }: DepsPedidos) => {
  const [restaurante, ofrecidos] = await Promise.all([menu.restaurante(p.restauranteId), menu.platos(p.platos.map((x) => x.platoId))]);
  if (!restaurante) throw new RestauranteNoEncontrado();

  const direccion = Direccion.en(p.direccion.calle, p.direccion.latitud, p.direccion.longitud);
  const ahora = reloj.ahora();
  const pedido = Pedido.realizar({
    clienteId: ClienteId.desde(p.clienteId),
    restaurante: {
      id: RestauranteId.desde(restaurante.id), nombre: restaurante.nombre, horario: Horario.de(restaurante.franjas),
      minimo: Dinero.centavos(restaurante.minimoCentavos), tarifaPorKm: Dinero.centavos(restaurante.tarifaPorKmCentavos),
    },
    platos: p.platos.map(({ platoId, cantidad }) => {
      const plato = ofrecidos.find((o) => o.platoId === platoId);
      if (!plato) throw new PlatoNoDisponible('Uno de los platos');
      return {
        cantidad: Cantidad.de(cantidad),
        plato: { platoId: PlatoId.desde(platoId), restauranteId: RestauranteId.desde(plato.restauranteId), nombre: plato.nombre, precio: Dinero.centavos(plato.precioCentavos), agotado: plato.agotado },
      };
    }),
    direccion, km: await distancias.entre(restaurante.ubicacion, direccion), ahora, momento: enLaZona(ahora, restaurante.zona),
  });
  await pedidos.guardar(pedido);     // solo el pedido, con sus eventos
  return { pedidoId: pedido.id, envioCentavos: pedido.envio.centavos, totalCentavos: pedido.total.centavos };
});
// #endregion realizar
