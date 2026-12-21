/** Tres reglas para empezar, en aviso. Cambia las rutas por las de tu proyecto.
 *  @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    { name: 'sin-ciclos', severity: 'warn', comment: 'ADR-000? · …', from: {}, to: { circular: true } },
    { name: 'solo-api-publica', severity: 'warn', comment: 'ADR-000? · …',
      from: { path: '^src/([^/]+)/' }, to: { path: '^src/[^/]+/.+', pathNot: ['^src/$1/', '^src/[^/]+/index\\.(ts|js)$'] } },
    { name: 'dominio-puro', severity: 'warn', comment: 'ADR-000? · …',
      from: { path: '^src/[^/]+/dominio' }, to: { dependencyTypes: ['npm'] } },
  ],
  options: { tsPreCompilationDeps: true, doNotFollow: { path: 'node_modules' } },
};
