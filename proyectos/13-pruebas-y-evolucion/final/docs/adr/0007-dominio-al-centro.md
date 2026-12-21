# 7. El dominio en el centro

Estado: Aceptado
Fecha: 2024-09

**Contexto.** Probar una regla de cancelación tardaba 40 segundos, porque necesitaba la base. Se escribían pocas pruebas.

**Decisión.** El dominio no conoce la base ni la web. Pide lo que necesita con un puerto.

**Alternativas.** Pruebas con una base en memoria. Descartado: se comporta distinto justo donde importa.

**Consecuencias.** Las reglas se prueban en milisegundos. A cambio, hay más archivos y hay que traducir entre las tablas y el modelo.

**Lo vigilan**

- Regla: `dominio-puro-migrado`
- Regla: `dominio-puro-pendiente`, en aviso. Cocina, Reparto y Pagos se quedan así mientras no duelan.
- Las capas dentro de cada módulo, en `eslint.config.js`.
