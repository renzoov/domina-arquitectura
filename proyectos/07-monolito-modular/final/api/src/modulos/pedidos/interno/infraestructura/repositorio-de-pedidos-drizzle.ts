import { Dinero } from '@pedidos/compartido';
import { and, eq } from 'drizzle-orm';
import { ConflictoDeConcurrencia } from '../../../../compartido/dominio/error-de-dominio';
import type { ClienteId, PedidoId, PlatoId, RestauranteId } from '../../../../compartido/dominio/ids';
import type { Db, Tx } from '../../../../compartido/infraestructura/db';
import { anotar } from '../../../../compartido/infraestructura/outbox';
import { Cantidad } from '../dominio/cantidad';
import { Direccion } from '../dominio/direccion';
import { CuponRechazado, PedidoNoEncontrado } from '../dominio/errores';
import type { EstadoDelPedido } from '../dominio/estado';
import { Linea } from '../dominio/linea';
import { Pedido } from '../dominio/pedido';
import type { RepositorioDePedidos } from '../dominio/repositorio-de-pedidos';
import { lineas, outbox, pedidos, seguimiento, usosDeCupon } from './esquema';
import { aEventoDeIntegracion } from './traductor';

export class RepositorioDePedidosDrizzle implements RepositorioDePedidos {
  constructor(private readonly db: Db) {}

  async obtener(id: PedidoId): Promise<Pedido> {
    const [f] = await this.db.select().from(pedidos).where(eq(pedidos.id, id));
    if (!f) throw new PedidoNoEncontrado();
    const susLineas = await this.db.select().from(lineas).where(eq(lineas.pedidoId, id));
    return Pedido.reconstruir({
      id, clienteId: f.clienteId as ClienteId, estado: f.estado as EstadoDelPedido, version: f.version, cupon: f.cupon,
      restaurante: { id: f.restauranteId as RestauranteId, nombre: f.restaurante, ubicacion: { latitud: f.origenLatitud, longitud: f.origenLongitud } },
      direccion: Direccion.en(f.calle, f.latitud, f.longitud),
      envio: Dinero.centavos(f.envioCentavos), descuento: Dinero.centavos(f.descuentoCentavos), pagado: Dinero.centavos(f.pagadoCentavos),
      lineas: susLineas.map((l) => new Linea(l.platoId as PlatoId, l.nombre, Dinero.centavos(l.precioCentavos), Cantidad.de(l.cantidad))),
    });
  }

  // #region guardar
  /** Todo esto es del módulo, así que va en una transacción: el pedido, el uso del cupón y los eventos. */
  async guardar(p: Pedido): Promise<void> {
    await this.db.transaction(async (tx) => {
      if (p.version === 0) await insertar(tx, p);
      else await actualizar(tx, p);
      await anotar(tx, outbox, ...p.extraerEventos().map((e) => aEventoDeIntegracion(e, p)));
    });
  }
  // #endregion guardar
}

async function insertar(tx: Tx, p: Pedido) {
  await tx.insert(pedidos).values({ ...aFila(p), version: 1 });
  await tx.insert(seguimiento).values({ pedidoId: p.id });
  await tx.insert(lineas).values(p.resumenDeLineas.map((l) => ({ pedidoId: p.id, platoId: l.platoId, nombre: l.nombre, precioCentavos: l.precio.centavos, cantidad: l.cantidad })));
  if (!p.cupon) return;
  const uso = await tx.insert(usosDeCupon).values({ codigo: p.cupon, clienteId: p.clienteId, pedidoId: p.id }).onConflictDoNothing().returning();
  if (uso.length === 0) throw new CuponRechazado('ya_usado');        // otro pedido del mismo cliente llegó antes: se deshace todo
}

async function actualizar(tx: Tx, p: Pedido) {
  const r = await tx.update(pedidos).set({ ...aFila(p), version: p.version + 1 })
    .where(and(eq(pedidos.id, p.id), eq(pedidos.version, p.version))).returning({ id: pedidos.id });
  if (r.length === 0) throw new ConflictoDeConcurrencia('El pedido', p.id);
  if (p.estado === 'cancelado' || p.estado === 'rechazado') await tx.delete(usosDeCupon).where(eq(usosDeCupon.pedidoId, p.id));   // recupera su cupón
}

const aFila = (p: Pedido) => ({
  id: p.id, clienteId: p.clienteId, estado: p.estado, cupon: p.cupon,
  restauranteId: p.restaurante.id, restaurante: p.restaurante.nombre, origenLatitud: p.restaurante.ubicacion.latitud, origenLongitud: p.restaurante.ubicacion.longitud,
  calle: p.direccion.calle, latitud: p.direccion.latitud, longitud: p.direccion.longitud,
  envioCentavos: p.envio.centavos, descuentoCentavos: p.descuento.centavos, totalCentavos: p.total.centavos, pagadoCentavos: p.pagado.centavos,
});
