/** Ancla de un término en /glosario: «Raíz del agregado» → «raiz-del-agregado». Sin lo que va entre paréntesis. */
export const slugTermino = (es: string) =>
  es.replace(/\s*\(.*\)/, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
