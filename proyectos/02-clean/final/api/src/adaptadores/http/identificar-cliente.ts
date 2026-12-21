import type { RequestHandler } from 'express';
import { z } from 'zod';

declare global {
  namespace Express {
    interface Request { usuario: { id: string } }
  }
}

// La autenticación queda fuera de este tema: la app manda el identificador del cliente en una
// cabecera. En un sistema real saldría de una sesión o de un token verificado: sería otro adaptador.
export const identificarPorCabecera: RequestHandler = (req, res, next) => {
  const id = z.uuid().safeParse(req.header('x-cliente-id'));
  if (!id.success) return void res.status(401).json({ error: 'sin_identificar', mensaje: 'Falta identificar al cliente' });
  req.usuario = { id: id.data };
  next();
};
