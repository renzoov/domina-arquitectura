import { randomUUID } from 'node:crypto';
import { expect, it } from 'vitest';
import { PasarelaSimulada } from './pasarela-simulada';

const pasarela = new PasarelaSimulada('http://no-se-usa', 'un-secreto');
const base = { order: randomUUID(), attempt: 1, charge: 'ch_1' }, de = { pagoId: base.order, intento: 1 };
const leer = (m: object) => { const cuerpo = JSON.stringify({ ...base, ...m }); return pasarela.leerConfirmacion(cuerpo, pasarela.firmar(cuerpo)); };

it('traduce del idioma de la pasarela al de Pagos', () => {
  expect(leer({ status: 'approved' })).toEqual({ ...de, aprobado: true, referencia: 'ch_1' });
  expect(leer({ status: 'declined', decline_code: 'expired_card' })).toEqual({ ...de, aprobado: false, motivo: 'tarjeta_vencida' });
  expect(leer({ status: 'declined', decline_code: 'algo_nuevo' })).toMatchObject({ motivo: 'desconocido' });
});

it('no le cree a un mensaje sin firma, con otra firma o cambiado por el camino', () => {
  const cuerpo = JSON.stringify({ ...base, status: 'approved' });
  expect(pasarela.leerConfirmacion(cuerpo, undefined)).toBeNull();
  expect(pasarela.leerConfirmacion(cuerpo, new PasarelaSimulada('', 'otro-secreto').firmar(cuerpo))).toBeNull();
  expect(pasarela.leerConfirmacion(cuerpo.replace('approved', 'declined'), pasarela.firmar(cuerpo))).toBeNull();
});
