# Pedidos como monolito modular (punto de partida)

Los seis módulos ya tienen su carpeta, sus tablas y sus rutas, pero todavía no se hablan. Falta lo que los une.

## Ponerlo en marcha

Necesitas Node 22 o superior, pnpm (`corepack enable` lo activa) y Docker para PostgreSQL.

```bash
pnpm install
docker compose up -d
pnpm --filter @pedidos/api db:migrar
pnpm --filter @pedidos/api db:sembrar
pnpm dev
```

Abre http://localhost:5173 (la app del cliente) y http://localhost:5174 (el panel). Verás los restaurantes y la carta, pero no
podrás pedir todavía.

## Qué vas a escribir

Busca `porEscribir` y `Falta`, en este orden. Reparto y Notificaciones ya están, como ejemplo.

1. **La API de Menú**, en `modulos/menu/index.ts`: qué le muestra a Pedidos. Con esto ya se puede pedir.
2. **El bus**, en `compartido/infraestructura/bus.ts`: que un módulo que falla no tumbe a los otros.
3. **El despachador**, en `compartido/infraestructura/outbox.ts`: repartir lo pendiente sin perder nada.
4. **Confirmar y devolver**, en `modulos/pagos/interno/aplicacion.ts`: el webhook puede llegar dos veces.
5. **La comanda**, en `modulos/cocina/interno/crear-comanda.ts`: los eventos pueden llegar en cualquier orden.
6. **Las reacciones de Pedidos**, en `modulos/pedidos/interno/reacciones.ts`.
7. **El panel en vivo**, en `panel-en-vivo.ts`: qué puede ver cada restaurante.

Cuando no quede ningún `porEscribir`, borra `api/src/compartido/dominio/por-escribir.ts`.

## Cómo saber si vas bien

Las pruebas ya están escritas. Al principio algunas fallan, y van pasando a medida que avanzas:

```bash
pnpm --filter @pedidos/api test              # el bus y las reglas de cada módulo, sin base
pnpm test:integracion                        # el recorrido completo, con PostgreSQL
pnpm test:arquitectura                       # ¿algún módulo entró al interior de otro?
```

Si te trabas, compara con el proyecto final.
