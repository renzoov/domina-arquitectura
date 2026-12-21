/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    // #region reglas-frontend
    { name: 'modelo-aislado', severity: 'error', from: { path: '^src/nucleo/modelo' }, to: { path: '^src/nucleo/(servicios|casos-de-uso|interfaces)' } },
    { name: 'servicios-sin-casos-de-uso', severity: 'error', from: { path: '^src/nucleo/servicios' }, to: { path: '^src/nucleo/(casos-de-uso|interfaces)' } },
    { name: 'nucleo-puro', severity: 'error', comment: 'Ni React, ni fetch, ni pantallas. Solo el contrato compartido.',
      from: { path: '^src/nucleo', pathNot: '\\.test\\.ts$' }, to: { pathNot: ['^src/nucleo', 'compartido'] } },
    { name: 'ui-sin-otros-bordes', severity: 'error', comment: 'Las pantallas reciben la API y el almacén por contexto.',
      from: { path: '^src/borde/ui' }, to: { path: '^src/borde/(api|almacen)' } },
    { name: 'piezas-solo-dibujan', severity: 'error', from: { path: '^src/borde/ui/piezas' }, to: { path: '^src/(nucleo|borde/ui/(pantallas|seguimiento))' } },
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
