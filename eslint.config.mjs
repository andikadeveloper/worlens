import ts from 'typescript-eslint'
export default ts.config(
  {
    ignores: [
      '**/.next/**',
      '**/out/**',
      'test-results/**',
      'playwright-report/**',
      '**/next-env.d.ts',
      'packs/**',
    ],
  },
  ...ts.configs.recommended,
  { rules: { 'no-eval': 'error', 'no-implied-eval': 'error' } },
)
