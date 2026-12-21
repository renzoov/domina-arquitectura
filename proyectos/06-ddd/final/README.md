# Pedidos con DDD (proyecto final)

El sistema de pedidos de la ruta **DDD** de domina-arquitectura, en su versión 5. El contexto **Pedidos** es el núcleo y está
modelado a fondo: un agregado, value objects, servicios de dominio y eventos. Sus vecinos (Menú, Cocina, Pagos y
Notificaciones) tienen la forma más simple que les alcanza.

## Qué necesitas

- Node 22 o superior
- pnpm (`corepack enable` lo activa)
- Docker, para PostgreSQL. Si ya tienes un PostgreSQL, apunta `DATABASE_URL` a él.

## Ponerlo en marcha

```bash
pnpm install
docker compose up -d
pnpm --filter @pedidos/api db:migrar
pnpm --filter @pedidos/api db:sembrar
pnpm dev
```

Abre http://localhost:5173 en dos ventanas. En una, haz un pedido a la Pollería Don Lucho, que no cierra nunca. En la otra, pulsa
**atender** junto a la pollería: acepta el pedido, empieza la comanda y márcala lista. En la primera verás cómo avanza.

Cosas para probar:

- Los cupones **HOLA5** (US$ 5.00 menos desde US$ 15.00), **POLLO10** (10 %, solo en la pollería) y **VERANO**, que ya venció.
- Cancela un pedido aceptado: se reembolsa y la comanda desaparece. Con la cocina en marcha, ya no se puede.
- Pide más de US$ 200.00: la pasarela de prueba lo rechaza y el pedido se cancela solo.
- La Pizzería La Esquina abre de 19:00 a 02:00 (hora de Lima; cámbiala con `ZONA_HORARIA` antes de sembrar).

Si el puerto 5432 ya está ocupado (por un PostgreSQL instalado en tu equipo), cambia el puerto en
`docker-compose.yml`, por ejemplo `'5442:5432'`, y usa `DATABASE_URL=postgres://pedidos:pedidos@localhost:5442/pedidos`.

## Los contextos

| Contexto | Subdominio | Forma |
| --- | --- | --- |
| `pedidos/` | Núcleo | Modelo de dominio. Su vocabulario está en `GLOSARIO.md` |
| `menu/` | Soporte | Active record |
| `cocina/` | Soporte | Transaction scripts |
| `pagos/` | Genérico | Capa anticorrupción hacia la pasarela |
| `notificaciones/` | Genérico | Una interfaz hacia un servicio externo |

Un contexto solo puede importar de otro su `publico.ts` y su `eventos.ts`. Quién escucha a quién:

```
Pedidos ── PedidoAceptado ──► Pagos, Cocina, Notificaciones
Pedidos ── PedidoCancelado ─► Pagos, Cocina, Notificaciones
Pagos ──── PagoConfirmado, PagoRechazado ──► Pedidos
Cocina ─── ComandaEmpezada, ComandaLista ──► Pedidos
Menú ───── publico.ts ──► Pedidos
```

Los eventos se guardan en la tabla `outbox`, en la misma transacción que el cambio, y un publicador los reparte.

Reparto está en el mapa de contextos, pero no en el código: cuando la comanda está lista, el pedido se da por entregado.

## Las pruebas

```bash
pnpm test               # el modelo, sin base, y las fronteras entre contextos
pnpm test:integracion   # el sistema completo, con los eventos y PostgreSQL
pnpm tipos              # TypeScript
```

Empieza por `api/src/contextos/pedidos/dominio/pedido.cancelacion.test.ts`: se lee como la tabla que se acordó con el negocio.

`packages/compartido` tiene lo que usan la API y la app: `Dinero` y la regla del mínimo. El agregado `Pedido` no está ahí a propósito.
