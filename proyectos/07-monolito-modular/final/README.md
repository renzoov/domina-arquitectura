# Pedidos como monolito modular (proyecto final)

El sistema de pedidos de la ruta **Monolito modular** de domina-arquitectura, en su versión 6. Es la primera versión con el
sistema completo: seis módulos de negocio en **un solo proceso** y una sola base, cada uno con su interior escondido y sus tablas.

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

- **La app del cliente:** http://localhost:5173
- **El panel del restaurante:** http://localhost:5174

Abre las dos, una al lado de la otra. En el panel elige la Pollería Don Lucho, que no cierra nunca. Haz un pedido en la app y mira
cómo aparece solo en el panel. Acéptalo, págalo, cocínalo y entrégalo.

Cosas para probar:

- El **Combo sin saldo**, solo: la pasarela de prueba rechaza los montos que terminan en 13 centavos. Agrega otro plato y pasa.
- Los cupones **HOLA5** (US$ 5.00 menos desde US$ 15.00), **POLLO10** (10 %, solo en la pollería) y **VERANO**, que ya venció.
- Cambia un precio en la carta mientras el cliente mira el menú: al pedir, le avisa.
- Cancela un pedido pagado: el dinero se devuelve y la comanda desaparece.
- Hay dos repartidores. Con tres pedidos listos, el tercero espera a que uno se libere.

Si el puerto 5432 ya está ocupado (por un PostgreSQL instalado en tu equipo), cambia el puerto en
`docker-compose.yml`, por ejemplo `'5442:5432'`, y usa `DATABASE_URL=postgres://pedidos:pedidos@localhost:5442/pedidos`.

## Los módulos

| Módulo | Subdominio | Por dentro | Lo llaman | Escucha |
| --- | --- | --- | --- | --- |
| `menu` | Soporte | Un CRUD con una regla, el horario | Pedidos | — |
| `pedidos` | Núcleo | El modelo de DDD | — | Pagos, Cocina, Reparto |
| `pagos` | Genérico | Un puerto y su adaptador | Pedidos | Pedidos |
| `cocina` | Soporte | Transaction scripts | — | Pedidos, Pagos |
| `reparto` | Soporte | Scripts y un servicio de mapas | — | Cocina |
| `notificaciones` | Genérico | Una tabla de mensajes | — | Pedidos, Reparto |

Reglas, todas revisadas por `pnpm test:arquitectura`:

- De otro módulo solo se importa su `index.ts`. Lo que está en `interno/` es suyo.
- Solo Pedidos llama a otros módulos, y solo a Menú y a Pagos. Los demás se enteran por eventos.
- Cada módulo tiene su esquema de PostgreSQL, sus migraciones y su outbox. Ninguna clave foránea cruza de un esquema a otro.
- `compartido/` no conoce a ningún módulo.

`api/src/aplicacion.ts` conecta los módulos: es el mapa de contextos hecho código.

## Los comandos

```bash
pnpm test               # las reglas de cada módulo, sin base, y las fronteras
pnpm test:integracion   # el recorrido completo de un pedido, con PostgreSQL
pnpm tipos              # TypeScript
pnpm metricas           # cuántos módulos dependen de cada uno
pnpm --filter @pedidos/api db:generar mi-cambio   # la migración de cada módulo que cambió sus tablas
```

Empieza a leer por `api/pruebas/recorrido.test.ts`: cuenta la historia entera.

La autenticación queda fuera: cada navegador se inventa un cliente, y el panel atiende al restaurante que dice la dirección.
