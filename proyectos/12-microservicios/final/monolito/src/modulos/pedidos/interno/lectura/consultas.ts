import { setTimeout as esperar } from 'node:timers/promises';
import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import { consulta } from '@pedidos/plataforma/pipeline';
import type { DepsPedidos } from '../deps';
import { PedidoNoEncontrado } from '../dominio/errores';
import { lineas, pedidos } from '../infraestructura/esquema';
import { seguimiento, type FilaDeSeguimiento, type NombreDePaso } from './esquema';

const ESPERA_MS = 2_000;
const EN_LA_COCINA: NombreDePaso[] = ['en_cocina', 'listo', 'en_camino', 'entregado'];

// #region ver-seguimiento
/** Quien acaba de pedir llega antes que la proyección. En lugar de un 404, que sería falso, se espera un momento. */
export const verSeguimiento = consulta('ver-seguimiento', z.object({ pedidoId: z.uuid(), clienteId: z.uuid() }), async (p, { db }: DepsPedidos) => {
  const leer = async () => (await db.select().from(seguimiento).where(and(eq(seguimiento.pedidoId, p.pedidoId), eq(seguimiento.clienteId, p.clienteId))))[0];
  let fila = await leer();
  if (!fila) {
    // Antes de esperar, el lado de escritura dice si el pedido existe y es de esta persona.
    const [pedido] = await db.select().from(pedidos).where(and(eq(pedidos.id, p.pedidoId), eq(pedidos.clienteId, p.clienteId)));
    if (!pedido) throw new PedidoNoEncontrado();
    for (const limite = Date.now() + ESPERA_MS; !fila && Date.now() < limite; fila = await leer()) await esperar(50);
    fila ??= recienRecibido(pedido);                       // se acabó el tiempo: lo mínimo que se sabe, y es verdad
  }
  return conLoQuePuedeHacer(fila);
});
// #endregion ver-seguimiento

/** Soporte puede ver el de cualquiera, y no necesita saber de quién es. */
export const paraSoporte = consulta('seguimiento-para-soporte', z.object({ pedidoId: z.uuid() }), async (p, { db }: DepsPedidos) => {
  const [fila] = await db.select().from(seguimiento).where(eq(seguimiento.pedidoId, p.pedidoId));
  if (!fila) throw new PedidoNoEncontrado();
  const { clienteId: _, ...resto } = fila;
  return resto;
});

export function conLoQuePuedeHacer(fila: FilaDeSeguimiento) {
  const enPie = !fila.cierre && !fila.cancelando && !fila.pasos.some((x) => EN_LA_COCINA.includes(x.nombre));
  return { ...fila, sePuedeCancelar: enPie, sePuedePagar: enPie && (fila.pago === 'sin_pagar' || fila.pago === 'rechazado') };
}

const recienRecibido = (p: typeof pedidos.$inferSelect): FilaDeSeguimiento => ({
  pedidoId: p.id, clienteId: p.clienteId, restaurante: p.restaurante, platos: [], envioCentavos: p.envioCentavos, descuentoCentavos: p.descuentoCentavos, totalCentavos: p.totalCentavos,
  pasos: [{ nombre: 'recibido', en: p.creadoEn.toISOString() }], pago: 'sin_pagar', cierre: null, cancelando: false, version: 0, estimadoPara: null, repartidor: null, realizadoEn: p.creadoEn,
});

export const misPedidos = consulta('mis-pedidos', z.object({ clienteId: z.uuid() }), async (p, { db }: DepsPedidos) =>
  db.select({ id: seguimiento.pedidoId, restaurante: seguimiento.restaurante, totalCentavos: seguimiento.totalCentavos, pasos: seguimiento.pasos, cierre: seguimiento.cierre })
    .from(seguimiento).where(eq(seguimiento.clienteId, p.clienteId)).orderBy(desc(seguimiento.realizadoEn)).limit(50));

// #region sin-otro-modelo
/** Esta pantalla no necesita otro modelo: son pocas filas, de un solo módulo. Lee las tablas de siempre. */
export const pedidosPorResponder = consulta('pedidos-por-responder', z.object({ restauranteId: z.uuid() }), async (p, { db }: DepsPedidos) => {
  const filas = await db.select({ id: pedidos.id, totalCentavos: pedidos.totalCentavos, pagadoCentavos: pedidos.pagadoCentavos, notas: pedidos.notas }).from(pedidos)
    .where(and(eq(pedidos.restauranteId, p.restauranteId), eq(pedidos.estado, 'pendiente'))).orderBy(asc(pedidos.creadoEn)).limit(50);
  const platos = filas.length ? await db.select().from(lineas).where(inArray(lineas.pedidoId, filas.map((f) => f.id))) : [];
  return filas.map(({ pagadoCentavos, ...f }) => ({ ...f, pagado: pagadoCentavos > 0, platos: platos.filter((l) => l.pedidoId === f.id).map((l) => ({ nombre: l.nombre, cantidad: l.cantidad })) }));
});
// #endregion sin-otro-modelo
