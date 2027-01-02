import { expect, test } from '@playwright/test'
import { cases } from '../packages/atlas/src/briefing-data.ts'
import { emptyProfile } from '../packages/atlas/src/feed-profile.ts'

test('the history pick does not repeat a recommended course', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-23T09:00:00Z'))
  await page.goto('/feed/?lang=en#start')
  const home = page.locator('[data-dashboard]')
  await expect(home.locator('[data-course-tile]')).toHaveCount(3)
  const links = await home
    .locator('a[href^="#course="]')
    .evaluateAll((items) => items.map((item) => item.getAttribute('href')))
  expect(new Set(links).size).toBe(5)
})

for (const lang of ['en', 'id']) {
  const en = lang === 'en'
  test(`Home has one start action and offers the outline when resuming (${lang})`, async ({
    page,
  }) => {
    await page.goto(`/feed/?lang=${lang}`)
    const home = page.locator('[data-dashboard]')
    const hero = home.locator('.courseHero')
    const lead = hero.locator('[data-course-lead]')
    await expect(lead).toHaveAccessibleName(en ? 'Start learning' : 'Mulai belajar')
    await expect(hero.getByRole('link')).toHaveCount(1)
    await expect(
      home.locator('.courseShortcuts, nav, [href="#practice"], [href="#daily"]'),
    ).toHaveCount(0)
    await lead.press('Enter')
    await page.locator('[data-syllabus] a[href="#lesson=foundations.straits"]').press('Enter')
    await expect(page.locator('[data-strait]')).toBeVisible()
    await page.locator('#stream-start').click()
    await expect(lead).toHaveAttribute('href', '#lesson=foundations.straits')
    await expect(hero.getByRole('link', { name: en ? 'Outline' : 'Silabus' })).toHaveAttribute(
      'href',
      '#course=foundations',
    )
  })

  test(`Home opens the displayed headline across UTC midnight (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.clock.setFixedTime(new Date('2026-12-21T23:59:58Z'))
    await page.goto(`/feed/?lang=${lang}#start`)
    const news = page.locator('[data-dashboard] a[href="#news"]')
    const coal = en ? 'Indonesia held back coal ships' : 'Indonesia menahan ekspor batu bara'
    await expect(news).toContainText(coal)
    await page.clock.setFixedTime(new Date('2026-12-22T00:00:02Z'))
    if (!en) {
      await page.evaluate(() => {
        window.dispatchEvent(new Event('pageshow'))
        document.dispatchEvent(new Event('visibilitychange'))
      })
    }
    await expect(news).toContainText(coal)
    if (en) await news.click()
    else await news.press('Enter')
    await expect(page).toHaveURL(/#news$/)
    const article = page.locator('.briefing article')
    await expect(article.locator('h2')).toHaveText(coal)
    await expect(article).toContainText(en ? 'From the archive' : 'Dari arsip')
    await page.goBack()
    await expect(news).toBeFocused()
    await expect(news).toContainText('Chad')
    await page.goForward()
    await expect(article.locator('h2')).toHaveText(coal)
    await page.reload()
    await expect(article.locator('h2')).toContainText('Chad')
    await expect(article).toContainText('2026-12-22 UTC')
  })

  for (const hidden of [false, true]) {
    test(`Home groups the news story, reading list and visual stories (${lang}, hidden: ${hidden})`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 320, height: 568 })
      await page.clock.setFixedTime(new Date('2026-12-21T09:00:00Z'))
      if (hidden) {
        await page.addInitScript(
          (p) => localStorage.setItem('worlens.feed.copy.1', JSON.stringify(p)),
          {
            ...emptyProfile(),
            hidden: cases.map((c) => c.story),
          },
        )
      }
      await page.goto(`/feed/?lang=${lang}#start`)
      const home = page.locator('[data-dashboard]')
      const news = home.locator('a[href="#news"]')
      await expect(news).toBeVisible()
      const daily = home.getByRole('article', { name: en ? /News/ : /Berita/ })
      await expect(daily.locator('a[href="#news"]')).toBeVisible()
      await expect(daily.locator('[data-open-stories][href="#feed"]')).toHaveAccessibleName(
        en ? 'Visual stories' : 'Cerita visual',
      )
      const list = daily.locator('a[href="#brief"]')
      await expect(list).toBeVisible()
      const title = en ? 'Indonesia held back coal ships' : 'Indonesia menahan ekspor batu bara'
      if (hidden) {
        await expect(home).not.toContainText(title)
      } else {
        await expect(news).toContainText(title)
        await expect(daily).toContainText(en ? 'January 2022' : 'Januari 2022')
      }
      await news.press('Enter')
      const archive = page.locator('.briefing')
      if (hidden) {
        await expect(archive).toContainText(
          en ? 'All cases are hidden' : 'Semua kisah disembunyikan',
        )
        const recovery = archive.locator('a[href="#you"]')
        await recovery.press('Enter')
        await expect(page.locator('[data-preferences]')).toBeVisible()
        await page.goBack()
        await expect(recovery).toBeFocused({ timeout: 1500 })
      } else await expect(archive.locator('article h2')).toHaveText(title)
      await page.goBack()
      await expect(news).toBeFocused()
      await list.click()
      await expect(page.locator('[data-brief]')).toBeVisible()
    })
  }
}
