import { aHora, formatearDolares } from '@pedidos/compartido';
import { Cargando } from '../piezas/Cargando';
import { useAdaptadores } from './contexto';
import { useLectura } from './useLectura';

export function Restaurantes() {
  const { api } = useAdaptadores();
  const { datos, error } = useLectura(() => api.restaurantes(), 'restaurantes');
  if (error) return <p role="alert">{error}</p>;
  if (!datos) return <Cargando que="Cargando restaurantes…" />;
  return (
    <section>
      <h1>¿Dónde quieres pedir?</h1>
      <ul className="lista">
        {datos.map((r) => (
          <li key={r.id}>
            <a href={`#/restaurantes/${r.id}`}>{r.nombre}</a>
            <span>{r.cierra - r.abre >= 24 * 60 ? 'abierto todo el día' : `${aHora(r.abre)} a ${aHora(r.cierra)}`} · mínimo {formatearDolares(r.minimoCentavos)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
