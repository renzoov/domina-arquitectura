import { and, asc, eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import { NoPermitidoAhora } from '../../compartido/dominio/error-de-dominio';
import type { Deps } from '../../compartido/infraestructura/deps';
import { guardarEventos } from '../../compartido/infraestructura/outbox';
import { comando, consulta } from '../../compartido/infraestructura/pipeline';
import { comandas } from './esquema';

export class ComandaEnOtroEstado extends NoPermitidoAhora {
  readonly codigo = 'comanda_en_otro_estado';
  constructor() { super('Esa comanda no está en ese paso'); }
}

export const verComandas = consulta('ver-comandas', z.object({ restauranteId: z.uuid() }), async (p, { db }: Deps) =>
  db.select({ id: comandas.id, estado: comandas.estado, platos: comandas.platos }).from(comandas)
    .where(and(eq(comandas.restauranteId, p.restauranteId), inArray(comandas.estado, ['por_preparar', 'en_preparacion']))).orderBy(asc(comandas.creadaEn)).limit(50));

// #region avanzar
const esquema = z.object({ comandaId: z.uuid(), restauranteId: z.uuid() });

/** Un transaction script: la regla está en el `where`, y si no toca ninguna fila es que no se cumplía. */
const avanzar = (nombre: string, desde: 'por_preparar' | 'en_preparacion', hacia: 'en_preparacion' | 'lista', tipo: 'ComandaEmpezada' | 'ComandaLista') =>
  comando(nombre, esquema, async ({ comandaId, restauranteId }, { db, reloj }: Deps): Promise<void> => {
    await db.transaction(async (tx) => {
      const [c] = await tx.update(comandas).set({ estado: hacia })
        .where(and(eq(comandas.id, comandaId), eq(comandas.restauranteId, restauranteId), eq(comandas.estado, desde)))
        .returning({ pedidoId: comandas.pedidoId });
      if (!c) throw new ComandaEnOtroEstado();
      await guardarEventos(tx, [{ tipo, version: 1, comandaId, pedidoId: c.pedidoId, ocurrioEn: reloj.ahora().toISOString() }]);
    });
  });

export const empezarComanda = avanzar('empezar-comanda', 'por_preparar', 'en_preparacion', 'ComandaEmpezada');
export const marcarLista = avanzar('marcar-lista', 'en_preparacion', 'lista', 'ComandaLista');
// #endregion avanzar
