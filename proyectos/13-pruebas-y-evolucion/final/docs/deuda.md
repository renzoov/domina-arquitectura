# La deuda, con sus intereses

Salen de cruzar `pnpm historial` con lo que cuenta el equipo. Lo que nadie toca no cobra intereses.

| Deuda | Dónde | Cambios al mes | Costo extra por cambio | Decisión |
| --- | --- | --- | --- | --- |
| Precios: un archivo que nadie entiende | `api/src/modulos/precios/interno/viejo.ts` | 12 | unas 2 horas | Pagarla ahora, por partes ([ADR-0016](adr/0016-precios-por-partes.md)) |
| Reglas de Reparto mezcladas con consultas | `api/src/modulos/reparto/interno/entregas.ts` | 1 | poco | Queda en aviso |
| Exportador que lee las tablas de Pedidos | `api/src/modulos/liquidaciones/interno/exportador.ts` | 0 | — | Dejarlo, en la línea base |

## Rarezas que se conservaron a propósito

Aparecieron al caracterizar las liquidaciones y los precios. Cambiarlas es una decisión del negocio, no de quien moderniza.

- El mes se corta en UTC. Lo entregado en Lima la última noche del mes, después de las 19:00, se paga el mes siguiente.
- La comisión se redondea pedido por pedido, siempre a favor del restaurante.
- Nunca se descuenta más de la mitad del pedido. Un comentario dice que lo pidió finanzas en 2023; nadie recuerda por qué.
