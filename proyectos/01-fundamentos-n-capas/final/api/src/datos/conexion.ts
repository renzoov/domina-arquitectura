import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { leerConfiguracion } from '../compartido/configuracion';
import * as esquema from './esquema';

// El pool no se conecta hasta la primera consulta.
export const pool = new pg.Pool({ connectionString: leerConfiguracion().DATABASE_URL });
export const db = drizzle(pool, { schema: esquema });
