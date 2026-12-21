import { Dinero } from '@pedidos/compartido';
import { expect, it } from 'vitest';
import { aResultado } from './pasarela';

it('traduce el idioma de la pasarela al de Pagos', () => {
  expect(aResultado({ id: 'pi_1', status: 'succeeded', amount_received: 2_200 })).toEqual({ ok: true, referencia: 'pi_1', cobrado: Dinero.dolares(22) });
  const rechazado = (decline_code: string) => aResultado({ id: 'pi_1', status: 'requires_payment_method', amount_received: 0, last_payment_error: { decline_code } });
  expect(rechazado('expired_card')).toEqual({ ok: false, motivo: 'tarjeta_vencida' });
  expect(rechazado('un_codigo_nuevo')).toEqual({ ok: false, motivo: 'desconocido' });
});
