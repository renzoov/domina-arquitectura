import type { Ubicacion } from '../../../aplicacion/dominio/ubicacion';
import type { EstimadorDeEntrega, Viaje } from '../../../aplicacion/puertos/salida/estimador-de-entrega';
import type { Registro } from '../../../compartido/registro';

// #region estimador-por-mapas
export class EstimadorPorMapas implements EstimadorDeEntrega {
  constructor(private readonly url: string, private readonly clave: string, private readonly registro: Registro) {}

  async estimar(origen: Ubicacion, destino: Ubicacion): Promise<Viaje> {
    const ruta = new URLSearchParams({ from: aTexto(origen), to: aTexto(destino), key: this.clave });
    for (let intento = 0; intento < 2; intento++) {
      try {
        const r = await fetch(`${this.url}/route?${ruta}`, { signal: AbortSignal.timeout(2000) });
        if (!r.ok) throw new Error(`Mapas respondió ${r.status}`);
        const { routes } = await r.json() as { routes: [{ duration_seconds: number }] };
        return { minutos: Math.round(routes[0].duration_seconds / 60), aproximado: false };
      } catch (causa) {
        this.registro.error({ servicio: 'mapas', intento, causa });   // y reintenta
      }
    }
    return { minutos: 15, aproximado: true };                         // respaldo
  }
}

const aTexto = (u: Ubicacion) => `${u.latitud},${u.longitud}`;
// #endregion estimador-por-mapas
