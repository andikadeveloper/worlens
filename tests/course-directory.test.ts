import test from 'node:test'
import assert from 'node:assert/strict'
import { directory } from '../scripts/publish-index.mjs'

test('30 crawlable bilingual course outlines lead to real lesson routes', async () => {
  const files = directory()
  const paths = [...files.keys()].filter((name) => name.startsWith('courses/'))
  assert.equal(paths.length, 30)
  const { courses, lessonKey } = await import('../packages/atlas/src/courses.ts')
  const { checkExtra, base } = await import('../scripts/check-pages.mjs')
  for (const c of courses) {
    const path = `courses/${c.id}/`,
      name = path + 'index.html',
      html = files.get(name)
    assert.ok(html, name)
    checkExtra(name, html)
    assert.ok(files.get('sitemap.xml').includes(`<loc>${base}${path}</loc>`))
    assert.ok(html.includes(`rel="canonical" href="${base}${path}"`))
    assert.ok(html.includes('schema.org/Course'))
    assert.ok(html.includes('lang="id"'))
    for (const language of ['en', 'id']) {
      assert.ok(html.includes(`href="../../?lang=${language}#course=${c.id}"`))
      for (const [index] of c.lessons.entries())
        assert.ok(html.includes(`href="../../?lang=${language}#lesson=${lessonKey(c, index)}"`))
    }
  }
  assert.throws(
    () => checkExtra('courses/secret/index.html', files.get(paths[0])),
    /Unexpected public path/,
  )
})
