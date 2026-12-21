# Pedidos con DDD (punto de partida)

Los contextos, sus fronteras y los eventos ya están armados. Falta lo que decide el negocio: el modelo de Pedidos.

## Ponerlo en marcha

Necesitas Node 22 o superior, pnpm (`corepack enable` lo activa) y Docker para PostgreSQL.

```bash
pnpm install
docker compose up -d
pnpm --filter @pedidos/api db:migrar
pnpm --filter @pedidos/api db:sembrar
pnpm dev
```

Abre http://localhost:5173: verás los restaurantes y sus menús, pero no podrás pedir todavía.

## Qué vas a escribir

Lee primero `api/src/contextos/pedidos/GLOSARIO.md`. Después busca `porEscribir` y `Falta`, en este orden:

1. **El horario**, en `pedidos/dominio/horario.ts`, con las franjas que cruzan la medianoche.
2. **Realizar un pedido**, en `pedidos/dominio/pedido.ts`: horario, platos, mínimo y envío.
3. **Los cupones**: `validador-de-cupones.ts` y `Pedido.aplicarCupon`.
4. **Cancelar**, con su tabla de decisión, y `registrarPago`.
5. **La versión**, en `pedidos/infraestructura/repositorio-de-pedidos-drizzle.ts`: que nadie pise el cambio de otro.
6. **La capa anticorrupción**, en `pagos/anticorrupcion/pasarela.ts`: del idioma de la pasarela al tuyo.
7. **El uso del cupón y el reembolso**, en `pedidos/reacciones.ts` y `pagos/reacciones.ts`: toleran que el evento llegue dos veces.

Cuando no quede ningún `porEscribir`, borra `api/src/compartido/dominio/por-escribir.ts`.

## Cómo saber si vas bien

Las pruebas ya están escritas. Al principio muchas fallan, y van pasando a medida que avanzas:

```bash
pnpm --filter @pedidos/api test -t horario   # solo el horario
pnpm --filter @pedidos/api test              # todo el modelo, sin base
pnpm test:integracion                        # el sistema completo, con PostgreSQL
pnpm test:arquitectura                       # ¿algún contexto cruzó una frontera?
```

Si te trabas, compara con el proyecto final.
