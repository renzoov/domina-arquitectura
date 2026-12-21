import { Dinero } from '@pedidos/compartido';
import { useState } from 'react';
import { agente, api, leer } from '../compartido/api';
import { useLectura } from '../compartido/useLectura';
import { HistoriaDelPago } from '../HistoriaDelPago';

const monto = (centavos: number) => Dinero.centavos(centavos).toString();

export function App() {
  const [elegido, setElegido] = useState<string>();
  const pagos = useLectura(() => leer(api.$get()), 2);
  const pendientes = useLectura(() => leer(api['reembolsos-pendientes'].$get()), 2);
  return <main>
    <h1>Pagos</h1>
    <p>Atiende {agente}</p>
    {pagos.error && <p role="alert">{pagos.error}</p>}
    {!!pendientes.datos?.length && <p role="status">Reembolsos en curso: {pendientes.datos.map((r) => `${r.pagoId.slice(-4)} (${monto(r.montoCentavos)})`).join(', ')}</p>}
    <ul>
      {pagos.datos?.map((p) => <li key={p.pagoId}>
        <button aria-pressed={p.pagoId === elegido} onClick={() => setElegido(p.pagoId)}>Pago {p.pagoId.slice(-4)}</button>{' '}
        {monto(p.montoCentavos)} · cobrado {monto(p.cobradoCentavos)} · devuelto {monto(p.devueltoCentavos)}
      </li>)}
    </ul>
    {pagos.datos?.length === 0 && <p>Todavía no hay pagos.</p>}
    {elegido && <HistoriaDelPago key={elegido} pagoId={elegido} />}
  </main>;
}
