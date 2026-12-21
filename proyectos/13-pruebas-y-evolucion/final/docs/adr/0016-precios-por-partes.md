# 16. Reemplazar el cálculo de precios por partes

Estado: Aceptado
Fecha: 2025-08

**Contexto.** El cálculo de precios cambia unas 12 veces al mes, y cada cambio cuesta dos horas de más. No tiene pruebas y nadie de quienes lo escribieron sigue aquí.

**Decisión.** Una función, `calcularPrecio()`, decide a quién preguntarle. Lo que el código nuevo ya cubre va al nuevo; todo lo demás, al viejo.

**Alternativas.** Reescribirlo entero y cambiarlo un día. Descartado: nadie puede escribir la lista completa de sus reglas.

**Consecuencias.** Cada paso se publica y se puede deshacer. A cambio, por un tiempo hay dos cálculos. Los combos son los últimos, y `/salud` dice cuántas veces se usa todavía el viejo.

**Fecha para terminar:** el primer trimestre de 2026. Si para entonces casi nadie usa combos, se le propone al negocio quitarlos.

**Lo vigilan**

- Regla: `el-viejo-solo-por-la-fachada`
- La prueba que compara los dos con 5 000 pedidos al azar.
