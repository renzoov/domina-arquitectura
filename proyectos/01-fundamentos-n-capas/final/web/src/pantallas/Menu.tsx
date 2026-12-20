import { formatearDolares, type RestauranteDto } from '@pedidos/compartido';
import { useCarrito } from '../servicios/useCarrito';
import { useRestaurante } from '../servicios/useConsulta';
import { Carrito } from './Carrito';

export function Menu({ id }: { id: string }) {
  const { datos, error } = useRestaurante(id);
  if (error) return <p role="alert">{error}</p>;
  if (!datos) return <p>Cargando el menú…</p>;
  return <MenuDe restaurante={datos} />;
}

function MenuDe({ restaurante }: { restaurante: RestauranteDto }) {
  const carrito = useCarrito(restaurante);
  return (
    <div className="dos-columnas">
      <section>
        <h1>{restaurante.nombre}</h1>
        <ul className="lista">
          {restaurante.menu.map((plato) => (
            <li key={plato.id}>
              <span>{plato.nombre} · {formatearDolares(plato.precio)}</span>
              <button onClick={() => carrito.agregar(plato)} aria-label={`Agregar ${plato.nombre}`}>Agregar</button>
            </li>
          ))}
        </ul>
      </section>
      <Carrito {...carrito} />
    </div>
  );
}
