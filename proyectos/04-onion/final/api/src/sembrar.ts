// pnpm --filter api db:sembrar · carga los restaurantes, platos y cupones de ejemplo (se puede repetir).
import { leerConfig } from './configuracion';
import { conectar } from './infraestructura/conexion';
import { cupones, platos, restaurantes } from './infraestructura/esquema';
import { CUPONES, PLATOS, RESTAURANTES } from './infraestructura/semilla';

const db = conectar(leerConfig().DATABASE_URL);
await db.insert(restaurantes).values(RESTAURANTES).onConflictDoNothing();
await db.insert(platos).values(PLATOS).onConflictDoNothing();
await db.insert(cupones).values(CUPONES).onConflictDoNothing();
console.log(`Listo: ${RESTAURANTES.length} restaurantes, ${PLATOS.length} platos y ${CUPONES.length} cupones.`);
await db.$client.end();
