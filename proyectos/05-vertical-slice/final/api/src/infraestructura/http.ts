import type { MiddlewareHandler } from 'hono';
import { HTTPException } from 'hono/http-exception';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import { validator } from 'hono/validator';
import { z, ZodError } from 'zod';
import {
  CuponRechazado, DistanciaNoDisponible, ErrorDeNegocio, HorarioInvalido, NoLlegaAlMinimo, NoSePuedeCancelar, NoSePuedeModificar,
  PedidoCambiado, PedidoConCupon, PedidoNoEncontrado, PlatoNoDisponible, RestauranteCerrado, RestauranteNoEncontrado,
} from '../dominio/errores';
import type { Deps } from './deps';

export type Entorno = { Variables: { deps: Deps; clienteId: string; restauranteId: string } };

/** La autenticación queda fuera de este tema: la app dice quién es en una cabecera. En un sistema real saldría
 *  de una sesión verificada. Nunca del cuerpo de la petición. */
export const identificar = (cabecera: string, variable: 'clienteId' | 'restauranteId'): MiddlewareHandler<Entorno> => async (c, siguiente) => {
  const id = z.uuid().safeParse(c.req.header(cabecera));
  if (!id.success) return c.json({ error: 'sin_identificar', mensaje: `Falta la cabecera ${cabecera}` }, 401);
  c.set(variable, id.data);
  await siguiente();
};
export const comoCliente = identificar('x-cliente-id', 'clienteId');
export const comoRestaurante = identificar('x-restaurante-id', 'restauranteId');

/** Le dice al cliente de Hono qué forma tienen el cuerpo o los filtros. No valida: de eso se encarga el pipeline. */
export const cuerpo = <E extends z.ZodType>(_esquema: E) => validator('json', (v) => v as z.input<E>);
export const filtros = <E extends z.ZodType>(_esquema: E) => validator('query', (v) => v as z.input<E>);

// #region traducir-errores
const CODIGOS = new Map<Function, ContentfulStatusCode>([
  [PedidoNoEncontrado, 404], [RestauranteNoEncontrado, 404],
  [NoSePuedeCancelar, 409], [NoSePuedeModificar, 409], [PedidoCambiado, 409], [RestauranteCerrado, 409],
  [NoLlegaAlMinimo, 422], [PlatoNoDisponible, 422], [CuponRechazado, 422], [PedidoConCupon, 422], [HorarioInvalido, 422],
  [DistanciaNoDisponible, 503],
]);

/** Uno solo para todas las rebanadas. */
export function traducirError(e: unknown): { estado: ContentfulStatusCode; cuerpo: { error: string; mensaje: string } } {
  if (e instanceof ZodError || e instanceof HTTPException) return { estado: 400, cuerpo: { error: 'datos_invalidos', mensaje: 'La petición no tiene la forma esperada' } };
  if (e instanceof ErrorDeNegocio) return { estado: CODIGOS.get(e.constructor) ?? 400, cuerpo: { error: e.codigo, mensaje: e.message } };
  const incidente = crypto.randomUUID();
  console.error(`[incidente ${incidente}]`, e);
  return { estado: 500, cuerpo: { error: 'interno', mensaje: `Algo salió mal. Si escribes a soporte, menciona ${incidente}` } };
}
// #endregion traducir-errores
