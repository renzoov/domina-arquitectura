/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    // #region entre-servicios
    {
      name: 'un-servicio-no-importa-a-otro',
      comment: 'Se hablan por HTTP o por mensajes. Un import los obligaría a desplegarse juntos',
      severity: 'error',
      from: { path: '^servicios/([^/]+)/' },
      to: { path: '^(servicios/[^/]+|monolito|sistema)/', pathNot: '^servicios/$1/' },
    },
    { name: 'el-monolito-tampoco', severity: 'error', from: { path: '^monolito/' }, to: { path: '^(servicios|sistema)/' } },
    {
      name: 'plataforma-sin-negocio',
      comment: 'Lo que comparten todos es técnico: si aquí entra una regla de negocio, cambiarla obliga a desplegar a todos',
      severity: 'error',
      from: { path: '^packages/' },
      to: { path: '^(monolito|servicios|sistema|app-|panel-)' },
    },
    // #endregion entre-servicios
    // #region reglas
    {
      name: 'solo-api-publica',
      comment: 'Un módulo solo importa el index.ts de otro módulo',
      severity: 'error',
      from: { path: '^monolito/src/modulos/([^/]+)/' },
      to: { path: '^monolito/src/modulos/', pathNot: '^monolito/src/modulos/($1/|[^/]+/index\\.ts$)' },
    },
    {
      name: 'la-aplicacion-usa-la-api-publica',
      comment: 'Quien compone los módulos tampoco entra a su interior',
      severity: 'error',
      from: { path: '^monolito/src/[^/]+\\.ts$' },
      to: { path: '^monolito/src/modulos/[^/]+/interno/' },
    },
    {
      name: 'quien-puede-llamar-a-quien',
      comment: 'Solo Pedidos llama a otro módulo, y solo a Menú',
      severity: 'error',
      from: { path: '^monolito/src/modulos/pedidos/' },
      to: { path: '^monolito/src/modulos/', pathNot: '^monolito/src/modulos/(pedidos|menu)/' },
    },
    {
      name: 'los-demas-no-llaman',
      comment: 'Los otros módulos se enteran por eventos',
      severity: 'error',
      from: { path: '^monolito/src/modulos/(menu|cocina)/' },
      to: { path: '^monolito/src/modulos/', pathNot: '^monolito/src/modulos/$1/' },
    },
    { name: 'sin-ciclos', severity: 'error', from: {}, to: { circular: true, dependencyTypesNot: ['type-only'] } },
    {
      name: 'compartido-sin-negocio',
      severity: 'error',
      from: { path: '^monolito/src/compartido/' },
      to: { path: '^monolito/src/modulos/' },
    },
    // #endregion reglas
    // #region lados
    // CQRS: cada lado, sin mirar al otro
    {
      name: 'escribir-sin-mirar-la-lectura',
      comment: 'Un comando decide con el agregado. La tabla de lectura puede estar atrasada',
      severity: 'error',
      from: { path: '^(monolito/src/modulos/[^/]+/interno|servicios/[^/]+/src)/(dominio|funcionalidades|infraestructura|saga|reacciones|comandos|crear-comanda|repositorio)' },
      to: { path: '^(monolito/src/modulos/[^/]+/interno|servicios/[^/]+/src)/lectura/' },
    },
    {
      name: 'leer-sin-el-modelo-de-escritura',
      comment: 'Una proyección copia lo que dicen los eventos. Las reglas ya se aplicaron',
      severity: 'error',
      from: { path: '^(monolito/src/modulos/[^/]+/interno|servicios/[^/]+/src)/lectura/' },
      to: { path: '^(monolito/src/modulos/[^/]+/interno|servicios/[^/]+/src)/dominio/', pathNot: '/(errores|eventos)\\.ts$' },
    },
    // #endregion lados
    { name: 'dominio-puro', severity: 'error',
      from: { path: '^(monolito/src/(modulos/[^/]+/interno|compartido)|servicios/[^/]+/src)/dominio/', pathNot: '(\\.test|/escenario)\\.ts$' },
      to: { pathNot: '^((monolito/src/(modulos/[^/]+/interno|compartido)|servicios/[^/]+/src)/dominio/|packages/compartido/|packages/plataforma/src/error-de-dominio)', dependencyTypesNot: ['npm'] } },
    { name: 'dominio-sin-librerias', severity: 'error',
      from: { path: '/dominio/', pathNot: '(\\.test|/escenario)\\.ts$' },
      to: { dependencyTypes: ['npm'], pathNot: 'node_modules/(\\.pnpm/)?zod' } },
    { name: 'app-solo-tipos-del-servidor', severity: 'error', from: { path: '^(app-cliente|app-cocina|app-repartidor|panel-restaurante|panel-soporte)/src/' }, to: { path: '^(monolito|servicios|sistema)/', dependencyTypesNot: ['type-only'] } },
    // #region reglas-del-panel
    // El panel tiene los mismos módulos y las mismas fronteras
    { name: 'panel-solo-api-publica', severity: 'error',
      from: { path: '^panel-restaurante/src/modulos/([^/]+)/' },
      to: { path: '^panel-restaurante/src/modulos/', pathNot: '^panel-restaurante/src/modulos/$1/' } },
    { name: 'panel-compartido-sin-negocio', severity: 'error',
      from: { path: '^panel-restaurante/src/compartido/' }, to: { path: '^panel-restaurante/src/modulos/' } },
    // #endregion reglas-del-panel
  ],
  options: {
    tsPreCompilationDeps: true,   // revisa también los "import type"
    tsConfig: { fileName: 'tsconfig.base.json' },
    doNotFollow: { path: 'node_modules' },
    exclude: { path: 'drizzle\\.config\\.ts$' },
    enhancedResolveOptions: { exportsFields: ['exports'], conditionNames: ['import', 'types', 'default'] },
  },
};
