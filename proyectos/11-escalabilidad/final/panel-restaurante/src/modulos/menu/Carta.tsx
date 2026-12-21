import { Dinero } from '@pedidos/compartido';
import { api, leer, restauranteId } from '../../compartido/api';
import { BotonDeAccion } from '../../compartido/BotonDeAccion';
import { useLectura } from '../../compartido/useLectura';

export function Carta() {
  const { datos: r, error, recargar } = useLectura(() => leer(api.menu.restaurantes[':id'].$get({ param: { id: restauranteId } }, { init: { cache: 'no-cache' } })));
  // El panel pregunta siempre si la carta cambió: aquí no sirve una de hace diez segundos.
  const cambiar = (id: string, json: { disponible?: boolean; precioCentavos?: number }) => leer(api.menu.platos[':id'].$patch({ param: { id }, json }));
  const pedirPrecio = async (id: string, actual: number) => {
    const texto = prompt('Precio nuevo, en dólares', (actual / 100).toFixed(2));
    if (texto) await cambiar(id, { precioCentavos: Math.round(Number(texto) * 100) });
  };
  return (
    <section>
      <h2>Carta</h2>
      {error && <p role="alert">{error}</p>}
      <ul className="lista">
        {r?.platos.map((p) => (
          <li key={p.id}>
            <span>{p.nombre} · {Dinero.centavos(p.precioCentavos).toString()}</span>
            <span>
              <BotonDeAccion hacer={() => pedirPrecio(p.id, p.precioCentavos)} despues={recargar}>Precio</BotonDeAccion>{' '}
              <BotonDeAccion hacer={() => cambiar(p.id, { disponible: !p.disponible })} despues={recargar}>{p.disponible ? 'Agotar' : 'Reponer'}</BotonDeAccion>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
