import express from 'express';
import { manejarErrores } from './presentacion/errores';
import { identificarCliente } from './presentacion/identificar-cliente';
import { rutasDePedidos } from './presentacion/pedidos.rutas';
import { rutasDeRestaurantes } from './presentacion/restaurantes.rutas';

// #region crear-app
export function crearApp() {
  const app = express();
  app.use(express.json());
  app.get('/salud', (_req, res) => { res.json({ ok: true }); });
  app.use(rutasDeRestaurantes);  // el menú es público
  app.use(identificarCliente);   // pone req.clienteId (la autenticación queda fuera de este tema)
  app.use(rutasDePedidos);
  app.use(manejarErrores);       // siempre al final
  return app;
}
// #endregion crear-app
