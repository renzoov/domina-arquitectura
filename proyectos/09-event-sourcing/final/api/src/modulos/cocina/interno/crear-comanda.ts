import { anotar } from '../../../compartido/infraestructura/outbox';
import { conReintento } from '../../../compartido/infraestructura/pipeline';
import type { DepsCocina } from './comandos';
import { comandas, outbox, porPreparar, type Encargo } from './esquema';

/** El número corto que se grita en la cocina: A-01, A-02… */
export const codigoDe = (numero: number) => `${'ABCDEFGHJK'[Math.floor(numero / 100) % 10]}-${String(numero % 100).padStart(2, '0')}`;

/** Cada evento anota lo suyo y mira si ya está todo. No importa cuál llegue primero, ni si llega dos veces. */
export async function anotarYCrear({ db, reloj }: DepsCocina, pedidoId: string, llego: { encargo: Encargo } | { pagado: true }): Promise<void> {
  await db.transaction(async (tx) => {
    const [p] = await tx.insert(porPreparar).values({ pedidoId, ...llego }).onConflictDoUpdate({ target: porPreparar.pedidoId, set: llego }).returning();
    if (!p?.encargo || !p.pagado || p.cancelado) return;

    const { restauranteId, lineas, notas } = p.encargo;
    const [nueva] = await tx.insert(comandas).values({ pedidoId, restauranteId, encargo: p.encargo }).onConflictDoNothing().returning();
    if (!nueva) return;
    await anotar(tx, outbox, {
      tipo: 'ComandaCreada', version: 1, comandaId: nueva.id, pedidoId, restauranteId, codigo: codigoDe(nueva.numero), lineas, notas, ocurrioEn: reloj.ahora().toISOString(),
    });
  });
}

/** El pedido se canceló: si todavía no hay comanda, ya no la habrá; si la hay, ella decide. */
export async function descartar({ db, comandas: repositorio, reloj }: DepsCocina, pedidoId: string): Promise<void> {
  await db.insert(porPreparar).values({ pedidoId, cancelado: true }).onConflictDoUpdate({ target: porPreparar.pedidoId, set: { cancelado: true } });
  await conReintento(async () => {
    const comanda = await repositorio.dePedido(pedidoId);
    if (!comanda) return;
    comanda.descartar(reloj.ahora());
    await repositorio.guardar(comanda);
  });
}
