# Pedidos en microservicios (proyecto final)

El sistema de pedidos de la ruta **Microservicios** de domina-arquitectura, en su versión 11. Del monolito modular salieron tres servicios:
Notificaciones, Pagos y Reparto. Pedidos, Menú y Cocina **se quedaron**, y es parte de la decisión: está en `docs/adr/0021-servicios-a-extraer.md`.

## Qué necesitas

- Node 22 o superior
- pnpm (`corepack enable` lo activa)
- Docker, con unos 4 GB de memoria libres para el sistema completo

## Todo junto

```bash
pnpm install
pnpm completo
```

La primera vez tarda unos minutos. Después, la app del cliente está en http://localhost:8080 y el panel de RabbitMQ en http://localhost:15672
(usuario y clave `pedidos`). Para las otras cuatro apps, en otra terminal:
`API_URL=http://localhost:8080 pnpm -r --parallel --filter "./app-*" --filter "./panel-*" dev`.

### Cosas para probar

```bash
pnpm ensayo:apagar-pagos                                    # apaga Pagos, sigue vendiendo, lo enciende, y no se perdió nada
docker compose --profile completo stop reparto              # ¿qué deja de funcionar, y qué no?
docker compose --profile completo up -d --build pagos       # una versión nueva de Pagos, sin tocar a los demás
MODO=sombra docker compose --profile completo up -d notificaciones     # anota lo que enviaría, y no lo envía
docker compose exec db psql -U pagos -d pedidos             # Pagos no puede entrar a la base de Pedidos
docker compose logs -f | grep <id del pedido>               # un pedido, a través de todos los servicios
```

## Para desarrollar

```bash
docker compose up -d       # la base y RabbitMQ
pnpm preparar              # las tablas y los datos de ejemplo de cada servicio
pnpm dev                   # el monolito, los servicios y las cinco apps
```

Las apps están en los puertos 5173 (cliente), 5174 (restaurante), 5175 (cocina), 5176 (soporte) y 5177 (reparto).

Con menos: `pnpm dev:sin-broker` levanta todos los servicios en un solo proceso, con los mensajes en memoria. Solo hace falta PostgreSQL
(`docker compose up -d db`). Si ya usas el puerto 5432, apunta `DATABASE_URL` a tu servidor: se crean cuatro bases que empiezan igual.

## Las piezas

```
 navegador ─► gateway ─┬─ /api/pagos ───► pagos          ─► su base
                       ├─ /api/reparto ─► reparto        ─► su base
                       ├─ /api/soporte ─► bff-soporte    (le pregunta a los otros tres)
                       └─ /api ─────────► monolito       ─► su base      Pedidos, Menú y Cocina
                                             │
                          POST /interno/v1/cobros ─► pagos      la única llamada directa entre servicios
                                             │
                       todos ◄──── RabbitMQ ────► todos         notificaciones solo escucha
```

- **`monolito/`:** lo que se quedó, con los mismos módulos y las mismas fronteras.
- **`servicios/`:** cada uno con su base, sus migraciones, sus pruebas y su arranque.
- **`packages/plataforma/`:** lo técnico que todos necesitan: mensajes, outbox, reintentos, salud. Ninguna regla de negocio.
- **`packages/contratos/`:** los mensajes, y en `http/` lo que un servicio espera de otro.
- **`sistema/`:** los servicios de verdad, juntos en un proceso, para probar y desarrollar.
- **`infra/`:** el gateway, las bases con un usuario cada una y la imagen.

## Los comandos

```bash
pnpm test               # sin nada instalado
pnpm test:arquitectura  # un servicio no importa a otro
pnpm test:integracion   # cada servicio solo con su base, y después todos juntos
pnpm test:servicios     # lo mismo, por RabbitMQ
pnpm tipos              # TypeScript
pnpm seguir <id>        # la historia de un pedido, y qué provocó qué, en todos los servicios
pnpm muertos            # los mensajes que nadie pudo atender
```

Empieza a leer por `monolito/src/modulos/pedidos/interno/infraestructura/cobrador-http.ts`: ahí estaba la llamada a una función.
