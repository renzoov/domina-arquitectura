import { Dinero } from '@pedidos/compartido';
import { and, count, eq, ne } from 'drizzle-orm';
import { z } from 'zod';
import { PedidoId, type RestauranteId } from '../../../compartido/dominio/ids';
import type { Db } from '../../../compartido/infraestructura/db';
import { comando } from '../../../compartido/infraestructura/pipeline';
import type { DepsPedidos } from '../deps';
import { Cupon } from '../dominio/cupon';
import { CuponRechazado, PedidoNoEncontrado } from '../dominio/errores';
import { ValidadorDeCupones } from '../dominio/validador-de-cupones';
import { cupones, usosDeCupon } from '../infraestructura/esquema';

export const cuerpoCupon = z.object({ codigo: z.string().trim().toUpperCase().min(1).max(20) });
const esquema = cuerpoCupon.extend({ pedidoId: z.uuid(), clienteId: z.uuid() });

// #region aplicar
export const aplicarCupon = comando('aplicar-cupon', esquema, async (p, { db, pedidos, reloj }: DepsPedidos) => {
  const pedido = await pedidos.obtener(PedidoId.desde(p.pedidoId));
  if (pedido.clienteId !== p.clienteId) throw new PedidoNoEncontrado();
  const cupon = await buscarCupon(db, p.codigo);
  if (!cupon) throw new CuponRechazado('no_existe');

  const ahora = reloj.ahora();
  const r = new ValidadorDeCupones().validar(cupon, {
    subtotal: pedido.subtotal, restauranteId: pedido.restauranteId, usosDelCliente: await usosEnOtrosPedidos(db, p), ahora,
  });
  if (!r.aplica) throw new CuponRechazado(r.motivo);

  pedido.aplicarCupon(cupon.codigo, r.descuento, ahora);     // registra CuponAplicado
  await pedidos.guardar(pedido);                             // transacción 1: solo el pedido. El uso se registra al reaccionar
  return { totalCentavos: pedido.total.centavos };
});
// #endregion aplicar

async function buscarCupon(db: Db, codigo: string): Promise<Cupon | null> {
  const [f] = await db.select().from(cupones).where(eq(cupones.codigo, codigo));
  if (!f) return null;
  const descuento = f.porcentaje === null ? { fijo: Dinero.centavos(f.fijoCentavos ?? 0) } : { porcentaje: f.porcentaje };
  return new Cupon(f.codigo, descuento, Dinero.centavos(f.minimoCentavos), f.valeHasta, f.restaurantes as RestauranteId[] | null);
}

async function usosEnOtrosPedidos(db: Db, p: { codigo: string; clienteId: string; pedidoId: string }) {
  const [f] = await db.select({ n: count() }).from(usosDeCupon)
    .where(and(eq(usosDeCupon.codigo, p.codigo), eq(usosDeCupon.clienteId, p.clienteId), ne(usosDeCupon.pedidoId, p.pedidoId)));
  return f?.n ?? 0;
}
