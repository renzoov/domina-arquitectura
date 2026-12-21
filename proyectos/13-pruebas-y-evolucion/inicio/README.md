# Un sistema que se cuida solo (punto de partida)

El monolito modular, unos años después. Funciona. Pero los precios se calculan en un archivo que nadie entiende, las liquidaciones no tienen
pruebas, y las reglas de arquitectura todavía dejan pasar cosas.

## Ponerlo en marcha

Necesitas Node 22 o superior, pnpm (`corepack enable` lo activa) y Docker.

```bash
pnpm install
docker compose up -d
pnpm --filter @pedidos/api db:migrar
pnpm --filter @pedidos/api db:sembrar
pnpm dev
```

La app del cliente está en http://localhost:5173 y el panel del restaurante en http://localhost:5174. Si el puerto 5432 ya está ocupado,
cambia el de `docker-compose.yml` y apunta `DATABASE_URL` a él.

Los pasos 1 a 4 no necesitan la base: con `pnpm install` alcanza.

## Qué vas a escribir

Busca `Falta:`, en este orden:

1. **Dos reglas**, en `.dependency-cruiser.cjs`: que de otro módulo solo se use su `index.ts`, y que nadie llame al cálculo viejo por su cuenta.
2. **La línea base**, en `arquitectura/src/juzgar.ts`: qué detiene un cambio y qué no.
3. **Lo que ningún import muestra**, en `arquitectura/src/metricas.ts` y `arquitectura/src/historial.ts`.
4. **El reemplazo de los precios**, en `api/src/modulos/precios/interno/`: lee `viejo.ts`, escribe `nuevo.ts`, y cuando den lo mismo, desvía en `fachada.ts`.
   Los combos se quedan en el viejo.
5. **Las liquidaciones**, en `api/src/modulos/liquidaciones/interno/liquidar-mes.ts`. Los casos ya están grabados: son lo que el código hace hoy.
   Primero la costura, después el cálculo aparte, y al final la comisión escalonada.

## Cómo saber si vas bien

Las pruebas ya están escritas. Al principio muchas fallan, y van pasando a medida que avanzas:

```bash
pnpm --filter @pedidos/arquitectura test         # pasos 1, 2 y 3
pnpm arq                                         # con el paso 2: tiene que decir «0 violaciones nuevas»
pnpm --filter @pedidos/api test precios          # paso 4
pnpm --filter @pedidos/api test liquidaciones    # paso 5
pnpm test:integracion                            # todo junto, con PostgreSQL
```

Al terminar, sigue con `reto/`: lo mismo, en un sistema tuyo. Si te trabas, compara con el proyecto final.
