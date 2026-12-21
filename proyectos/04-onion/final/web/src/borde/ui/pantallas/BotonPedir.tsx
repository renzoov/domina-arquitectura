import { useState } from 'react';
import type { Carrito } from '../../../nucleo/modelo/carrito';
import type { Dinero } from '../../../nucleo/modelo/valores';
import { useCasos } from './contexto';

interface Props { carrito: Carrito; minimo: Dinero; cupon?: string; alPedir: () => void }

// #region boton-pedir
export function BotonPedir({ carrito, minimo, cupon, alPedir }: Props) {
  const { hacerPedido } = useCasos();
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string>();
  const llega = carrito.llegaAlMinimo(minimo);

  async function pedir() {
    setEnviando(true);
    setError(undefined);
    try {
      const { pedidoId } = await hacerPedido.ejecutar(carrito, minimo, cupon);
      alPedir();
      location.hash = `#/pedidos/${pedidoId}`;
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <button className="principal" disabled={!llega || enviando} onClick={pedir}>Pedir</button>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
// #endregion boton-pedir
