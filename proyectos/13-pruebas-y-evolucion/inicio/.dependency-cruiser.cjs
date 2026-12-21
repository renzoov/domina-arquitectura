/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    // Falta: «solo-api-publica». Desde un módulo no se puede entrar al interior de OTRO; al propio, sí. Los paréntesis de `from` guardan el
    // nombre del módulo, y en `to` es $1. El comentario empieza con «ADR-0012 · » y dice qué hacer.
    { name: 'sin-ciclos', severity: 'error',
      comment: 'ADR-0012 · Dos piezas que se necesitan entre sí son una sola. Mueve lo común a una tercera.',
      from: {}, to: { circular: true, dependencyTypesNot: ['type-only'] } },
    { name: 'dominio-puro-migrado', severity: 'error',
      comment: 'ADR-0007 · El dominio no conoce la base ni la web. Pide lo que necesita con un puerto.',
      from: { path: '^api/src/modulos/(pedidos|liquidaciones|precios)/interno/(dominio/|nuevo\\.ts)', pathNot: '\\.test\\.ts$' },
      to: { dependencyTypes: ['npm', 'core'] } },
    { name: 'dominio-puro-pendiente', severity: 'warn',
      comment: 'ADR-0007 · Aquí las reglas y las consultas siguen mezcladas. Se separan cuando duela, no antes.',
      from: { path: '^api/src/modulos/(cocina|reparto|pagos)/interno/', pathNot: '/(esquema|rutas)\\.ts$' },
      to: { path: '(^|/)drizzle-orm(/|$)' } },
    { name: 'sin-huerfanos', severity: 'warn',
      comment: 'Nadie usa este archivo: suele ser código muerto.',
      from: { orphan: true, pathNot: ['\\.test\\.ts$', '\\.d\\.ts$'] }, to: {} },
    { name: 'la-aplicacion-usa-la-api-publica', severity: 'error',
      comment: 'ADR-0012 · Quien junta los módulos tampoco entra a su interior.',
      from: { path: '^api/src/[^/]+\\.ts$' }, to: { path: '^api/src/modulos/[^/]+/interno/' } },
    { name: 'quien-puede-llamar-a-quien', severity: 'error',
      comment: 'ADR-0012 · Pedidos solo llama a Menú, Precios y Pagos. Los demás se enteran por eventos.',
      from: { path: '^api/src/modulos/pedidos/' }, to: { path: '^api/src/modulos/', pathNot: '^api/src/modulos/(pedidos|menu|precios|pagos)/' } },
    { name: 'los-demas-no-llaman', severity: 'error',
      comment: 'ADR-0012 · Este módulo no llama a otros: escucha sus eventos y guarda su copia.',
      from: { path: '^api/src/modulos/(menu|precios|pagos|cocina|reparto|notificaciones|liquidaciones)/' },
      to: { path: '^api/src/modulos/', pathNot: '^api/src/modulos/$1/' } },
    { name: 'compartido-sin-negocio', severity: 'error',
      comment: 'ADR-0012 · Lo compartido no conoce a ningún módulo.',
      from: { path: '^api/src/compartido/' }, to: { path: '^api/src/modulos/' } },
    // Falta: «el-viejo-solo-por-la-fachada» (ADR-0016). A precios/interno/viejo.ts solo llegan la fachada y la prueba que compara los dos.
    { name: 'app-solo-tipos-de-la-api', severity: 'error',
      comment: 'ADR-0012 · Las apps usan los tipos de la API, y nada de su código.',
      from: { path: '^(app-cliente|panel-restaurante)/src/' }, to: { path: '^api/', dependencyTypesNot: ['type-only'] } },
    { name: 'panel-solo-api-publica', severity: 'error',
      comment: 'ADR-0012 · El panel tiene los mismos módulos y las mismas fronteras.',
      from: { path: '^panel-restaurante/src/modulos/([^/]+)/' }, to: { path: '^panel-restaurante/src/modulos/', pathNot: '^panel-restaurante/src/modulos/$1/' } },
  ],
  options: {
    tsPreCompilationDeps: true,   // revisa también los "import type"
    tsConfig: { fileName: 'tsconfig.base.json' },
    doNotFollow: { path: 'node_modules' },
    exclude: { path: '(drizzle\\.config\\.ts|vite\\.config\\.ts)$' },
    enhancedResolveOptions: { exportsFields: ['exports'], conditionNames: ['import', 'types', 'default'] },
  },
};
