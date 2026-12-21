# Pedidos con eventos (punto de partida)

Todo el sistema de Event Sourcing ya está, con la bandeja de salida y la app de quien reparte. Se puede pedir, aceptar y pagar. Pero la
cocina no se entera, y un pedido pagado no se puede cancelar.

## Ponerlo en marcha

Necesitas Node 22 o superior, pnpm (`corepack enable` lo activa) y Docker para PostgreSQL y RabbitMQ.

```bash
pnpm install
docker compose up -d
pnpm --filter @pedidos/api db:migrar
pnpm --filter @pedidos/api db:sembrar
pnpm dev
```

Abre http://localhost:5173 (cliente), http://localhost:5174 (panel), http://localhost:5175 (cocina), http://localhost:5176 (soporte) y
http://localhost:5177 (reparto). Al principio usa el bus en memoria, así que RabbitMQ no hace falta hasta el paso 5.

## Qué vas a escribir

Busca `porEscribir` y `Falta`, en este orden:

1. **No atender dos veces**, en `api/src/compartido/infraestructura/inbox.ts`. Con esto la cocina ya recibe sus comandas.
2. **La saga**, en `api/src/modulos/pedidos/interno/dominio/saga-del-pedido.ts`: la tabla de pasos y `avanzar`. Sin base ni bus.
3. **El coordinador**, en `api/src/modulos/pedidos/interno/saga.ts`: guardar el paso y el comando juntos, y notar el silencio.
4. **Contestar**, en `api/src/modulos/cocina/interno/crear-comanda.ts`: la respuesta de la cocina a `AnularComanda`.
5. **El bus de verdad**, en `api/src/compartido/infraestructura/bus-rabbit.ts`: publicar, declarar las colas y recibir. Después cambia el
   valor de `BUS` a `rabbit` en `api/src/configuracion.ts`.

Cuando no quede ningún `porEscribir`, borra `api/src/compartido/dominio/por-escribir.ts`.

## Cómo saber si vas bien

Las pruebas ya están escritas. Al principio muchas fallan, y van pasando a medida que avanzas:

```bash
pnpm --filter @pedidos/api test saga    # paso 2, sin base
pnpm test:integracion                   # pasos 1, 3 y 4, con PostgreSQL
pnpm test:rabbit                        # paso 5, con RabbitMQ
pnpm test:arquitectura                  # las fronteras
```

Si te trabas, compara con el proyecto final.
