/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    // #region fronteras
    // Solo publico.ts y eventos.ts cruzan fronteras (y compartido/, que es de todos)
    { name: 'solo-por-el-contrato', severity: 'error',
      from: { path: '^api/src/contextos/([^/]+)/' },
      to: { path: '^api/src/contextos/(?!$1/)[^/]+/(?!(publico|eventos)\\.ts$)' } },
    // El idioma de la pasarela no sale de la capa anticorrupción. main.ts solo la arma.
    { name: 'pasarela-solo-en-la-capa', severity: 'error',
      from: { path: '^api/src/', pathNot: '^api/src/(contextos/pagos/anticorrupcion/|main\\.ts$)' },
      to: { path: '^api/src/contextos/pagos/anticorrupcion/' } },
    // El modelo no conoce la base, HTTP ni las funcionalidades
    { name: 'dominio-puro', severity: 'error',
      from: { path: '^api/src/(contextos/([^/]+)|compartido)/dominio/', pathNot: '\\.test\\.ts$' },
      to: { pathNot: '^(api/src/(contextos/$2|compartido)/dominio/|packages/compartido/)' } },
    { name: 'compartido-no-conoce-contextos', severity: 'error',
      from: { path: '^api/src/compartido/' }, to: { path: '^api/src/contextos/' } },
    // #endregion fronteras
    { name: 'paquete-sin-dependencias', severity: 'error',
      from: { path: '^packages/compartido/src/', pathNot: '\\.test\\.ts$' }, to: { pathNot: '^packages/compartido/src/' } },
    { name: 'web-solo-tipos-de-la-api', severity: 'error', comment: 'De la API se importan tipos, nunca código: el agregado no va al navegador.',
      from: { path: '^web/src/' }, to: { path: '^api/', dependencyTypesNot: ['type-only'] } },
    { name: 'sin-ciclos', severity: 'error', from: {}, to: { circular: true, viaOnly: { pathNot: '(eventos|publico)\\.ts$' } } },
  ],
  options: {
    tsPreCompilationDeps: true,   // revisa también los "import type"
    tsConfig: { fileName: 'tsconfig.base.json' },
    doNotFollow: { path: 'node_modules' },
    enhancedResolveOptions: { exportsFields: ['exports'], conditionNames: ['import', 'types', 'default'] },
  },
};
