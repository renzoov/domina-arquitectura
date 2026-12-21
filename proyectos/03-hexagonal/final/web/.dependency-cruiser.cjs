/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    // #region reglas-frontend
    {
      name: 'aplicacion-no-conoce-a-nadie',
      comment: 'La aplicación es TypeScript puro: ni React, ni fetch, ni pantallas. Solo el contrato compartido.',
      severity: 'error',
      from: { path: '^src/aplicacion', pathNot: '\\.test\\.ts$' },
      to: { pathNot: ['^src/aplicacion', 'compartido'] },
    },
    {
      name: 'solo-main-conoce-los-adaptadores',
      comment: 'Las pantallas reciben los adaptadores por contexto; no importan fetch ni localStorage.',
      severity: 'error',
      from: { path: '^src/(pantallas|seguimiento|ui)' },
      to: { path: '^src/adaptadores' },
    },
    {
      name: 'adaptadores-no-conocen-pantallas',
      severity: 'error',
      from: { path: '^src/adaptadores' },
      to: { path: '^src/(pantallas|seguimiento|ui)' },
    },
    {
      name: 'ui-solo-dibuja',
      comment: 'Los componentes de ui/ no saben de pedidos ni de casos de uso.',
      severity: 'error',
      from: { path: '^src/ui' },
      to: { path: '^src/(aplicacion|pantallas|seguimiento)' },
    },
    { name: 'nadie-importa-main', severity: 'error', from: {}, to: { path: '^src/main\\.tsx$' } },
    { name: 'sin-ciclos', severity: 'error', from: {}, to: { circular: true } },
    // #endregion reglas-frontend
  ],
  options: {
    tsConfig: { fileName: 'tsconfig.json' },
    tsPreCompilationDeps: true,
    doNotFollow: { path: 'node_modules' },
  },
};
