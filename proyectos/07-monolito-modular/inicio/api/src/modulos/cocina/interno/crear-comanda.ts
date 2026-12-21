import { and, eq } from 'drizzle-orm';
import type { Deps } from '../../../compartido/infraestructura/deps';
import { anotar } from '../../../compartido/infraestructura/outbox';
import { comandas, outbox, porPreparar, type Encargo } from './esquema';
import { porEscribir } from '../../../compartido/dominio/por-escribir';
/** Cada evento anota lo suyo y mira si ya está todo. No importa cuál llegue primero, ni si llega dos veces. */
export async function anotarYCrear(_deps: Deps, _pedidoId: string, _llego: { encargo: Encargo } | { pagado: true }): Promise<void> {
  porEscribir('anotarYCrear');
}

/** Si nadie empezó a cocinar, se descarta. Si ya se está cocinando, no hay vuelta atrás. */
export async function descartarSiNoEmpezo(_deps: Deps, _pedidoId: string): Promise<void> {
  porEscribir('descartarSiNoEmpezo');
}
