import { api, leer } from './compartido/api';
import type { FilaDeCocina } from './lectura/filas';

const comanda = api.cocina.comandas[':id'];

/** Qué se le puede pedir a una comanda en cada estado. Si el servidor dice otra cosa, manda el servidor. */
export const SIGUIENTE: Partial<Record<FilaDeCocina['estado'], { texto: string; enviar: (id: string) => Promise<unknown> }>> = {
  pendiente: { texto: 'Aceptar', enviar: (id) => leer(comanda.aceptar.$post({ param: { id } })) },
  aceptada: { texto: 'Empezar', enviar: (id) => leer(comanda.iniciar.$post({ param: { id } })) },
  en_preparacion: { texto: 'Lista', enviar: (id) => leer(comanda.lista.$post({ param: { id } })) },
};
