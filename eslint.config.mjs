import ts from 'typescript-eslint'
export default ts.config(
  {
    ignores: [
      '.next/**',
      'out/**',
      'test-results/**',
      'playwright-report/**',
      'next-env.d.ts',
      'packs/**',
    ],
  },
  ...ts.configs.recommended,
  // Classic script fragments share a single closure. Check local variables here,
  // and all bindings (including cross-file references) on the assembled script.
  {
    files: ['atlas/*.js'],
    languageOptions: { sourceType: 'script' },
    rules: { '@typescript-eslint/no-unused-vars': ['error', { vars: 'local' }] },
  },
  { rules: { 'no-eval': 'error', 'no-implied-eval': 'error' } },
)
