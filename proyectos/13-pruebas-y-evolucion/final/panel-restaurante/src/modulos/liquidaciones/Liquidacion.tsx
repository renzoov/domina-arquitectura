import { Dinero } from '@pedidos/compartido';
import { api, leer } from '../../compartido/api';
import { useLecturaEnVivo } from '../../compartido/enVivo';

export function Liquidacion() {
  const mes = new Date().toISOString().slice(0, 7);
  const { datos: l, error } = useLecturaEnVivo(() => leer(api.liquidaciones[':mes'].$get({ param: { mes } })));
  const monto = (centavos: number) => Dinero.centavos(centavos).toString();
  return (
    <section>
      <h2>Lo que te pagaremos este mes</h2>
      {error && <p role="alert">{error}</p>}
      {l && <p>{l.pedidos} {l.pedidos === 1 ? 'pedido' : 'pedidos'} · vendiste {monto(l.ventasCentavos)} · comisión {monto(l.comisionCentavos)} · recibes <strong>{monto(l.aPagarCentavos)}</strong></p>}
    </section>
  );
}
