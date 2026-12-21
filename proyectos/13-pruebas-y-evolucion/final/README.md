# Un sistema que se cuida solo (proyecto final)

El sistema de pedidos de la ruta **Pruebas y evolución** de domina-arquitectura, en su versión 12. Es el monolito modular unos años después:
tiene dos partes viejas que hay que reemplazar sin detener el negocio, y comprobaciones que avisan cuando la arquitectura se empieza a perder.

## Qué necesitas

- Node 22 o superior
- pnpm (`corepack enable` lo activa)
- Docker, para PostgreSQL. Las comprobaciones de arquitectura no necesitan nada más que Node.

## Lo primero: pruébalo

```bash
pnpm install
pnpm arq
```

Son doce reglas. Ahora rómpelas. En `api/src/modulos/cocina/index.ts` agrega `import '../pagos/interno/esquema';` y vuelve a ejecutarlo:
te dice qué pasó, por qué importa y en qué decisión está escrito.

```bash
pnpm arq                # las reglas: entre módulos y, dentro de cada uno, entre capas
pnpm arq:metricas       # qué tan difícil es mover cada módulo
pnpm arq:dibujo         # docs/modulos.md, desde el código
pnpm historial arquitectura/historial-de-ejemplo.txt    # qué cambia junto, y dónde se cobra la deuda
pnpm test               # las reglas del negocio, y que cada regla de arquitectura falle cuando debe
```

`pnpm historial`, sin nada más, lee el git de tu proyecto.

## Poner el sistema en marcha

```bash
pnpm install
docker compose up -d
pnpm --filter @pedidos/api db:migrar
pnpm --filter @pedidos/api db:sembrar
pnpm dev
```

La app del cliente está en http://localhost:5173 y el panel del restaurante en http://localhost:5174. Si el puerto 5432 ya está ocupado,
cambia el de `docker-compose.yml` y apunta `DATABASE_URL` a él.

Pide papas en la Pollería: el 20 % se descuenta solo. Entrega tres pedidos y mira en el panel cómo baja la comisión del mes.
En http://localhost:3000/salud se ve cuántas veces se usó cada cálculo de precios. Con la API encendida:

```bash
pnpm sintetico          # un cliente que no existe pide, paga y cancela
pnpm test:integracion   # el sistema entero, con PostgreSQL. Incluye el tiempo de crear un pedido
```

## Qué mirar

| Qué | Dónde |
| --- | --- |
| Las reglas, y la prueba de que cada una falla | `.dependency-cruiser.cjs`, `arquitectura/src/reglas.test.ts` |
| La línea base: bloquear solo lo nuevo | `arquitectura/src/juzgar.ts` |
| El reemplazo por partes (Strangler Fig) | `api/src/modulos/precios/interno/` |
| Modernizar algo sin pruebas | `api/src/modulos/liquidaciones/interno/` |
| Las decisiones, y lo que las vigila | `docs/adr/`, `docs/funciones-de-aptitud.md`, `docs/deuda.md` |
| Todo en la integración continua | `.github/workflows/ci.yml` |
| El reto final, para tu propio sistema | `reto/` |
