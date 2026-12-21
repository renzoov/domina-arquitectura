import { z } from 'zod';

const esquema = z.object({
  PUERTO: z.coerce.number().int().positive().default(3000),
  // El valor por defecto es el PostgreSQL de docker-compose.yml, para desarrollar sin configurar nada.
  DATABASE_URL: z.url().default('postgres://pedidos:pedidos@localhost:5432/pedidos'),
  // Una copia de solo lectura. Sin ella, todo se lee de la principal.
  DATABASE_REPLICA_URL: z.url().optional(),
  // local: cada proceso con la suya. Sirve si hay una sola copia del servidor.
  VALKEY_URL: z.url().or(z.literal('local')).default('redis://localhost:6379'),
  // Al apagar, cuánto se sigue atendiendo para que el balanceador se entere.
  ESPERA_AL_CERRAR_MS: z.coerce.number().int().nonnegative().default(5_000),
  // memoria: todo en un proceso, sin instalar un broker.
  BUS: z.enum(['rabbit', 'memoria']).default('rabbit'),
  RABBIT_URL: z.url().default('amqp://pedidos:pedidos@localhost:5672'),
  // Los horarios de los restaurantes son de esta zona, esté donde esté el servidor.
  ZONA_HORARIA: z.string().default('America/Lima'),
  // Sin MAPAS_URL, la distancia se mide en línea recta.
  MAPAS_URL: z.url().optional(),
  MAPAS_CLAVE: z.string().default(''),
  // A dónde llama la pasarela para confirmar un pago, y la clave con la que firma sus mensajes.
  URL_PUBLICA: z.url().default('http://localhost:3000'),
  PASARELA_SECRETO: z.string().min(8).default('solo-para-desarrollo'),
});

export type Config = z.infer<typeof esquema>;

export function leerConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const r = esquema.safeParse(env);
  if (!r.success) throw new Error(`Configuración inválida: ${r.error.issues.map((i) => i.path.join('.')).join(', ')}`);
  return r.data;
}
