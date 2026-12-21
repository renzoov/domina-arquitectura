import { Dinero } from '@pedidos/compartido';
import { api, leer } from '../compartido/api';
import { Cargando } from '../compartido/Cargando';
import { useLectura } from '../compartido/useLectura';

export function PantallaMisPedidos() {
  const { datos, error } = useLectura(() => leer(api.pedidos.$get()));
  if (error) return <p role="alert">{error}</p>;
  if (!datos) return <Cargando />;
  return (
    <section>
      <h1>Mis pedidos</h1>
      {datos.length === 0 && <p>Todavía no hiciste ningún pedido.</p>}
      <ul className="lista">
        {datos.map((p) => (
          <li key={p.id}>
            <a href={`#/pedidos/${p.id}`}>{new Date(p.creadoEn).toLocaleString('es')}</a>
            <span>{p.estado.replace('_', ' ')} · {Dinero.centavos(p.totalCentavos).toString()}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
