import { Hono } from 'hono';
import type { DepsPagos } from './deps';

/** Para otros servicios. La versión va en la dirección: una forma nueva convive con esta hasta que nadie use la vieja. */
export const rutasInternas = (_deps: DepsPagos, _clave: string) => new Hono();
  // Falta: `POST /v1/cobros`, solo para «pedidos». Valida el cuerpo, llama a `cobrar` y contesta 202 con el `pagoId`.
  // Lo que Pedidos espera está escrito en packages/contratos/http/pagos-cobros.json
