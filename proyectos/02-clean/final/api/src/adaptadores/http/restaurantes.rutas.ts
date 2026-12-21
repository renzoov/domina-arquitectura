import { Router } from 'express';
import type { ListarRestaurantes, VerRestaurante } from '../../aplicacion/ver-restaurantes';
import { esquemaId } from './esquemas';

export interface CasosDeRestaurantes { listar: ListarRestaurantes; ver: VerRestaurante }

export function rutasDeRestaurantes(casos: CasosDeRestaurantes): Router {
  const r = Router();
  r.get('/restaurantes', async (_req, res) => { res.json(await casos.listar.ejecutar()); });
  r.get('/restaurantes/:id', async (req, res) => {
    res.json(await casos.ver.ejecutar({ restauranteId: esquemaId.parse(req.params.id) }));
  });
  return r;
}
