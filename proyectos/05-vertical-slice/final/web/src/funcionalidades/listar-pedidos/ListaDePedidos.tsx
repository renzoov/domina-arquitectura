import { useState } from 'react';
import { api, leer } from '../../compartido/api';
import { Cargando } from '../../compartido/Cargando';
import { formatearDolares } from '../../compartido/formato';
import { useLectura } from '../../compartido/useLectura';

export function ListaDePedidos() {
  const [pagina, setPagina] = useState(0);
  const { datos, error } = useLectura(() => leer(api.pedidos.$get({ query: { pagina: String(pagina) } })), `pagina-${pagina}`);
  if (error) return <p role="alert">{error}</p>;
  if (!datos) return <Cargando />;
  const { pedidos, siguiente } = datos;
  return (
    <>
      {pedidos.length === 0 && <p>Todavía no hiciste ningún pedido.</p>}
      <ul className="lista">
        {pedidos.map((p) => (
          <li key={p.id}>
            <a href={`#/pedidos/${p.id}`}>{p.restaurante}</a>
            <span>{p.estado.replace('_', ' ')} · {formatearDolares(p.totalCentavos)}</span>
          </li>
        ))}
      </ul>
      {pagina > 0 && <button onClick={() => setPagina(pagina - 1)}>Más recientes</button>}{' '}
      {siguiente !== undefined && <button onClick={() => setPagina(siguiente)}>Más antiguos</button>}
    </>
  );
}
