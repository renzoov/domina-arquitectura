import boundaries from 'eslint-plugin-boundaries';
import tseslint from 'typescript-eslint';

// Las capas DENTRO de un módulo: el editor las subraya mientras escribes.
// Lo que pasa ENTRE módulos lo cuida .dependency-cruiser.cjs. Cada regla vive en un solo lugar.
// #region capas
const capa = (type) => ({ type, pattern: `api/src/modulos/*/interno/${type}`, capture: ['modulo'] });
const delMismoModulo = (types) => ({ to: { element: { types, captured: { modulo: '{{ from.element.captured.modulo }}' } } } });

export default [{
  files: ['api/src/**/*.ts'],
  languageOptions: { parser: tseslint.parser },
  plugins: { boundaries },
  settings: {
    'import/resolver': { typescript: { project: 'api/tsconfig.json' } },
    'boundaries/elements': [capa('dominio'), capa('funcionalidades'), capa('infraestructura')],
  },
  rules: {
    'boundaries/dependencies': ['error', {
      default: 'disallow',                       // lo que no está escrito, no se puede
      policies: [
        { from: { element: { type: 'funcionalidades' } }, allow: delMismoModulo(['dominio', 'infraestructura']) },
        { from: { element: { type: 'infraestructura' } }, allow: delMismoModulo(['dominio']) },
      ],
      message: 'ADR-0007 · {{ from.element.types.[0] }} no puede importar {{ to.element.types.[0] }}',
    }],
  },
}];
// #endregion capas
