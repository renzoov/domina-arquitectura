export function Cargando({ que = 'Cargando…' }: { que?: string }) {
  return <p role="status">{que}</p>;
}
