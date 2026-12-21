import { useState } from 'react';
import { ColaDeEntregas } from '../cola';
import { api, leer, repartidorId } from '../compartido/api';
import { useLectura } from '../compartido/useLectura';

export function App() {
  return <main>{repartidorId ? <MisEntregas /> : <Elegir />}</main>;
}

const rechazos: string[] = [];
const cola = new ColaDeEntregas(localStorage, `pedidos:entregas:${repartidorId}`,
  ({ pedidoId, en }) => api.reparto.mias[':id'].completar.$post({ param: { id: pedidoId }, json: { en } }),
  ({ pedidoId }) => { rechazos.push(pedidoId); });

/** Esta app solo conoce a Reparto. «Entregado» se anota en el teléfono y se envía cuando haya señal: en la calle, a veces no hay. */
function MisEntregas() {
  const { datos: entregas, error, recargar } = useLectura(async () => { await cola.vaciar(); return leer(api.reparto.mias.$get()); }, 2);
  const [, mostrar] = useState(0);
  const pendientes = new Set(cola.pendientes().map((e) => e.pedidoId)), porLlevar = entregas?.filter((e) => !pendientes.has(e.pedidoId));
  const entregado = (id: string) => { cola.registrar(id); mostrar((n) => n + 1); void recargar(); };
  return <>
    <h1>Mi entrega</h1>
    {error && <p role="alert">{error}</p>}
    {pendientes.size > 0 && <p role="status">Sin señal: {pendientes.size === 1 ? 'una entrega se enviará' : `${pendientes.size} entregas se enviarán`} en cuanto vuelva.</p>}
    {rechazos.map((id) => <p key={id} role="alert">No se pudo registrar la entrega {id.slice(-4)}. Avisa a soporte.</p>)}
    {porLlevar?.length === 0 && <p>Nada por ahora. Aquí aparecerá tu próxima entrega.</p>}
    <ul className="lista">
      {porLlevar?.map((e) => <li key={e.pedidoId}>
        <span>Llevar a <strong>{e.destino.calle}</strong></span>
        <button onClick={() => entregado(e.pedidoId)}>Entregado</button>
      </li>)}
    </ul>
  </>;
}

function Elegir() {
  const { datos } = useLectura(() => leer(api.reparto.repartidores.$get()));
  return <>
    <h1>¿Quién reparte?</h1>
    <ul className="lista">{datos?.map((r) => <li key={r.id}><a href={`?repartidor=${r.id}`}>{r.nombre}</a></li>)}</ul>
  </>;
}
