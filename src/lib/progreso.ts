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

/** Reemplaza todo el progreso guardado (lo usan «Importar» y «Desmarcar todas»). */
export function guardarProgreso(ids: Iterable<string>) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify([...new Set(ids)]));
  } catch {
    /* sin almacenamiento disponible */
  }
  document.dispatchEvent(new CustomEvent(EVENTO_PROGRESO));
}

/** Formato del archivo que se descarga con «Exportar» y se lee con «Importar». */
export interface Respaldo { sitio: 'domina-arquitectura'; version: 1; fecha: string; lecciones: string[] }

/** Arma el respaldo con las lecciones marcadas; con `validas`, deja fuera las que ya no existen en la web. */
export function crearRespaldo(validas?: Set<string>): Respaldo {
  const lecciones = [...leerProgreso()].filter((x) => !validas || validas.has(x)).sort();
  return { sitio: 'domina-arquitectura', version: 1, fecha: new Date().toISOString(), lecciones };
}

/**
 * Lee un respaldo y devuelve las lecciones que trae, quedándose solo con las que existen en la web.
 * Lanza un error con un mensaje para el usuario si el archivo no es un respaldo de este sitio.
 */
export function leerRespaldo(texto: string, validas: Set<string>): string[] {
  let datos: unknown;
  try {
    datos = JSON.parse(texto);
  } catch {
    throw new Error('El archivo no es un respaldo válido: no se pudo leer.');
  }
  const r = datos as Partial<Respaldo>;
  if (r?.sitio !== 'domina-arquitectura' || !Array.isArray(r.lecciones)) {
    throw new Error('El archivo no es un respaldo de domina-arquitectura.');
  }
  return r.lecciones.filter((x): x is string => typeof x === 'string' && validas.has(x));
}
