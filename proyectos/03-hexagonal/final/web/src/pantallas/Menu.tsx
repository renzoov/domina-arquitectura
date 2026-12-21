import { formatearDolares, type RestauranteDto } from '@pedidos/compartido';
import { useState } from 'react';
import { Carrito, type PlatoDelMenu } from '../aplicacion/carrito';
import { Dinero } from '../aplicacion/valores';
import { Cargando } from '../ui/Cargando';
import { BotonPedir } from './BotonPedir';
import { useAdaptadores } from './contexto';
import { useLectura } from './useLectura';

export function Menu({ id }: { id: string }) {
  const { api } = useAdaptadores();
  const { datos, error } = useLectura(() => api.restaurante(id), id);
  if (error) return <p role="alert">{error}</p>;
  if (!datos) return <Cargando que="Cargando el menú…" />;
  return <MenuDe restaurante={datos} />;
}

function MenuDe({ restaurante }: { restaurante: RestauranteDto }) {
  const { almacen } = useAdaptadores();
  const [carrito, setCarrito] = useState(() => almacen.leer());
  const [aviso, setAviso] = useState<string>();
  const minimo = Dinero.centavos(restaurante.minimoCentavos);
  const platos: PlatoDelMenu[] = restaurante.menu.map((p) => ({ ...p, restauranteId: restaurante.id, precio: Dinero.centavos(p.precioCentavos) }));

  /** Cada cambio del carrito se guarda: así no se pierde al recargar. */
  function cambiar(nuevo: Carrito) {
    almacen.guardar(nuevo);
    setCarrito(nuevo);
    setAviso(undefined);
  }

  function agregar(plato: PlatoDelMenu) {
    try { cambiar(carrito.agregar(plato)); } catch (e) { setAviso((e as Error).message); }
  }

  const falta = minimo.restar(carrito.total);
  return (
    <div className="dos-columnas">
      <section>
        <h1>{restaurante.nombre}</h1>
        <ul className="lista">
          {platos.map((plato) => (
            <li key={plato.id}>
              <span>{plato.nombre} · {formatearDolares(plato.precio.centavos)}</span>
              <button onClick={() => agregar(plato)} aria-label={`Agregar ${plato.nombre}`}>Agregar</button>
            </li>
          ))}
        </ul>
        {aviso && <p role="alert">{aviso} <button onClick={() => cambiar(Carrito.vacio())}>Vaciar el carrito</button></p>}
      </section>
      <section>
        <h2>Tu pedido</h2>
        <ul className="lista">
          {carrito.lineas.map((l) => (
            <li key={l.plato.id}>
              <span>{l.cantidad.valor} × {l.plato.nombre}</span>
              <button onClick={() => cambiar(carrito.quitar(l.plato.id))} aria-label={`Quitar ${l.plato.nombre}`}>Quitar</button>
            </li>
          ))}
        </ul>
        <p>Total: <strong>{formatearDolares(carrito.total.centavos)}</strong></p>
        {falta.centavos > 0 && <p role="status">Te faltan {formatearDolares(falta.centavos)} para el mínimo.</p>}
        <BotonPedir carrito={carrito} minimo={minimo} alPedir={() => setCarrito(Carrito.vacio())} />
      </section>
    </div>
  );
}
