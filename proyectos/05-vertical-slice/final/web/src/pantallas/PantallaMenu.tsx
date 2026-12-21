import { useState } from 'react';
import { api, leer } from '../compartido/api';
import { Cargando } from '../compartido/Cargando';
import { formatearDolares } from '../compartido/formato';
import { useLectura } from '../compartido/useLectura';
import { agregar, guardar, recuperar, type Carrito } from '../funcionalidades/realizar-pedido/carrito';
import { TuPedido } from '../funcionalidades/realizar-pedido/TuPedido';

export function PantallaMenu({ id }: { id: string }) {
  const { datos: restaurante, error } = useLectura(() => leer(api.restaurantes[':id'].$get({ param: { id } })), id);
  const [carrito, setCarrito] = useState(() => recuperar(id, localStorage));
  if (error) return <p role="alert">{error}</p>;
  if (!restaurante) return <Cargando que="Cargando el menú…" />;

  const cambiar = (c: Carrito) => { guardar(c, localStorage); setCarrito(c); };
  return (
    <div className="dos-columnas">
      <section>
        <h1>{restaurante.nombre}</h1>
        <ul className="lista">
          {restaurante.platos.map((plato) => (
            <li key={plato.id}>
              <span>{plato.nombre} · {formatearDolares(plato.precioCentavos)}</span>
              <button onClick={() => cambiar(agregar(carrito, plato))} aria-label={`Agregar ${plato.nombre}`}>Agregar</button>
            </li>
          ))}
        </ul>
      </section>
      <TuPedido carrito={carrito} minimoCentavos={restaurante.minimoCentavos} cambiar={cambiar} alPedir={(pedidoId) => { location.hash = `#/pedidos/${pedidoId}`; }} />
    </div>
  );
}
