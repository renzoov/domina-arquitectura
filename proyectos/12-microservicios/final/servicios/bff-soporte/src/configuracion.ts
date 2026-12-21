import { leerConfig } from '@pedidos/plataforma/configuracion';
import { z } from 'zod';

export const config = () => leerConfig({
  PUERTO: z.coerce.number().int().positive().default(3004),
  PEDIDOS_URL: z.url().default('http://localhost:3000'),
  PAGOS_URL: z.url().default('http://localhost:3001'),
  REPARTO_URL: z.url().default('http://localhost:3002'),
});
