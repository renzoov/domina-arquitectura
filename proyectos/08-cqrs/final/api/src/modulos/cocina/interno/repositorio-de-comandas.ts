import { and, eq } from 'drizzle-orm';
import { ConflictoDeConcurrencia } from '../../../compartido/dominio/error-de-dominio';
import type { BaseDeDatos } from '../../../compartido/infraestructura/db';
import { anotar } from '../../../compartido/infraestructura/outbox';
import { Comanda, ComandaNoEncontrada } from './dominio/comanda';
import { comandas, outbox } from './esquema';

export class RepositorioDeComandas {
  constructor(private readonly db: BaseDeDatos) {}

  async obtener(id: string, restauranteId: string): Promise<Comanda> {
    const [f] = await this.db.select().from(comandas).where(and(eq(comandas.id, id), eq(comandas.restauranteId, restauranteId)));
    if (!f) throw new ComandaNoEncontrada();               // no existe, o es de otro restaurante
    return new Comanda(f.id, f.restauranteId, f.estado, f.version);
  }

  async dePedido(pedidoId: string): Promise<Comanda | null> {
    const [f] = await this.db.select().from(comandas).where(eq(comandas.pedidoId, pedidoId));
    return f ? new Comanda(f.id, f.restauranteId, f.estado, f.version) : null;
  }

  // #region guardar
  /** Guarda el agregado y sus eventos. No toca la tabla de la pantalla: eso es trabajo de la proyección. */
  async guardar(c: Comanda): Promise<void> {
    const eventos = c.extraerEventos();
    if (eventos.length === 0) return;
    await this.db.transaction(async (tx) => {
      const [f] = await tx.update(comandas).set({ estado: c.estado, version: c.version + 1 })
        .where(and(eq(comandas.id, c.id), eq(comandas.version, c.version))).returning();
      if (!f) throw new ConflictoDeConcurrencia('La comanda', c.id);
      const { clienteId, origen, destino } = f.encargo;
      for (const { tipo, ocurrioEn } of eventos) {
        const base = { version: 1 as const, comandaId: c.id, pedidoId: f.pedidoId, restauranteId: c.restauranteId, ocurrioEn: ocurrioEn.toISOString() };
        await anotar(tx, outbox, tipo === 'ComandaLista' ? { ...base, tipo, clienteId, origen, destino } : { ...base, tipo });
      }
    });
  }
  // #endregion guardar
}
