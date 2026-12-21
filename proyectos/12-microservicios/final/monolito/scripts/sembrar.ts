// pnpm --filter @pedidos/monolito db:sembrar · restaurantes, platos y cupones de ejemplo (se puede repetir).
import { conectar } from '@pedidos/plataforma/db';
import { config } from '../src/configuracion';
import { sembrar } from './semilla';

const { DATABASE_URL, ZONA_HORARIA } = config(), db = conectar(DATABASE_URL);
await sembrar(db, ZONA_HORARIA);
await db.$client.end();
