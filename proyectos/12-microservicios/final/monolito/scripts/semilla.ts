import type { BaseDeDatos } from '@pedidos/plataforma/db';
import { platos, restaurantes } from '../src/modulos/menu/interno/esquema';
import { cupones } from '../src/modulos/pedidos/interno/infraestructura/esquema';

const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [POLLERIA, PIZZERIA] = [uuid(1), uuid(2)];
const todosLosDias = (abre: number, cierra: number) => [0, 1, 2, 3, 4, 5, 6].map((dia) => ({ dia, abre, cierra }));

export async function sembrar(db: BaseDeDatos, zona: string): Promise<void> {
  await db.insert(restaurantes).values([
    { id: POLLERIA, nombre: 'Pollería Don Lucho', zona, franjas: todosLosDias(0, 24 * 60), minimoCentavos: 1_000, tarifaPorKmCentavos: 100, latitud: -12.1211, longitud: -77.0297 },
    { id: PIZZERIA, nombre: 'Pizzería La Esquina', zona, franjas: todosLosDias(19 * 60, 2 * 60), minimoCentavos: 1_500, tarifaPorKmCentavos: 120, latitud: -12.1105, longitud: -77.0365 },
  ]).onConflictDoNothing();
  await db.insert(platos).values([
    { id: uuid(11), restauranteId: POLLERIA, nombre: 'Pollo a la brasa (1/4)', precioCentavos: 850 },
    { id: uuid(12), restauranteId: POLLERIA, nombre: 'Papas fritas', precioCentavos: 350 },
    { id: uuid(13), restauranteId: POLLERIA, nombre: 'Combo sin saldo', precioCentavos: 1_013 },
    { id: uuid(14), restauranteId: PIZZERIA, nombre: 'Pizza margarita', precioCentavos: 1_200 },
    { id: uuid(15), restauranteId: PIZZERIA, nombre: 'Pizza de la casa', precioCentavos: 1_500 },
  ]).onConflictDoNothing();
  await db.insert(cupones).values([
    { codigo: 'HOLA5', fijoCentavos: 500, minimoCentavos: 1_500, valeHasta: new Date('2099-01-01T05:00Z') },
    { codigo: 'POLLO10', porcentaje: 10, minimoCentavos: 1_000, valeHasta: new Date('2099-01-01T05:00Z'), restaurantes: [POLLERIA] },
    { codigo: 'VERANO', fijoCentavos: 300, minimoCentavos: 1_000, valeHasta: new Date('2026-03-01T05:00Z') },
  ]).onConflictDoNothing();
}
