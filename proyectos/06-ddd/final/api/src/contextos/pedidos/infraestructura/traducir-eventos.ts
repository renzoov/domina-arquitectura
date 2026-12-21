import { z } from 'zod';
import type { EventoPublicado } from '../../../compartido/infraestructura/outbox';
import type { EventoDePedido } from '../dominio/eventos';
import type { PagoTardioV1, PedidoAceptadoV1, PedidoCanceladoV1, PedidoRealizadoV1, PedidoRechazadoV1 } from '../eventos';

/** Este no sale del contexto: solo lo escucha Pedidos, para registrar el uso del cupón. Por eso no está en `../eventos.ts`. */
export const CuponAplicadoV1 = z.object({ tipo: z.literal('CuponAplicado'), version: z.literal(1), pedidoId: z.uuid(), ocurrioEn: z.iso.datetime(), codigo: z.string(), clienteId: z.uuid() });
export type CuponAplicadoV1 = z.infer<typeof CuponAplicadoV1>;

// #region traducir
/** Del modelo interno al contrato: Dinero pasa a centavos; las fechas, a texto. El modelo puede cambiar sin que nadie se entere. */
export function aEventoPublicado(e: EventoDePedido): EventoPublicado {
  const base = { version: 1 as const, pedidoId: e.pedidoId, ocurrioEn: e.ocurrioEn.toISOString() };
  switch (e.tipo) {
    case 'PedidoRealizado': return { ...base, tipo: e.tipo, restauranteId: e.restauranteId, totalCentavos: e.total.centavos } satisfies PedidoRealizadoV1;
    case 'PedidoAceptado': return { ...base, tipo: e.tipo, restauranteId: e.restauranteId, clienteId: e.clienteId, totalCentavos: e.total.centavos, platos: e.platos } satisfies PedidoAceptadoV1;
    case 'PedidoRechazado': return { ...base, tipo: e.tipo, clienteId: e.clienteId, motivo: e.motivo } satisfies PedidoRechazadoV1;
    case 'PedidoCancelado': return { ...base, tipo: e.tipo, restauranteId: e.restauranteId, motivo: e.motivo, reembolsarCentavos: e.reembolsar.centavos, avisarRestaurante: e.avisarRestaurante } satisfies PedidoCanceladoV1;
    case 'PagoTardio': return { ...base, tipo: e.tipo, reembolsarCentavos: e.reembolsar.centavos } satisfies PagoTardioV1;
    case 'CuponAplicado': return { ...base, tipo: e.tipo, codigo: e.codigo, clienteId: e.clienteId } satisfies CuponAplicadoV1;
  }
}
// #endregion traducir
