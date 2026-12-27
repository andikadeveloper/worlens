import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'

const html = (mode: string) => readFileSync(`out/${mode}/index.html`, 'utf8')

test('the event and static preview roots do not serve the self-hosted bundle', async ({
  request,
}) => {
  for (const path of [
    '/hosted/',
    '/explore/..%2fhosted/index.html',
    '/public-extra/..%2fhosted/index.html',
  ]) {
    expect((await request.get(path)).status(), path).toBe(404)
  }
  expect((await request.get('/public-extra/read/nickel/')).status()).toBe(200)
})

test('only the self-hosted reader includes the on-demand database check', () => {
  expect(html('explore').includes('/api/live/v1/')).toBe(false)
  const hosted = 'out/hosted/index.html'
  expect(() => readFileSync(hosted)).not.toThrow()
  expect(html('hosted').includes('/api/live/v1/observations')).toBe(true)
})

for (const lang of ['en', 'id']) {
  test(`${lang}: verify a reported zero, reject mismatched data and retry without leaving the map`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    const requests: string[] = []
    const oil = JSON.parse(readFileSync('out/public-extra/api/v1/oil.json', 'utf8'))
    const { id, unit, source } = oil
    const value = oil.rows.AFG['2025']
    expect(value).toBe(0)
    const url = 'http://127.0.0.1:4173/'
    await page.route('**/*', async (route) => {
      const target = new URL(route.request().url())
      if (target.pathname === '/')
        return route.fulfill({ contentType: 'text/html', body: html('hosted') })
      requests.push(target.href)
      if (requests.length === 1) return route.fulfill({ status: 503, body: '' })
      const item = { country: 'AFG', year: '2025', value }
      if (requests.length === 2) item.country = 'IDN'
      if (requests.length === 4) item.value = oil.rows.IDN['2025']
      return route.fulfill({
        json: {
          version: 1,
          historical: true,
          topic: { id, unit, source },
          items: [item],
          hasMore: false,
          paused: false,
          overdue: false,
          checkFailed: false,
          checkedAt: '2026-01-01T10:00:00.000Z',
        },
      })
    })
    await page.goto(url + `?lang=${lang}#topic=oil&country=AFG&year=2025`)
    await page.locator('#utilities').click()
    const check = page.locator('#checkEdition'),
      result = page.locator('#editionResult')
    await expect(check).toBeVisible()
    expect(requests).toEqual([])
    for (let i = 0; i < 2; i++) {
      await check.press('Enter')
      await expect(result).toContainText(lang === 'id' ? 'tidak tersedia' : 'unavailable')
    }
    await check.press('Enter')
    await expect(result).toContainText(lang === 'id' ? 'sesuai' : 'matches')
    await expect(result).toContainText('AFG · 2025 · 0')
    expect(requests).toEqual(
      Array(3).fill(url + 'api/live/v1/observations?topic=oil&country=AFG&year=2025'),
    )
    await check.press('Enter')
    await expect(result).toContainText(lang === 'id' ? 'berbeda' : 'differs')
    await expect(result).toContainText(lang === 'id' ? '581,668493150685' : '581.668493150685')
    await page.keyboard.press('Escape')
    await expect(page.locator('#modal')).not.toBeVisible()
    await expect(page.locator('#period')).toHaveValue('2025')
  })
}
