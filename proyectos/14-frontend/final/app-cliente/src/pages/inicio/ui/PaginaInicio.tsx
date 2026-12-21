import { useRestaurantes } from '@/entities/restaurante';
import { Aviso } from '@/shared/ui';

export function PaginaInicio() {
  const { data, error, isPending } = useRestaurantes();
  return <section><h1>¿Dónde pides hoy?</h1>{isPending && <p role="status">Cargando…</p>}<Aviso error={error} /><ul className="lista">{data?.map((r) => <li key={r.id}><a href={`#/r/${r.id}`}>{r.nombre}</a></li>)}</ul></section>;
}
