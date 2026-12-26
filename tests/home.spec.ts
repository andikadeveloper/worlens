import { test, expect } from '@playwright/test'
test('seven opening questions align with the dated globe and open the advertised pair', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  const pairs = [
    ['IND', 'CHN', /India.*China/, /India.*Tiongkok/],
    ['BRA', 'NGA', /Brazil.*Nigeria/, /Brasil.*Nigeria/],
    ['MEX', 'JPN', /Mexico.*Japan/, /Meksiko.*Jepang/],
    ['IDN', 'PAK', /Pakistan.*Indonesia/, /Pakistan.*Indonesia/],
    ['FRA', 'GBR', /France.*UK/, /Prancis.*Inggris Raya/],
    ['DEU', 'TUR', /Germany.*Türkiye/, /Jerman.*Turki/],
    ['CAN', 'ESP', /Canada.*Spain/, /Kanada.*Spanyol/],
  ] as const
  const seen = new Set<string>()
  for (const lang of ['en', 'id'])
    for (const [day, [country, vs, en, id]] of pairs.entries()) {
      await page.clock.setFixedTime(new Date(Date.UTC(2026, 0, 4 + day)))
      await page.goto('/explore/?lang=' + lang)
      const ask = page.locator('#askPopulation')
      await expect(ask).toBeVisible({ timeout: 2000 })
      const question = await ask.innerText()
      expect(seen.has(question)).toBe(false)
      seen.add(question)
      await expect(page.locator('#globe')).toBeInViewport({ ratio: 0.6, timeout: 1400 })
      expect(question).toMatch(lang === 'en' ? en : id)
      const path = await ask.getAttribute('data-view')
      const expected = { topic: 'population', country, vs, year: '2025' }
      expect(Object.fromEntries(new URLSearchParams(path!.slice(1)))).toEqual(expected)
      await ask.click()
      await expect(page.locator('.pair').first()).toBeVisible()
      const view = new URLSearchParams(new URL(page.url()).hash.slice(1))
      for (const [key, value] of Object.entries(expected)) expect(view.getAll(key)).toEqual([value])
    }
})
test('first screen opens Explore, Learn and Play and surprise returns to the same button', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/?lang=id')
  await expect(page.locator('#paths')).toHaveText(/Jelajahi.*Belajar.*Main/, { timeout: 1600 })
  for (const id of ['explore', 'learn', 'play', 'library']) {
    const button = page.locator('#' + id)
    await expect(button).toBeInViewport({ ratio: 1 })
    expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    await button.click()
    await expect(button).toHaveAttribute('aria-current', 'page')
  }
  await page.click('#explore')
  await page.click('#surprise')
  await expect(page).toHaveURL(/topic=.*country=/)
  await page.goBack()
  await expect(page.locator('#surprise')).toBeFocused()

  await page.click('#learn')
  await page.click('#study')
  await expect(page.locator('#studyPath')).toBeAttached()
})
test('an optional saved interest suggests a related pair and resumes the next question', async ({
  page,
}) => {
  await page.goto('/explore/')
  await page.click('#learn')
  await page.click('#study')
  await page.click('[data-interest=oil]')
  await page.click('[data-try=IDN]')
  await page.click('#saveStudy')
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await page.click('#library')
  await expect(page.locator('#resumePath')).toContainText('Oil production', { timeout: 1400 })
  await page.click('#resumePath')
  await expect(page.locator('#studyPath')).toContainText('2 / 3')
  await page.keyboard.press('Escape')
  await page.click('#suggestedPair')
  await expect(page).toHaveURL(/topic=oil.*country=DZA.*vs=NGA/)
  await page.click('#library')

  await page.click('#resetStudy')
  await page.keyboard.press('Escape')
  await expect(page.locator('#resumePath')).toHaveCount(0)
  await expect(page.locator('#suggestedPair')).toHaveCount(0)
})
test('last atlas view is available in this tab only and clears with activity', async ({ page }) => {
  await page.goto('/explore/#topic=oil&country=IDN&vs=MYS&year=2024')
  await page.click('#library')
  await expect(page.locator('#resumeView')).toContainText('2024', { timeout: 1500 })
  await page.click('#resumeView')
  await expect(page).toHaveURL(/topic=oil.*2024.*country=IDN.*vs=MYS/)
  await page.click('#brand')
  await page.click('#library')
  await page.click('#forget')
  await page.keyboard.press('Escape')
  await expect(page.locator('#resumeView')).toHaveCount(0)
  await page.click('#brand')
  await page.click('#askPopulation')
  await page.click('#brand')
  await page.click('#library')
  await page.reload()
  await expect(page.locator('#resumeView')).toHaveCount(0)
})
test('activity counters are off until enabled, only aggregate this tab and can be erased', async ({
  page,
}) => {
  await page.goto('/explore/?lang=en&private=noise')
  await page.click('#learn')
  await page.keyboard.press('Escape')
  await page.click('#library')
  await expect(page.locator('#countActivity')).toHaveAttribute('aria-pressed', 'false', {
    timeout: 1400,
  })
  await page.click('#countActivity')
  await page.click('#brand')
  await page.click('#learn')
  await page.keyboard.press('Escape')
  await page.click('#library')
  await expect(page.locator('#usage')).toContainText('Learn: 1')
  await expect(page.locator('#usage')).not.toContainText('noise')
  await page.click('#countActivity')
  await expect(page.locator('#usage')).not.toContainText('Learn: 1')
  await page.reload()
  await page.click('#library')
  await expect(page.locator('#countActivity')).toHaveAttribute('aria-pressed', 'false')
})
test('Learn links to stories, rankings, digest and classroom without duplicate shortcuts', async ({
  page,
}) => {
  await page.goto('/explore/')
  await page.click('#learn')
  await expect(page.locator('#stories')).toBeVisible({ timeout: 1500 })
  for (const id of ['stories', 'eras', 'classroom', 'studyWeek', 'play'])
    await expect(page.locator('#' + id)).toHaveCount(1)
  await page.click('#stories')
  await page.click('[data-story=china]')
  await expect(page.locator('#storyPanel')).toBeVisible()
  await page.click('#brand')
  await page.click('#learn')
  await page.click('#classroom')
  await expect(page.locator('#classDesk')).toBeVisible()
  await page.evaluate(() => (location.hash = 'story=income'))
  await expect(page.locator('#storyPanel')).toBeVisible()
  await expect(page.locator('body')).not.toHaveClass(/inClass/)
  await page.goBack()
  await expect(page.locator('#classDesk')).toBeVisible()
})
test('entering a lesson from playback removes the previous topic controls', async ({ page }) => {
  await page.goto('/explore/#topic=population&year=2021&time=2016')
  await expect(page.locator('#timePanel')).toBeVisible()
  await page.evaluate(() => (location.hash = 'lesson=v1.nickel-2025-IDN'))
  await expect(page.locator('#classQuestion')).toBeVisible()
  await expect(page.locator('#timePanel,#timeOpen')).toHaveCount(0, { timeout: 1200 })
  await expect(page.locator('body')).not.toHaveClass(/time-active/)
  await page.goBack()
  await expect(page.locator('#timePanel')).toBeVisible()
})
test('the opening globe faces the day’s pair, including across the Atlantic', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-01-10T12:00Z'))
  await page.goto('/explore/')
  await expect(page.locator('#askPopulation')).toContainText('Canada')
  expect(await page.evaluate(() => history.state.lon)).toBeLessThan(-10)
  await page.clock.setFixedTime(new Date('2026-01-11T12:00Z'))
  await page.goto('/explore/?lang=en')
  await expect(page.locator('#askPopulation')).toContainText('India')
  expect(await page.evaluate(() => history.state.lon)).toBeGreaterThan(70)
})
