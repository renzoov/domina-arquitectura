import { expect, it } from 'vitest';
import { CobradorSimulado } from '../src/adaptadores/conducidos/pagos/cobrador-simulado';
import { leerConfig } from '../src/arranque/configuracion';
import { elegirCobrador, elegirNotificador } from '../src/arranque/elegir-adaptadores';

// #region prueba-arranque
it('en desarrollo cobra de mentira', () => {
  expect(elegirCobrador(leerConfig({}))).toBeInstanceOf(CobradorSimulado);
});

it('en producción se niega a arrancar sin una pasarela de verdad', () => {
  expect(() => elegirCobrador(leerConfig({ ENTORNO: 'produccion' }))).toThrow('debe ser real');
  expect(() => elegirCobrador(leerConfig({ ENTORNO: 'produccion', PAGOS: 'real' }))).toThrow('PAGOS_URL');
});

it('en producción también exige a dónde avisar', () => {
  expect(() => elegirNotificador(leerConfig({ ENTORNO: 'produccion' }))).toThrow('SMTP_URL');
});
// #endregion prueba-arranque
