// pnpm --filter @pedidos/api ensayo:respaldo · hace un respaldo, lo restaura en otra base y compara. Un respaldo sin probar es una esperanza.
import { execFileSync } from 'node:child_process';
import { sql } from 'drizzle-orm';
import { conectar, type BaseDeDatos } from '../src/compartido/infraestructura/db';
import { leerConfig } from '../src/configuracion';

const enLaBase = (guion: string) => execFileSync('docker', ['compose', 'exec', '-T', 'db', 'sh', '-c', guion], { cwd: '..', stdio: 'inherit' });

// #region respaldo
const contar = async (db: BaseDeDatos) => {
  const { rows } = await db.execute(sql`select (select count(*) from pedidos.pedidos)::int as pedidos, (select count(*) from pagos.eventos)::int as pagos, (select max(numero) from registro.eventos)::int as ultimo`);
  return JSON.stringify(rows[0]);
};
const produccion = conectar(leerConfig().DATABASE_URL), url = new URL(leerConfig().DATABASE_URL);
const antes = await contar(produccion), t0 = Date.now();
enLaBase('pg_dump -U pedidos -Fc pedidos > /tmp/pedidos.dump && dropdb -U pedidos --if-exists --force restaurada && createdb -U pedidos restaurada && pg_restore -U pedidos -d restaurada /tmp/pedidos.dump');
url.pathname = '/restaurada';
const restaurada = conectar(url.href), despues = await contar(restaurada);
// #endregion respaldo
console.log({ antes, restaurada: despues, segundos: Math.round((Date.now() - t0) / 1000) });
await Promise.all([produccion.$client.end(), restaurada.$client.end()]);
if (antes !== despues) throw new Error('El respaldo no tiene lo mismo. Si había pedidos entrando, repítelo con el sistema en calma');
