# Los módulos, según el código

Se genera con `pnpm arq:dibujo`. No lo edites a mano.

```mermaid
flowchart LR
  cocina
  liquidaciones
  menu
  notificaciones
  pagos
  pedidos
  precios
  reparto
  liquidaciones --> pedidos
  pedidos --> menu
  pedidos --> pagos
  pedidos --> precios
```

Una flecha es una llamada directa. Los módulos sueltos se enteran por eventos, y eso aquí no se ve.
