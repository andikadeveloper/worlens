import { expect, test } from '@playwright/test'

for (const lang of ['en', 'id']) {
  const en = lang === 'en'
  test(`Learn puts courses and Practice within reach on a small phone (${lang})`, async ({
    browser,
  }) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 568 }, hasTouch: true })
    await page.goto(`/feed/?lang=${lang}#browse`)
    const shelf = page.locator('.learningShelf')
    const courses = shelf.locator('.courseCatalogLink[href="#courses"]')
    const featured = shelf.locator('[href="#course=foundations"]')
    const practice = shelf.locator('[href="#practice"]')
    await expect(courses).toContainText(en ? 'All courses' : 'Semua kursus')
    await expect(featured).toContainText(en ? 'Geopolitics Foundations' : 'Dasar Geopolitik')
    await expect(practice).toContainText(en ? 'Daily quiz' : 'Kuis harian')
    await expect(practice).toContainText(en ? 'flashcards' : 'kartu belajar')
    for (const link of [courses, featured, practice]) {
      await expect(link).toBeInViewport({ ratio: 1 })
      const box = (await link.boundingBox())!
      expect(box.width).toBeGreaterThanOrEqual(44)
      expect(box.height).toBeGreaterThanOrEqual(44)
    }
    const tools = ['#curriculum', '#play', '#simulation', '#progress']
    for (const href of tools) await expect(shelf.locator(`[href="${href}"]`)).toHaveCount(0)
    await practice.tap()
    await expect(page.locator('[data-course-daily]')).toBeVisible()
    await expect(page.locator('[data-course-cards]')).toBeVisible()
    for (const href of tools) await expect(page.locator(`#stream [href="${href}"]`)).toBeVisible()
    await page.goBack()
    await expect(practice).toBeFocused()
    await featured.tap()
    await expect(page.locator('[data-syllabus]')).toBeVisible()
    await page.goBack()
    await courses.tap()
    await expect(page.locator('[data-course-search]')).toBeVisible()
    await page.close()
  })

  test(`Learn updates reviews at midnight and on resume without disturbing search (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.clock.install({ time: new Date('2027-01-02T23:59:00Z') })
    await page.clock.pauseAt(new Date('2027-01-02T23:59:58Z'))
    await page.goto(`/feed/?lang=${lang}#lesson=china.coal`)
    await page.locator('[data-question] button').first().press('Enter')
    await page.locator('#stream-browse').press('Enter')
    const practice = page.locator('.learningShelf [href="#practice"]')
    await expect(practice).toContainText(en ? '1 due' : '1 perlu diulas')
    await expect(practice).toBeInViewport({ ratio: 1 })
    await practice.press('Enter')
    await page.locator('[data-flip-card]').press('Enter')
    await page.locator('[data-card-known]').press('Enter')
    await page.goBack()
    await expect(practice).toBeFocused()
    await expect(practice).not.toContainText(/\d/)

    const search = page.locator('[data-search-stories]')
    await search.fill('IDN')
    const field = await search.elementHandle()
    const due = en ? '1 due' : '1 perlu diulas'
    await page.clock.runFor(2100)
    await expect(practice).toContainText(due)
    await page.clock.setSystemTime(new Date('2027-01-02T12:00:00Z'))
    await page.evaluate(() => window.dispatchEvent(new Event('pageshow')))
    await expect(practice).not.toContainText(/\d/)
    await page.clock.setSystemTime(new Date('2027-01-03T03:00:00Z'))
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
    await expect(practice).toContainText(due)
    expect(await field.evaluate((el) => el === document.activeElement)).toBe(true)
    await expect(search).toHaveValue('IDN')
    await practice.press('Enter')
    await expect(page.locator('[data-course-cards]')).toContainText(due)
    expect(await page.evaluate(() => localStorage.getItem('worlens.courses.1'))).toBeNull()
  })

  test(`Learn restores a result below the search bar after resize (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto(`/feed/?lang=${lang}#browse`)
    const ui = page.locator('#stream')
    await ui.locator('[data-browse-filter]').selectOption('topics:resources')
    const result = ui.locator('[data-results] [href="#read=argentina-lithium"]')
    await page.evaluate(() => document.fonts.ready)
    await result.evaluate((a) => {
      a.scrollIntoView({ block: 'center' })
      a.focus({ preventScroll: true })
    })
    await page.keyboard.press('Enter')
    await expect(ui.locator('[data-card]')).toBeVisible()
    await page.setViewportSize({ width: 1440, height: 920 })
    await page.goBack()
    await expect(result).toBeFocused()
    const bar = (await ui.getByRole('status').boundingBox())!
    const link = (await result.boundingBox())!
    expect(link.y).toBeGreaterThanOrEqual(bar.y + bar.height)
    expect(
      await result.evaluate((a) => {
        const b = a.getBoundingClientRect()
        return a.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2))
      }),
    ).toBe(true)
  })

  test(`Learn keeps active search feedback visible and returns to a result (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(`/feed/?lang=${lang}#browse`)
    const ui = page.locator('#stream')
    const search = ui.locator('[data-search-stories]')
    const filter = ui.locator('[data-browse-filter]')
    const status = ui.getByRole('status')
    await search.fill('IDN')
    await search.press('Tab')
    await expect(filter).toBeFocused()
    await filter.selectOption('topics:resources')
    await page.keyboard.press('Tab')
    const result = ui.locator('[data-results] a').first()
    await expect(result).toBeFocused()
    await expect(result).toHaveAttribute('href', /^#read=/)
    await page.keyboard.press('Enter')
    await expect(ui.locator('[data-card]')).toBeVisible()
    await page.goBack()
    await expect(result).toBeFocused()
    await expect(search).toHaveValue('IDN')
    await expect(filter).toHaveValue('topics:resources')
    await search.fill('')
    await ui.evaluate((el) => el.scrollTo(0, 480))
    await expect(status).toContainText(en ? 'Stories:' : 'Cerita:')
    await expect(status).toBeInViewport({ ratio: 1 })
    await expect(search).toBeInViewport({ ratio: 1 })
    await expect(filter).toBeInViewport({ ratio: 1 })
    await search.fill('zzzznomatch')
    await expect(status).toContainText(en ? 'No matches' : 'Tidak ada hasil')
    await expect(status).toBeInViewport({ ratio: 1 })
  })
}
