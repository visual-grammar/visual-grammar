import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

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
      'no-restricted-globals': ['error',
        { name: 'XMLHttpRequest', message: 'The site makes no request of its own.' },
        { name: 'WebSocket', message: 'The site makes no request of its own.' },
        { name: 'EventSource', message: 'The site makes no request of its own.' }],
      'no-restricted-properties': ['error',
        { object: 'document', property: 'cookie', message: 'The site keeps no cookie.' },
        { object: 'document', property: 'write', message: 'Build elements instead.' },
        { object: 'navigator', property: 'sendBeacon', message: 'The site sends nothing.' }],
    },
  },
  { files: ['src/sw.ts'], languageOptions: { parserOptions: { projectService: false, project: './tsconfig.sw.json' } } },
);
