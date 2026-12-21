import { Hono } from 'hono';
import type { ConsultarPedidos } from '../../../aplicacion/puertos/entrada/consultar-pedidos';
import type { GestionarPedidos } from '../../../aplicacion/puertos/entrada/gestionar-pedidos';

export type Entorno = { Variables: { clienteId: string } };

/**
 * Lección «Cambiar Express por Hono». Las mismas cuatro rutas de rutas-express-de-pedidos.ts, con la API de Hono:
 *
 *   POST   /pedidos       → gestionar.realizar   · 201
 *   DELETE /pedidos/:id   → gestionar.cancelar   · 204
 *   GET    /pedidos/:id   → consultar.ver, con presentarPedido
 *   GET    /pedidos       → consultar.listar
 *
 * El cliente está en c.get('clienteId'). Reutiliza esquemas.ts y presentar-pedido.ts: no saben de frameworks.
 */
export function rutasHonoDePedidos(gestionar: GestionarPedidos, consultar: ConsultarPedidos) {
  const r = new Hono<Entorno>();
  // tus rutas van aquí
  return r;
}
