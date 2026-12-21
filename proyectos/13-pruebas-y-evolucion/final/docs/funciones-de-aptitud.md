# El catálogo de funciones de aptitud

Cada una protege algo que le importa al negocio. Si no sabes qué protege una regla, no debería estar aquí.

| Atributo | Cómo se notaría que se perdió | Función de aptitud | Tipo | Dónde corre |
| --- | --- | --- | --- | --- |
| Cambiar Pagos sin tocar lo demás | Pedidos usa archivos internos de Pagos | `pnpm arq` · `solo-api-publica` | atómica, por evento | cada cambio |
| Probar las reglas sin base de datos | El dominio importa Drizzle | `pnpm arq` · `dominio-puro-migrado` | atómica, por evento | editor y cada cambio |
| Entender el sistema de un vistazo | El dibujo ya no se parece al código | `pnpm arq:dibujo` | atómica, por evento | cada cambio |
| Mover un módulo sin arrastrar a otros | Algo estable depende de algo que cambia | `pnpm arq:metricas` | atómica, por evento | cada cambio |
| Reemplazar precios sin cobrar de más | El nuevo y el viejo dan distinto | `pnpm test` · 5 000 pedidos al azar | atómica, por evento | cada cambio |
| Pedir rápido a la hora del almuerzo | Crear un pedido pasa de 300 ms | `pnpm test:integracion` · p95 | atómica, por evento | cada cambio |
| Que se pueda pedir, siempre | Nadie puede pagar, y ningún servidor se queja | `pnpm sintetico` | holística, continua | producción, cada 5 minutos |

**El hueco:** no hay ninguna que mire la carga real de un viernes. Hoy lo cubre una alerta sobre el p95 en producción.
