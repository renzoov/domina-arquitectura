// Direcciones y datos del sitio, en un solo lugar.

export const SITIO = 'https://domina-arquitectura.pages.dev';
export const REPO = 'https://github.com/renzoov/domina-arquitectura';
/** Página para elegir qué tipo de problema reportar (los formularios están en .github/ISSUE_TEMPLATE/) */
export const REPORTAR = `${REPO}/issues/new/choose`;

/**
 * Abre el formulario «Error en una lección o ejercicio» con la página y el título ya completados.
 * GitHub completa los campos del formulario que se pasan por su id (aquí, «pagina»).
 */
export function reportarLeccion(ruta: string, titulo: string): string {
  const q = new URLSearchParams({
    template: '1-error-leccion.yml',
    title: `[Lección] ${titulo}: `,
    pagina: `${SITIO}${ruta}`,
  });
  return `${REPO}/issues/new?${q}`;
}
export const NOMBRE = 'domina-arquitectura';
export const LEMA = 'Diagramas que se entienden';
export const DESCRIPCION =
  'Aprende arquitectura de software construyendo: el mismo sistema de pedidos de comida rehecho en N-capas, Clean, Hexagonal, DDD, monolito modular, eventos y microservicios. Curso gratis en español.';
