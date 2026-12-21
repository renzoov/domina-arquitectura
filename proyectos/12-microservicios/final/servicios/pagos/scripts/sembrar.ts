// pnpm --filter @pedidos/pagos db:sembrar · la historia de un pago antiguo (se puede repetir).
import { conectar } from '@pedidos/plataforma/db';
import { config } from '../src/configuracion';
import { sembrar } from '../src/semilla';

const db = conectar(config().DATABASE_URL);
await sembrar(db);
await db.$client.end();
