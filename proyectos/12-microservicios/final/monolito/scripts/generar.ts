// pnpm --filter @pedidos/monolito db:generar [nombre] · genera la migración de cada módulo que cambió sus tablas.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { MODULOS } from '../src/migraciones';

for (const modulo of MODULOS) {
  const raiz = `src/modulos/${modulo}`;
  execFileSync(process.execPath, ['node_modules/drizzle-kit/bin.cjs', 'generate', '--config', `${raiz}/drizzle.config.ts`, '--name', process.argv[2] ?? 'cambios'], { stdio: 'inherit' });
  // migrar.ts ya creó el esquema, para guardar ahí el registro de migraciones
  const carpeta = `${raiz}/migraciones`;
  for (const f of readdirSync(carpeta).filter((f) => f.endsWith('.sql'))) {
    const sql = readFileSync(`${carpeta}/${f}`, 'utf8');
    if (sql.includes('CREATE SCHEMA "')) writeFileSync(`${carpeta}/${f}`, sql.replace('CREATE SCHEMA "', 'CREATE SCHEMA IF NOT EXISTS "'));
  }
}
