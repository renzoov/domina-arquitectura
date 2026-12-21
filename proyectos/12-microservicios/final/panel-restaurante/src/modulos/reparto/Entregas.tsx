import { api, leer } from '../../compartido/api';
import { useLecturaEnVivo } from '../../compartido/enVivo';

/** Solo mira: la entrega la marca quien reparte, en su app. */
export function Entregas() {
  const { datos: entregas, error } = useLecturaEnVivo(() => leer(api.reparto.entregas.$get()));
  return (
    <section>
      <h2>En reparto</h2>
      {error && <p role="alert">{error}</p>}
      {entregas?.length === 0 && <p>Nada en camino.</p>}
      <ul className="lista">{entregas?.map((e) => <li key={e.pedidoId}>{e.destino.calle} · {e.repartidor ?? 'buscando repartidor…'}</li>)}</ul>
    </section>
  );
}
