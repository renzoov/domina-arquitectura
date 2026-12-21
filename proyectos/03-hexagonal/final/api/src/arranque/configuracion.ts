import { z } from 'zod';

// #region configuracion
const esquema = z.object({
  PUERTO: z.coerce.number().int().positive().default(3000),
  // El valor por defecto es el PostgreSQL de docker-compose.yml, para desarrollar sin configurar nada.
  DATABASE_URL: z.url().default('postgres://pedidos:pedidos@localhost:5432/pedidos'),
  // Los horarios de los restaurantes son de esta zona, esté donde esté el servidor.
  ZONA_HORARIA: z.string().default('America/Lima'),
  ENTORNO: z.enum(['desarrollo', 'produccion']).default('desarrollo'),

  // Qué adaptador va con cada puerto. Cada uno se elige por separado: pagos reales y mapas simulados, por ejemplo.
  SERVIDOR: z.enum(['hono', 'express']).default('hono'),
  PAGOS: z.enum(['real', 'simulado']).default('simulado'),
  PAGOS_URL: z.url().optional(),
  PAGOS_CLAVE: z.string().optional(),
  MAPAS: z.enum(['real', 'simulado']).default('simulado'),
  MAPAS_URL: z.url().optional(),
  MAPAS_CLAVE: z.string().optional(),
  SMTP_URL: z.url().optional(),
  AVISOS_CORREO: z.email().optional(),
  PUSH_URL: z.url().optional(),
  PUSH_CLAVE: z.string().optional(),
});

export type Config = z.infer<typeof esquema>;

export function leerConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const r = esquema.safeParse(env);
  if (!r.success) throw new Error(`Configuración inválida: ${r.error.issues.map((i) => i.path.join('.')).join(', ')}`);
  return r.data;
}
// #endregion configuracion
