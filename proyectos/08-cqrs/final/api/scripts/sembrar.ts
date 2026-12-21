// pnpm --filter @pedidos/api db:sembrar · carga datos de ejemplo en cada módulo (se puede repetir).
import { conectar } from '../src/compartido/infraestructura/db';
import { leerConfig } from '../src/configuracion';
import { platos, restaurantes } from '../src/modulos/menu/interno/esquema';
import { cupones } from '../src/modulos/pedidos/interno/infraestructura/esquema';
import { repartidores } from '../src/modulos/reparto/interno/esquema';

const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [POLLERIA, PIZZERIA] = [uuid(1), uuid(2)];
const { DATABASE_URL, ZONA_HORARIA: zona } = leerConfig();
const todosLosDias = (abre: number, cierra: number) => [0, 1, 2, 3, 4, 5, 6].map((dia) => ({ dia, abre, cierra }));

const db = conectar(DATABASE_URL);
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
await db.insert(repartidores).values([
  { id: uuid(21), nombre: 'Rosa', latitud: -12.1250, longitud: -77.0300 },
  { id: uuid(22), nombre: 'Manuel', latitud: -12.1100, longitud: -77.0400 },
]).onConflictDoNothing();
console.log('Listo: 2 restaurantes, 5 platos, 3 cupones y 2 repartidores.');
await db.$client.end();
