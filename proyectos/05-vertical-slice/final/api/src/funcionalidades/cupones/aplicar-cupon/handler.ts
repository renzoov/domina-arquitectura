import { z } from 'zod';
import { CuponRechazado, PedidoNoEncontrado } from '../../../dominio/errores';
import { Pedido } from '../../../dominio/pedido';
import { ValidadorDeCupones } from '../../../dominio/validador-de-cupones';
import { comando } from '../../../infraestructura/pipeline';
import { cargarCupon, cargarFila, guardarTotales, registrarUso, usosDe } from './datos';

// #region handler
export const cuerpoCupon = z.object({ codigo: z.string().trim().toUpperCase().min(1).max(20) });
const esquema = cuerpoCupon.extend({ pedidoId: z.uuid(), clienteId: z.uuid() });

export const aplicarCupon = comando('aplicar-cupon', esquema, async ({ pedidoId, clienteId, codigo }, { db, reloj }): Promise<{ totalCentavos: number }> => {
  const fila = await cargarFila(db, pedidoId, clienteId);
  if (!fila) throw new PedidoNoEncontrado(pedidoId);
  const cupon = await cargarCupon(db, codigo);
  if (!cupon) throw new CuponRechazado('no_existe');

  const pedido = Pedido.desde(fila);
  const r = new ValidadorDeCupones().validar(cupon, pedido.subtotal, await usosDe(db, codigo, clienteId), reloj.ahora());
  if (!r.aplica) throw new CuponRechazado(r.motivo);      // el manejador común responde 422
  pedido.aplicarDescuento(r.descuento);                   // el pedido revisa si todavía se puede

  await guardarTotales(db, pedido, fila.version);         // el pipeline ya abrió la transacción:
  await registrarUso(db, codigo, clienteId, pedidoId);    // las dos cosas, o ninguna
  return { totalCentavos: pedido.total.centavos };
});
// #endregion handler
