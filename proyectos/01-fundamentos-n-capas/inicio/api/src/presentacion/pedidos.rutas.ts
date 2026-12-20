import { Router } from 'express';

export const rutasDePedidos = Router();

// Por escribir. Cada ruta hace tres cosas: lee y valida la forma con Zod, llama al servicio
// y responde con `aPedidoDto` (./dto). Las reglas no van aquí.
//
//   POST /pedidos                 → 201
//   POST /pedidos/:id/cancelar    → 200
//   GET  /pedidos/:id             → 200
//   GET  /pedidos                 → 200
//
// El cliente ya viene en `req.clienteId`. Mira restaurantes.rutas.ts como ejemplo.
