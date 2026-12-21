import { createHmac, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import type { Confirmacion, MotivoDeRechazo, Pasarela } from '../puertos/pasarela';

const mensaje = z.object({ reference: z.uuid(), status: z.enum(['approved', 'declined']), decline_code: z.string().optional() });
const MOTIVOS: Record<string, MotivoDeRechazo> = { insufficient_funds: 'fondos_insuficientes', expired_card: 'tarjeta_vencida', generic_decline: 'tarjeta_rechazada' };

// #region pasarela-simulada
/** Se comporta como una de verdad: confirma más tarde, por HTTP, con sus palabras y firmando el mensaje.
 *  Rechaza los montos que terminan en 13 centavos, para poder probar ese camino. */
export class PasarelaSimulada implements Pasarela {
  constructor(private readonly webhook: string, private readonly secreto: string, private readonly esperaMs = 500) {}

  async iniciarCobro({ intentoId, montoCentavos }: { intentoId: string; montoCentavos: number }) {
    const cuerpo = JSON.stringify(montoCentavos % 100 === 13
      ? { reference: intentoId, status: 'declined', decline_code: 'insufficient_funds' }
      : { reference: intentoId, status: 'approved' });
    setTimeout(() => {
      fetch(this.webhook, { method: 'POST', headers: { 'content-type': 'application/json', 'x-firma': this.firmar(cuerpo) }, body: cuerpo })
        .catch((e) => console.error('[pasarela simulada]', e));
    }, this.esperaMs);
    return { referencia: `sim_${intentoId}` };
  }

  async reembolsar() {}

  firmar(cuerpo: string) { return createHmac('sha256', this.secreto).update(cuerpo).digest('hex'); }

  leerConfirmacion(cuerpo: string, firma = ''): Confirmacion | null {
    const esperada = Buffer.from(this.firmar(cuerpo)), recibida = Buffer.from(firma);
    if (esperada.length !== recibida.length || !timingSafeEqual(esperada, recibida)) return null;   // cualquiera puede llamar a esta ruta
    const m = mensaje.safeParse(JSON.parse(cuerpo));
    if (!m.success) return null;
    const { reference: intentoId, status, decline_code } = m.data;
    return status === 'approved' ? { intentoId, aprobado: true } : { intentoId, aprobado: false, motivo: MOTIVOS[decline_code ?? ''] ?? 'desconocido' };
  }
}
// #endregion pasarela-simulada
