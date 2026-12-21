import type { BaseDeDatos } from '@pedidos/plataforma/db';
import { repartidores } from './esquema';

const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

export async function sembrar(db: BaseDeDatos): Promise<void> {
  await db.insert(repartidores).values([
    { id: uuid(21), nombre: 'Rosa', latitud: -12.1250, longitud: -77.0300 },
    { id: uuid(22), nombre: 'Manuel', latitud: -12.1100, longitud: -77.0400 },
  ]).onConflictDoNothing();
}
