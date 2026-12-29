import { expect, test } from '@playwright/test'

test('keyboard rings and icon targets follow the shared control tokens', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/explore/?lang=en#home')
  await page.locator('#askPopulation').waitFor()
  const find = page.locator('#find')
  await page.locator('#stream-you').press('Tab')
  await expect(find).toBeFocused()
  await expect(find).toHaveCSS('outline-color', 'rgb(255, 207, 116)')
  await expect(find).toHaveCSS('outline-width', '3px')
  await expect(find).toHaveCSS('width', '44px')
  // Changing one token must update real controls, not just a value on :root.
  await page.addStyleTag({ content: ':root { --target: 48px; --focus-width: 4px; }' })
  await expect(find).toHaveCSS('outline-width', '4px', { timeout: 1000 })
  await expect(find).toHaveCSS('width', '48px')
  await expect(find).toHaveCSS('height', '48px')
  await page.keyboard.press('Enter')
  const close = page.locator('#close')
  await expect(close).toHaveCSS('width', '48px')
  await expect(close).toHaveCSS('height', '48px')
  await page.keyboard.press('Escape')
  await expect(find).toBeFocused()
})

test('the floating country finder stays reachable while reading the map', async ({ page }) => {
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 844 })
    await page.goto('/explore/?lang=id#topic=nickel&year=2024&country=IDN')
    await page.waitForSelector('#watch')
    const find = page.locator('#find')
    await expect(find).toHaveAccessibleName('Cari negara')
    await expect(find).toHaveCSS('border-radius', '999px', { timeout: 1000 })
    await expect(find).toHaveCSS('background-color', 'rgb(23, 53, 72)')
    const before = await find.boundingBox()
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
    expect(await find.boundingBox()).toEqual(before)
    await expect(find).toBeInViewport({ ratio: 1 })
    await find.click()
    await expect(page.locator('#query')).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(find).toBeFocused()
  }
})

const destinations = [
  ['home', '#askPopulation [data-guess]:first-child span', 'background-color'],
  ['learn', '.featureText small', 'color'],
  ['play', '#playDaily', 'background-color'],
  ['my-world', '.passportTitle', 'color'],
] as const

// A frozen build is optional: never generate or silently accept new goldens in CI.
const baseline = process.env.WORLENS_DESIGN_BASELINE
for (const [width, height] of [
  [320, 568],
  [390, 844],
  [1440, 920],
]) {
  for (const lang of ['en', 'id']) {
    test(`${lang} ${width}: destination frames keep their geometry and accent`, async ({
      page,
      context,
    }, info) => {
      const reference = baseline ? await context.newPage() : undefined
      if (reference)
        await reference.route('**/explore/**', (route) =>
          route.fulfill({ path: baseline, contentType: 'text/html' }),
        )
      const pages = reference ? [reference, page] : [page]
      for (const tab of pages) {
        await tab.setViewportSize({ width, height })
        await tab.clock.setFixedTime(new Date('2026-12-26T14:00:00Z'))
      }
      for (const [hash, selector, property] of destinations) {
        for (const tab of pages) {
          await tab.goto(`/explore/?lang=${lang}#${hash}`)
          await expect(tab.locator(selector)).toBeVisible()
          await tab.evaluate(() => document.fonts.ready)
        }
        await expect(page.locator('html')).toHaveAttribute('lang', lang)
        await expect(page.locator('header')).toHaveCSS('height', width > 940 ? '74px' : '58px')
        const activeIcon = page.locator('#streamPaths [aria-current] svg')
        await expect(activeIcon).toBeVisible()
        await expect(activeIcon).toHaveCSS('width', '20px')
        await expect(page.locator(selector)).toHaveCSS(property, 'rgb(255, 207, 116)')
        if (reference) {
          const before = await reference.screenshot()
          const after = await page.screenshot()
          if (!after.equals(before)) {
            await info.attach(`${hash}-before`, { body: before, contentType: 'image/png' })
            await info.attach(`${hash}-after`, { body: after, contentType: 'image/png' })
            throw Error(`Visual change on #${hash}; compare the attached frames`)
          }
        }
      }
    })
  }
}
