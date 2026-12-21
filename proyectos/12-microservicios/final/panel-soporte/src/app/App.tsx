import { Dinero } from '@pedidos/compartido';
import { useState } from 'react';
import { agente, api, leer } from '../compartido/api';
import { useLectura } from '../compartido/useLectura';
import { BuscarPedido } from '../BuscarPedido';
import { HistoriaDelPago } from '../HistoriaDelPago';

const monto = (centavos: number) => Dinero.centavos(centavos).toString();
const PASOS: Record<string, string> = { anulando: 'preguntando a la cocina', reembolsando: 'devolviendo el dinero', atascada: 'necesita que alguien lo resuelva' };

export function App() {
  const [elegido, setElegido] = useState<string>();
  const pagos = useLectura(() => leer(api.pagos.$get()), 2);
  const pendientes = useLectura(() => leer(api.pagos['reembolsos-pendientes'].$get()), 2);
  const procesos = useLectura(() => leer(api.pedidos.procesos.$get()), 2);
  return <main>
    <h1>Pagos</h1>
    <p>Atiende {agente}</p>
    <BuscarPedido />
    {pagos.error && <p role="alert">{pagos.error}</p>}
    {!!pendientes.datos?.length && <p role="status">Reembolsos en curso: {pendientes.datos.map((r) => `${r.pagoId.slice(-4)} (${monto(r.montoCentavos)})`).join(', ')}</p>}
    {!!procesos.datos?.length && <section>
      <h2>Cancelaciones sin terminar</h2>
      <ul>{procesos.datos.map((p) => <li key={p.pedidoId}>Pedido {p.pedidoId.slice(-4)}: {PASOS[p.paso] ?? p.paso}, desde las {new Date(p.desde).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}</li>)}</ul>
    </section>}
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
