import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/{unit,dom,site,repo}/**/*.test.ts'],
    globalSetup: ['tests/setup/build.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts', 'tools/**/*.ts'],
      reporter: ['text', 'html'],
      reportsDirectory: 'coverage',
      /* The floor, under which the run fails: each figure of the full run of
         2026-12-12 (94.96, 94.81, 96.01, 94.07), rounded down. Raised when
         coverage rises; never lowered to let a change in (0.37). */
      thresholds: { statements: 94, branches: 94, functions: 96, lines: 94 },
    },
  },
});
