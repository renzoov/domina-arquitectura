// Progreso de estudio guardado en el navegador: qué lecciones marcó el usuario como estudiadas.
// Cada lección se identifica por su ruta («/n-capas/que-es-arquitectura/el-sistema-…»).
// Al cambiar, se emite el evento EVENTO_PROGRESO para que la barra lateral y los botones se actualicen.

const CLAVE = 'domina-arquitectura-progreso';
export const EVENTO_PROGRESO = 'domina-arquitectura:progreso';

export function leerProgreso(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(CLAVE) ?? '[]') as string[]);
  } catch {
    return new Set(); // sin almacenamiento disponible o con datos rotos
  }
}

export function marcar(id: string, estudiada: boolean) {
  const progreso = leerProgreso();
  if (estudiada) progreso.add(id);
  else progreso.delete(id);
  try {
    localStorage.setItem(CLAVE, JSON.stringify([...progreso]));
  } catch {
    /* sin almacenamiento disponible: el progreso no se recuerda */
  }
  document.dispatchEvent(new CustomEvent(EVENTO_PROGRESO));
}
