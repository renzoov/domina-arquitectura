import { aHora, formatearDolares } from '@pedidos/compartido';
import { useRestaurantes } from '../servicios/useConsulta';

export function Restaurantes() {
  const { datos, error } = useRestaurantes();
  if (error) return <p role="alert">{error}</p>;
  if (!datos) return <p>Cargando restaurantes…</p>;
  return (
    <section>
      <h1>¿Dónde quieres pedir?</h1>
      <ul className="lista">
        {datos.map((r) => (
          <li key={r.id}>
            <a href={`#/restaurantes/${r.id}`}>{r.nombre}</a>
            <span>{aHora(r.abre)} a {aHora(r.cierra)} · mínimo {formatearDolares(r.minimoDeCompra)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
