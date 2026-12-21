import { presentar } from '@/entities/pedido';
import { BotonCancelar } from '@/features/cancelar-pedido';
import { useSeguimiento } from '@/features/seguimiento';
import { Aviso } from '@/shared/ui';

export function PaginaSeguimiento({ pedidoId }: { pedidoId: string }) {
  const { pedido: p, error, enVivo } = useSeguimiento(pedidoId);
  if (!p) return error ? <Aviso error={error} /> : <p role="status">Cargando tu pedido…</p>;
  const { titulo, llegada } = presentar(p);
  return (
    <section>
      <h1 aria-live="polite">{titulo}</h1>
      {!enVivo && <p className="aviso" role="status">Se cortó la conexión. Reconectando…</p>}
      <p>{p.restaurante} · {p.totalTexto}</p>
      {llegada && <p>{llegada}</p>}
      <ul>{p.lineas.map((l) => <li key={l}>{l}</li>)}</ul>
      {p.puedeCancelar && <BotonCancelar pedidoId={p.id} />}
    </section>
  );
}
