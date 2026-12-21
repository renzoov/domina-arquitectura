# Pedidos a gran escala (punto de partida)

El sistema completo funciona, con una copia del servidor. Con tres, falla de maneras curiosas: las tareas se hacen tres veces, la pantalla
no se entera de los cambios y un toque de más crea dos pedidos.

## Ponerlo en marcha

Necesitas Node 22 o superior, pnpm (`corepack enable` lo activa) y Docker para PostgreSQL, su réplica, Valkey y RabbitMQ.

```bash
pnpm install
docker compose up -d
pnpm --filter @pedidos/api db:migrar
pnpm --filter @pedidos/api db:sembrar
pnpm dev
```

Las apps están en los puertos 5173 (cliente), 5174 (restaurante), 5175 (cocina), 5176 (soporte) y 5177 (reparto).

Para ver los problemas, levanta tres copias con `pnpm completo` y abre http://localhost:8080. El balanceador y los contenedores ya están
en `infra/` y `docker-compose.yml`.

## Qué vas a escribir

Busca `Falta:` en `api/src/`, en este orden:

1. **Una sola vez**, en `compartido/infraestructura/candado.ts`: que cada tarea la haga una copia.
2. **Que se enteren todas**, en `compartido/infraestructura/avisos.ts`: pasar los avisos por la memoria compartida.
3. **La carta en caché**, en `modulos/menu/interno/carta-en-cache.ts`: sin avalanchas, y funcionando aunque no haya caché.
4. **Un pedido por intención**, en `modulos/pedidos/interno/funcionalidades/pedir-una-vez.ts`.
5. **Límites**, en `compartido/infraestructura/limites.ts`: por cliente y por cantidad en curso.
6. **Leer de la réplica**, en `compartido/infraestructura/replica.ts`, sin que nadie pierda de vista lo que acaba de hacer.

## Cómo saber si vas bien

Las pruebas ya están escritas. Al principio muchas fallan, y van pasando a medida que avanzas:

```bash
pnpm --filter @pedidos/api test cache      # paso 3, sin base
pnpm --filter @pedidos/api test limites    # paso 5, sin base
pnpm test:integracion                      # el resto, con PostgreSQL
pnpm test:arquitectura                     # las fronteras
```

Al terminar, `pnpm completo` y después `pnpm --filter @pedidos/api ensayo:caida`: mata una copia con gente pidiendo, y no se debería perder
ni repetir ningún pedido.

Si te trabas, compara con el proyecto final.
