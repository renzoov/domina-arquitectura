import { z } from 'zod';
import { evento } from './base';

// #region comandos
/** Un comando tiene un destinatario y pide algo. Lo que pasó después lo cuenta un evento de quien lo recibió. */
export const AnularComandaV1 = evento('AnularComanda');
export const ReembolsarV1 = evento('Reembolsar').extend({ motivo: z.string() });

/** Quién atiende cada uno. Un evento lo escucha quien quiera; un comando, un solo módulo. */
export const DESTINO = { AnularComanda: 'cocina', Reembolsar: 'pagos' } as const;
// #endregion comandos
export const Comando = z.discriminatedUnion('tipo', [AnularComandaV1, ReembolsarV1]);
export type Comando = z.infer<typeof Comando>;
