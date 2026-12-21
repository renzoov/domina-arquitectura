import { z } from 'zod';

// #region configuracion
const esquema = z.object({
  PUERTO: z.coerce.number().int().positive().default(3000),
  // El valor por defecto es el PostgreSQL de docker-compose.yml, para desarrollar sin configurar nada.
  DATABASE_URL: z.url().default('postgres://pedidos:pedidos@localhost:5432/pedidos'),
  // Los horarios de los restaurantes son de esta zona, esté donde esté el servidor.
  ZONA_HORARIA: z.string().default('America/Lima'),
});

export type Configuracion = z.infer<typeof esquema>;

export function leerConfiguracion(env: NodeJS.ProcessEnv = process.env): Configuracion {
  const r = esquema.safeParse(env);
  if (!r.success) {
    const faltan = r.error.issues.map((i) => i.path.join('.')).join(', ');
    throw new Error(`Configuración inválida: ${faltan}`);
  }
  return r.data;
}
// #endregion configuracion
