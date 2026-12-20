import { formatearDolares } from '@pedidos/compartido';
import { useState } from 'react';
import type { useCarrito } from '../servicios/useCarrito';

// #region pantalla-carrito
export function Carrito({ lineas, total, falta, puedePedir, quitar, hacerPedido }: ReturnType<typeof useCarrito>) {
  const [error, setError] = useState<string>();

  async function pedir() {
    setError(undefined);
    try {
      const pedido = await hacerPedido();
      location.hash = `#/pedidos/${pedido.id}`;
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <section>
      <h2>Tu pedido</h2>
      <ul className="lista">
        {lineas.map((l) => (
          <li key={l.platoId}>
            <span>{l.cantidad} × {l.plato}</span>
            <button onClick={() => quitar(l.platoId)} aria-label={`Quitar ${l.plato}`}>Quitar</button>
          </li>
        ))}
      </ul>
      <p>Total: <strong>{formatearDolares(total)}</strong></p>
      {falta > 0 && <p role="status">Te faltan {formatearDolares(falta)} para el mínimo.</p>}
      <button className="principal" disabled={!puedePedir} onClick={pedir}>Pedir</button>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
// #endregion pantalla-carrito
