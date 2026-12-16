import { Router } from 'express';
import { z } from 'zod';
import { listarRestaurantes, verRestaurante } from '../negocio/restaurantes.servicio';
import { aRestauranteDto } from './dto';

export const rutasDeRestaurantes = Router();

rutasDeRestaurantes.get('/restaurantes', async (_req, res) => {
  res.json((await listarRestaurantes()).map((r) => aRestauranteDto(r)));
});

rutasDeRestaurantes.get('/restaurantes/:id', async (req, res) => {
  const { menu, ...restaurante } = await verRestaurante(z.uuid().parse(req.params.id));
  res.json(aRestauranteDto(restaurante, menu));
});
