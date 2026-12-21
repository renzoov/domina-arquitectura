# Pedidos con eventos (proyecto final)

El sistema de pedidos de la ruta **Arquitectura orientada a eventos** de domina-arquitectura, en su versión 9. Parte de Event Sourcing
y agrega tres cosas: una **saga** que cancela pedidos ya pagados, un **bus sobre RabbitMQ** y una app para quien reparte.

## Qué necesitas

- Node 22 o superior
- pnpm (`corepack enable` lo activa)
- Docker, para PostgreSQL y RabbitMQ. Si ya los tienes, apunta `DATABASE_URL` y `RABBIT_URL` a ellos.

## Ponerlo en marcha

```bash
pnpm install
docker compose up -d
pnpm --filter @pedidos/api db:migrar
pnpm --filter @pedidos/api db:sembrar
pnpm dev
```

- **La app del cliente:** http://localhost:5173
- **El panel del restaurante:** http://localhost:5174
- **La pantalla de la cocina:** http://localhost:5175
- **El panel de soporte:** http://localhost:5176
- **La app de quien reparte:** http://localhost:5177
- **El panel de RabbitMQ:** http://localhost:15672 (usuario y clave `pedidos`)

¿Sin RabbitMQ? `BUS=memoria pnpm dev` usa el bus en memoria. En PowerShell: `$env:BUS='memoria'; pnpm dev`.

Si el puerto 5432 ya está ocupado (por un PostgreSQL instalado en tu equipo), cambia el puerto en
`docker-compose.yml`, por ejemplo `'5442:5432'`, y usa `DATABASE_URL=postgres://pedidos:pedidos@localhost:5442/pedidos`.

## Cosas para probar

- **Cancela un pedido pagado** antes de que la cocina empiece. Primero se anula la comanda y después vuelve el dinero.
- **Cancela justo cuando la cocina empieza.** El pedido sigue, y te lo avisan.
- **Detén RabbitMQ** (`docker compose stop rabbit`) y haz un pedido. Se guarda igual: el mensaje espera en la bandeja de salida. Enciéndelo
  y mira cómo todo se pone al día.
- **Pregunta qué provocó qué:**

```bash
pnpm --filter @pedidos/api seguir <id del pedido>
```

```
CancelacionPedida
  └ AnularComanda
    └ ComandaDescartada
    └ ComandaAnulada
      └ PedidoCancelado
      └ Reembolsar
        └ ReembolsoHecho
```

## Cómo viaja un mensaje

```
 cambio + mensaje        relé           RabbitMQ                    módulo
 (una transacción) ─► publica y ─► pedidos.mensajes ─► cola ─► inbox + efecto (una transacción) ─► ack
      outbox           marca                             ▲            │ falla
                                                         └─ espera ◄──┤ 1 s, 5 s, 30 s
                                                                      └► pedidos.muertos
```

- **`compartido/infraestructura/outbox.ts` e `inbox.ts`:** las dos mitades. Una evita perder mensajes; la otra, atenderlos dos veces.
- **`bus.ts`, `bus-en-memoria.ts` y `bus-rabbit.ts`:** la interfaz y sus dos implementaciones. Los módulos no saben cuál usan.
- **`contexto.ts`:** cada mensaje recuerda cuál lo provocó.
- **`pedidos/interno/dominio/saga-del-pedido.ts`:** la saga entera, en una tabla de pasos. No conoce la base ni el bus.
- **`pedidos/interno/saga.ts`:** la guarda y envía los comandos.
- **`notificador.ts`:** Notificaciones en su propio proceso. Detenlo, haz un pedido y vuelve a encenderlo: los correos salen después.

El camino normal sigue siendo una coreografía: cada módulo reacciona a lo que pasó. La saga solo dirige cuando hay que deshacer.

## Los mensajes que no se pudieron atender

```bash
pnpm --filter @pedidos/api muertos            # los muestra
pnpm --filter @pedidos/api muertos reenviar   # los devuelve a su cola
```

## Los comandos

```bash
pnpm test               # la saga, los buses y las apps, sin base ni broker
pnpm test:arquitectura  # las fronteras
pnpm test:integracion   # el sistema con PostgreSQL y el bus en memoria
pnpm test:rabbit        # colas, reintentos y un pedido entero por RabbitMQ
pnpm tipos              # TypeScript
```

Empieza a leer por `api/src/modulos/pedidos/interno/dominio/saga-del-pedido.test.ts`.
