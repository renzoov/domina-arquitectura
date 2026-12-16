/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    // #region reglas-de-capas
    {
      name: 'presentacion-no-toca-datos',
      comment: 'Capas cerradas: los endpoints pasan por el negocio, que es donde viven las reglas.',
      severity: 'error',
      from: { path: '^src/presentacion' },
      to: { path: '^src/datos' },
    },
    {
      name: 'nada-apunta-hacia-arriba',
      comment: 'Los datos y el negocio no saben que existe HTTP.',
      severity: 'error',
      from: { path: '^src/(datos|negocio)' },
      to: { path: '^src/presentacion' },
    },
    {
      name: 'negocio-sin-express',
      comment: 'Las reglas no dependen del framework web.',
      severity: 'error',
      from: { path: '^src/negocio' },
      to: { path: 'node_modules/express' },
    },
    { name: 'sin-ciclos', severity: 'error', from: {}, to: { circular: true } },
    // #endregion reglas-de-capas
  ],
  options: {
    tsConfig: { fileName: 'tsconfig.json' },
    tsPreCompilationDeps: true,
    doNotFollow: { path: 'node_modules' },
  },
};
