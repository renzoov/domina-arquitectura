import { ZodError } from 'zod';
import {
  CuponRechazado, DistanciaNoDisponible, ErrorDeNegocio, NoLlegaAlMinimo, NoSePuedeCancelar, PedidoNoEncontrado,
  PlatoNoDisponible, RestauranteCerrado, RestauranteNoEncontrado, TransicionNoPermitida,
} from '@pedidos/nucleo';

// #region errores-http
// La tabla de errores: el núcleo dice qué pasó, el borde lo traduce a HTTP. Un solo lugar, y sin Hono.
const CODIGOS = new Map<Function, number>([
  [PedidoNoEncontrado, 404],
  [RestauranteNoEncontrado, 404],
  [NoSePuedeCancelar, 409],
  [RestauranteCerrado, 409],
  [TransicionNoPermitida, 409],
  [NoLlegaAlMinimo, 422],
  [PlatoNoDisponible, 422],
  [CuponRechazado, 422],
  [DistanciaNoDisponible, 503],
]);

export function aCodigoHttp(e: unknown): { estado: number; cuerpo: { error: string; mensaje: string } } {
  if (e instanceof ZodError) return { estado: 400, cuerpo: { error: 'datos_invalidos', mensaje: 'La petición no tiene la forma esperada' } };
  if (e instanceof ErrorDeNegocio) return { estado: CODIGOS.get(e.constructor) ?? 400, cuerpo: { error: e.codigo, mensaje: e.message } };
  const incidente = crypto.randomUUID();        // el detalle va al registro; al cliente, solo el número
  console.error(`[incidente ${incidente}]`, e);
  return { estado: 500, cuerpo: { error: 'interno', mensaje: `Algo salió mal. Si escribes a soporte, menciona ${incidente}` } };
}
// #endregion errores-http
