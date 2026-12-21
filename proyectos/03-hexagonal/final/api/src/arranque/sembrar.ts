// pnpm --filter api db:sembrar · carga los restaurantes y platos de ejemplo (se puede repetir).
import { leerConfig } from './configuracion';
import { conectar } from '../adaptadores/conducidos/postgres/conexion';
import { platos, restaurantes } from '../adaptadores/conducidos/postgres/esquema';
import { PLATOS, RESTAURANTES } from '../adaptadores/conducidos/postgres/semilla';

const db = conectar(leerConfig().DATABASE_URL);
await db.insert(restaurantes).values(RESTAURANTES).onConflictDoNothing();
await db.insert(platos).values(PLATOS).onConflictDoNothing();
console.log(`Listo: ${RESTAURANTES.length} restaurantes y ${PLATOS.length} platos.`);
await db.$client.end();
