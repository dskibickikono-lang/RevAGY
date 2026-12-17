// ESLint (#102): na start tylko raport w CI (krok z continue-on-error), bez blokowania PR.
// Zakres: skrypty przeglądarki (public/assets/js), narzędzia (tools/), integracje Astro i moduły danych.
// Pliki .astro i .ts sprawdza `astro check` (tsconfig.json). Reguły: zalecany zestaw @eslint/js.
import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist/**', 'node_modules/**', '.astro/**', 'tools/scenes/**/*.html'] },
  js.configs.recommended,
  {
    files: ['public/assets/js/**/*.js', 'tools/scenes/**/*.js'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'script', globals: { ...globals.browser } },
  },
  {
    // Skrypty strony zostają w ES2018 (Safari 13; składnię AST sprawdza tools/test-formularz.cjs), więc nie mogą
    // użyć `catch {}` bez nazwy (ES2019). Nieużyta nazwa w `catch (_)` jest tu konieczna, nie jest błędem (#102).
    files: ['public/assets/js/**/*.js'],
    languageOptions: { ecmaVersion: 2018 },
    rules: { 'no-unused-vars': ['error', { caughtErrors: 'none' }] },
  },
  {
    files: ['tools/**/*.cjs', 'tools/tests/**/*.js'],
    // Narzędzia przekazują funkcje do page.evaluate() Playwrighta, więc znają też obiekty przeglądarki.
    languageOptions: { ecmaVersion: 2024, sourceType: 'commonjs', globals: { ...globals.node, ...globals.browser } },
  },
  {
    files: ['**/*.mjs', 'eslint.config.mjs'],
    languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals: { ...globals.node } },
  },
];
