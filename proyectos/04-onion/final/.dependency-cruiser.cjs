// #region reglas
const N = '^packages/nucleo/src';
/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    { name: 'modelo-aislado', severity: 'error', from: { path: `${N}/dominio/modelo` }, to: { path: `${N}/(dominio/servicios|aplicacion)` } },
    { name: 'servicios-sin-aplicacion', severity: 'error', from: { path: `${N}/dominio/servicios` }, to: { path: `${N}/aplicacion` } },
    { name: 'nucleo-sin-borde', severity: 'error', from: { path: '^packages/nucleo' }, to: { path: '^(api|web)/' } },
    { name: 'nucleo-sin-librerias', severity: 'error', from: { path: N }, to: { path: 'node_modules' } },
    { name: 'modelo-solo-para-repositorios', severity: 'error',
      from: { path: '^api/src', pathNot: '^api/src/infraestructura' }, to: { path: `${N}/dominio/modelo` } },
    { name: 'borde-por-el-contrato', severity: 'error', comment: 'Al núcleo se entra por sus dos puertas, no por sus archivos internos.',
      from: { path: '^api/src' }, to: { path: N, pathNot: `${N}/(index|dominio/modelo/index)\\.ts$` } },
    { name: 'interfaz-sin-infraestructura', severity: 'error', from: { path: '^api/src/interfaz' }, to: { path: '^api/src/infraestructura' } },
    { name: 'sin-ciclos', severity: 'error', from: {}, to: { circular: true } },
  ],
  options: {
    tsPreCompilationDeps: true,   // revisa también los "import type"
    tsConfig: { fileName: 'tsconfig.base.json' },
    doNotFollow: { path: 'node_modules' },
    enhancedResolveOptions: { exportsFields: ['exports'], conditionNames: ['import', 'types', 'default'] },   // para leer @pedidos/nucleo
  },
};
// #endregion reglas
