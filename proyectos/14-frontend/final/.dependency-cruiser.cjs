/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    // Las capas de la app las cuida Steiger. Aquí va lo que él no mira.
    // #region reglas
    { name: 'reglas-puras', severity: 'error',
      comment: 'reglas.ts no conoce React, el store ni la red: así se prueba en una línea',
      from: { path: '^app-cliente/src/entities/[^/]+/model/reglas\\.ts$' }, to: { pathNot: '^packages/contratos-app/' } },
    { name: 'las-partes-no-se-conocen', severity: 'error',
      comment: 'Cada parte del panel se publica sola. Se hablan por el servidor, y a veces con un evento',
      from: { path: '^panel/([^/]+)/' }, to: { path: '^panel/', pathNot: '^panel/$1/' } },
    { name: 'ui-sin-negocio', severity: 'error',
      comment: 'El design system lo usan dos aplicaciones: no sabe qué es un pedido',
      from: { path: '^packages/ui/' }, to: { path: '^(app-cliente|panel|bff-app|servicios|packages/(contratos-app|contrato-panel))/' } },
    { name: 'la-app-solo-habla-con-su-bff', severity: 'error',
      from: { path: '^app-cliente/' }, to: { path: '^(bff-app|servicios|panel)/' } },
    // #endregion reglas
    { name: 'sin-ciclos', severity: 'error', from: {}, to: { circular: true } },
  ],
  options: {
    tsPreCompilationDeps: true, doNotFollow: { path: 'node_modules' }, exclude: { path: '(^|/)(dist|vite\\.config\\.ts)' },
    tsConfig: { fileName: 'app-cliente/tsconfig.json' },
    enhancedResolveOptions: { exportsFields: ['exports'], conditionNames: ['import', 'types', 'default'] },
  },
};
