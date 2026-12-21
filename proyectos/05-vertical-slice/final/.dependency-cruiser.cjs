// #region reglas
const F = '^api/src/funcionalidades/([^/]+/[^/]+)/';   // área/rebanada
/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    { name: 'rebanadas-independientes', severity: 'error',
      from: { path: F },
      to: { path: '^api/src/funcionalidades/', pathNot: '^api/src/funcionalidades/$1/' } },
    { name: 'dominio-puro', severity: 'error',
      from: { path: '^api/src/dominio/' },
      to: { path: '^api/src/(funcionalidades|infraestructura)/' } },
    { name: 'dominio-sin-librerias', severity: 'error',
      from: { path: '^api/src/dominio/', pathNot: '\\.test\\.ts$' }, to: { path: 'node_modules' } },
    { name: 'infraestructura-sin-rebanadas', severity: 'error',
      from: { path: '^api/src/infraestructura/' }, to: { path: '^api/src/funcionalidades/' } },
    // #endregion reglas
    // Lo mismo en la app
    { name: 'web-rebanadas-independientes', severity: 'error',
      from: { path: '^web/src/funcionalidades/([^/]+)/' },
      to: { path: '^web/src/(funcionalidades|pantallas|app)/', pathNot: '^web/src/funcionalidades/$1/' } },
    { name: 'web-compartido-no-sabe-de-pedidos', severity: 'error',
      from: { path: '^web/src/compartido/' }, to: { path: '^web/src/(funcionalidades|pantallas|app)/' } },
    { name: 'web-solo-tipos-de-la-api', severity: 'error', comment: 'De la API se importan tipos, nunca código.',
      from: { path: '^web/src/' }, to: { path: '^api/', dependencyTypesNot: ['type-only'] } },
    { name: 'sin-ciclos', severity: 'error', from: {}, to: { circular: true } },
  ],
  options: {
    tsPreCompilationDeps: true,   // revisa también los "import type"
    tsConfig: { fileName: 'tsconfig.base.json' },
    doNotFollow: { path: 'node_modules' },
    enhancedResolveOptions: { exportsFields: ['exports'], conditionNames: ['import', 'types', 'default'] },
  },
};
