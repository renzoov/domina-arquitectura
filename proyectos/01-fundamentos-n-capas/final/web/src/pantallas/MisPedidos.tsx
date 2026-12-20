import { formatearDolares, TEXTO_DEL_ESTADO } from '@pedidos/compartido';
import { useMisPedidos } from '../servicios/useConsulta';

export function MisPedidos() {
  const { datos, error } = useMisPedidos();
  if (error) return <p role="alert">{error}</p>;
  if (!datos) return <p>Cargando tus pedidos…</p>;
  return (
    <section>
      <h1>Mis pedidos</h1>
      {datos.length === 0 && <p>Todavía no hiciste ningún pedido.</p>}
      <ul className="lista">
        {datos.map((p) => (
          <li key={p.id}>
            <a href={`#/pedidos/${p.id}`}>Pedido {p.numero}</a>
            <span>{TEXTO_DEL_ESTADO[p.estado]} · {formatearDolares(p.total)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
