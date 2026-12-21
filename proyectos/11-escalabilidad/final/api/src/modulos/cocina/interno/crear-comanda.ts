import { eq } from 'drizzle-orm';
import type { Tx } from '../../../compartido/infraestructura/db';
import { anotar } from '../../../compartido/infraestructura/outbox';
import { comandas, outbox, porPreparar, type Encargo } from './esquema';
import { RepositorioDeComandas } from './repositorio-de-comandas';

/** El número corto que se grita en la cocina: A-01, A-02… */
export const codigoDe = (numero: number) => `${'ABCDEFGHJK'[Math.floor(numero / 100) % 10]}-${String(numero % 100).padStart(2, '0')}`;

// #region crear
/** Cada evento anota lo suyo y mira si ya está todo. No importa cuál llegue primero. */
export async function anotarYCrear(tx: Tx, pedidoId: string, llego: { encargo: Encargo } | { pagado: true }, ahora: Date): Promise<void> {
  const [p] = await tx.insert(porPreparar).values({ pedidoId, ...llego }).onConflictDoUpdate({ target: porPreparar.pedidoId, set: llego }).returning();
  if (!p?.encargo || !p.pagado || p.cancelado) return;

  const { restauranteId, lineas, notas } = p.encargo;
  const [nueva] = await tx.insert(comandas).values({ pedidoId, restauranteId, encargo: p.encargo }).onConflictDoNothing().returning();
  if (!nueva) return;
  await anotar(tx, outbox, {
    tipo: 'ComandaCreada', version: 1, comandaId: nueva.id, pedidoId, restauranteId, codigo: codigoDe(nueva.numero), lineas, notas, ocurrioEn: ahora.toISOString(),
  });
}
// #endregion crear

// #region anular
/** Si todavía no hay comanda, ya no la habrá. Si la hay, ella decide. Devuelve si quedó anulada: que no exista también vale. */
export async function descartar(tx: Tx, pedidoId: string, ahora: Date): Promise<boolean> {
  await tx.insert(porPreparar).values({ pedidoId, cancelado: true }).onConflictDoUpdate({ target: porPreparar.pedidoId, set: { cancelado: true } });
  const repositorio = new RepositorioDeComandas(tx), comanda = await repositorio.dePedido(pedidoId);
  if (!comanda) return true;
  const sePudo = comanda.descartar(ahora);
  await repositorio.guardar(comanda);
  if (!sePudo) await tx.update(porPreparar).set({ cancelado: false }).where(eq(porPreparar.pedidoId, pedidoId));
  return sePudo;
}

/** El comando de la saga: siempre se contesta, para que no se quede esperando. */
export async function anular(tx: Tx, pedidoId: string, ahora: Date): Promise<void> {
  const tipo = await descartar(tx, pedidoId, ahora) ? 'ComandaAnulada' : 'AnulacionRechazada';
  await anotar(tx, outbox, { tipo, version: 1, pedidoId, ocurrioEn: ahora.toISOString() });
}
// #endregion anular
