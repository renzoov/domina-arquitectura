import { Dinero } from '@pedidos/compartido';
import { z } from 'zod';
import { consulta } from '../../../../compartido/infraestructura/pipeline';
import type { DepsPagos } from '../deps';
import { PagoNoEncontrado } from '../dominio/errores';
import type { EventoDePago } from '../dominio/eventos';
import { Pago } from '../dominio/pago';
import { flujoDe } from '../infraestructura/repositorio-de-pagos';

const monto = (centavos: number) => Dinero.centavos(centavos).toString();
const enPalabras = (codigo: string) => codigo.replaceAll('_', ' ');

// #region linea-de-tiempo
/** El texto es de quien lo lee, no del evento: se corrige cuando haga falta. */
export function describir({ tipo, datos: d }: EventoDePago): string {
  switch (tipo) {
    case 'PagoIniciado': return `El cliente inició un pago de ${monto(d.montoCentavos)}${d.intento > 1 ? ` (intento ${d.intento})` : ''}`;
    case 'PagoAutorizado': return 'La pasarela autorizó el pago';
    case 'PagoRechazado': return `La pasarela rechazó el pago: ${enPalabras(d.motivo)}`;
    case 'PagoCapturado': return `Se cobraron ${monto(d.montoCentavos)}`;
    case 'ReembolsoSolicitado': return `${d.solicitadoPor} pidió devolver ${monto(d.montoCentavos)}: «${d.motivo}»`;
    case 'ReembolsoCompletado': return `Se devolvieron ${monto(d.montoCentavos)}`;
    case 'ReembolsoFallido': return `No se pudieron devolver ${monto(d.montoCentavos)}: ${enPalabras(d.motivo)}`;
    default: return (tipo as string);                        // uno que todavía no conoce: que se vea que pasó algo
  }
}

/** Un solo pago, en detalle: se lee de su flujo. El saldo de cada paso sale de aplicar la historia hasta ahí. */
export const lineaDeTiempo = consulta('linea-de-tiempo', z.object({ pagoId: z.uuid() }), async ({ pagoId }, { almacen }: DepsPagos) => {
  const historia = await almacen.leer(flujoDe(pagoId));
  if (historia.length === 0) throw new PagoNoEncontrado();
  const pasos = historia.map((e, i) => ({
    version: e.version, en: e.ocurrioEn, texto: describir(e), saldoCentavos: Pago.desde(pagoId, historia.slice(0, i + 1)).saldoCentavos,
  }));
  return { pagoId, estado: Pago.desde(pagoId, historia).estado, pasos };
});
// #endregion linea-de-tiempo
