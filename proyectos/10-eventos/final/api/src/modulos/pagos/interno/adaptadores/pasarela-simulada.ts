import { createHmac, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import type { MotivoDeRechazo } from '../dominio/eventos';
import type { Confirmacion, Pasarela } from '../puertos/pasarela';

const mensaje = z.object({ order: z.uuid(), attempt: z.number().int(), charge: z.string(), status: z.enum(['approved', 'declined']), decline_code: z.string().optional() });
const MOTIVOS: Record<string, MotivoDeRechazo> = { insufficient_funds: 'fondos_insuficientes', expired_card: 'tarjeta_vencida', generic_decline: 'tarjeta_rechazada' };

/** Se comporta como una de verdad: confirma más tarde, por HTTP, con sus palabras y firmando el mensaje. Con los montos que
 *  terminan en 13 centavos, dice que no: sirve para probar cobros rechazados y reembolsos fallidos. */
export class PasarelaSimulada implements Pasarela {
  constructor(private readonly webhook: string, private readonly secreto: string, private readonly esperaMs = 500) {}

  async iniciarCobro({ clave, pagoId, intento, montoCentavos }: { clave: string; pagoId: string; intento: number; montoCentavos: number }) {
    const cuerpo = JSON.stringify({
      order: pagoId, attempt: intento, charge: `sim_${clave}`, ...(montoCentavos % 100 === 13 ? { status: 'declined', decline_code: 'insufficient_funds' } : { status: 'approved' }),
    });
    setTimeout(() => {
      fetch(this.webhook, { method: 'POST', headers: { 'content-type': 'application/json', 'x-firma': this.firmar(cuerpo) }, body: cuerpo })
        .catch((e) => console.error('[pasarela simulada]', e));
    }, this.esperaMs);
  }

  async reembolsar({ clave, montoCentavos }: { clave: string; pagoId: string; montoCentavos: number }): Promise<{ referencia: string } | { motivo: string }> {
    return montoCentavos % 100 === 13 ? { motivo: 'tarjeta_vencida' } : { referencia: `dev_${clave}` };
  }

  firmar(cuerpo: string) { return createHmac('sha256', this.secreto).update(cuerpo).digest('hex'); }

  leerConfirmacion(cuerpo: string, firma = ''): Confirmacion | null {
    const esperada = Buffer.from(this.firmar(cuerpo)), recibida = Buffer.from(firma);
    if (esperada.length !== recibida.length || !timingSafeEqual(esperada, recibida)) return null;   // cualquiera puede llamar a esta ruta
    const m = mensaje.safeParse(JSON.parse(cuerpo));
    if (!m.success) return null;
    const { order: pagoId, attempt: intento, charge: referencia, status, decline_code } = m.data;
    return status === 'approved' ? { pagoId, intento, aprobado: true, referencia } : { pagoId, intento, aprobado: false, motivo: MOTIVOS[decline_code ?? ''] ?? 'desconocido' };
  }
}
