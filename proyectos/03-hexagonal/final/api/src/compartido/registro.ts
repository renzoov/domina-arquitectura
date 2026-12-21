/** Dónde anotan los adaptadores lo que salió mal. Un solo lugar para cambiarlo por un servicio de registros. */
export interface Registro { error(datos: Record<string, unknown>): void }

export const registroEnConsola: Registro = { error: (datos) => console.error('[error]', datos) };
