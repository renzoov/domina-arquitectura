import { api, leer } from '../../compartido/api';
import { BotonDeAccion } from '../../compartido/BotonDeAccion';
import { useLecturaEnVivo } from '../../compartido/enVivo';

export function Comandas() {
  const { datos: comandas, error, recargar } = useLecturaEnVivo(() => leer(api.cocina.comandas.$get()));
  const comanda = api.cocina.comandas[':id'];
  return (
    <section>
      <h2>Cocina</h2>
      {error && <p role="alert">{error}</p>}
      {comandas?.length === 0 && <p>Nada por preparar.</p>}
      <ul className="lista">
        {comandas?.map((c) => (
          <li key={c.pedidoId}>
            <span>{c.lineas.map((l) => `${l.cantidad} × ${l.nombre}`).join(', ')}</span>
            {c.estado === 'pendiente'
              ? <BotonDeAccion hacer={() => leer(comanda.empezar.$post({ param: { id: c.pedidoId } }))} despues={recargar}>Empezar</BotonDeAccion>
              : <BotonDeAccion hacer={() => leer(comanda.lista.$post({ param: { id: c.pedidoId } }))} despues={recargar}>Lista</BotonDeAccion>}
          </li>
        ))}
      </ul>
    </section>
  );
}
