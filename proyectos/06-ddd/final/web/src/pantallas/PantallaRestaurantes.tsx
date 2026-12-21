import { Dinero } from '@pedidos/compartido';
import { api, leer } from '../compartido/api';
import { Cargando } from '../compartido/Cargando';
import { useLectura } from '../compartido/useLectura';

export function PantallaRestaurantes() {
  const { datos, error } = useLectura(() => leer(api.restaurantes.$get()));
  if (error) return <p role="alert">{error}</p>;
  if (!datos) return <Cargando que="Cargando restaurantes…" />;
  return (
    <section>
      <h1>¿Dónde quieres pedir?</h1>
      <ul className="lista">
        {datos.map((r) => (
          <li key={r.id}>
            <a href={`#/restaurantes/${r.id}`}>{r.nombre}</a>
            <span>mínimo {Dinero.centavos(r.minimoCentavos).toString()} · <a href={`#/atender/${r.id}`} aria-label={`Atender ${r.nombre}`}>atender</a></span>
          </li>
        ))}
      </ul>
    </section>
  );
}
