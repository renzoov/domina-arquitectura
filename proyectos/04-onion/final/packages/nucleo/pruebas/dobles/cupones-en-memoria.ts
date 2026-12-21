import type { RepositorioDeCupones } from '../../src/aplicacion/interfaces';
import { CuponRechazado } from '../../src/dominio/errores';
import type { Cupon } from '../../src/dominio/modelo';

// #region cupones-en-memoria
export class CuponesEnMemoria implements RepositorioDeCupones {
  private readonly cupones = new Map<string, Cupon>();
  private readonly usos: { codigo: string; clienteId: string }[] = [];

  con(...cs: Cupon[]) { cs.forEach((c) => this.cupones.set(c.codigo, c)); return this; }
  async buscar(codigo: string) { return this.cupones.get(codigo) ?? null; }
  async usosDe(codigo: string, clienteId: string) {
    return this.usos.filter((u) => u.codigo === codigo && u.clienteId === clienteId).length;
  }
  async registrarUso(codigo: string, clienteId: string) {
    if (await this.usosDe(codigo, clienteId)) throw new CuponRechazado('ya_usado');   // como el índice único de la base
    this.usos.push({ codigo, clienteId });
  }
}
// #endregion cupones-en-memoria
