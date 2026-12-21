import { escuchar, type Contexto } from '@pedidos/contrato-panel';
import { Boton, Tarjeta } from '@pedidos/ui';
import { useEffect, useState } from 'react';
import { useDatos } from './useDatos';

interface Entrega { pedidoId: string; estado: 'listo' | 'en_camino'; platos: number; repartidor: string | null }

// #region entregas
export function Entregas({ api, restauranteId }: Contexto) {
  const { datos, error, hacer, recargar } = useDatos<Entrega[]>(`${api}/reparto/restaurantes/${restauranteId}/entregas`), [recien, setRecien] = useState('');
  // El aviso solo adelanta la noticia. Si se pierde, la lista se entera igual por el servidor.
  useEffect(() => escuchar('pedido:listo', ({ pedidoId }) => { setRecien(pedidoId); void recargar(); }), [recargar]);
  // #endregion entregas
  return (
    <section>
      <h2>Entregas</h2>
      {error && <p role="alert" className="aviso">{error}</p>}
      {datos?.length === 0 && <p className="suave">Nada por entregar.</p>}
      <ul className="lista">{datos?.map((e) => (
        <li key={e.pedidoId} className={e.pedidoId === recien ? 'aviso' : undefined}>
          <Tarjeta pie={e.estado === 'listo' ? <Boton onClick={() => hacer(`${api}/reparto/entregas/${e.pedidoId}/enviar`)}>Enviar</Boton> : <Boton onClick={() => hacer(`${api}/reparto/entregas/${e.pedidoId}/completar`)}>Entregado</Boton>}>
            {e.pedidoId.slice(0, 4)} · {e.platos} {e.platos === 1 ? 'plato' : 'platos'} {e.repartidor ? `· lo lleva ${e.repartidor}` : e.pedidoId === recien ? '· recién listo' : ''}
          </Tarjeta>
        </li>))}</ul>
    </section>
  );
}
