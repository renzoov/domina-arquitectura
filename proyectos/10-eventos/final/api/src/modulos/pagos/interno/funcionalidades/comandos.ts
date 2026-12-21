import { z } from 'zod';
import { comando } from '../../../../compartido/infraestructura/pipeline';
import type { DepsPagos } from '../deps';
import type { Confirmacion } from '../puertos/pasarela';

// #region comandos
/** Un pago por pedido, con el mismo identificador. Así dos clics caen en el mismo flujo, y la versión decide cuál entra. */
export const cobrar = async ({ pagos, reloj }: DepsPagos, { pedidoId, montoCentavos }: { pedidoId: string; montoCentavos: number }): Promise<{ pagoId: string }> => {
  await pagos.ejecutar(pedidoId, (p) => p.iniciar({ pedidoId, montoCentavos }, reloj.ahora()), { puedeSerNuevo: true });
  return { pagoId: pedidoId };
};

/** Llega por el webhook. Son dos hechos: el banco aprobó, y después se cobró. Si el proceso cae entre los dos,
 *  la pasarela volverá a avisar: autorizar no hará nada, y capturar terminará el trabajo. */
export const confirmar = async ({ pagos, reloj }: DepsPagos, c: Confirmacion): Promise<void> => {
  if (!c.aprobado) return pagos.ejecutar(c.pagoId, (p) => p.rechazar(c.intento, c.motivo, reloj.ahora()));
  await pagos.ejecutar(c.pagoId, (p) => p.autorizar(c.intento, c.referencia, reloj.ahora()));
  await pagos.ejecutar(c.pagoId, (p) => p.capturar(reloj.ahora()));
};

export const cuerpoReembolso = z.object({ montoCentavos: z.number().int().positive(), motivo: z.string().trim().min(3).max(200) });
export const solicitarReembolso = comando('solicitar-reembolso', cuerpoReembolso.extend({ pagoId: z.uuid(), agente: z.string() }), (c, { pagos, reloj }: DepsPagos) =>
  pagos.ejecutar(c.pagoId, (p) => p.solicitarReembolso(c.montoCentavos, c.motivo, c.agente, reloj.ahora())));
// #endregion comandos

/** El pedido se canceló, o el pago llegó tarde. Si nunca hubo un pago, no hay nada que devolver. */
export const devolver = ({ pagos, reloj }: DepsPagos, pedidoId: string, motivo: string): Promise<void> =>
  pagos.ejecutar(pedidoId, (p) => p.devolverTodo(motivo, reloj.ahora()), { puedeSerNuevo: true });
