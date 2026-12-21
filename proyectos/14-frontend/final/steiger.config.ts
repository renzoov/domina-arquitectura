import fsd from '@feature-sliced/steiger-plugin';
import { defineConfig } from 'steiger';

// #region steiger
export default defineConfig([
  ...fsd.configs.recommended,
  { files: ['./app-cliente/src/**'], rules: {
    // Avisa de una pieza que se usa en un solo lugar: quizá todavía no merece ser una pieza. En una app tan pequeña les pasa a casi todas.
    'fsd/insignificant-slice': 'off',
  } },
]);
// #endregion steiger
