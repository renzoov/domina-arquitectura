/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    // #region regla-de-dependencias
    {
      name: 'dominio-no-conoce-a-nadie',
      comment: 'Las entidades son el centro: solo dependen de otras entidades y de la librería estándar.',
      severity: 'error',
      from: { path: '^src/dominio', pathNot: '\\.test\\.ts$' },
      to: { pathNot: '^src/dominio', dependencyTypesNot: ['core'] },
    },
    {
      name: 'aplicacion-solo-conoce-al-dominio',
      comment: 'Los casos de uso definen puertos; no conocen adaptadores ni librerías de infraestructura.',
      severity: 'error',
      from: { path: '^src/aplicacion', pathNot: '\\.test\\.ts$' },
      to: { pathNot: '^src/(aplicacion|dominio)', dependencyTypesNot: ['core'] },
    },
    {
      name: 'sin-infraestructura-en-el-centro',
      comment: 'Express, Drizzle, pg y Zod viven en adaptadores/.',
      severity: 'error',
      from: { path: '^src/(dominio|aplicacion)' },
      to: { path: 'node_modules/(express|drizzle-orm|pg|zod)' },
    },
    {
      name: 'nadie-importa-main',
      comment: 'Main es el componente más externo: depende de todo y nada depende de él.',
      severity: 'error',
      from: {},
      to: { path: '^src/main\\.ts$' },
    },
    {
      name: 'sin-ciclos',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
    // #endregion regla-de-dependencias
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsConfig: { fileName: 'tsconfig.json' },
    tsPreCompilationDeps: true,   // revisa también los "import type"
  },
};
