import { api, leer } from '../../compartido/api';
import { BotonDeAccion } from '../../compartido/BotonDeAccion';
import { useLecturaEnVivo } from '../../compartido/enVivo';

/** La app del repartidor queda fuera de este tema: aquí mismo se marca la entrega. */
export function Entregas() {
  const { datos: entregas, error, recargar } = useLecturaEnVivo(() => leer(api.reparto.entregas.$get()));
  return (
    <section>
      <h2>En reparto</h2>
      {error && <p role="alert">{error}</p>}
      {entregas?.length === 0 && <p>Nada en camino.</p>}
      <ul className="lista">
        {entregas?.map((e) => (
          <li key={e.pedidoId}>
            <span>{e.destino.calle} · {e.repartidor ?? 'buscando repartidor…'}</span>
            {e.repartidor && <BotonDeAccion hacer={() => leer(api.reparto.entregas[':id'].completar.$post({ param: { id: e.pedidoId } }))} despues={recargar}>Entregado</BotonDeAccion>}
          </li>
        ))}
      </ul>
    </section>
  );
}
