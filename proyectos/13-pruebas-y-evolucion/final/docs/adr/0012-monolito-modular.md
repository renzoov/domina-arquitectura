# 12. Un monolito con módulos

Estado: Aceptado
Fecha: 2025-04

**Contexto.** Cuatro equipos tocaban las mismas carpetas. En un mes, 11 de 30 cambios chocaron con el de otro equipo.

**Decisión.** Un módulo por contexto del negocio, con una sola puerta: su `index.ts`. Se hablan con eventos, y solo Pedidos llama a otros.

**Alternativas.** Microservicios. Descartado: ningún equipo opera hoy más de un servicio.

**Consecuencias.** Cada equipo cambia lo suyo. A cambio, no se puede unir tablas de dos módulos en una consulta, y algunos datos están copiados.

**Lo vigilan**

- Regla: `solo-api-publica`
- Regla: `sin-ciclos`
- Regla: `los-demas-no-llaman`
- Regla: `quien-puede-llamar-a-quien`
