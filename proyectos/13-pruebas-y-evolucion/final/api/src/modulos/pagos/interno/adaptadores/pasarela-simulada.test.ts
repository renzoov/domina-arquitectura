import { randomUUID } from 'node:crypto';
import { expect, it } from 'vitest';
import { PasarelaSimulada } from './pasarela-simulada';

const pasarela = new PasarelaSimulada('http://no-se-usa', 'un-secreto');
const leer = (m: object) => { const cuerpo = JSON.stringify(m); return pasarela.leerConfirmacion(cuerpo, pasarela.firmar(cuerpo)); };
const reference = randomUUID();

it('traduce del idioma de la pasarela al de Pagos', () => {
  expect(leer({ reference, status: 'approved' })).toEqual({ intentoId: reference, aprobado: true });
  expect(leer({ reference, status: 'declined', decline_code: 'expired_card' })).toEqual({ intentoId: reference, aprobado: false, motivo: 'tarjeta_vencida' });
  expect(leer({ reference, status: 'declined', decline_code: 'algo_nuevo' })).toMatchObject({ motivo: 'desconocido' });
});

it('no le cree a un mensaje sin firma, con otra firma o cambiado por el camino', () => {
  const cuerpo = JSON.stringify({ reference, status: 'approved' });
  expect(pasarela.leerConfirmacion(cuerpo, undefined)).toBeNull();
  expect(pasarela.leerConfirmacion(cuerpo, new PasarelaSimulada('', 'otro-secreto').firmar(cuerpo))).toBeNull();
  expect(pasarela.leerConfirmacion(cuerpo.replace('approved', 'declined'), pasarela.firmar(cuerpo))).toBeNull();
});
