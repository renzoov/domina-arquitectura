// pnpm --filter api db:sembrar · carga los restaurantes y platos de ejemplo (se puede repetir).
import { leerConfiguracion } from '../configuracion';
import { conectar } from './conexion';
import { platos, restaurantes } from './esquema';
import { PLATOS, RESTAURANTES } from './semilla';

const db = conectar(leerConfiguracion().DATABASE_URL);
await db.insert(restaurantes).values(RESTAURANTES).onConflictDoNothing();
await db.insert(platos).values(PLATOS).onConflictDoNothing();
console.log(`Listo: ${RESTAURANTES.length} restaurantes y ${PLATOS.length} platos.`);
await db.$client.end();
