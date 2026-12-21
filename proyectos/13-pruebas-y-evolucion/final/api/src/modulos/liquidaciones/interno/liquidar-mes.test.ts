import { expect, it } from 'vitest';
import type { BaseDeDatos } from '../../../compartido/infraestructura/db';
import casosGrabados from './casos-grabados.json' with { type: 'json' };
import type { Comision } from './dominio/comisiones';
import type { Libro } from './libro';
import { liquidarMes } from './liquidar-mes';

// #region caracterizacion
interface Caso { nombre: string; mes: string; comision: Comision | null; ventas: { entregadaEn: string; totalCentavos: number }[]; salidaGuardada: object }
const sinBase = null as unknown as BaseDeDatos;       // si alguien la usa, la prueba se cae

const libroDe = (c: Caso): Libro => ({
  comision: async () => c.comision,
  ventas: async (_id, desde, hasta) => c.ventas.filter((v) => new Date(v.entregadaEn) >= desde && new Date(v.entregadaEn) < hasta)
    .map((v, i) => ({ pedidoId: `p${i}`, totalCentavos: v.totalCentavos })),
});

it.each(casosGrabados as Caso[])('la liquidación de $nombre no cambia', async (caso) => {
  const resultado = await liquidarMes(sinBase, { restauranteId: 'r', mes: caso.mes }, libroDe(caso));
  expect(resultado).toEqual(caso.salidaGuardada);   // lo que hacía antes de tocarlo, aunque sea raro
});
// #endregion caracterizacion
