# Pedidos a gran escala (proyecto final)

El sistema de pedidos de la ruta **Escalabilidad y alta disponibilidad** de domina-arquitectura, en su versión 10. Es el mismo monolito
modular, con **tres copias** detrás de un balanceador. Ningún módulo se separó.

## Qué necesitas

- Node 22 o superior
- pnpm (`corepack enable` lo activa)
- Docker, con unos 4 GB de memoria libres para el sistema completo

## Todo junto: tres copias

```bash
pnpm install
pnpm completo
```

La primera vez tarda unos minutos. Después:

- **La app del cliente:** http://localhost:8080
- **Prometheus:** http://localhost:9090 (en *Alerts* están las tres alertas)
- **RabbitMQ:** http://localhost:15672 (usuario y clave `pedidos`)

Para las otras cuatro apps, en otra terminal: `API_URL=http://localhost:8080 pnpm -r --parallel --filter "./app-*" --filter "./panel-*" dev`.

### Cosas para probar

```bash
curl -i http://localhost:8080/api/menu/restaurantes     # repítelo: x-copia dice quién contestó
docker compose --profile completo up -d --scale app=5   # dos copias más, sin reiniciar nada
pnpm --filter @pedidos/api ensayo:caida                 # mata una copia mientras hay gente pidiendo
pnpm carga                                              # la hora del almuerzo, con k6
pnpm --filter @pedidos/api ensayo:respaldo              # restaura un respaldo en otra base y compara
docker compose stop valkey                              # sin caché: más lento, y funciona
docker compose stop replica                             # se lee de la principal
```

## Para desarrollar: una copia

```bash
docker compose up -d                          # la base, su réplica, Valkey y RabbitMQ
pnpm --filter @pedidos/api db:migrar
pnpm --filter @pedidos/api db:sembrar
pnpm dev
```

Las apps están en los puertos 5173 (cliente), 5174 (restaurante), 5175 (cocina), 5176 (soporte) y 5177 (reparto).

Si el puerto 5432 ya está ocupado (por un PostgreSQL instalado en tu equipo), cambia el puerto en
`docker-compose.yml`, por ejemplo `'5442:5432'`, y usa `DATABASE_URL=postgres://pedidos:pedidos@localhost:5442/pedidos`.

Para usarlo solo con PostgreSQL: `BUS=memoria VALKEY_URL=local pnpm dev`.

## Las piezas

```
                    ┌─ app 1 ─┐
 navegador ─► nginx ┼─ app 2 ─┼─► PostgreSQL ──► réplica (solo lectura)
                    └─ app 3 ─┘─► Valkey: la carta, los límites y los avisos en vivo
                         │
                         └──────► RabbitMQ ──► notificador
```

Todo esto está en `api/src/compartido/infraestructura/`:

- **`candado.ts`:** las tareas que se repiten las hace una sola copia. Si muere, sigue otra.
- **`memoria.ts`:** lo que las copias comparten y se puede perder. Todo sigue funcionando sin Valkey.
- **`avisos.ts`:** quien mira su pedido se entera, aunque el cambio lo descubra otra copia.
- **`replica.ts`:** quién lee de la réplica, y quién no puede todavía.
- **`limites.ts`:** cuánto puede pedir cada cliente, y cuánto se acepta a la vez.
- **`reintentar.ts`:** intentos con límite de tiempo, y un interruptor para no insistir contra lo que está caído.

En los módulos: `menu/interno/carta-en-cache.ts` y `pedidos/interno/funcionalidades/pedir-una-vez.ts`. El apagado con calma está al final
de `principal.ts`, y el balanceador en `infra/nginx.conf`.

## Lo que sigue siendo uno solo

nginx, la base principal, Valkey y RabbitMQ tienen una copia cada uno. En tu máquina está bien. En producción, los tres primeros problemas
los resuelve un servicio administrado. Para ensayar el relevo de la base:

```bash
docker compose stop db
docker compose exec replica pg_ctl promote      # la réplica acepta escrituras. Falta apuntar DATABASE_URL a ella
```

## Los comandos

```bash
pnpm test               # la caché, los límites y los reintentos, sin nada instalado
pnpm test:arquitectura  # las fronteras
pnpm test:integracion   # dos copias a la vez, con PostgreSQL
pnpm test:servicios     # contra RabbitMQ y Valkey de verdad
pnpm tipos              # TypeScript
```

Empieza a leer por `api/pruebas/copias.test.ts`.
