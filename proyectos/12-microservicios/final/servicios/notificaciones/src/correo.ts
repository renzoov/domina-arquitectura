import type { BaseDeDatos } from '@pedidos/plataforma/db';
import { sombra } from './esquema';

export interface Aviso { clave: string; clienteId: string; texto: string }
export interface Correo { enviar(aviso: Aviso): Promise<void> }

// #region correo
/** Por consola. Para enviar correos de verdad, escribe otro con la misma función. */
export const correoPorConsola: Correo = { async enviar({ clienteId, texto }) { console.log(`[correo] ${clienteId}: ${texto}`); } };

/** Recibe lo mismo que el de verdad y no le escribe a nadie. El resto del servicio no nota la diferencia. */
export const correoEnSombra = (db: BaseDeDatos): Correo => ({ async enviar(aviso) { await db.insert(sombra).values(aviso).onConflictDoNothing(); } });
// #endregion correo
