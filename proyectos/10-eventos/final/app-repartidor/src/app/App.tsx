import { BotonDeAccion } from '../compartido/BotonDeAccion';
import { api, leer, repartidorId } from '../compartido/api';
import { useLectura } from '../compartido/useLectura';

export function App() {
  return <main>{repartidorId ? <MisEntregas /> : <Elegir />}</main>;
}

/** Esta app solo conoce a Reparto. Que el cliente y el restaurante se enteren es asunto del evento EntregaCompletada. */
function MisEntregas() {
  const { datos: entregas, error, recargar } = useLectura(() => leer(api.reparto.mias.$get()), 2);
  return <>
    <h1>Mi entrega</h1>
    {error && <p role="alert">{error}</p>}
    {entregas?.length === 0 && <p>Nada por ahora. Aquí aparecerá tu próxima entrega.</p>}
    <ul className="lista">
      {entregas?.map((e) => <li key={e.pedidoId}>
        <span>Llevar a <strong>{e.destino.calle}</strong></span>
        <BotonDeAccion hacer={() => leer(api.reparto.mias[':id'].completar.$post({ param: { id: e.pedidoId } }))} despues={recargar}>Entregado</BotonDeAccion>
      </li>)}
    </ul>
  </>;
}

function Elegir() {
  const { datos } = useLectura(() => leer(api.reparto.repartidores.$get()));
  return <>
    <h1>¿Quién reparte?</h1>
    <ul className="lista">{datos?.map((r) => <li key={r.id}><a href={`?repartidor=${r.id}`}>{r.nombre}</a></li>)}</ul>
  </>;
}
