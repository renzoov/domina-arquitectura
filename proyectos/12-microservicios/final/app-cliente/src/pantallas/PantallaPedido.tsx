import { Dinero } from '@pedidos/compartido';
import { api, leer } from '../compartido/api';
import { BotonDeAccion } from '../compartido/BotonDeAccion';
import { Cargando } from '../compartido/Cargando';
import { hora, presentar } from './presentar';
import { usePedidoEnVivo } from './usePedidoEnVivo';

export function PantallaPedido({ id }: { id: string }) {
  const { pedido: s, conectado } = usePedidoEnVivo(id);
  if (!s) return conectado ? <Cargando que="Cargando tu pedido…" /> : <p role="alert">No pudimos abrir ese pedido.</p>;
  const v = presentar(s), monto = (centavos: number) => Dinero.centavos(centavos).toString();
  return (
    <section>
      <h1>{v.titulo}</h1>
      {!conectado && <p role="status">Sin conexión. Esto es lo último que supimos.</p>}
      {s.estimadoPara && !s.cierre && <p>Llega cerca de las <strong>{hora(s.estimadoPara)}</strong></p>}
      <ol className="pasos">{v.pasos.map((p) => <li key={p.texto}>{p.texto} <time>{p.hora}</time></li>)}</ol>
      <p>{[s.restaurante, monto(s.totalCentavos), v.pago].filter(Boolean).join(' · ')}</p>
      <ul>
        {s.platos.map((p) => <li key={p}>{p}</li>)}
        <li>{s.envioCentavos ? `Envío: ${monto(s.envioCentavos)}` : 'Envío gratis'}</li>
        {s.descuentoCentavos > 0 && <li>Cupón: −{monto(s.descuentoCentavos)}</li>}
      </ul>
      {s.sePuedePagar && <p><BotonDeAccion className="principal" hacer={() => leer(api.pedidos[':id'].pagar.$post({ param: { id } }))} despues={() => {}}>Pagar {monto(s.totalCentavos)}</BotonDeAccion></p>}
      {s.sePuedeCancelar && <p><BotonDeAccion hacer={() => leer(api.pedidos[':id'].$delete({ param: { id } }))} despues={() => {}}>Cancelar pedido</BotonDeAccion></p>}
    </section>
  );
}
