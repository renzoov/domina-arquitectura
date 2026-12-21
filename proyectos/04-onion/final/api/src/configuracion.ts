import { z } from 'zod';

const esquema = z.object({
  PUERTO: z.coerce.number().int().positive().default(3000),
  // El valor por defecto es el PostgreSQL de docker-compose.yml, para desarrollar sin configurar nada.
  DATABASE_URL: z.url().default('postgres://pedidos:pedidos@localhost:5432/pedidos'),
  // Los horarios de los restaurantes son de esta zona, esté donde esté el servidor.
  ZONA_HORARIA: z.string().default('America/Lima'),
  // Sin MAPAS_URL, la distancia se mide en línea recta.
  MAPAS_URL: z.url().optional(),
  MAPAS_CLAVE: z.string().default(''),
});

export type Config = z.infer<typeof esquema>;

export function leerConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const r = esquema.safeParse(env);
  if (!r.success) throw new Error(`Configuración inválida: ${r.error.issues.map((i) => i.path.join('.')).join(', ')}`);
  return r.data;
}
