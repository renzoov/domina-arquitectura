import { Dinero } from '@pedidos/compartido';
import { api, comoRestaurante, leer } from '../../compartido/api';
import { BotonDeAccion } from '../../compartido/BotonDeAccion';
import { useLectura } from '../../compartido/useLectura';

const enTexto = (platos: { nombre: string; cantidad: number }[]) => platos.map((p) => `${p.cantidad} × ${p.nombre}`).join(', ');

/** La pantalla del restaurante. A la izquierda habla con Pedidos; a la derecha, con Cocina. */
export function Atender({ id }: { id: string }) {
  const yo = comoRestaurante(id);
  const mios = api['mi-restaurante'];
  const pedidos = useLectura(() => leer(mios.pedidos.$get({}, yo)), 2);
  const comandas = useLectura(() => leer(mios.comandas.$get({}, yo)), 2);
  const recargar = () => { void pedidos.recargar(); void comandas.recargar(); };
  return (
    <div className="dos-columnas">
      <section>
        <h1>Por responder</h1>
        {pedidos.error && <p role="alert">{pedidos.error}</p>}
        {pedidos.datos?.length === 0 && <p>No hay pedidos nuevos.</p>}
        <ul className="lista">
          {pedidos.datos?.map((p) => (
            <li key={p.id}>
              <span>{enTexto(p.platos)} · {Dinero.centavos(p.totalCentavos).toString()}</span>
              <span>
                <BotonDeAccion hacer={() => leer(mios.pedidos[':id'].aceptar.$post({ param: { id: p.id } }, yo))} despues={recargar}>Aceptar</BotonDeAccion>{' '}
                <BotonDeAccion hacer={() => leer(mios.pedidos[':id'].rechazar.$post({ param: { id: p.id }, json: { motivo: 'demasiada_demanda' } }, yo))} despues={recargar}>Rechazar</BotonDeAccion>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Comandas</h2>
        <ul className="lista">
          {comandas.datos?.map((c) => (
            <li key={c.id}>
              <span>{enTexto(c.platos)}</span>
              {c.estado === 'por_preparar'
                ? <BotonDeAccion hacer={() => leer(mios.comandas[':id'].empezar.$post({ param: { id: c.id } }, yo))} despues={recargar}>Empezar</BotonDeAccion>
                : <BotonDeAccion hacer={() => leer(mios.comandas[':id'].lista.$post({ param: { id: c.id } }, yo))} despues={recargar}>Lista</BotonDeAccion>}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
