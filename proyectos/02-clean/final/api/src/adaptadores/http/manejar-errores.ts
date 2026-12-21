import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { NoEsTuPedido, PedidoNoEncontrado, RestauranteNoEncontrado } from '../../aplicacion/errores';
import { ErrorDeNegocio, NoLlegaAlMinimo, NoSePuedeCancelar, PlatoNoDisponible, RestauranteCerrado, TransicionNoPermitida } from '../../dominio/errores';

// #region manejar-errores
const CODIGOS = new Map<Function, number>([
  [PedidoNoEncontrado, 404],
  [RestauranteNoEncontrado, 404],
  [NoSePuedeCancelar, 409],
  [TransicionNoPermitida, 409],
  [RestauranteCerrado, 409],
  [NoLlegaAlMinimo, 422],
  [PlatoNoDisponible, 422],
]);

export const manejarErrores: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) return res.status(400).json({ error: 'datos_invalidos', detalles: error.issues });
  if (error instanceof NoEsTuPedido) error = new PedidoNoEncontrado(error.pedidoId);   // misma respuesta: no contamos que existe
  if (error instanceof ErrorDeNegocio) {
    return res.status(CODIGOS.get(error.constructor) ?? 400).json({ error: error.codigo, mensaje: error.message });
  }
  console.error(error);
  res.status(500).json({ error: 'interno', mensaje: 'Algo salió mal' });
};
// #endregion manejar-errores
