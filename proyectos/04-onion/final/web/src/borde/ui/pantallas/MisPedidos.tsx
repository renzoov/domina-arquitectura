import { formatearDolares, TEXTO_DEL_ESTADO } from '@pedidos/compartido';
import { Cargando } from '../piezas/Cargando';
import { useAdaptadores } from './contexto';
import { useLectura } from './useLectura';

// #region mis-pedidos
// Una lectura sin reglas: la pantalla pide los datos al adaptador directamente, sin caso de uso.
export function MisPedidos() {
  const { api } = useAdaptadores();
  const { datos: pedidos, error } = useLectura(() => api.misPedidos(), 'mis-pedidos');

  if (error) return <p role="alert">{error}</p>;
  if (!pedidos) return <Cargando />;
  return (
    <section>
      <h1>Mis pedidos</h1>
      {pedidos.length === 0 && <p>Todavía no hiciste ningún pedido.</p>}
      <ul className="lista">
        {pedidos.map((p) => (
          <li key={p.id}>
            <a href={`#/pedidos/${p.id}`}>{p.restaurante}</a>
            <span>{TEXTO_DEL_ESTADO[p.estado]} · {formatearDolares(p.totalCentavos)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
// #endregion mis-pedidos
