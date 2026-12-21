import { comunes, leerConfig } from '@pedidos/plataforma/configuracion';
import { z } from 'zod';

export const config = () => leerConfig({
  ...comunes(3000, 'pedidos'),
  // Dónde está Pagos, y la clave con la que Pedidos se presenta. En producción llega del gestor de secretos.
  PAGOS_URL: z.url().default('http://localhost:3001'),
  PAGOS_CLAVE: z.string().min(16).default('solo-para-desarrollo'),
  // Una copia de solo lectura. Sin ella, todo se lee de la principal.
  DATABASE_REPLICA_URL: z.url().optional(),
  // local: cada proceso con la suya. Con más de una copia hace falta un Valkey: redis://localhost:6379
  VALKEY_URL: z.url().or(z.literal('local')).default('local'),
  // Los horarios de los restaurantes son de esta zona, esté donde esté el servidor.
  ZONA_HORARIA: z.string().default('America/Lima'),
  // Sin MAPAS_URL, la distancia se mide en línea recta.
  MAPAS_URL: z.url().optional(),
  MAPAS_CLAVE: z.string().default(''),
});
export type Config = ReturnType<typeof config>;
