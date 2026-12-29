import { openSection } from './open-section.ts'
import { test, expect, type Page } from '@playwright/test'

async function fitHub(page: Page) {
  expect(
    await page.evaluate(() => {
      const targets = Array.from(
        document.querySelectorAll<HTMLElement>('#hub button, #hub summary'),
      )
      return targets
        .filter(
          (el) =>
            el.checkVisibility() &&
            (el.offsetHeight < 44 || el.offsetWidth < 44 || el.scrollWidth > el.clientWidth + 1),
        )
        .map((el) => el.id || el.textContent)
    }),
  ).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    page.viewportSize()!.width,
  )
}

for (const lang of ['en', 'id']) {
  for (const width of [320, 390, 1440])
    test(`${lang} ${width}px: Learn links the mapped story and resumes the next comparison after a keyboard answer`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: width === 320 ? 568 : 844 })
      await page.goto('/explore/?lang=' + lang + '#learn')
      const story = page.locator('#featured')
      await expect(story).toBeVisible()
      await expect(story.locator('svg path').last()).toHaveAttribute('d', /^M/, { timeout: 1000 })
      await expect(story).toContainText(lang === 'en' ? '3 steps' : '3 langkah')
      if (width < 940)
        expect((await story.boundingBox())!.y + (await story.boundingBox())!.height).toBeLessThan(
          (await page.locator('#streamPaths').boundingBox())!.y,
        )
      await fitHub(page)
      const activities = page.getByRole('region', {
        name: lang === 'en' ? 'Guided activities' : 'Kegiatan terpandu',
      })
      const path = activities.locator('#study')
      await expect(path).toBeVisible({ timeout: 1000 })
      await path.press('Enter')
      const interests = page.locator('[data-interest]')
      await expect(interests).toHaveCount(3)
      for (const option of await interests.all()) {
        const box = (await option.boundingBox())!
        expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
      }
      await page.locator('[data-interest=oil]').press('Enter')
      await expect(page.locator('#studyPath h3')).toHaveText(
        lang === 'en'
          ? 'Which country produced more oil?'
          : 'Negara mana yang memproduksi lebih banyak minyak?',
      )
      await page.locator('[data-try=IDN]').press('Enter')
      await expect(page.locator('#studyResult')).toBeFocused()
      const source = (await page.locator('#studyResult a').boundingBox())!
      expect(Math.min(source.width, source.height)).toBeGreaterThanOrEqual(44)
      await page.keyboard.press('Escape')
      await expect(path).toBeFocused()
      await expect(path).toContainText(
        lang === 'en' ? 'Oil production · 2 / 3' : 'Produksi minyak · 2 / 3',
      )
      await path.press('Enter')
      await expect(page.locator('#studyPath')).toContainText('2 / 3')
      await page.keyboard.press('Escape')
      await fitHub(page)
    })
}
for (const lang of ['en', 'id']) {
  for (const width of [320, 390, 1440])
    test(`${lang} ${width}px: My World separates a saved view from a passport stamp and tab-only progress`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: width === 320 ? 568 : 844 })
      const route = width === 320 ? '#topic=population&year=2025' : '#my-world'
      await page.goto('/explore/?lang=' + lang + route)
      if (width === 320) {
        await openSection(page, 'my-world', true)
        await expect(page.locator('#resumeView')).toBeVisible()
      }
      const count = page.locator('#hub h2').first()
      await expect(count).toHaveText(lang === 'en' ? 'Watchlist · 0' : 'Daftar pantauan · 0', {
        timeout: 1200,
      })
      const saved = page.getByRole('region', {
        name: lang === 'en' ? /Watchlist/ : /Daftar pantauan/,
      })
      await expect(saved.locator('[data-view]')).toHaveCount(0)
      const browse = saved.locator('#directory')
      await expect(browse).toHaveText(lang === 'en' ? 'Find a country →' : 'Cari negara →')
      if (width < 940) {
        const box = (await browse.boundingBox())!
        expect(box.y + box.height).toBeLessThan(
          (await page.locator('#streamPaths').boundingBox())!.y,
        )
      }
      const settings = page.getByRole('region', {
        name: lang === 'en' ? 'Progress settings' : 'Pengaturan kemajuan',
      })
      await expect(settings.locator('#saveStudy')).toBeVisible({ timeout: 1000 })
      await expect(settings.locator('#resetStudy')).toBeVisible()
      await expect(settings.locator('#passport, [data-view], #forget')).toHaveCount(0)
      await fitHub(page)
      if (width === 1440) {
        const counters = await page.locator('#countActivity').boundingBox()
        const progress = await page.locator('#studyProgress').boundingBox()
        expect(counters!.x + counters!.width).toBeLessThan(progress!.x)
      }
      await browse.press('Enter')
      await page.fill('#query', 'IDN')
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(/country=IDN.*profile=1/)
      await page.press('#watch', 'Enter')
      await page.press('#stampPlace', 'Enter')
      await openSection(page, 'my-world', true)
      await expect(count).toHaveText(lang === 'en' ? 'Watchlist · 1' : 'Daftar pantauan · 1')
      await expect(browse).toHaveCount(0)
      await expect(saved.locator('[data-view]')).toHaveCount(1)
      const stamps = page.locator('#passport progress')
      await expect(stamps).toHaveAttribute('value', '1')
      await expect(stamps).toHaveAttribute('max', '239')
      await page.press('#passport summary', 'Enter')
      await page.press('[data-remove]', 'Enter')
      await expect(page.locator('#restore')).toBeFocused()
      await expect(page.locator('#passport [data-view]')).toBeVisible()
      await expect(page.locator('#passport')).toContainText('Indonesia')
      const status = page.locator('#studyStorage')
      await expect(status).toContainText(lang === 'en' ? 'This tab only' : 'Hanya di tab ini')
      expect(await page.evaluate(() => localStorage.getItem('worlens.study.1'))).toBeNull()
      await page.press('#saveStudy', 'Enter')
      await expect(status).toContainText(
        lang === 'en' ? 'Saved in this browser' : 'Tersimpan di profil peramban',
      )
      await expect(page.locator('#saveStudy')).toBeFocused()
      await fitHub(page)
      await page.reload()
      await expect(stamps).toHaveAttribute('value', '1')
      await page.press('#resetStudy', 'Enter')
      await expect(stamps).toHaveAttribute('value', '0')
      await expect(page.locator('#resetStudy')).toBeFocused()
      await expect
        .poll(() => page.evaluate(() => localStorage.getItem('worlens.study.1')))
        .toBeNull()
    })
}

test('Learn: story sharing and sources remain easy to reach; classroom pairs topic with year on desktop', async ({
  page,
}) => {
  for (const lang of ['en', 'id']) {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto('/explore/?lang=' + lang + '#learn')
    await page.press('#featured', 'Enter')
    await page.press('#storyNext', 'Enter')
    await page.press('#storyChoice1', 'Enter')
    await expect(page.locator('#storyChoice1')).toHaveAttribute('aria-pressed', 'true')
    for (const selector of [
      '#storyLink summary',
      '#storyResult + nav button',
      '#storyPanel > small a',
    ]) {
      const target = page.locator(selector).first()
      await expect(target).toBeVisible()
      expect((await target.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    }
    const action = page.locator('#storyNext')
    expect(
      await action.evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
    ).toBeGreaterThanOrEqual(14)
    await page.goBack()
    await expect(page.locator('#featured')).toBeFocused()
    await page.press('#classroom', 'Enter')
    const code = page.locator('#classInput')
    await code.fill('Lesson#lesson=invalid')
    await page.press('#classOpen', 'Enter')
    const error = (await page.locator('#classInputError').boundingBox())!
    const field = (await code.boundingBox())!
    expect(error.y).toBeGreaterThanOrEqual(field.y + field.height)
    expect(error.y - (field.y + field.height)).toBeLessThanOrEqual(12)
    await page.goBack()
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.press('#classroom', 'Enter')
    const topic = page.locator('#classTopic')
    await expect(topic).toBeVisible()
    expect((await topic.boundingBox())!.y).toBe((await page.locator('#classYear').boundingBox())!.y)
    await page.press('#classStart', 'Enter')
    await page.press('#classReveal', 'Enter')
    await expect(page.locator('#classAnswer')).toContainText(
      lang === 'en' ? '2,600,000' : '2.600.000',
    )
  }
})
