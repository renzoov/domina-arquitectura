import { sql } from 'drizzle-orm';
import { Hono } from 'hono';
import type { BaseDeDatos } from './compartido/infraestructura/db';

// #region salud
/** Dos preguntas. «¿Estás vivo?» es para reiniciar el proceso: no mira la base, porque reiniciar no la arregla. «¿Estás listo?» es para
 *  mandarle clientes. Valkey y RabbitMQ no cuentan: sin ellos se atiende igual. */
export function rutasDeSalud(db: BaseDeDatos) {
  let cerrando = false;
  return {
    prepararCierre() { cerrando = true; },
    rutas: new Hono()
      .get('/vivo', (c) => c.text('ok'))
      .get('/listo', async (c) => {
        if (cerrando) return c.text('cerrando', 503);
        return db.execute(sql`select 1`).then(() => c.text('ok'), () => c.text('sin base', 503));
      }),
  };
}
// #endregion salud
