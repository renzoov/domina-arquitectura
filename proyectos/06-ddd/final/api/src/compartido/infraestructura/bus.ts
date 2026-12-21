import { z } from 'zod';

// #region bus
/** El esquema de un evento publicado: su tipo es un literal, y su versión también. */
export type Contrato = z.ZodObject<{ tipo: z.ZodLiteral<string>; version: z.ZodLiteral<number> } & z.core.$ZodLooseShape>;
type Manejador = (datos: unknown) => Promise<void>;

/** Reparte eventos dentro del proceso. Cada quien se suscribe con el contrato que entiende. */
export class BusDeEventos {
  private readonly manejadores = new Map<string, Manejador[]>();

  al<C extends Contrato>(contrato: C, m: (e: z.output<C>) => Promise<void>): this {
    const tipo = contrato.shape.tipo.value;
    this.manejadores.set(tipo, [...(this.manejadores.get(tipo) ?? []), (datos) => m(contrato.parse(datos))]);
    return this;
  }

  async publicar(tipo: string, datos: unknown): Promise<void> {
    for (const m of this.manejadores.get(tipo) ?? []) await m(datos);
  }
}
// #endregion bus
