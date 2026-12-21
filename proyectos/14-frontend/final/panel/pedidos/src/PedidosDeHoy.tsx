import { avisar, type Contexto } from '@pedidos/contrato-panel';
import { Boton, Tarjeta } from '@pedidos/ui';
import { useDatos } from './useDatos';

interface Pedido { id: string; estado: 'confirmado' | 'en_cocina'; lineas: { nombre: string; cantidad: number }[] }

export function PedidosDeHoy({ api, restauranteId }: Contexto) {
  const { datos, error, hacer } = useDatos<Pedido[]>(`${api}/pedidos/restaurantes/${restauranteId}/pedidos`);
  const listo = async (id: string) => { if (await hacer(`${api}/pedidos/pedidos/${id}/listo`)) avisar('pedido:listo', { pedidoId: id }); };
  return (
    <section>
      <h2>Pedidos</h2>
      {error && <p role="alert" className="aviso">{error}</p>}
      {datos?.length === 0 && <p className="suave">Nada por preparar.</p>}
      <ul className="lista">{datos?.map((p) => (
        <li key={p.id}><Tarjeta pie={p.estado === 'confirmado' ? <Boton onClick={() => hacer(`${api}/pedidos/pedidos/${p.id}/empezar`)}>Empezar</Boton> : <Boton onClick={() => listo(p.id)}>Listo</Boton>}>
          {p.lineas.map((l) => `${l.cantidad} × ${l.nombre}`).join(', ')}
        </Tarjeta></li>))}</ul>
    </section>
  );
}
