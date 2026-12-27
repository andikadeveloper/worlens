import { ESLint } from 'eslint'
import { gzipSync } from 'node:zlib'
import { buildAtlas, buildHostedAtlas } from './build-atlas.mjs'
const globals = Object.fromEntries(
  'topojson d3 document window devicePixelRatio innerHeight cancelAnimationFrame requestAnimationFrame ResizeObserver Path2D history scrollY scrollTo location navigator fetch URL URLSearchParams AbortController AbortSignal setTimeout clearTimeout Response Blob DecompressionStream atob console TextDecoder'
    .split(' ')
    .map((k) => [k, 'readonly']),
)
const eslint = new ESLint({
  overrideConfig: {
    languageOptions: { globals, sourceType: 'script' },
    rules: {
      'no-undef': 'error',
      'no-redeclare': 'error',
    },
  },
})
for (const [mode, html] of Object.entries({
  portable: buildAtlas(),
  hosted: buildHostedAtlas(),
  preview: buildAtlas(gzipSync('[]'), true),
})) {
  const scripts = Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g))
  if (scripts.length !== 2) throw Error('Missing reader or vendor bundle')
  const results = await eslint.lintText(scripts[1][1], { filePath: 'reader-bundle.js' })
  if (results.some((r) => r.errorCount + r.warningCount)) {
    for (const r of results) for (const m of r.messages) console.error(mode, m.line, m.message)
    process.exitCode = 1
  }
}
