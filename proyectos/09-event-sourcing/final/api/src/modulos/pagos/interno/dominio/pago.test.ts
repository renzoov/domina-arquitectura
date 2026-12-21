import { describe, it } from 'vitest';
import { NoSePuedeReembolsar, ReembolsoEnCurso, ReembolsoExcedeLoCobrado, TransicionInvalida } from './errores';
import { ahora, dado, hecho } from './escenario';

const PEDIDO = '00000000-0000-4000-8000-0000000000b1';
const iniciado = (intento = 1) => hecho('PagoIniciado', { pedidoId: PEDIDO, montoCentavos: 2_500, intento });
const autorizado = hecho('PagoAutorizado', { referenciaPasarela: 'ref-1' });
const rechazado = hecho('PagoRechazado', { motivo: 'fondos_insuficientes' });
const capturado = hecho('PagoCapturado', { montoCentavos: 2_500, moneda: 'USD', comisionCentavos: null });
const solicitado = (montoCentavos: number, motivo = 'faltó un plato', solicitadoPor = 'Ana') => hecho('ReembolsoSolicitado', { montoCentavos, motivo, solicitadoPor });
const completado = (montoCentavos: number) => hecho('ReembolsoCompletado', { montoCentavos, referenciaPasarela: 'dev-1' });
const fallido = (montoCentavos: number) => hecho('ReembolsoFallido', { montoCentavos, motivo: 'tarjeta_vencida' });
const cobrado = [iniciado(), autorizado, capturado];

describe('cobrar', () => {
  it('el primer intento', () => dado().cuando((p) => p.iniciar({ pedidoId: PEDIDO, montoCentavos: 2_500 }, ahora)).entonces(iniciado(1)));
  it('después de un rechazo, otro intento', () => dado(iniciado(1), rechazado).cuando((p) => p.iniciar({ pedidoId: PEDIDO, montoCentavos: 2_500 }, ahora)).entonces(iniciado(2)));
  it('pulsar «pagar» dos veces no abre otro cobro', () => dado(iniciado()).cuando((p) => p.iniciar({ pedidoId: PEDIDO, montoCentavos: 2_500 }, ahora)).entonces());
  it('la pasarela avisa dos veces: la segunda no pasa nada', () => dado(...cobrado).cuando((p) => p.autorizar(1, 'ref-1', ahora)).entonces());
  it('un aviso del intento anterior no toca el nuevo', () => dado(iniciado(1), rechazado, iniciado(2)).cuando((p) => p.rechazar(1, 'desconocido', ahora)).entonces());
  it('no se captura lo que no se autorizó', () => dado(iniciado()).cuando((p) => p.capturar(ahora)).falla(TransicionInvalida));
  it('autorizar un pago rechazado es una contradicción', () => dado(iniciado(), rechazado).cuando((p) => p.autorizar(1, 'ref-1', ahora)).falla(TransicionInvalida));
});

// #region prueba-reembolsos
describe('reembolsar', () => {
  it('una parte', () => dado(...cobrado).cuando((p) => p.solicitarReembolso(1_000, 'faltó un plato', 'Ana', ahora)).entonces(solicitado(1_000)));
  it('no más de lo cobrado, contando lo ya devuelto', () =>
    dado(...cobrado, solicitado(1_000), completado(1_000)).cuando((p) => p.solicitarReembolso(1_501, 'x', 'Ana', ahora)).falla(ReembolsoExcedeLoCobrado));
  it('de uno en uno', () => dado(...cobrado, solicitado(1_000)).cuando((p) => p.solicitarReembolso(500, 'x', 'Ana', ahora)).falla(ReembolsoEnCurso));
  it('si falló, se puede volver a pedir', () =>
    dado(...cobrado, solicitado(1_000), fallido(1_000)).cuando((p) => p.solicitarReembolso(2_500, 'faltó un plato', 'Ana', ahora)).entonces(solicitado(2_500)));
  it('nada que devolver si no se cobró', () => dado(iniciado()).cuando((p) => p.solicitarReembolso(100, 'x', 'Ana', ahora)).falla(NoSePuedeReembolsar));
});
// #endregion prueba-reembolsos

describe('al cancelar el pedido', () => {
  it('se devuelve lo que queda', () =>
    dado(...cobrado, solicitado(1_000), completado(1_000)).cuando((p) => p.devolverTodo('pedido cancelado', ahora)).entonces(solicitado(1_500, 'pedido cancelado', 'el sistema')));
  it('si el aviso llega otra vez, no se devuelve de nuevo', () => dado(...cobrado, solicitado(2_500), completado(2_500)).cuando((p) => p.devolverTodo('pedido cancelado', ahora)).entonces());
});
