import { and, eq, ne } from 'drizzle-orm';
import type { Deps } from '../../../compartido/infraestructura/deps';
import { anotar } from '../../../compartido/infraestructura/outbox';
import { intentos, outbox, reembolsos } from './esquema';
import type { Confirmacion, Pasarela } from './puertos/pasarela';
import { porEscribir } from '../../../compartido/dominio/por-escribir';

export interface DepsPagos extends Deps { pasarela: Pasarela }
/** Anota el intento y después llama a la pasarela: si el proceso se cae entre medio, siempre hay a qué asociar la respuesta. */
export async function iniciarCobro({ db, pasarela }: DepsPagos, c: { pedidoId: string; montoCentavos: number }): Promise<{ intentoId: string }> {
  const nuevo = { id: crypto.randomUUID(), ...c };
  await db.insert(intentos).values(nuevo).onConflictDoNothing();
  const [intento] = await db.select().from(intentos).where(and(eq(intentos.pedidoId, c.pedidoId), ne(intentos.estado, 'rechazado')));
  if (!intento) throw new Error(`No se pudo anotar el intento de ${c.pedidoId}`);
  if (intento.referencia) return { intentoId: intento.id };          // ya se había pedido: no se cobra dos veces
  const { referencia } = await pasarela.iniciarCobro({ intentoId: intento.id, montoCentavos: intento.montoCentavos });
  await db.update(intentos).set({ referencia }).where(eq(intentos.id, intento.id));
  return { intentoId: intento.id };
}
/** Llega por el webhook. El intento cambia una sola vez, aunque la pasarela avise dos: el evento también sale una vez. */
export async function confirmarCobro(_deps: DepsPagos, _c: Confirmacion): Promise<void> {
  // El cambio del intento y su evento (PagoConfirmado o PagoRechazado) van en la misma transacción.
  porEscribir('confirmarCobro');
}

/** El mismo reembolso puede pedirse dos veces, y se devuelve una. Si no se había pagado, no hay nada que devolver. */
export async function reembolsar(_deps: DepsPagos, _e: { pedidoId: string; reembolsarCentavos: number }): Promise<void> {
  porEscribir('reembolsar');
}
