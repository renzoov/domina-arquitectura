import { and, eq } from 'drizzle-orm';
import type { Deps } from '../../../compartido/infraestructura/deps';
import { anotar } from '../../../compartido/infraestructura/outbox';
import { comandas, outbox, porPreparar, type Encargo } from './esquema';

// #region crear-comanda
/** Cada evento anota lo suyo y mira si ya está todo. No importa cuál llegue primero, ni si llega dos veces. */
export async function anotarYCrear({ db, reloj }: Deps, pedidoId: string, llego: { encargo: Encargo } | { pagado: true }): Promise<void> {
  await db.transaction(async (tx) => {
    const [p] = await tx.insert(porPreparar).values({ pedidoId, ...llego }).onConflictDoUpdate({ target: porPreparar.pedidoId, set: llego }).returning();
    if (!p?.encargo || !p.pagado || p.cancelado) return;

    const { restauranteId } = p.encargo;
    const [nueva] = await tx.insert(comandas).values({ pedidoId, restauranteId, encargo: p.encargo }).onConflictDoNothing().returning();
    if (nueva) await anotar(tx, outbox, { tipo: 'ComandaCreada', version: 1, pedidoId, restauranteId, ocurrioEn: reloj.ahora().toISOString() });
  });
}

/** Si nadie empezó a cocinar, se descarta. Si ya se está cocinando, no hay vuelta atrás. */
export async function descartarSiNoEmpezo({ db }: Deps, pedidoId: string): Promise<void> {
  await db.transaction(async (tx) => {
    await tx.insert(porPreparar).values({ pedidoId, cancelado: true }).onConflictDoUpdate({ target: porPreparar.pedidoId, set: { cancelado: true } });
    await tx.update(comandas).set({ estado: 'descartada' }).where(and(eq(comandas.pedidoId, pedidoId), eq(comandas.estado, 'pendiente')));
  });
}
// #endregion crear-comanda
