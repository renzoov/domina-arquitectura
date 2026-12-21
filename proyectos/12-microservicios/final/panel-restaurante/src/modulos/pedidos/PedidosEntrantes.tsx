import { Dinero } from '@pedidos/compartido';
import { useState } from 'react';
import { api, leer } from '../../compartido/api';
import { BotonDeAccion } from '../../compartido/BotonDeAccion';
import { useLecturaEnVivo } from '../../compartido/enVivo';

// #region pedidos-entrantes
export function PedidosEntrantes() {
  const { datos: pedidos, error, recargar } = useLecturaEnVivo(() => leer(api.pedidos['por-responder'].$get()));
  const [minutos, setMinutos] = useState(40);
  const responder = api.pedidos[':id'];
  return (
    <section>
      <h2>Por responder</h2>
      {error && <p role="alert">{error}</p>}
      {pedidos?.length === 0 && <p>No hay pedidos nuevos.</p>}
      <p><label>Entrega en <input type="number" min={10} max={180} step={5} value={minutos} onChange={(e) => setMinutos(Number(e.target.value))} /> min</label></p>
      <ul className="lista">
        {pedidos?.map((p) => (
          <li key={p.id}>
            <span>{p.platos.map((l) => `${l.cantidad} × ${l.nombre}`).join(', ')} · {Dinero.centavos(p.totalCentavos).toString()} · {p.pagado ? 'pagado' : 'sin pagar'}{p.notas && ` · «${p.notas}»`}</span>
            <span>
              <BotonDeAccion hacer={() => leer(responder.aceptar.$post({ param: { id: p.id }, json: { minutos } }))} despues={recargar}>Aceptar</BotonDeAccion>{' '}
              <BotonDeAccion hacer={() => leer(responder.rechazar.$post({ param: { id: p.id }, json: { motivo: 'demasiada_demanda' } }))} despues={recargar}>Rechazar</BotonDeAccion>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
// #endregion pedidos-entrantes
