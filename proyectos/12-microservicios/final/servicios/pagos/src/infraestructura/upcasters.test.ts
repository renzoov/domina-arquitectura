import { expect, it } from 'vitest';
import { subir, versionActual } from './upcasters';

// #region prueba-upcasters
it('un PagoCapturado de cualquier época llega con la forma de hoy', () => {
  const v1 = { pagoId: 'p-7', montoCentavos: 2_500 };
  const v2 = { ...v1, moneda: 'EUR' };
  expect(subir('PagoCapturado', v1, {})).toEqual({ ...v1, moneda: 'USD', comisionCentavos: null });
  expect(subir('PagoCapturado', v2, { v: 2 })).toEqual({ ...v2, comisionCentavos: null });
  expect(subir('PagoCapturado', { ...v2, comisionCentavos: 75 }, { v: versionActual('PagoCapturado') })).toEqual({ ...v2, comisionCentavos: 75 });
});
// #endregion prueba-upcasters

it('los que nunca cambiaron pasan sin tocar', () => {
  expect(subir('PagoAutorizado', { pagoId: 'p-7' }, {})).toEqual({ pagoId: 'p-7' });
});
