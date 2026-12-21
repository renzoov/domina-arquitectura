import { formatearDolares } from '@pedidos/compartido';
import { useState } from 'react';
import type { Cotizacion } from '../../../nucleo/interfaces';
import type { Carrito } from '../../../nucleo/modelo/carrito';
import { Dinero } from '../../../nucleo/modelo/valores';
import { BotonPedir } from './BotonPedir';
import { useCasos } from './contexto';

interface Props { carrito: Carrito; minimo: Dinero; envioEstimado: Dinero; alPedir: () => void }

// #region resumen
/** Mientras no hay cupón, el envío es una estimación. Con cupón, se muestra lo que responde la API. */
export function Resumen({ carrito, minimo, envioEstimado, alPedir }: Props) {
  const { aplicarCupon } = useCasos();
  const [texto, setTexto] = useState('');
  const [aplicado, setAplicado] = useState<{ codigo: string; cotizacion: Cotizacion }>();
  const [error, setError] = useState<string>();
  if (carrito.lineas.length === 0) return <p>Tu carrito está vacío.</p>;

  async function aplicar(e: { preventDefault(): void }) {
    e.preventDefault();
    setError(undefined);
    try { setAplicado(await aplicarCupon.ejecutar(carrito, texto)); } catch (e) { setError((e as Error).message); }
  }

  const c = aplicado?.cotizacion;
  return (
    <>
      <p>Subtotal: {formatearDolares(carrito.total.centavos)}</p>
      <p>{c ? 'Envío' : 'Envío estimado'}: {formatearDolares(c?.envioCentavos ?? envioEstimado.centavos)}</p>
      {c && <p>Cupón {aplicado.codigo}: −{formatearDolares(c.descuentoCentavos)}</p>}
      <p>Total{c ? '' : ' estimado'}: <strong>{formatearDolares(c?.totalCentavos ?? carrito.total.sumar(envioEstimado).centavos)}</strong></p>
      {!aplicado && (
        <form onSubmit={aplicar}>
          <label>Cupón <input value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={20} size={10} /></label> <button>Aplicar</button>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
      <BotonPedir carrito={carrito} minimo={minimo} cupon={aplicado?.codigo} alPedir={alPedir} />
    </>
  );
}
// #endregion resumen
