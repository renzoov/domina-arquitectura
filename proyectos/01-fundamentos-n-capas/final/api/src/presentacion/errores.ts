import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { registro } from '../compartido/registro';
import { ErrorDeNegocio, NoEncontrado } from '../negocio/errores';

// #region manejar-errores
export const manejarErrores: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) return res.status(400).json({ mensaje: 'Datos inválidos', detalles: error.issues });
  if (error instanceof NoEncontrado) return res.status(404).json({ mensaje: error.message });
  if (error instanceof ErrorDeNegocio) return res.status(422).json({ mensaje: error.message });
  registro.error(error);
  res.status(500).json({ mensaje: 'Algo salió mal. Inténtalo de nuevo.' });
};
// #endregion manejar-errores
