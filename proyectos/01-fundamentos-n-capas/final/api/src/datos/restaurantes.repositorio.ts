import { asc, eq } from 'drizzle-orm';
import type { Plato, Restaurante } from '../negocio/tipos';
import { db } from './conexion';
import { platos, restaurantes } from './esquema';

export async function buscarPorId(id: string): Promise<Restaurante | null> {
  const fila = await db.query.restaurantes.findFirst({ where: eq(restaurantes.id, id) });
  return fila ?? null;
}

export function listar(): Promise<Restaurante[]> {
  return db.select().from(restaurantes).orderBy(asc(restaurantes.nombre));
}

export function platosDe(restauranteId: string): Promise<Plato[]> {
  return db.select().from(platos).where(eq(platos.restauranteId, restauranteId)).orderBy(asc(platos.nombre));
}
