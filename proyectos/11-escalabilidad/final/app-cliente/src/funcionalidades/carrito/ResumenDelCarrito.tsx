import { useMemo, useState } from 'react';
import { api, idDelCliente, leer } from '../../compartido/api';
import { BotonDeAccion } from '../../compartido/BotonDeAccion';
import { quitar, resumir, type Linea } from './carrito';

// La dirección de entrega queda fuera de este tema: siempre es la misma, en Miraflores, Lima.
const DIRECCION = { calle: 'Av. Larco 400', latitud: -12.1191, longitud: -77.0311 };

interface Props { restauranteId: string; minimoCentavos: number; lineas: Linea[]; cambiar: (l: Linea[]) => void; recargarMenu: () => void }

export function ResumenDelCarrito({ restauranteId, minimoCentavos, lineas, cambiar, recargarMenu }: Props) {
  const [cupon, setCupon] = useState(''), [notas, setNotas] = useState('');
  const { subtotal, falta } = resumir(lineas, minimoCentavos);
  const platos = lineas.map(({ platoId, cantidad }) => ({ platoId, cantidad }));
  const pedido = { restauranteId, platos, direccion: DIRECCION, cupon: cupon.trim() || undefined, notas: notas.trim() || undefined, subtotalVistoCentavos: subtotal.centavos };
  // #region clave
  // Una clave por cada pedido distinto. Si se corta la conexión y se pulsa otra vez, el servidor reconoce que es el mismo.
  const contenido = JSON.stringify(pedido), clave = useMemo(() => crypto.randomUUID(), [contenido]);
  // #endregion clave
  const realizar = async () => {
    const { pedidoId } = await leer(api.pedidos.$post({ json: pedido }, { headers: { 'x-cliente-id': idDelCliente(), 'idempotency-key': clave } }));
    location.hash = `#/pedidos/${pedidoId}`;
  };
  return (
    <section>
      <h2>Tu pedido</h2>
      <ul className="lista">
        {lineas.map((l) => (
          <li key={l.platoId}>
            <span>{l.cantidad} × {l.nombre}</span>
            <button onClick={() => cambiar(quitar(lineas, l.platoId))} aria-label={`Quitar ${l.nombre}`}>Quitar</button>
          </li>
        ))}
      </ul>
      <p>Subtotal: <strong>{subtotal.toString()}</strong> · el envío se suma al pedir</p>
      <p><label>¿Algo para la cocina? <input value={notas} onChange={(e) => setNotas(e.target.value)} maxLength={200} placeholder="Sin cebolla" /></label></p>
      <p><label>¿Tienes un cupón? <input value={cupon} onChange={(e) => setCupon(e.target.value)} maxLength={20} size={10} /></label></p>
      {falta ? <p role="status">Te faltan {falta.toString()} para el mínimo del restaurante.</p>
        : <BotonDeAccion className="principal" hacer={realizar} despues={recargarMenu}>Realizar pedido</BotonDeAccion>}
    </section>
  );
}
