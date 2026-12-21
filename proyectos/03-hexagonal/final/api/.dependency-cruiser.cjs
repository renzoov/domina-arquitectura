/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  // #region reglas
  forbidden: [
    { name: 'aplicacion-no-sale', severity: 'error',
      comment: 'La aplicación no conoce quién la usa ni con qué herramientas.',
      from: { path: '^src/aplicacion', pathNot: '\\.test\\.ts$' }, to: { path: '^src/(adaptadores|arranque|compartido)' } },
    { name: 'aplicacion-sin-librerias-tecnicas', severity: 'error',
      from: { path: '^src/aplicacion', pathNot: '\\.test\\.ts$' }, to: { path: 'node_modules' } },
    { name: 'adaptadores-independientes', severity: 'error',
      comment: 'Un adaptador no conoce a otro: se hablan a través de la aplicación.',
      from: { path: '^src/adaptadores/([^/]+)/([^/]+)' }, to: { path: '^src/adaptadores/', pathNot: '^src/adaptadores/$1/$2' } },
    { name: 'nadie-importa-el-arranque', severity: 'error',
      from: { pathNot: '^src/arranque' }, to: { path: '^src/arranque' } },
    { name: 'sin-ciclos', severity: 'error', from: {}, to: { circular: true } },
  ],
  // #endregion reglas
  options: {
    doNotFollow: { path: 'node_modules' },
    tsConfig: { fileName: 'tsconfig.json' },
    tsPreCompilationDeps: true,   // sin esto, los "import type" no se revisan
  },
};
