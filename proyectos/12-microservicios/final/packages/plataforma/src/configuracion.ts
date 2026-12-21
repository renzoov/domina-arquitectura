import { z } from 'zod';

const BROKER = 'amqp://pedidos:pedidos@localhost:5672';

// #region configuracion
/** Lo que se configura igual en todos. Los valores por defecto sirven para desarrollar; en otro lugar, todo llega del entorno. */
export const comunes = (puerto: number, base: string, usuario = base.replace('pedidos_', '')) => ({
  PUERTO: z.coerce.number().int().positive().default(puerto),
  DATABASE_URL: z.url().default(`postgres://${usuario}:${usuario}@localhost:5432/${base}`),
  RABBIT_URL: z.url().default(BROKER),
  ESPERA_AL_CERRAR_MS: z.coerce.number().int().nonnegative().default(2_000),
});

/** Si falta algo o está mal escrito, el servicio no arranca. Es mejor que descubrirlo con el primer pedido. */
export function leerConfig<E extends z.ZodRawShape>(forma: E, env: NodeJS.ProcessEnv = process.env): z.output<z.ZodObject<E>> {
  const r = z.object(forma).safeParse(env);
  if (!r.success) throw new Error(`Configuración inválida: ${r.error.issues.map((i) => i.path.join('.')).join(', ')}`);
  return r.data;
}
// #endregion configuracion
