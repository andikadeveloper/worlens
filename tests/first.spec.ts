import { openSection } from './open-section.ts'
import { test, expect } from '@playwright/test'
test('small phone navigation keeps the wordmark clear of search and Topics', async ({ page }) => {
  for (const lang of ['en', 'id']) {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto('/explore/?lang=' + lang)
    await page.locator('#leaders').waitFor()
    const gap = await page.locator('#brand').evaluate((brand) => {
      const text = document.createRange()
      text.selectNodeContents(brand.lastChild!)
      return (
        document.querySelector('#find')!.getBoundingClientRect().left -
        text.getBoundingClientRect().right
      )
    })
    expect(gap).toBeGreaterThanOrEqual(3)
    const topics = (await page.locator('#topics').boundingBox())!
    const header = (await page.locator('header').boundingBox())!
    expect(topics.y).toBeGreaterThanOrEqual(header.y + header.height)
    expect(topics.x + topics.width).toBeLessThanOrEqual(
      (await page.locator('#years').boundingBox())!.x,
    )
    await expect(page.locator('#language')).toBeInViewport({ ratio: 1 })
  }
})
test('The opening question reaches the answer and returns to the same prompt', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.clock.setFixedTime(new Date('2026-01-04T12:00Z'))
  await page.goto('/explore/?lang=id#daily')

  await expect(page.locator('#globe')).toBeInViewport({ ratio: 0.6, timeout: 1400 })
  await expect(page.locator('#askPopulation')).toBeInViewport({ ratio: 1, timeout: 1200 })
  await openSection(page, 'learn')
  await expect(page.locator('#featured')).toContainText('nikel')
  await page.click('#featured')
  await expect(page.locator('#storyPanel')).toContainText('2.600.000')
  await page.goBack()
  await expect(page.locator('#featured')).toBeFocused()
  await page.click('#language')
  await expect(page.locator('#featured')).toContainText('nickel')
  await page.click('#brand')
  await openSection(page, 'play')
  await page.click('#populationGame')
  await page.press('#askPopulation [data-guess=IND]', 'Enter')
  await expect(page.locator('#askPopulation')).toContainText('You got it')
  await expect(page.locator('#compareAnswer')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/topic=population.*country=IND.*vs=CHN/)
  await expect(page.locator('.pair').first()).toBeVisible()
  await page.click('#brand')
  await openSection(page, 'learn')
  await page.click('#askPower')
  await expect(page).toHaveURL(/topic=renewables/)
})
test('model links open with the same assumptions, not URL noise or invalid inputs', async ({
  page,
  browser,
}) => {
  for (const [topic, button, field, value, output, match] of [
    ['nickel', 'model', 'cover', '50', 'gapResult', '260,000'],
    ['oil', 'passages', 'speed', '10', 'detour', '30'],
    ['population', 'perPerson', 'populationChange', '10', 'newRatio', '9.09'],
    ['routes', 'hormuz', 'days', '3', 'outcome', '62.7'],
  ]) {
    await page.goto(
      topic === 'routes'
        ? '/explore/?noise=omit#home'
        : '/explore/?noise=omit#topic=' + topic + '&country=IDN&year=2025',
    )
    if (topic === 'routes') await openSection(page, 'learn')
    await page.click('#' + button)
    await page.fill('#' + field, value)
    await expect(page.locator('#shareModel')).toBeVisible({ timeout: 1500 })
    await page.click('#shareModel')
    const url = await page.inputValue('#modelLink')
    expect(url).not.toContain('noise')
    expect(url).toContain('lab=' + button)
    const other = await browser.newPage()
    await other.goto(url)
    await expect(other.locator('#' + field)).toHaveValue(value)
    await expect(other.locator('#' + output)).toContainText(match)
    await other.reload()
    await expect(other.locator('#' + field)).toHaveValue(value)
    await other.close()
    await page.fill('#' + field, '')
    await expect(page.locator('#modelLink')).toBeHidden()
    await page.click('#shareModel')
    await expect(page.locator('#modelLink')).toBeHidden()
    await page.click('#close')
  }
  await page.goto('/explore/#topic=nickel&year=2025&country=IDN&lab=model&loss=50&cover=150')
  await expect(page.locator('#model')).toBeVisible()
  await expect(page.locator('dialog')).toBeHidden()
})
test('standalone scenario codes work in a separate reader without the file path', async ({
  page,
  browser,
}) => {
  const { pathToFileURL } = await import('node:url')
  const file = pathToFileURL('out/explore/index.html').href
  await page.goto(file + '#home')
  await openSection(page, 'learn')
  await page.click('#hormuz')
  await page.fill('#days', '4')
  await page.click('#shareModel')
  const code = await page.inputValue('#modelLink')
  expect(code).toMatch(/^Atlas#topic=routes&/)
  expect(code).not.toContain('file:')
  const dest = await browser.newPage()
  await dest.goto(file)
  await dest.click('#restore')
  for (const invalid of [code.replace('&days=4', ''), code + '&days=1']) {
    await dest.fill('#viewcode', invalid)
    await dest.click('#apply')
    await expect(dest.locator('#status')).toContainText('Invalid view code.', { timeout: 1500 })
  }
  await dest.fill('#viewcode', code)
  await dest.click('#apply')
  await expect(dest.locator('#days')).toHaveValue('4')
  await dest.reload()
  await expect(dest.locator('#days')).toHaveValue('4', { timeout: 1500 })
  await dest.close()
})
test('shares the selected language without carrying query parameters', async ({ page }) => {
  await page.goto('/explore/?lang=id&noise=discard#topic=gdp&country=IDN&year=2024')
  await page.click('#viewActions > summary')
  await page.click('#shareview')
  const link = new URL(await page.inputValue('#shareurl'))
  expect(link.search).toBe('?lang=id')
  expect(link.hash).toContain('country=IDN')
})
test('the nickel scenario labels the estimate, including the baseline', async ({ page }) => {
  await page.goto('/explore/#topic=nickel&country=IDN&year=2025')
  await page.click('#model')
  await expect(page.locator('#content')).toContainText('2,600,000 tonnes (estimate)', {
    timeout: 1000,
  })
})
