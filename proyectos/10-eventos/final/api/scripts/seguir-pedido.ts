// pnpm --filter @pedidos/api seguir <id del pedido> · qué le pasó, en orden, y qué provocó qué.
import { asc, sql } from 'drizzle-orm';
import { conectar } from '../src/compartido/infraestructura/db';
import { eventos } from '../src/compartido/registro/esquema';
import { leerConfig } from '../src/configuracion';

const db = conectar(leerConfig().DATABASE_URL);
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
