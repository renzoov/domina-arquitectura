import express, { type RequestHandler, type Router } from 'express';
import { manejarErrores } from './manejar-errores';

// #region crear-servidor
export function crearServidor(rutas: Router[], identificar: RequestHandler) {
  const app = express();
  app.use(express.json());
  app.get('/salud', (_req, res) => { res.json({ ok: true }); });
  app.use(identificar);          // pone req.usuario
  app.use('/api', ...rutas);
  app.use(manejarErrores);       // siempre al final
  return app;
}
// #endregion crear-servidor
