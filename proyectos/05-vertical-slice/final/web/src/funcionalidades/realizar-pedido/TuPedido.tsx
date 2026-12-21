import { useState } from 'react';
import { api, leer } from '../../compartido/api';
import { formatearDolares } from '../../compartido/formato';
import { quitar, subtotal, vacio, type Carrito } from './carrito';

// La dirección de entrega queda fuera de este tema: siempre es la misma, en Miraflores, Lima.
const DIRECCION = { latitud: -12.1191, longitud: -77.0311 };

interface Props { carrito: Carrito; minimoCentavos: number; cambiar: (c: Carrito) => void; alPedir: (pedidoId: string) => void }

export function TuPedido({ carrito, minimoCentavos, cambiar, alPedir }: Props) {
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string>();
  const falta = minimoCentavos - subtotal(carrito);

  async function pedir() {
    setEnviando(true);
    setError(undefined);
    try {
      const { pedidoId } = await leer(api.pedidos.$post({ json: {
        restauranteId: carrito.restauranteId, direccion: DIRECCION, platos: carrito.items.map((i) => ({ platoId: i.plato.id, cantidad: i.cantidad })),
      } }));
      cambiar(vacio(carrito.restauranteId));
      alPedir(pedidoId);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section>
      <h2>Tu pedido</h2>
      <ul className="lista">
        {carrito.items.map(({ plato, cantidad }) => (
          <li key={plato.id}>
            <span>{cantidad} × {plato.nombre}</span>
            <button onClick={() => cambiar(quitar(carrito, plato.id))} aria-label={`Quitar ${plato.nombre}`}>Quitar</button>
          </li>
        ))}
      </ul>
      <p>Subtotal: <strong>{formatearDolares(subtotal(carrito))}</strong> · el envío se suma al pedir</p>
      {falta > 0 && <p role="status">Te faltan {formatearDolares(falta)} para el mínimo.</p>}
      <button className="principal" disabled={falta > 0 || carrito.items.length === 0 || enviando} onClick={pedir}>Pedir</button>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
