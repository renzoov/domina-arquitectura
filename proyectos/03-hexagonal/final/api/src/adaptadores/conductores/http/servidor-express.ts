import express, { type ErrorRequestHandler, type RequestHandler } from 'express';
import { aCodigoHttp } from './errores-http';
import { CABECERA_CLIENTE, esquemaId, SIN_IDENTIFICAR } from './esquemas';
import type { PuertosDeEntrada } from './puertos-de-entrada';
import { rutasExpressDePedidos } from './rutas-express-de-pedidos';

declare global {
  namespace Express {
    interface Request { clienteId: string }
  }
}

const identificar: RequestHandler = (req, res, next) => {
  const id = esquemaId.safeParse(req.header(CABECERA_CLIENTE));
  if (!id.success) return void res.status(401).json(SIN_IDENTIFICAR);
  req.clienteId = id.data;
  next();
};

// #region servidor-express
const manejarErrores: ErrorRequestHandler = (e, _req, res, _next) => {
  if (e?.type === 'entity.parse.failed') return void res.status(400).json({ error: 'datos_invalidos', mensaje: 'El cuerpo no es JSON' });
  const { estado, cuerpo } = aCodigoHttp(e);
  res.status(estado).json(cuerpo);
};

export function crearServidorExpress({ gestionar, consultar, restaurantes }: PuertosDeEntrada) {
  const app = express();
  app.use(express.json());
  app.get('/salud', (_req, res) => { res.json({ ok: true, servidor: 'express' }); });
  app.use('/api', identificar);                                  // pone req.clienteId
  app.use('/api', rutasExpressDePedidos(gestionar, consultar));
  app.get('/api/restaurantes', async (_req, res) => { res.json(await restaurantes.listar()); });
  app.get('/api/restaurantes/:id', async (req, res) => { res.json(await restaurantes.ver(esquemaId.parse(req.params.id))); });
  app.use((_req, res) => { res.status(404).json({ error: 'ruta_no_encontrada', mensaje: 'Esa ruta no existe' }); });
  app.use(manejarErrores);                                       // siempre al final
  return app;
}
// #endregion servidor-express
