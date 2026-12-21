import type { BaseDeDatos } from '@pedidos/plataforma/db';
import { eventos } from './infraestructura/esquema';

const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

export async function sembrar(db: BaseDeDatos): Promise<void> {
  // Un pago de cuando PagoCapturado no guardaba la moneda ni la comisión: el almacén lo lee con la forma de hoy.
  const viejo = { flujo: `pago-${uuid(7)}`, metadatos: { importado: true as const } }, pagoId = uuid(7);
  await db.insert(eventos).values([
    { ...viejo, version: 1, tipo: 'PagoIniciado', ocurrioEn: new Date('2026-01-10T01:02Z'), datos: { pagoId, pedidoId: pagoId, montoCentavos: 2_500, intento: 1 } },
    { ...viejo, version: 2, tipo: 'PagoAutorizado', ocurrioEn: new Date('2026-01-10T01:03Z'), datos: { pagoId, referenciaPasarela: 'ch_77' } },
    { ...viejo, version: 3, tipo: 'PagoCapturado', ocurrioEn: new Date('2026-01-10T01:03Z'), datos: { pagoId, montoCentavos: 2_500 } },
    { ...viejo, version: 4, tipo: 'ReembolsoSolicitado', ocurrioEn: new Date('2026-01-10T02:10Z'), datos: { pagoId, montoCentavos: 1_000, motivo: 'faltó un plato', solicitadoPor: 'Ana' } },
    { ...viejo, version: 5, tipo: 'ReembolsoCompletado', ocurrioEn: new Date('2026-01-10T02:14Z'), datos: { pagoId, montoCentavos: 1_000, referenciaPasarela: 'dev_12' } },
  ]).onConflictDoNothing();
}
