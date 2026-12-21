import type { EventoDeIntegracion } from '@pedidos/contratos';
import { repartir } from '../../../compartido/infraestructura/outbox';
import { seguir } from '../../../compartido/infraestructura/proyecciones';
import type { DepsPagos } from './deps';
import type { EventoGuardado } from './infraestructura/almacen-de-eventos';
import { almacenDePagos } from './lectura/proyecciones';
/** Primero se guarda la decisión y después se llama a la pasarela. Si el proceso cae entre medio, al volver se llama otra vez con la
 *  misma clave, y la pasarela reconoce que es la misma operación. Si no contesta, el reembolso sigue en curso y se reintenta. */
export const hablarConLaPasarela = ({ db, pasarela, pagos, reloj }: DepsPagos) => seguir(db, 'pagos-pasarela', almacenDePagos, async (e) => {
  if (e.metadatos.importado) return;
  const clave = `${e.flujo}:${e.version}`, { pagoId } = e.datos;
  if (e.tipo === 'PagoIniciado') await pasarela.iniciarCobro({ clave, pagoId, intento: e.datos.intento, montoCentavos: e.datos.montoCentavos });
  if (e.tipo === 'ReembolsoSolicitado') {
    const resultado = await pasarela.reembolsar({ clave, pagoId, montoCentavos: e.datos.montoCentavos });
    await pagos.ejecutar(pagoId, (p) => p.terminarReembolso(resultado, reloj.ahora()));
  }
});
/** De los eventos de Pagos a los que entienden los demás módulos. La mayoría no sale: solo importan aquí adentro. */
export function traducir(_e: EventoGuardado): EventoDeIntegracion | null {
  // Falta: PagoIniciado, PagoRechazado, PagoCapturado (afuera se llama PagoConfirmado) y ReembolsoCompletado (ReembolsoHecho).
  // Los demás no salen. La historia importada tampoco: ya se avisó en su día.
  return null;
}

/** El almacén ya es un outbox: el cambio y el evento son lo mismo. Falta leerlo en orden y repartir la traducción. */
export const publicarPagos = ({ db, bus }: DepsPagos, hasta: number) => seguir(db, 'pagos-publicador', almacenDePagos, async (e) => {
  const publico = traducir(e);
  if (publico) await repartir(db, bus, `${e.flujo}:${e.version}`, publico);
}, hasta);
