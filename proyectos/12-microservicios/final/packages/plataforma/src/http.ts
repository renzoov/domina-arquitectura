import type { MiddlewareHandler } from 'hono';
import { HTTPException } from 'hono/http-exception';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import { validator } from 'hono/validator';
import { z, ZodError } from 'zod';
import { ErrorDeDominio, NoDisponible, NoEncontrado, NoPermitidoAhora } from './error-de-dominio';
import { esErrorDeConexion } from './db';

export type Entorno = { Variables: { clienteId: string; restauranteId: string; repartidorId: string; agente: string } };

/** La autenticación queda fuera de este tema: la app dice quién es en una cabecera. En un sistema real saldría
 *  de una sesión verificada. Nunca del cuerpo de la petición. */
const identificar = (cabecera: string, variable: 'clienteId' | 'restauranteId' | 'repartidorId'): MiddlewareHandler<Entorno> => async (c, siguiente) => {
  const id = z.uuid().safeParse(c.req.header(cabecera));
  if (!id.success) return c.json({ error: 'sin_identificar', mensaje: `Falta la cabecera ${cabecera}` }, 401);
  c.set(variable, id.data);
  await siguiente();
};
export const comoCliente = identificar('x-cliente-id', 'clienteId');
export const comoRestaurante = identificar('x-restaurante-id', 'restauranteId');
export const comoRepartidor = identificar('x-repartidor-id', 'repartidorId');

/** Quién atiende, de soporte. Queda escrito en la historia del pago. */
export const comoSoporte: MiddlewareHandler<Entorno> = async (c, siguiente) => {
  const agente = z.string().trim().min(2).max(60).safeParse(decodeURIComponent(c.req.header('x-agente') ?? ''));
  if (!agente.success) return c.json({ error: 'sin_identificar', mensaje: 'Falta la cabecera x-agente' }, 401);
  c.set('agente', agente.data);
  await siguiente();
};

/** Le dice al cliente de Hono qué forma tiene el cuerpo. No valida: de eso se encarga el pipeline. */
export const cuerpo = <E extends z.ZodType>(_esquema: E) => validator('json', (v) => v as z.input<E>);

/** Cada contexto define sus errores; aquí solo importa de qué clase son. Así no hay que venir a registrar cada uno. */
export function traducirError(e: unknown): { estado: ContentfulStatusCode; cuerpo: { error: string; mensaje: string } } {
  if (e instanceof ZodError || e instanceof HTTPException) return { estado: 400, cuerpo: { error: 'datos_invalidos', mensaje: 'La petición no tiene la forma esperada' } };
  if (e instanceof ErrorDeDominio) return { estado: e instanceof NoEncontrado ? 404 : e instanceof NoPermitidoAhora ? 409 : e instanceof NoDisponible ? 503 : 422, cuerpo: { error: e.codigo, mensaje: e.message } };
  if (esErrorDeConexion(e)) return { estado: 503, cuerpo: { error: 'ocupado', mensaje: 'No pudimos atenderte en este momento. Inténtalo en unos segundos' } };
  const incidente = crypto.randomUUID();
  console.error(`[incidente ${incidente}]`, e);
  return { estado: 500, cuerpo: { error: 'interno', mensaje: `Algo salió mal. Si escribes a soporte, menciona ${incidente}` } };
}
