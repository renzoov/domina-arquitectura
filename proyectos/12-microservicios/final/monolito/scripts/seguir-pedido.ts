// pnpm --filter @pedidos/monolito seguir <id del pedido> · qué le pasó, en orden, y qué provocó qué. También lo que hicieron los otros servicios.
import { asc, sql } from 'drizzle-orm';
import { conectar } from '@pedidos/plataforma/db';
import { eventos } from '@pedidos/plataforma/registro';
import { config } from '../src/configuracion';

const db = conectar(config().DATABASE_URL);
// #region seguir
const filas = await db.select().from(eventos).where(sql`${eventos.evento}->>'pedidoId' = ${process.argv[2] ?? ''}`).orderBy(asc(eventos.numero));
const mostrar = (causa: string | null, nivel: number) => {
  for (const f of filas.filter((x) => x.causa === causa)) {
    console.log(`${f.registradoEn.toISOString().slice(11, 23)}  ${'  '.repeat(nivel)}${nivel ? '└ ' : ''}${f.evento.tipo}  (${f.origen})`);
    mostrar(f.origen, nivel + 1);
  }
};
mostrar(null, 0);
// #endregion seguir
if (filas.length === 0) console.log('No hay mensajes de ese pedido.');
await db.$client.end();
