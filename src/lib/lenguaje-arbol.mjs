// Lenguaje «arbol» para los bloques de estructura de carpetas, rutas y flechas de las lecciones.
// Colorea como el explorador de VS Code con un tema: carpetas en amarillo, archivos según su extensión,
// paquetes @scope en naranja, flechas en naranja y las descripciones en gris.
// Se usa con ```arbol en lugar de ```text.

const ext = (lista) => `(?:[\\w…-]+/)*[\\w…*-]+(?:\\.[\\w-]+)*\\.(?:${lista})\\b`;

export const lenguajeArbol = {
  name: 'arbol',
  scopeName: 'source.arbol',
  patterns: [
    { name: 'arbol.nota', match: '←.*$' },
    { name: 'arbol.texto', match: '\\([^)]*\\)' },
    { name: 'arbol.cita', match: '«[^»]*»' },
    { name: 'arbol.flecha', match: '[─│└┌┐┘├┬┴┼►▶◀]+' },
    { name: 'arbol.etiqueta', match: '\\[[^\\]]+\\]' },
    { name: 'arbol.paquete', match: '@[\\w.-]+(?:/[\\w.-]+)?' },
    { match: '\\b(GET|POST|PUT|PATCH|DELETE)(?:(\\s+)(/[^\\s,…]*))?', captures: { 1: { name: 'arbol.verbo' }, 3: { name: 'arbol.ruta' } } },
    { name: 'arbol.archivo.react', match: ext('tsx|jsx') },
    { name: 'arbol.archivo.prueba', match: ext('test\\.ts|spec\\.ts') },
    { name: 'arbol.archivo.codigo', match: ext('ts|js|mjs|cjs') },
    { name: 'arbol.archivo.datos', match: ext('json|md|dsl|yml|yaml|sql|css|html') },
    { name: 'arbol.archivo.codigo', match: '\\bmain\\.ts\\b' },
    { name: 'arbol.carpeta', match: '(?:\\.?/?[\\w.…:-]+)+/(?:…)?' },
    { name: 'arbol.numero', match: '\\b\\d+(?:[.,]\\d+)?\\b' },
    { name: 'arbol.texto', match: '[^\\s]+' },
  ],
};

// Colores para esas piezas; se agregan a los del tema de código.
export const coloresArbol = [
  { scope: ['arbol.carpeta'], settings: { foreground: '#ffd23f' } },
  { scope: ['arbol.archivo.codigo'], settings: { foreground: '#6fb0ff' } },
  { scope: ['arbol.archivo.react'], settings: { foreground: '#5ee0d8' } },
  { scope: ['arbol.archivo.prueba'], settings: { foreground: '#7cf29a' } },
  { scope: ['arbol.archivo.datos'], settings: { foreground: '#ff7ac6' } },
  { scope: ['arbol.paquete', 'arbol.flecha', 'arbol.verbo'], settings: { foreground: '#ff7a5c' } },
  { scope: ['arbol.etiqueta'], settings: { foreground: '#ff7a5c', fontStyle: 'bold' } },
  { scope: ['arbol.cita', 'arbol.ruta'], settings: { foreground: '#c8f560' } },
  { scope: ['arbol.numero'], settings: { foreground: '#ff7ac6' } },
  { scope: ['arbol.texto'], settings: { foreground: '#9d9da6' } },
  { scope: ['arbol.nota'], settings: { foreground: '#c8f560', fontStyle: 'italic' } },
];
