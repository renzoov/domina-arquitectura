import { and, eq, ne } from 'drizzle-orm';
import type { Deps } from '../../../compartido/infraestructura/deps';
import { anotar } from '../../../compartido/infraestructura/outbox';
import { intentos, outbox, reembolsos } from './esquema';
import type { Confirmacion, Pasarela } from './puertos/pasarela';

export interface DepsPagos extends Deps { pasarela: Pasarela }

// #region cobrar
/** Anota el intento y después llama a la pasarela: si el proceso se cae entre medio, siempre hay a qué asociar la respuesta. */
export async function iniciarCobro({ db, pasarela, reloj }: DepsPagos, c: { pedidoId: string; montoCentavos: number }): Promise<{ intentoId: string }> {
  const nuevo = { id: crypto.randomUUID(), ...c };
  await db.transaction(async (tx) => {
    const [guardado] = await tx.insert(intentos).values(nuevo).onConflictDoNothing().returning();
    if (guardado) await anotar(tx, outbox, { tipo: 'PagoIniciado', version: 1, pedidoId: c.pedidoId, ocurrioEn: reloj.ahora().toISOString() });
  });
  const [intento] = await db.select().from(intentos).where(and(eq(intentos.pedidoId, c.pedidoId), ne(intentos.estado, 'rechazado')));
  if (!intento) throw new Error(`No se pudo anotar el intento de ${c.pedidoId}`);
  if (intento.referencia) return { intentoId: intento.id };          // ya se había pedido: no se cobra dos veces
  const { referencia } = await pasarela.iniciarCobro({ intentoId: intento.id, montoCentavos: intento.montoCentavos });
  await db.update(intentos).set({ referencia }).where(eq(intentos.id, intento.id));
  return { intentoId: intento.id };
}
// #endregion cobrar

// #region confirmar
/** Llega por el webhook. El intento cambia una sola vez, aunque la pasarela avise dos: el evento también sale una vez. */
export async function confirmarCobro({ db, reloj }: DepsPagos, c: Confirmacion): Promise<void> {
  await db.transaction(async (tx) => {
    const [intento] = await tx.update(intentos).set(c.aprobado ? { estado: 'confirmado' } : { estado: 'rechazado', motivo: c.motivo })
      .where(and(eq(intentos.id, c.intentoId), eq(intentos.estado, 'pendiente'))).returning();
    if (!intento) return;
    const base = { version: 1 as const, pedidoId: intento.pedidoId, ocurrioEn: reloj.ahora().toISOString() };
    await anotar(tx, outbox, c.aprobado ? { ...base, tipo: 'PagoConfirmado', montoCentavos: intento.montoCentavos } : { ...base, tipo: 'PagoRechazado', motivo: c.motivo });
  });
}
// #endregion confirmar

export async function reembolsar({ db, pasarela }: DepsPagos, e: { pedidoId: string; reembolsarCentavos: number }): Promise<void> {
  if (e.reembolsarCentavos === 0) return;                            // no se había pagado
  await db.insert(reembolsos).values({ pedidoId: e.pedidoId, montoCentavos: e.reembolsarCentavos }).onConflictDoNothing();
  const [r] = await db.select({ estado: reembolsos.estado, montoCentavos: reembolsos.montoCentavos, referencia: intentos.referencia }).from(reembolsos)
    .innerJoin(intentos, and(eq(intentos.pedidoId, reembolsos.pedidoId), eq(intentos.estado, 'confirmado'))).where(eq(reembolsos.pedidoId, e.pedidoId));
  if (r?.estado !== 'pendiente' || !r.referencia) return;            // ya se devolvió
  await pasarela.reembolsar({ referencia: r.referencia, montoCentavos: r.montoCentavos });
  await db.update(reembolsos).set({ estado: 'emitido' }).where(eq(reembolsos.pedidoId, e.pedidoId));
}
