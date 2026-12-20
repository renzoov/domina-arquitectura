/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'pantallas-no-tocan-la-api',
      comment: 'Las pantallas muestran; pedir datos es trabajo de los servicios.',
      severity: 'error',
      from: { path: '^src/pantallas' },
      to: { path: '^src/api' },
    },
    {
      name: 'nada-apunta-hacia-arriba',
      comment: 'Los servicios y el acceso a la API no saben qué pantallas existen.',
      severity: 'error',
      from: { path: '^src/(api|servicios)' },
      to: { path: '^src/pantallas' },
    },
    {
      name: 'la-api-no-conoce-los-servicios',
      severity: 'error',
      from: { path: '^src/api' },
      to: { path: '^src/servicios' },
    },
    { name: 'sin-ciclos', severity: 'error', from: {}, to: { circular: true } },
  ],
  options: {
    tsConfig: { fileName: 'tsconfig.json' },
    tsPreCompilationDeps: true,
    doNotFollow: { path: 'node_modules' },
  },
};
