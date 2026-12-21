import { Dinero } from '@pedidos/compartido';
import { useState } from 'react';
import { BotonDeAccion } from './compartido/BotonDeAccion';
import { api, leer } from './compartido/api';
import { useLectura } from './compartido/useLectura';
import { aCentavos } from './montos';

const cuando = (en: string) => new Date(en).toLocaleString('es', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

// #region historia
/** La respuesta a «¿qué pasó con mi dinero?»: el flujo del pago, tal cual, en palabras. */
export function HistoriaDelPago({ pagoId }: { pagoId: string }) {
  const { datos, error, recargar } = useLectura(() => leer(api.pagos[':id'].historia.$get({ param: { id: pagoId } })), 2);
  if (!datos) return <p role={error ? 'alert' : 'status'}>{error ?? 'Cargando…'}</p>;
  const saldo = datos.pasos.at(-1)?.saldoCentavos ?? 0;
  return <section>
    <h2>Pago {pagoId.slice(-4)} · {datos.estado.replaceAll('_', ' ')}</h2>
    <ol className="historia">
      {datos.pasos.map((p) => <li key={p.version}>
        <time dateTime={p.en}>{cuando(p.en)}</time><span>{p.texto}</span><span className="saldo">{Dinero.centavos(p.saldoCentavos).toString()}</span>
      </li>)}
    </ol>
    {saldo > 0 && <Devolver pagoId={pagoId} saldo={saldo} despues={recargar} />}
  </section>;
}
// #endregion historia

function Devolver({ pagoId, saldo, despues }: { pagoId: string; saldo: number; despues: () => void }) {
  const [monto, setMonto] = useState(''), [motivo, setMotivo] = useState('');
  const pedir = async () => {
    const montoCentavos = aCentavos(monto);
    if (!montoCentavos) throw new Error('Escribe un monto, por ejemplo 10.50');
    if (motivo.trim().length < 3) throw new Error('Cuenta por qué se devuelve');
    await leer(api.pagos[':id'].reembolsos.$post({ param: { id: pagoId }, json: { montoCentavos, motivo } }));
    setMonto(''); setMotivo('');
  };
  return <div>
    <h3>Devolver dinero</h3>
    <p>Quedan {Dinero.centavos(saldo).toString()} por devolver.</p>
    <label>Monto en US$ <input inputMode="decimal" value={monto} onChange={(e) => setMonto(e.target.value)} /></label>{' '}
    <label>Motivo <input value={motivo} maxLength={200} onChange={(e) => setMotivo(e.target.value)} /></label>{' '}
    <BotonDeAccion hacer={pedir} despues={despues}>Devolver</BotonDeAccion>
  </div>;
}
