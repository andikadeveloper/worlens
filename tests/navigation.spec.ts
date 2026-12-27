import { test, expect } from '@playwright/test'
test('Explore prioritizes the globe, with one accessible question and phone utilities', async ({
  page,
}) => {
  for (const width of [390, 320, 1440]) {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 844 })
    await page.goto('/explore/?lang=id')
    await page.waitForSelector('#askPopulation')
    const globe = (await page.locator('#globe').boundingBox())!
    if (width < 800) {
      const question = (await page.locator('#askPopulation').boundingBox())!
      expect(question.y).toBeGreaterThan(globe.y + globe.height)
      expect(question.y + question.height).toBeLessThanOrEqual(
        (await page.locator('#paths').boundingBox())!.y,
      )
    } else expect(globe.width).toBeGreaterThanOrEqual(480)
    await page.click('#utilities')
    await expect(page.locator('#about')).toBeVisible({ timeout: 700 })
    await page.keyboard.press('Escape')
    await page.click('#library')
    // XP is on paper here, not on the desktop navigation's night surface.
    await expect(page.locator('#playStats')).toHaveCSS('color', 'rgb(0, 103, 86)')
    await expect(page.locator('#library')).toHaveCSS(
      'color',
      width > 940 ? 'rgb(167, 243, 229)' : 'rgb(0, 103, 86)',
    )
  }
})
test('holding Enter on the globe opens the finder without choosing its first result', async ({
  page,
}) => {
  await page.goto('/explore/?lang=en#topic=population')
  await page.focus('#globe')
  const url = page.url()
  await page.keyboard.down('Enter')
  const query = page.locator('#query')
  await expect(query).toBeFocused()
  await expect(page.locator('#content [data-id]').first()).toBeVisible()
  await page.keyboard.down('Enter')
  await page.keyboard.up('Enter')
  expect(page.url()).toBe(url)
  await expect(query).toBeFocused()
  await query.fill('IDN')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/country=IDN/)
})

test('country stays in Explore across sections, history and language changes', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/#topic=nickel&year=2024&country=IDN')
  await expect(page.locator('#watch')).toBeVisible()
  await expect(page.locator('#paths button')).toHaveText(['Explore', 'Learn', 'Play', 'My World'], {
    timeout: 1200,
  })
  const nickel = page.url()
  await page.press('#learn', 'Enter')
  await expect(page.locator('#hub h1')).toBeFocused()
  await expect(page.locator('dialog[open]')).toHaveCount(0)
  await page.click('#language')
  await expect(page.locator('#paths button')).toHaveText(['Jelajahi', 'Belajar', 'Main', 'Duniaku'])
  await page.click('#library')
  await expect(page.locator('#hub h1')).toHaveText('Duniaku')
  await page.goBack()
  await expect(page.locator('#learn')).toHaveAttribute('aria-current', 'page')
  await page.click('#explore')
  await expect(page).toHaveURL(nickel)
  await expect(page.locator('#takeaway')).toContainText('2.310.000')
  await page.goBack()
  await page.goBack()
  await expect(page).toHaveURL(nickel)
  await page.goForward()
  await expect(page.locator('#hub h1')).toHaveText('Belajar')
})
test('My World keeps keyboard focus after removing saved views', async ({ page }) => {
  const remove = page.locator('#hub [data-remove]')
  for (const index of [0, 1]) {
    for (const country of ['IDN', 'MYS']) {
      await page.goto('/explore/#topic=oil&year=2025&country=' + country)
      await page.press('#watch', 'Enter')
    }
    await page.press('#library', 'Enter')
    await expect(remove).toHaveCount(2)
    await remove.nth(index).press('Enter')
    await expect(remove).toHaveCount(1)
    await expect(remove).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(remove).toHaveCount(0)
    await expect(page.locator('#restore')).toBeFocused()
  }
})
test('Play restores keyboard focus to the challenge summary after Escape', async ({ page }) => {
  await page.goto('/explore/#play')
  const summary = page.locator('#playJoin summary')
  await summary.press('Enter')
  await page.fill('#playInput', '#challenge=1.mix.2.020813')
  await page.press('#playApply', 'Enter')
  await expect(page.locator('#modal .playQuestion')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('#modal')).toBeHidden()
  await expect(summary).toBeFocused()
})
test('a practice setup and a private challenge draft survive section and language changes', async ({
  page,
}) => {
  await page.goto('/explore/#play')
  await page.click('#playShapes')
  await page.click('[data-level="3"]')
  await page.click('#playJoin summary')
  await page.fill('#playInput', 'partial-code')
  await page.click('#library')
  await page.click('#language')
  await page.goBack()
  await expect(page.locator('#playInput')).toHaveValue('partial-code', { timeout: 900 })
  await expect(page.locator('#playInput')).toBeVisible()
  await expect(page.locator('#playShapes')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('[data-level="3"]')).toHaveAttribute('aria-pressed', 'true')
  expect(
    await page.evaluate(() => JSON.stringify([history.state, localStorage, location.href])),
  ).not.toContain('partial-code')
  await page.reload()
  await expect(page.locator('#playInput')).toHaveValue('')
})
test('a single daily prompt leads Explore, with tools in their own destinations', async ({
  page,
}) => {
  await page.goto('/explore/')
  await expect(page.locator('#askPopulation')).toBeVisible()
  await expect(page.locator('#reader > #discover:first-child h2')).toHaveText(
    'Which country has more people?',
    { timeout: 1000 },
  )
  await expect(page.locator('#discover + .worldHeading')).toContainText('World population')
  await expect(page.locator('#discover button')).toHaveCount(2, { timeout: 1000 })
  await expect(page.locator('#askPopulation button[data-guess]')).toHaveCount(2)
  await expect(page.locator('#compareAnswer')).toHaveCount(0)
  await expect(page.locator('#globe')).toBeVisible()
  await page.click('#utilities')
  await expect(page.locator('#about')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('#utilities')).toBeFocused()
  await page.click('#learn')
  await expect(page.locator('#hub #stories')).toBeVisible()
  await expect(page.locator('#hub #study')).toBeVisible()
  await page.click('#library')
  await expect(page.locator('#hub #passport')).toBeVisible()
  await expect(page.locator('#hub #saveStudy')).toHaveAttribute('aria-pressed', 'false')
  await page.click('#find')
  await page.fill('#query', 'IDN')
  await page.press('#query', 'Enter')
  await expect(page).toHaveURL(/country=IDN.*profile=1/)
  await page.goBack()
  await expect(page.locator('#library')).toHaveAttribute('aria-current', 'page')
})
test('phone search icon and four persistent targets remain usable on every page', async ({
  page,
}) => {
  for (const width of [320, 390, 960, 1440]) {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 844 })
    for (const lang of ['en', 'id']) {
      await page.goto('/explore/?lang=' + lang)
      await expect(page.locator('#askPopulation')).toBeVisible()
      for (const id of ['explore', 'learn', 'library', 'play']) {
        await page.click('#' + id)
        await expect(page.locator('#find svg')).toBeVisible({ timeout: 800 })
        await page.evaluate(() => scrollTo(0, document.body.scrollHeight))
        for (const button of await page.locator('#paths button').all()) {
          await expect(button).toBeInViewport({ ratio: 1 })
          expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44)
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      }
    }
  }
})
