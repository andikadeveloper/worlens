import { test, expect } from '@playwright/test'
import { cards } from '../packages/atlas/src/feed-catalog.ts'
import { emptyProfile } from '../packages/atlas/src/feed-profile.ts'
import { rankFeed } from '../packages/domain/src/feed-rank.ts'

for (const lang of ['en', 'id']) {
  test(`Population picks name both country pairs and omit practice (${lang})`, async ({ page }) => {
    const day = '2026-12-27'
    const ids = ['india-china-population', 'japan-nigeria-growth']
    const global = {
      ...emptyProfile(),
      hidden: cards.filter((c) => !ids.includes(c.id)).map((c) => c.id),
    }
    const personal = { ...global, countries: ['NGA'] }
    expect(rankFeed(cards, global, [], day).map((c) => c.id)).toEqual(ids)
    expect(rankFeed(cards, personal, [], day).map((c) => c.id)).toEqual([ids[1], ids[0]])
    await page.setViewportSize({ width: 320, height: 568 })
    await page.clock.setFixedTime(new Date(`${day}T06:00:00Z`))
    await page.addInitScript(
      (p) => localStorage.setItem('worlens.feed.copy.1', JSON.stringify(p)),
      personal,
    )
    await page.goto(`/feed/?lang=${lang}#you`)
    const start = page.locator('[data-compare-picks]')
    const panel = page.locator('[data-pilot]')
    await start.press('Enter')
    await expect(panel.locator('button')).toHaveCount(3, { timeout: 1500 })
    const preferred = panel.getByRole('button', {
      name: lang === 'en' ? /Japan or Nigeria/ : /Jepang atau Nigeria/,
    })
    const baseline = panel.getByRole('button', {
      name: lang === 'en' ? /India or China/ : /India atau Tiongkok/,
    })
    await expect(preferred).toBeVisible()
    await expect(baseline).toBeVisible()
    await preferred.press('Enter')
    const verdict = panel.locator('[data-verdict]')
    await expect(verdict).toHaveText(lang === 'en' ? 'Your preferences' : 'Preferensimu')
    await start.press('Enter')
    await start.press('Enter')
    await baseline.press('Enter')
    await expect(verdict).toHaveText(lang === 'en' ? 'Global mix' : 'Seluruh dunia')
    await page.locator('#stream-start').press('Enter')
    await page.locator('[data-open-stories]').press('Enter')
    await expect(page.locator('[data-card]')).toHaveAttribute('data-card', ids[1])
    await expect(page.locator('[data-card]')).toHaveAttribute('data-position', '0')
    await page.goto(`/feed/?lang=${lang}#practice`)
    await expect(page.locator('[href="#practice=field-population-eth-jpn-2025"]')).toContainText(
      lang === 'en' ? /Ethiopia or Japan/ : /Etiopia atau Jepang/,
    )
    await expect(page.locator('[href="#practice=field-population-pak-bra-2025"]')).toContainText(
      lang === 'en' ? /Pakistan or Brazil/ : /Pakistan atau Brasil/,
    )
  })
}

const pool = ['indonesia-nickel', 'indonesia-coal-exports', 'hormuz-week', 'kenya-phones']
for (const [width, height] of [
  [320, 568],
  [390, 844],
  [1440, 920],
]) {
  test(`voluntary comparison stays local and leaves the feed alone at ${width}`, async ({
    browser,
  }) => {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: true })
    const raw = JSON.stringify({
      ...emptyProfile(),
      topics: ['trade'],
      hidden: cards.filter((c) => !pool.includes(c.id)).map((c) => c.id),
    })
    await page.addInitScript((value) => localStorage.setItem('worlens.feed.copy.1', value), raw)
    await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
    for (const lang of ['en', 'id']) {
      await page.goto(`/feed/?lang=${lang}#you`)
      const start = page.locator('[data-compare-picks]'),
        panel = page.locator('[data-pilot]')
      await expect(start).toHaveAttribute('aria-expanded', 'false', { timeout: 1500 })
      const snapshot = () =>
        page.evaluate(() =>
          JSON.stringify([localStorage, sessionStorage, history.state, location.href]),
        )
      const before = await snapshot(),
        requests: string[] = []
      const record = (r: { url(): string }) => requests.push(r.url())
      page.on('request', record)
      await start.tap()
      const personalized = panel.getByRole('button', { name: /Hormuz/ }),
        global = panel.getByRole('button', { name: /nickel|nikel/ })
      await expect(panel.locator('button').first()).toBeInViewport({ ratio: 1, timeout: 1500 })
      await expect(personalized).toBeVisible()
      await expect(global).toBeVisible()
      await expect(panel).not.toContainText(/Indonesia|indonesia-nickel/)
      await expect(panel.locator('a')).toHaveCount(0)
      expect(
        await panel.evaluate(
          (el) =>
            el.scrollWidth <= el.clientWidth &&
            [...el.querySelectorAll('button')].every(
              (b) => b.offsetHeight >= 44 && b.offsetWidth >= 44,
            ),
        ),
      ).toBe(true)
      await personalized.tap()
      const result = panel.locator('[data-verdict]')
      await expect(result).toHaveText(lang === 'en' ? 'Your preferences' : 'Preferensimu')
      await expect(result).toBeFocused()
      await start.press('Enter')
      await expect(panel).toBeEmpty()
      await start.press('Enter')
      await global.press('Enter')
      await expect(result).toHaveText(lang === 'en' ? 'Global mix' : 'Seluruh dunia')
      await start.tap()
      await start.tap()
      await panel
        .getByRole('button', { name: lang === 'en' ? 'No preference' : 'Tidak ada pilihan' })
        .tap()
      await expect(result).toHaveText(lang === 'en' ? 'No preference' : 'Tidak ada pilihan')
      await start.tap()
      await expect(panel).toBeEmpty()
      await expect(start).toBeFocused()
      expect(await snapshot()).toBe(before)
      expect(requests).toEqual([])
      page.off('request', record)
      await page.locator('#stream-start').tap()
      await page.locator('[data-open-stories]').tap()
      await expect(page.locator('[data-card]')).toHaveAttribute('data-card', 'hormuz-week')
      await expect(page.locator('[data-card]')).toHaveAttribute('data-position', '0')
    }
    await page.close()
  })
}

test('no preferences and single eligible cards do not produce a false comparison', async ({
  page,
}) => {
  const start = page.locator('[data-compare-picks]'),
    panel = page.locator('[data-pilot]')
  await page.goto('/feed/?lang=en#you')
  await expect(start).toBeVisible({ timeout: 1500 })
  await start.click()
  await expect(panel).toContainText('No different picks')
  await expect(panel.locator('button')).toHaveCount(0)
  await page.evaluate(
    (value) => localStorage.setItem('worlens.feed.copy.1', value),
    JSON.stringify({
      ...emptyProfile(),
      countries: ['IDN'],
      hidden: cards.filter((c) => c.id !== 'indonesia-nickel').map((c) => c.id),
    }),
  )
  await page.reload()
  await start.click()
  await expect(panel).toContainText('No different picks')
  await expect(panel.locator('button')).toHaveCount(0)
})
