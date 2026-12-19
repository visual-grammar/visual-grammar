import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

/* what nothing the site runs may use */
const noRequest = { message: 'The site makes no request of its own.' };
const globals = [
  { name: 'XMLHttpRequest', ...noRequest },
  { name: 'WebSocket', ...noRequest },
  { name: 'EventSource', ...noRequest },
];
const properties = [
  { object: 'document', property: 'cookie', message: 'The site keeps no cookie.' },
  { object: 'document', property: 'write', message: 'Build elements instead.' },
  { object: 'navigator', property: 'sendBeacon', message: 'The site sends nothing.' },
];
/* the shell asks the network in one module, the worker in its own two (security.md SEC-037) */
const fetchOnly = 'Only src/shell/release.ts asks the network (security.md SEC-037).';
const ASKERS = ['src/shell/release.ts', 'src/sw.ts', 'src/sw-core.ts'];

export default defineConfig(
  { ignores: ['dist/', 'coverage/', 'node_modules/', 'playwright-report/', 'test-results/', 'src/**/topics-research/'] },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: { allowDefaultProject: ['eslint.config.js'] }, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      '@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
      'no-console': ['error', { allow: ['warn', 'error', 'log'] }],
      eqeqeq: 'error',
    },
  },
  {
    /* nothing the site runs may reach another host, keep choices beyond the four it names, or build markup from text */
    files: ['src/**/*.ts'],
    rules: {
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-restricted-globals': ['error', ...globals],
      'no-restricted-properties': ['error', ...properties],
    },
  },
  {
    files: ['src/**/*.ts'],
    ignores: ASKERS,
    rules: {
      'no-restricted-globals': ['error', ...globals, { name: 'fetch', message: fetchOnly }],
      'no-restricted-properties': ['error', ...properties,
        ...['window', 'self', 'globalThis'].map(object => ({ object, property: 'fetch', message: fetchOnly }))],
    },
  },
  { files: ['src/sw.ts'], languageOptions: { parserOptions: { projectService: false, project: './tsconfig.sw.json' } } },
);
