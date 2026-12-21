import { Dinero } from '@pedidos/compartido';
import { eq } from 'drizzle-orm';
import type { ClienteId, PedidoId, PlatoId, RestauranteId } from '../../../compartido/dominio/ids';
import type { Db } from '../../../compartido/infraestructura/db';
import { guardarEventos } from '../../../compartido/infraestructura/outbox';
import { Cantidad } from '../dominio/cantidad';
import { Direccion } from '../dominio/direccion';
import { PedidoNoEncontrado } from '../dominio/errores';
import type { EstadoDelPedido } from '../dominio/estado';
import { Linea } from '../dominio/linea';
import { Pedido } from '../dominio/pedido';
import type { RepositorioDePedidos } from '../dominio/repositorio-de-pedidos';
import { lineas, pedidos } from './esquema';
import { aEventoPublicado } from './traducir-eventos';

export class RepositorioDePedidosDrizzle implements RepositorioDePedidos {
  constructor(private readonly db: Db) {}
  async obtener(id: PedidoId): Promise<Pedido> {
    const [f] = await this.db.select().from(pedidos).where(eq(pedidos.id, id));
    if (!f) throw new PedidoNoEncontrado();
    const susLineas = await this.db.select().from(lineas).where(eq(lineas.pedidoId, id));
    return Pedido.reconstruir({
      id, clienteId: f.clienteId as ClienteId, restauranteId: f.restauranteId as RestauranteId, estado: f.estado as EstadoDelPedido, version: f.version, cupon: f.cupon,
      direccion: Direccion.en(f.calle, f.latitud, f.longitud),
      envio: Dinero.centavos(f.envioCentavos), descuento: Dinero.centavos(f.descuentoCentavos), pagado: Dinero.centavos(f.pagadoCentavos),
      lineas: susLineas.map((l) => new Linea(l.platoId as PlatoId, l.nombre, Dinero.centavos(l.precioCentavos), Cantidad.de(l.cantidad))),
    });
  }
  async guardar(p: Pedido): Promise<void> {
    await this.db.transaction(async (tx) => {
      const fila = { ...aFila(p), version: p.version + 1 };
      const r = p.version === 0   // todavía no está en la base
        ? await tx.insert(pedidos).values(fila).onConflictDoNothing().returning({ id: pedidos.id })
        : await tx.update(pedidos).set(fila).where(eq(pedidos.id, p.id)).returning({ id: pedidos.id });
      // Falta: que solo guarde si nadie lo cambió desde que se leyó. Si no guardó nada, ConflictoDeConcurrencia.
      void r;

      if (p.version === 0) {       // las líneas no cambian después de realizar el pedido
        await tx.insert(lineas).values(p.resumenDeLineas.map((l) => ({ pedidoId: p.id, platoId: l.platoId, nombre: l.nombre, precioCentavos: l.precio.centavos, cantidad: l.cantidad })));
      }
      await guardarEventos(tx, p.extraerEventos().map(aEventoPublicado));
    });
  }
}

const aFila = (p: Pedido) => ({
  id: p.id, clienteId: p.clienteId, restauranteId: p.restauranteId, estado: p.estado, cupon: p.cupon,
  calle: p.direccion.calle, latitud: p.direccion.latitud, longitud: p.direccion.longitud,
  envioCentavos: p.envio.centavos, descuentoCentavos: p.descuento.centavos, totalCentavos: p.total.centavos, pagadoCentavos: p.pagado.centavos,
});
