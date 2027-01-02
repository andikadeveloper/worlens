import { openSection } from './open-section.ts'
import { test, expect } from '@playwright/test'
test('Explore prioritizes the globe, with a visible worldwide estimate and phone utilities', async ({
  page,
}) => {
  for (const width of [390, 320, 1440]) {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 844 })
    await page.goto('/explore/?lang=id')
    await page.waitForSelector('#leaders')
    const globe = (await page.locator('#globe').boundingBox())!
    if (width < 800) {
      const question = (await page.locator('.worldFigure').boundingBox())!
      expect(question.y).toBeGreaterThan(globe.y + globe.height)
      expect(question.y + question.height).toBeLessThanOrEqual(
        (await page.locator('#streamPaths').boundingBox())!.y,
      )
    } else expect(globe.width).toBeGreaterThanOrEqual(480)
    await page.click('#utilities')
    await expect(page.locator('#about')).toBeVisible({ timeout: 700 })
    await page.keyboard.press('Escape')
    await openSection(page, 'my-world')
    // XP is on paper here, not on the desktop navigation's night surface.
    await expect(page.locator('#playStats')).toHaveCSS('color', 'rgb(0, 103, 86)')
    await expect(page.locator('#stream-you')).toHaveCSS('color', 'rgb(167, 243, 229)')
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
  await expect(page.locator('#streamPaths a')).toHaveText(
    ['Home', 'News', 'Learn', 'World', 'Practice', ''],
    {
      timeout: 1200,
    },
  )
  const nickel = page.url()
  await openSection(page, 'learn', true)
  await expect(page.locator('#hub h1')).toBeFocused()
  await expect(page.locator('dialog[open]')).toHaveCount(0)
  await page.click('#language')
  await expect(page.locator('#streamPaths a')).toHaveText([
    'Beranda',
    'Berita',
    'Belajar',
    'Dunia',
    'Latihan',
    '',
  ])
  await openSection(page, 'my-world')
  await expect(page.locator('#hub h1')).toHaveText('Duniaku')
  await page.goBack()
  await expect(page.locator('#stream [href="#my-world"]')).toBeFocused()
  await page.goBack()
  await expect(page.locator('#stream-browse')).toHaveAttribute('aria-current', 'page')
  await page.click('#stream-home')
  await expect(page).toHaveURL(nickel)
  await expect(page.locator('#takeaway')).toContainText('2.310.000')
  await page.goBack()
  await page.goBack()
  await expect(page.locator('#stream [href="#learn"]')).toBeFocused()
  await page.goBack()
  await expect(page).toHaveURL(nickel)
  await page.goForward()
  await page.goForward()
  await expect(page.locator('#hub h1')).toHaveText('Belajar')
})
for (const prior of [true, false]) {
  test(`Globe recalls the country left via Back (prior map: ${prior})`, async ({ page }) => {
    if (prior) {
      await page.goto('/explore/#topic=nickel&year=2024&country=IDN')
      await openSection(page, 'my-world')
    } else await page.goto('/explore/#my-world')
    await page.click('#find')
    await page.fill('#query', 'MYS')
    await page.press('#query', 'Enter')
    await expect(page).toHaveURL(/country=MYS.*profile=1/)
    const url = page.url()
    await page.press('#globe', 'ArrowRight')
    const camera = await page
      .locator('#globe')
      .evaluate(
        (el: HTMLCanvasElement) =>
          new Promise<string>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve(el.toDataURL()))),
          ),
      )
    await page.goBack()
    await expect(page).toHaveURL(/#my-world$/)
    await page.click('#stream-home')
    await expect(page).toHaveURL(url, { timeout: 1500 })
    await expect
      .poll(() =>
        page
          .locator('#globe')
          .evaluate((el: HTMLCanvasElement, img) => el.toDataURL() === img, camera),
      )
      .toBe(true)
  })
}

test('reselecting Globe keeps the current country and returns to the top', async ({ page }) => {
  await page.goto('/explore/#topic=nickel&year=2024&country=IDN')
  await expect(page.locator('#watch')).toBeVisible()
  const url = page.url()
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight))
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0)
  await page.press('#stream-home', 'Enter')
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  await expect(page).toHaveURL(url, { timeout: 1500 })
  await page.click('#brand')
  await expect(page.locator('#leaders')).toBeVisible()
})

test('Globe returns from a shared challenge to the previous country, not the dialog', async ({
  page,
}) => {
  await page.goto('/explore/#topic=nickel&year=2024&country=IDN')
  await expect(page.locator('#watch')).toBeVisible()
  const url = page.url()
  await page.evaluate(() => (location.hash = '#challenge=1.mix.2.012345'))
  await page.click('#playBack')
  await expect(page).toHaveURL(/#play$/)
  await page.click('#stream-home')
  await expect(page).toHaveURL(url)
  await expect(page.locator('#modal')).toBeHidden()
})

test('reselecting the daily globe returns to the top without navigating', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/#home')
  await page.click('#rankings summary')
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight))
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0)
  const entry = await page.evaluate(() => [history.length, history.state])
  await page.press('#stream-home', 'Enter')
  await expect.poll(() => page.evaluate(() => scrollY), { timeout: 1500 }).toBe(0)
  expect(await page.evaluate(() => [history.length, history.state])).toEqual(entry)
})

test('My World keeps keyboard focus after removing saved views', async ({ page }) => {
  const remove = page.locator('#hub [data-remove]')
  for (const index of [0, 1]) {
    for (const country of ['IDN', 'MYS']) {
      await page.goto('/explore/#topic=oil&year=2025&country=' + country)
      await page.press('#watch', 'Enter')
    }
    await openSection(page, 'my-world', true)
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
  await openSection(page, 'my-world')
  await page.click('#language')
  await page.goBack()
  await expect(page).toHaveURL(/#you$/)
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
test('a single daily prompt opens from Play, with tools in their own destinations', async ({
  page,
}) => {
  await page.goto('/explore/')
  await expect(page.locator('#leaders')).toBeVisible()
  await openSection(page, 'play')
  await page.click('#populationGame')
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
  await openSection(page, 'learn')
  await expect(page.locator('#hub #stories')).toBeVisible()
  await expect(page.locator('#hub #study')).toBeVisible()
  await openSection(page, 'my-world')
  await expect(page.locator('#hub #passport')).toBeVisible()
  await expect(page.locator('#hub #saveStudy')).toHaveAttribute('aria-pressed', 'false')
  await page.click('#find')
  await page.fill('#query', 'IDN')
  await page.press('#query', 'Enter')
  await expect(page).toHaveURL(/country=IDN.*profile=1/)
  await page.goBack()
  await expect(page.locator('#stream-you')).toHaveAttribute('aria-current', 'page')
})
test('phone search icon and five destinations and profile remain usable on every page', async ({
  page,
}) => {
  for (const width of [320, 390, 960, 1440]) {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 844 })
    for (const lang of ['en', 'id']) {
      await page.goto('/explore/?lang=' + lang)
      await expect(page.locator('#leaders')).toBeVisible()
      for (const id of ['home', 'learn', 'my-world', 'play'] as const) {
        if (id === 'home') await page.click('#stream-home')
        else await openSection(page, id)
        await expect(page.locator('#find svg')).toBeVisible({ timeout: 800 })
        await page.evaluate(() => scrollTo(0, document.body.scrollHeight))
        for (const button of await page.locator('#streamPaths a').all()) {
          await expect(button).toBeInViewport({ ratio: 1 })
          expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44)
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      }
    }
  }
})
for (const lang of ['en', 'id']) {
  test(`one menu survives direct Globe and all entry routes (${lang})`, async ({ page }) => {
    for (const [hash, active] of [
      ['home', 'home'],
      ['topic=nickel&year=2024&country=IDN', 'home'],
      ['learn', 'browse'],
      ['play', 'browse'],
      ['my-world', 'you'],
      ['browse', 'browse'],
      ['you', 'you'],
    ]) {
      await page.goto(`/explore/?lang=${lang}#${hash}`)
      await page.reload()
      const menu = page.locator('#streamPaths')
      await expect(menu).toBeVisible({ timeout: 2000 })
      await expect(page.locator('#paths')).toHaveCount(0)
      await expect(menu.locator('a')).toHaveText(
        lang === 'en'
          ? ['Home', 'News', 'Learn', 'World', 'Practice', '']
          : ['Beranda', 'Berita', 'Belajar', 'Dunia', 'Latihan', ''],
      )
      await expect(menu.locator('[aria-current]')).toHaveId(`stream-${active}`)
    }
  })
}

test('Discover and Globe share the mobile dock and keep the last map in this tab only', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/explore/?lang=en#topic=nickel&year=2024&country=IDN')
  await expect(page.locator('#watch')).toBeVisible()
  const url = page.url()
  const dock = page.locator('#streamPaths')
  const box = await dock.boundingBox()
  await expect(dock).toHaveCSS('background-color', 'rgb(3, 19, 33)', { timeout: 1000 })
  await page.click('#stream-browse')
  await expect(page.locator('[data-search-stories]')).toBeVisible()
  expect(await dock.boundingBox()).toEqual(box)
  const popup = page.context().waitForEvent('page')
  await page.locator('#stream-home').click({ modifiers: ['ControlOrMeta'] })
  const other = await popup
  await expect(other.locator('#leaders')).toBeVisible()
  await other.close()
  await page.press('#stream-home', 'Enter')
  await expect(page).toHaveURL(url)
  await expect(page.locator('#period')).toHaveValue('2024')
  await page.goBack()
  await expect(page.locator('#stream-home')).toBeFocused()
  await page.goBack()
  await expect(page).toHaveURL(url)
  await expect(page.locator('#stream-browse')).toBeFocused()
})
