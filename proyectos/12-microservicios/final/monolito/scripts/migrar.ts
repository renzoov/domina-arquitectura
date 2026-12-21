// pnpm --filter @pedidos/monolito db:migrar
import { conectar } from '@pedidos/plataforma/db';
import { migrar } from '@pedidos/plataforma/migrar';
import { config } from '../src/configuracion';
import { migraciones } from '../src/migraciones';

const db = conectar(config().DATABASE_URL);
await migrar(db, ...migraciones);
console.log('monolito: tablas al día');
await db.$client.end();
