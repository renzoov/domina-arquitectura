import { z } from 'zod';

const Esquema = z.object({
  // El valor por defecto es el PostgreSQL de docker-compose.yml, para desarrollar sin configurar nada.
  DATABASE_URL: z.string().min(1).default('postgres://pedidos:pedidos@localhost:5432/pedidos'),
  PUERTO: z.coerce.number().int().positive().default(3000),
});

export type Configuracion = z.infer<typeof Esquema>;

/** Lee y valida las variables de entorno. Si algo está mal, falla al arrancar y dice qué. */
export function leerConfiguracion(env: NodeJS.ProcessEnv = process.env): Configuracion {
  const r = Esquema.safeParse(env);
  if (!r.success) throw new Error(`Configuración inválida: ${r.error.issues.map((i) => i.path.join('.')).join(', ')}`);
  return r.data;
}
