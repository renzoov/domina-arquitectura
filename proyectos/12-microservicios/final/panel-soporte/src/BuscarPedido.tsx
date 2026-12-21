import { Dinero } from '@pedidos/compartido';
import { useState } from 'react';
import { api, leer } from './compartido/api';
import { useLectura } from './compartido/useLectura';

export function BuscarPedido() {
  const [texto, setTexto] = useState(''), [id, setId] = useState('');
  return <section>
    <h2>Buscar un pedido</h2>
    <form onSubmit={(e) => { e.preventDefault(); setId(texto.trim()); }}>
      <label>Número <input value={texto} onChange={(e) => setTexto(e.target.value)} size={38} /></label>{' '}
      <button>Buscar</button>
    </form>
    {id && <PedidoCompleto key={id} id={id} />}
  </section>;
}

// #region pedido-completo
/** Tres servicios, una llamada. Si uno no contesta, el resto se ve igual, y la pantalla dice qué falta. */
function PedidoCompleto({ id }: { id: string }) {
  const { datos, error } = useLectura(() => leer(api.soporte.pedidos[':id'].$get({ param: { id } })), 5);
  if (!datos) return <p role={error ? 'alert' : 'status'}>{error ?? 'Buscando…'}</p>;
  const { pedido, pago, entrega } = datos;
  return <dl>
    <dt>{pedido.restaurante}</dt><dd>{pedido.platos.join(', ')} · {Dinero.centavos(pedido.totalCentavos).toString()} · {(pedido.cierre ?? pedido.pasos.at(-1)?.nombre ?? '').replaceAll('_', ' ')}</dd>
    <dt>Pago</dt><dd>{!pago.disponible ? 'No se pudo consultar ahora' : pago.datos ? `${pago.datos.estado.replaceAll('_', ' ')}, saldo ${Dinero.centavos(pago.datos.saldoCentavos)}` : 'Sin pagar'}</dd>
    <dt>Entrega</dt><dd>{!entrega.disponible ? 'No se pudo consultar ahora' : entrega.datos ? `${entrega.datos.repartidor ?? 'sin repartidor'}${entrega.datos.completadaEn ? ', entregada' : ''}` : 'Todavía no'}</dd>
  </dl>;
}
// #endregion pedido-completo
