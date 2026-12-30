import { test, expect } from '@playwright/test'
import demo from '../apps/web/src/lib/demo.json' with { type: 'json' }
for (const width of [1440, 390, 320])
  test(`atlas and local import at ${width}`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 780 })
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))
    page.on('request', (r) => {
      if (!r.url().startsWith('http://127.0.0.1:4173/') && !r.url().startsWith('data:'))
        errors.push(r.url())
    })
    await page.goto('/')
    await expect(page.getByText('Demo · not live')).toBeVisible()
    const canvas = page.locator('canvas')
    await expect(canvas).toBeVisible()
    const frame = () => canvas.evaluate((c) => (c as HTMLCanvasElement).toDataURL())
    const start = await frame()
    expect(start.length).toBeGreaterThan(5000)
    await page.screenshot({ path: testInfo.outputPath('opening.png') })
    await canvas.press('ArrowRight')
    await expect.poll(async () => (await frame()) !== start).toBe(true)
    await page.screenshot({ path: testInfo.outputPath('home.png') })
    const find = page.getByRole('button', { name: 'Find a country' })
    expect(await find.evaluate((b) => b.getBoundingClientRect().height)).toBeLessThan(51)
    await find.click()
    await expect(page.locator('#place-results li')).toHaveCount(239)
    await page.locator('#place-search').fill('IDN')
    await page.locator('#place-search').press('Enter')
    await expect(page.getByRole('heading', { name: 'Indonesia', exact: true })).toBeVisible()
    await expect(page.locator('article')).toHaveCount(3)
    await expect(
      page.getByRole('link', { name: /U.S. Geological Survey/ }).first(),
    ).toHaveAttribute('href', 'https://earthquake.usgs.gov/earthquakes/eventpage/us7000krjx')
    await page.mouse.move(0, 0)
    await page.screenshot({ path: testInfo.outputPath('indonesia.png') })
    const filter = page.getByRole('searchbox', { name: 'Filter events' })
    await filter.fill('tanimbar')
    await expect(page.locator('article')).toHaveCount(1)
    await filter.fill('')
    await expect(page.locator('article')).toHaveCount(3)
    await page.getByRole('button', { name: 'World Brief' }).click()
    await expect(page.locator('article')).toHaveCount(18)
    await page.getByRole('button', { name: 'Data packs' }).click()
    const input = page.locator('input[type=file]')
    async function load(data: unknown) {
      await input.setInputFiles({
        name: 'events.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(data)),
      })
    }
    const download = page.waitForEvent('download')
    await page.getByText('Download example').click()
    const example = await download
    expect(example.suggestedFilename()).toBe('worlens-demo.json')
    await load({ ...demo, version: 3 })
    await expect(page.getByRole('dialog').getByRole('alert')).toContainText('Invalid pack')
    await expect(page.locator('article')).toHaveCount(18)
    await page.screenshot({ path: testInfo.outputPath('invalid.png') })
    await load({ ...demo, events: [demo.events[0]] })
    await expect(page.getByText('Local pack · not live')).toBeVisible()
    await expect(page.locator('article')).toHaveCount(1)
    await page.getByRole('button', { name: 'Data packs' }).click()
    await page.getByRole('button', { name: 'Restore demo' }).click()
    await expect(page.locator('article')).toHaveCount(18)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    )
    expect(errors).toEqual([])
  })

for (const change of ['keyboard rotation', 'keyboard zoom', 'canvas resize'])
  test(`${change} clears a stationary pointer’s globe hover without selecting a place`, async ({
    page,
  }) => {
    await page.goto('/')
    const canvas = page.locator('canvas')
    await canvas.focus()
    const pin = await canvas.evaluate((c: HTMLCanvasElement) => {
      const { width, height } = c
      const { data } = c.getContext('2d')!.getImageData(0, 0, width, height)
      for (let i = 0; i < data.length; i += 4) {
        if (data[i] === 0xb1 && data[i + 1] === 0x3b && data[i + 2] === 0x1f) {
          return {
            x: (((i / 4) % width) * c.clientWidth) / width,
            y: (Math.floor(i / 4 / width) * c.clientHeight) / height,
          }
        }
      }
      throw new Error('No demo pin drawn on the globe')
    })
    await canvas.hover({ position: pin })
    const location = page.locator('.location')
    await expect(location).toBeVisible()
    const place = await location.innerText()
    await expect(
      page.getByRole('button', { name: `${place} ↗`, exact: true }).first(),
    ).toBeAttached()
    if (change === 'keyboard rotation') {
      await page.keyboard.press('ArrowRight')
    } else if (change === 'keyboard zoom') {
      await page.keyboard.press('Tab')
      await expect(page.getByRole('button', { name: 'Zoom in' })).toBeFocused()
      await expect(location).toHaveText(place)
      await page.keyboard.press('Enter')
      await expect(page.getByRole('button', { name: 'Zoom out' })).toBeEnabled()
    } else {
      const width = await canvas.evaluate((c: HTMLCanvasElement) => {
        c.style.width = c.style.height = '90%'
        return c.width
      })
      await expect
        .poll(() => canvas.evaluate((c: HTMLCanvasElement) => c.width))
        .toBeLessThan(width)
      await expect(page.locator('canvas:hover')).toHaveCount(1)
    }
    await expect(location).toHaveCount(0)
    await expect(page.getByRole('heading', { name: 'World Brief' })).toBeVisible()
  })

for (const [width, height] of [
  [320, 568],
  [390, 844],
  [1440, 920],
]) {
  test(`event navigation restores the filtered brief, scroll and originating row at ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await page.locator('canvas').waitFor()
    const filter = page.getByRole('searchbox', { name: 'Filter events' })
    const origin = page
      .locator('article')
      .filter({ hasText: 'Tanimbar Islands' })
      .getByRole('button')
    const position = () => origin.evaluate((el) => el.getBoundingClientRect().top)
    await filter.fill('2023')
    await origin.focus()
    const initial = await position()
    await page.keyboard.press('Enter')
    const country = page.getByRole('heading', { name: 'Indonesia', exact: true })
    await expect(country).toBeFocused()
    await expect(country).toBeInViewport()
    await expect(filter).toHaveValue('')
    await filter.fill('Java')
    await expect(page.locator('article')).toHaveCount(1)
    await page.getByRole('button', { name: 'World Brief' }).press('Enter')
    await expect(filter).toHaveValue('2023')
    await expect(origin).toBeFocused()
    expect(await position()).toBeCloseTo(initial, 0)
    await filter.fill('Tanimbar')
    await origin.press('Enter')
    await expect(country).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(filter).toHaveValue('Tanimbar')
    await expect(page.locator('article')).toHaveCount(1)
    await expect(origin).toBeFocused()
  })

  test(`event finder keeps its controls still and event actions have touch room at ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await page.locator('canvas').waitFor()
    const open = page.getByRole('button', { name: 'Find a country' })
    await open.click()
    const search = page.locator('#place-search')
    await search.fill('IDN')
    await search.press('Enter')
    await expect(page.getByRole('heading', { name: 'Indonesia', exact: true })).toBeVisible()
    await open.click()
    const panel = page.getByRole('dialog')
    const box = await panel.boundingBox()
    if (width <= 390) expect(box).toEqual({ x: 0, y: 0, width, height })
    else expect(box!.y).toBeLessThanOrEqual(48)
    const start = await search.boundingBox()
    const jump = page.getByRole('combobox', { name: 'Jump to letter' })
    await jump.focus()
    const trigger = page.locator('.finder-jump')
    expect(
      await trigger.evaluate((el) => parseFloat(getComputedStyle(el).paddingRight)),
    ).toBeGreaterThanOrEqual(30)
    await expect(trigger).toHaveCSS('outline-width', '3px')
    // Keep the whole focus ring inside the scrolling results.
    expect(
      await trigger.evaluate((el) => {
        const css = getComputedStyle(el)
        const edge = el.closest('.finder-scroll')!.getBoundingClientRect().right
        return (
          el.getBoundingClientRect().right +
          parseFloat(css.outlineOffset) +
          parseFloat(css.outlineWidth) -
          edge
        )
      }),
    ).toBeLessThanOrEqual(0)
    await jump.selectOption('Z')
    await expect(page.locator('#place-results button').last()).toBeInViewport()
    expect(await search.boundingBox()).toEqual(start)
    const clear = page.getByRole('button', { name: 'Clear recently viewed countries' })
    expect((await clear.boundingBox())!.width).toBeGreaterThanOrEqual(44)
    await clear.click()
    await expect(search).toBeFocused()
    await page.keyboard.press('Escape')
    const packs = page.getByRole('button', { name: 'Data packs' })
    expect((await packs.boundingBox())!.width).toBeGreaterThanOrEqual(44)
    await packs.click()
    for (const action of [
      page.locator('input[type=file]'),
      page.getByRole('link', { name: 'Download example' }),
    ]) {
      expect((await action.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    }
  })
}

test('returning to a brief in a different layout keeps the focused event visible', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 920 })
  await page.goto('/')
  await page.locator('canvas').waitFor()
  const origin = page.locator('article').last().getByRole('button')
  await origin.press('Enter')
  await expect(page.getByRole('heading', { name: 'Indonesia', exact: true })).toBeFocused()
  await page.setViewportSize({ width: 320, height: 568 })
  await page.keyboard.press('Escape')
  await expect(origin).toBeFocused()
  await expect(origin).toBeInViewport({ ratio: 1 })
})
test('returning from the event finder restores the trigger without losing the brief position', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.locator('canvas').waitFor()
  await page.getByRole('searchbox', { name: 'Filter events' }).fill('2023')
  await page.locator('article').last().scrollIntoViewIfNeeded()
  const position = await page.evaluate(() => window.scrollY)
  const open = page.getByRole('button', { name: 'Find a country' })
  await open.click()
  await page.locator('#place-search').fill('IDN')
  await page.locator('#place-search').press('Enter')
  await expect(page.getByRole('heading', { name: 'Indonesia', exact: true })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(open).toBeFocused()
  await expect(page.getByRole('searchbox', { name: 'Filter events' })).toHaveValue('2023')
  expect(await page.evaluate(() => window.scrollY)).toBe(position)
})

test('reselecting the same event country focuses its heading and held Escape returns once', async ({
  page,
}) => {
  await page.goto('/')
  await page.locator('canvas').waitFor()
  const filter = page.getByRole('searchbox', { name: 'Filter events' })
  await filter.fill('Tanimbar')
  await page.locator('article button').first().press('Enter')
  const heading = page.getByRole('heading', { name: 'Indonesia', exact: true })
  await expect(heading).toBeFocused()
  await filter.fill('Java')
  await page.getByRole('button', { name: 'Find a country' }).click()
  await page.locator('#place-search').fill('IDN')
  await page.locator('#place-search').press('Enter')
  await expect(filter).toHaveValue('')
  await expect.soft(heading).toBeFocused({ timeout: 2000 })
  await page.keyboard.down('Escape')
  await expect(filter).toHaveValue('Tanimbar')
  await page.keyboard.down('Escape')
  await page.keyboard.up('Escape')
  await expect(filter).toHaveValue('Tanimbar', { timeout: 2000 })
})
