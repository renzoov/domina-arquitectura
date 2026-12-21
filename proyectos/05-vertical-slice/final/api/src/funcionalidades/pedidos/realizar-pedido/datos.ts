import { eq } from 'drizzle-orm';
import { Dinero } from '../../../dominio/dinero';
import type { Pedido } from '../../../dominio/pedido';
import { Restaurante, type Linea } from '../../../dominio/restaurante';
import { Ubicacion } from '../../../dominio/ubicacion';
import type { Db } from '../../../infraestructura/db';
import { lineas, pedidos, restaurantes } from '../../../infraestructura/esquema';

// #region datos
export async function cargarRestaurante(db: Db, id: string): Promise<Restaurante | null> {
  const f = await db.query.restaurantes.findFirst({ where: eq(restaurantes.id, id), with: { platos: true } });
  return f ? new Restaurante({
    id: f.id, nombre: f.nombre, abre: f.abre, cierra: f.cierra,
    minimo: Dinero.centavos(f.minimoCentavos), tarifaPorKm: Dinero.centavos(f.tarifaPorKmCentavos),
    ubicacion: Ubicacion.en(f.latitud, f.longitud),
    menu: f.platos.map((p) => ({ id: p.id, nombre: p.nombre, precio: Dinero.centavos(p.precioCentavos) })),
  }) : null;
}

interface Nuevo { pedido: Pedido; lineas: Linea[]; destino: Ubicacion; clienteId: string; restauranteId: string }

export async function guardarPedido(db: Db, { pedido, lineas: platos, destino, clienteId, restauranteId }: Nuevo) {
  await db.transaction(async (tx) => {
    await tx.insert(pedidos).values({
      id: pedido.id, clienteId, restauranteId, estado: pedido.estado, destinoLatitud: destino.latitud, destinoLongitud: destino.longitud,
      subtotalCentavos: pedido.subtotal.centavos, envioCentavos: pedido.envio.centavos, totalCentavos: pedido.total.centavos,
    });
    await tx.insert(lineas).values(platos.map((l) => ({
      pedidoId: pedido.id, platoId: l.platoId, nombre: l.nombre, cantidad: l.cantidad, precioCentavos: l.precio.centavos,
    })));
  });
}
// #endregion datos
