import type { GestionarPedidos } from '../../../aplicacion/puertos/entrada/gestionar-pedidos';
import { porEscribir } from '../../../aplicacion/dominio/por-escribir';

/**
 * Lección «Un segundo adaptador de entrada». Traduce «cancelar <pedidoId> --cliente <clienteId>» a una llamada al puerto.
 * Devuelve el código de salida: 0 si se canceló, 1 si lo impidió un ErrorDeNegocio (muestra su mensaje) y
 * 2 si faltan argumentos (muestra cómo se usa). Cualquier otro error, que siga su camino.
 * parseArgs, de node:util, separa los argumentos por ti.
 */
export async function ejecutarCli(argv: string[], gestionar: GestionarPedidos): Promise<number> {
  return porEscribir('ejecutarCli');
}
