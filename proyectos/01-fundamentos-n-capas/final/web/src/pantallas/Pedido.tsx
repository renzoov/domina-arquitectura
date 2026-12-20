import { formatearDolares, TEXTO_DEL_ESTADO } from '@pedidos/compartido';
import { usePedido } from '../servicios/usePedido';

// #region pantalla-pedido
export function Pedido({ id }: { id: string }) {
  const { pedido, error, cancelar, puedeCancelar } = usePedido(id);
  const aviso = error && <p role="alert">{error}</p>;
  if (!pedido) return aviso || <p>Cargando tu pedido…</p>;
  return (
    <section>
      <h1>Pedido {pedido.numero}</h1>
      <p>Estado: <strong>{TEXTO_DEL_ESTADO[pedido.estado]}</strong></p>
      <ul>{pedido.lineas.map((l) => <li key={l.plato}>{l.cantidad} × {l.plato}</li>)}</ul>
      <p>Total: <strong>{formatearDolares(pedido.total)}</strong></p>
      {puedeCancelar && <button onClick={cancelar}>Cancelar pedido</button>}
      {aviso}
    </section>
  );
}
// #endregion pantalla-pedido
