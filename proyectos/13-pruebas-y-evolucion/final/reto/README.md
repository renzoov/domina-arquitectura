# El reto: un sistema de verdad

Copia esta carpeta a un sistema que conozcas. Puede ser del trabajo, tuyo o de código abierto. Reserva unas cuatro tardes.

1. **Dibuja.** Completa `c4.dsl` con el contexto y los contenedores. Muéstraselo a alguien ajeno, y anota dónde pregunta.
2. **Mide.** Genera el grafo y compáralo con tu dibujo:
   `npx depcruise src --config dependency-cruiser.cjs --output-type mermaid --collapse "^src/[^/]+" > dependencias.mmd`
   Lo que vale es la lista de diferencias. Escríbela en `diferencias.md`.
3. **Decide.** Escribe tres ADR a partir de `adr/plantilla.md`: la arquitectura actual, el dolor principal y el siguiente paso.
4. **Vigila.** Tres reglas en `dependency-cruiser.cjs`, en aviso. Rompe cada una a propósito, para ver que falla.

`arquitectura.yml` las ejecuta en GitHub Actions. Si ya hay violaciones, crea la línea base y bloquea solo lo nuevo:
`npx depcruise src --config dependency-cruiser.cjs --output-type baseline > .dependency-cruiser-known-violations.json`

Si trabajas en Java o en C#, las mismas reglas se escriben con ArchUnit o NetArchTest.
