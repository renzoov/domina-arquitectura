/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    // #region reglas
    {
      name: 'solo-api-publica',
      comment: 'Un módulo solo importa el index.ts de otro módulo',
      severity: 'error',
      from: { path: '^api/src/modulos/([^/]+)/' },
      to: { path: '^api/src/modulos/', pathNot: '^api/src/modulos/($1/|[^/]+/index\\.ts$)' },
    },
    {
      name: 'la-aplicacion-usa-la-api-publica',
      comment: 'Quien compone los módulos tampoco entra a su interior',
      severity: 'error',
      from: { path: '^api/src/[^/]+\\.ts$' },
      to: { path: '^api/src/modulos/[^/]+/interno/' },
    },
    {
      name: 'quien-puede-llamar-a-quien',
      comment: 'Solo Pedidos llama a otros módulos, y solo a Menú y a Pagos',
      severity: 'error',
      from: { path: '^api/src/modulos/pedidos/' },
      to: { path: '^api/src/modulos/', pathNot: '^api/src/modulos/(pedidos|menu|pagos)/' },
    },
    {
      name: 'los-demas-no-llaman',
      comment: 'Los otros módulos se enteran por eventos',
      severity: 'error',
      from: { path: '^api/src/modulos/(menu|pagos|cocina|reparto|notificaciones)/' },
      to: { path: '^api/src/modulos/', pathNot: '^api/src/modulos/$1/' },
    },
    { name: 'sin-ciclos', severity: 'error', from: {}, to: { circular: true, dependencyTypesNot: ['type-only'] } },
    {
      name: 'compartido-sin-negocio',
      severity: 'error',
      from: { path: '^api/src/compartido/' },
      to: { path: '^api/src/modulos/' },
    },
    // #endregion reglas
    // #region lados
    // CQRS: cada lado, sin mirar al otro
    {
      name: 'escribir-sin-mirar-la-lectura',
      comment: 'Un comando decide con el agregado. La tabla de lectura puede estar atrasada',
      severity: 'error',
      from: { path: '^api/src/modulos/[^/]+/interno/(dominio|funcionalidades|infraestructura|saga|reacciones|comandos|crear-comanda|repositorio)' },
      to: { path: '^api/src/modulos/[^/]+/interno/lectura/' },
    },
    {
      name: 'leer-sin-el-modelo-de-escritura',
      comment: 'Una proyección copia lo que dicen los eventos. Las reglas ya se aplicaron',
      severity: 'error',
      from: { path: '^api/src/modulos/[^/]+/interno/lectura/' },
      to: { path: '^api/src/modulos/[^/]+/interno/dominio/', pathNot: '/(errores|eventos)\\.ts$' },
    },
    // #endregion lados
    { name: 'dominio-puro', severity: 'error',
      from: { path: '^api/src/(modulos/[^/]+/interno|compartido)/dominio/', pathNot: '(\\.test|/escenario)\\.ts$' },
      to: { pathNot: '^(api/src/(modulos/[^/]+/interno|compartido)/dominio/|packages/compartido/)', dependencyTypesNot: ['npm'] } },
    { name: 'dominio-sin-librerias', severity: 'error',
      from: { path: '/dominio/', pathNot: '(\\.test|/escenario)\\.ts$' },
      to: { dependencyTypes: ['npm'], pathNot: 'node_modules/(\\.pnpm/)?zod' } },
    { name: 'app-solo-tipos-de-la-api', severity: 'error', from: { path: '^(app-cliente|app-cocina|app-repartidor|panel-restaurante|panel-soporte)/src/' }, to: { path: '^api/', dependencyTypesNot: ['type-only'] } },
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
