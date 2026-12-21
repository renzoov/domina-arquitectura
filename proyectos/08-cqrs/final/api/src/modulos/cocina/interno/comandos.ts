import { z } from 'zod';
import type { Deps } from '../../../compartido/infraestructura/deps';
import { comando } from '../../../compartido/infraestructura/pipeline';
import type { Comanda } from './dominio/comanda';
import type { RepositorioDeComandas } from './repositorio-de-comandas';

export interface DepsCocina extends Deps { comandas: RepositorioDeComandas }

// #region comandos
/** Qué comanda, y de qué restaurante, que sale de la sesión. La hora la pone el servidor. */
const DeUnaComanda = z.object({ comandaId: z.uuid(), restauranteId: z.uuid() });

/** Cargar, pedir, guardar. Ningún `if`: las reglas están en la comanda. */
const sobreLaComanda = (nombre: string, pedir: (c: Comanda, ahora: Date) => void) =>
  comando(nombre, DeUnaComanda, async ({ comandaId, restauranteId }, { comandas, reloj }: DepsCocina): Promise<void> => {
    const comanda = await comandas.obtener(comandaId, restauranteId);
    pedir(comanda, reloj.ahora());
    await comandas.guardar(comanda);
  });

export const aceptarComanda = sobreLaComanda('aceptar-comanda', (c, ahora) => c.aceptar(ahora));
export const iniciarPreparacion = sobreLaComanda('iniciar-preparacion', (c, ahora) => c.iniciar(ahora));
export const marcarComandaLista = sobreLaComanda('marcar-comanda-lista', (c, ahora) => c.marcarLista(ahora));
// #endregion comandos
