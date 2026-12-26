import { test, expect } from '@playwright/test'

test('country proof distinguishes local EIA series from the world aggregate', async ({ page }) => {
  await page.goto('/explore/#topic=oil')
  await page.click('[data-explain=volume][data-place=WORLD]')
  await page.click('.proof summary')
  await expect(page.locator('.proof .muted')).toContainText('World aggregate')
  await page.click('#close')
  await page.click('#story')
  await page.click('[data-explain=volume][data-place=IDN]')
  await page.click('.proof summary')
  const note = await page.locator('.proof .muted').innerText()
  expect(note).toContain('EIA · International Energy Statistics · Indonesia · 2020–25')
  expect(note).not.toContain('World aggregate')
})

test('Yemen fuel calculation keeps the two litre bounds distinct', async ({ page }) => {
  await page.goto('/explore/#topic=oil&country=YEM&year=2025')
  await page.click('[data-explain=volume][data-place=YEM]')
  await page.click('.proof summary')
  expect(await page.locator('#conversion b').innerText()).toContain('1.08–1.14 million litres')
})

test('saved views reject blank fields and require year and measure', async ({ page }) => {
  await page.goto('/explore/#topic=oil')
  await page.click('#viewActions > summary')
  await page.click('#restore')
  for (const code of [
    'Atlas#topic=oil&year=&measure=output',
    'Atlas#topic=&year=2025&measure=output',
    'Atlas#topic=oil&year=2025&measure=',
    'Oil#measure=output',
    'Oil#year=2025',
  ]) {
    await page.fill('#viewcode', code)
    await page.click('#apply')
    expect(await page.locator('#status').textContent(), code).toBe('Invalid view code.')
    await expect(page.locator('#viewcode')).toBeVisible()
  }
  // Encoded parameter names still denote year and measure after parsing.
  await page.fill('#viewcode', 'Oil#%79ear=2023&%6Deasure=output&country=IDN')
  await page.click('#apply')
  await expect(page.locator('#year2023')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#reader')).toContainText('Indonesia')
})

test('globe Home returns to the same passage as recenter', async ({ page }) => {
  await page.goto('/explore/#topic=routes&route=malacca')
  await expect(page.locator('#passage')).toHaveValue('malacca')
  const globe = page.locator('#globe')
  const image = () => globe.evaluate((el: HTMLCanvasElement) => el.toDataURL())
  await page.click('#reset')
  const centered = await image()
  await globe.press('ArrowRight')
  await globe.press('+')
  expect((await image()) === centered).toBe(false)
  await globe.press('Home')
  expect((await image()) === centered).toBe(true)
})

for (const width of [320, 390, 1440]) {
  test.describe(`Topic atlas ${width}`, () => {
    test.use({
      viewport: { width, height: width === 320 ? 568 : width === 390 ? 844 : 900 },
      hasTouch: width < 600,
    })
    test('passage and camera return together', async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      const activate = async (s: string) =>
        width < 600 ? page.locator(s).tap() : page.locator(s).click()
      const camera = () =>
        page.evaluate(() => [history.state.lon, history.state.lat, history.state.zoom])
      await page.goto('/explore/#topic=routes&route=malacca')
      await expect(page.locator('#passage')).toHaveValue('malacca')
      const first = await camera()
      await activate('#find')
      await page.fill('#query', 'AND')
      await activate('#pick-AND')
      await expect(page.locator('#passage')).toHaveCount(0)
      await activate('#back')
      await expect(page.locator('#passage')).toHaveValue('malacca')
      expect(await camera()).toEqual(first)
      await activate('#find')
      await page.fill('#query', 'IDN')
      await activate('#pick-IDN')
      await expect(page.locator('#passage')).toHaveValue('malacca')
      await expect(page.locator('#passage option[value=hormuz]')).toHaveCount(0)
      await activate('[data-route=sunda]')
      await page.reload()
      await expect(page.locator('#passage')).toHaveValue('sunda')
      expect(await camera()).toEqual([105.84, -5.94, 1.35])
      expect(errors).toEqual([])
    })
    test('Back restores the open passage and coastal link focus', async ({ page }) => {
      await page.goto('/explore/#topic=routes&route=malacca')
      const details = page.locator('#reader details').filter({ hasText: 'Who uses it?' })
      await details.locator('summary').click()
      const links = await details
        .locator('[data-id]')
        .evaluateAll((buttons) => buttons.map((el) => el.id))
      expect(links).not.toContain('')
      expect(new Set(links).size).toBe(links.length)
      const coast = details.locator('[data-id=IDN]')
      if (width < 600) await coast.tap()
      else await coast.click()
      await page.locator('[data-route=sunda]').click()
      await expect(page.locator('#passage')).toHaveValue('sunda')
      await page.locator('#back').click()
      await expect(page.locator('#passage')).toHaveValue('malacca')
      expect(
        await page.evaluate(() => [history.state.lon, history.state.lat, history.state.zoom]),
      ).toEqual([100.6, 3.1, 1.35])
      expect(await details.evaluate((el: HTMLDetailsElement) => el.open)).toBe(true)
      await expect(coast).toBeFocused()
      await expect(coast).toBeInViewport()
    })
    test('demo, profile and topic selection', async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      await page.goto('/explore/#topic=oil')
      await expect(page.locator('#story')).toBeVisible()
      await page.click('#topics')
      await page.click('#directory')
      await page.fill('#query', 'IDN')
      await expect(page.locator('#pick-IDN .bar')).toHaveCount(0)
      await page.click('#pick-IDN')
      await expect(page.locator('#reader')).toContainText('Indonesia')
      await page.click('#resume')
      await expect(page.locator('#reader')).toContainText('581,668')
      await page.click('#topics')
      await page.fill('#query', 'earthquakes')
      await page.click('#content [data-topic=earthquakes]')
      await expect(page.locator('#reader')).toContainText('Tanimbar')
      await expect(page.locator('#reporting')).toHaveCount(0)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      expect(errors).toEqual([])
    })
  })
}
