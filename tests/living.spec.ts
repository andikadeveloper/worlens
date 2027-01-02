import { openSection } from './open-section.ts'
import { expect, test } from '@playwright/test'

test('The same night header and navigation follow the reader across destinations', async ({
  page,
}) => {
  for (const width of [320, 941, 1440]) {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 920 })
    await page.goto('/explore/?lang=id#topic=nickel&year=2025&country=IDN')
    await page.waitForSelector('#watch')
    for (const id of ['learn', 'play', 'my-world', 'home', 'brand'] as const) {
      if (id === 'brand' || id === 'home')
        await page.click(id === 'home' ? '#stream-home' : '#brand')
      else await openSection(page, id)
      const active =
        id === 'my-world'
          ? 'stream-you'
          : id === 'home' || id === 'brand'
            ? 'stream-home'
            : 'stream-browse'
      await expect(page.locator('#streamPaths [aria-current], #stream-you[aria-current]')).toHaveId(
        active,
      )
      const colors = await page.evaluate(() =>
        [
          'header',
          '#brand',
          '#find',
          '#language',
          '#utilities',
          '#streamPaths [aria-current], #stream-you[aria-current]',
        ].map((selector, i) => {
          const s = getComputedStyle(document.querySelector(selector)!)
          return i ? s.color : s.backgroundColor
        }),
      )
      expect(colors).toEqual([
        'rgb(7, 29, 44)',
        ...Array(4).fill('rgb(239, 251, 249)'),
        'rgb(167, 243, 229)',
      ])
      const nav = (await page.locator('#streamPaths').boundingBox())!
      if (width > 940) expect(nav.y).toBe((await page.locator('header').boundingBox())!.height)
      else expect(nav.y + nav.height).toBe(568)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    }
  }
})
test('Map titles, dates, controls and legend use one readable palette', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const hash of [
    'home',
    'topic=wars&year=2025',
    'country=IDN&topic=population&profile=1',
    'topic=nickel&country=IDN&year=2025&time=2024',
    'story=nickel',
    'topic=earthquakes',
  ]) {
    await page.goto('/explore/?lang=en#' + hash)
    await page.reload()
    await page.waitForSelector('.left #topics')
    const map = page.locator('.main .left')
    await expect(map).toHaveCSS('background-color', 'rgb(7, 29, 44)', { timeout: 1000 })
    await expect(map.locator('.zoom')).toHaveCSS('background-color', 'rgb(23, 53, 72)')
    for (const ctl of await map
      .locator(
        '#topics, #when:visible, #period:visible, #plus, #reset, #prev:visible, #timeOpen:visible, #legend summary:visible, #legend:not(:has(details)) b:visible, #legend:not(:has(details)) span:visible',
      )
      .all()) {
      const color = await ctl.evaluate((el) => getComputedStyle(el).color)
      expect(
        ['rgb(239, 251, 249)', 'rgb(210, 228, 230)', 'rgb(167, 243, 229)'],
        hash + ' ' + (await ctl.textContent()),
      ).toContain(color)
    }
    if (hash === 'home') {
      await page.click('#legend summary')
      await expect(page.locator('.limits')).toHaveCSS('color', 'rgb(18, 47, 56)')
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  }
})
test('Destination, reader and dialog transitions share one cadence without moving the finder', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    const animate = Element.prototype.animate
    Element.prototype.animate = function (frames, timing) {
      const animation = animate.call(this, frames, timing)
      if (animation.id === 'atlas-panel')
        this.setAttribute('data-timing', String(animation.effect?.getTiming().duration))
      return animation
    }
  })
  await page.goto('/explore/?lang=en#home')
  await page.waitForSelector('#leaders')
  for (const id of ['learn', 'play', 'my-world', 'home'] as const) {
    const panel = page.locator(id === 'home' ? '#reader' : '#hub')
    await panel.evaluate((el) => el.removeAttribute('data-timing'))
    if (id === 'home') await page.click('#stream-home')
    else await openSection(page, id)
    expect(await panel.getAttribute('data-timing')).toBe('260')
  }
  await page.click('#find')
  const query = page.locator('#query')
  await expect(query).toBeFocused()
  const box = await query.boundingBox()
  await expect(page.locator('#modal')).toHaveCSS('animation-duration', '0.26s')
  await query.fill('Jakarta')
  expect(await query.boundingBox()).toEqual(box)
  await page.locator('#reader').evaluate((el) => el.removeAttribute('data-timing'))
  await page.keyboard.press('Enter')
  await expect(page.locator('#watch')).toBeVisible()
  expect(await page.locator('#reader').getAttribute('data-timing')).toBe('260')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.locator('#hub').evaluate((el) => el.removeAttribute('data-timing'))
  await openSection(page, 'learn')
  await expect(page.locator('#featured')).toBeVisible()
  await expect(page.locator('#hub')).not.toHaveAttribute('data-timing')
  await page.click('#find')
  await expect(query).toBeFocused()
  await expect(page.locator('#modal')).toHaveCSS('animation-name', 'none')
  expect(
    await page.evaluate(
      () => document.getAnimations().filter((a) => a.playState === 'running').length,
    ),
  ).toBe(0)
})
test('Year changes do not flash the active destination again', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/explore/?lang=en#topic=nickel&year=2025&country=IDN')
  await page.waitForSelector('#watch')
  const active = await page
    .locator('#streamPaths [aria-current], #stream-you[aria-current]')
    .elementHandle()
  await page.click('#prev')
  await expect(page.locator('#period')).toHaveValue('2024')
  expect(
    await active.evaluate(
      (node) =>
        node === document.querySelector('#streamPaths [aria-current], #stream-you[aria-current]'),
    ),
  ).toBe(true)
  await page.click('#language')
  await expect(page.locator('#stream-browse')).toHaveText('Belajar')
})
