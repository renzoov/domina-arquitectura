import type { MemoriaCompartida } from './memoria';

/** Para las pruebas y para una sola copia. Con dos procesos, cada uno tendría la suya: justo lo que se quiere evitar. */
export class MemoriaLocal implements MemoriaCompartida {
  private readonly datos = new Map<string, { valor: string; hasta: number }>();
  private readonly cubetas = new Map<string, { fichas: number; en: number }>();
  private readonly oyentes: ((texto: string) => void)[] = [];
  constructor(private readonly ahora = () => Date.now()) {}

  async leer(clave: string) {
    const d = this.datos.get(clave);
    return d && d.hasta > this.ahora() ? d.valor : null;
  }
  async guardar(clave: string, valor: string, segundos: number) { this.datos.set(clave, { valor, hasta: this.ahora() + segundos * 1000 }); }
  async borrar(clave: string) { this.datos.delete(clave); }
  async tomar(clave: string, segundos: number) {
    const d = this.datos.get(clave);
    if (d && d.hasta > this.ahora()) return false;
    this.datos.set(clave, { valor: '1', hasta: this.ahora() + segundos * 1000 });
    return true;
  }
  async gastarFicha(clave: string, capacidad: number, porSegundo: number) {
    const en = this.ahora(), c = this.cubetas.get(clave) ?? { fichas: capacidad, en };
    const fichas = Math.min(capacidad, c.fichas + ((en - c.en) / 1000) * porSegundo), pasa = fichas >= 1;
    this.cubetas.set(clave, { fichas: pasa ? fichas - 1 : fichas, en });
    return pasa;
  }
  async publicar(texto: string) { for (const oyente of this.oyentes) oyente(texto); }
  escuchar(oyente: (texto: string) => void) { this.oyentes.push(oyente); }
}
