import { test, expect } from '@playwright/test'

test('The globe and key use the same mint scale; listed earthquakes have a contrasting border', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const proto = CanvasRenderingContext2D.prototype,
      stroke = proto.stroke
    proto.stroke = function (...args: [] | [Path2D]) {
      if (
        this.canvas.id === 'globe' &&
        args.length &&
        this.lineWidth >= 1 &&
        this.strokeStyle === '#0a2b3c'
      )
        this.canvas.dataset.outlined = 'true'
      Reflect.apply(stroke, this, args)
    }
  })
  await page.goto('/explore/#topic=population')
  await page.waitForSelector('#legend .scale')
  expect(
    await page
      .locator('#legend i')
      .evaluateAll((nodes) =>
        nodes.map((el) => (el as HTMLElement).style.getPropertyValue('--tone')),
      ),
  ).toEqual(['#889da8', '#1c7581', '#2caba1', '#6adbb6', '#c4f6b8'])
  await page.goto('/explore/#topic=earthquakes')
  await expect(page.locator('#globe')).toHaveAttribute('data-outlined', 'true', { timeout: 1500 })
})
const pairs = ['IND CHN', 'BRA NGA', 'MEX JPN', 'IDN PAK', 'FRA GBR', 'DEU TUR', 'CAN ESP']
test('At 320px all seven pairs have separate A/B targets clear of zoom and linked to the dated places', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  for (const [day, pair] of pairs.entries()) {
    await page.clock.setFixedTime(new Date(Date.UTC(2026, 0, 4 + day)))
    await page.goto('/explore/?lang=id#daily')
    const pins = page.locator('.map button[data-globe-place]')
    await expect(pins).toHaveCount(2, { timeout: 1500 })
    await page.evaluate(() => document.fonts.ready)
    expect(
      await pins.evaluateAll((els) => els.map((e) => e.getAttribute('data-globe-place'))),
    ).toEqual(pair.split(' '))
    await expect(pins.nth(0)).toHaveText(/^A/)
    await expect(pins.nth(1)).toHaveText(/^B/)
    const rects = await page
      .locator('.map button[data-globe-place],.map .zoom')
      .evaluateAll((nodes) => nodes.map((el) => el.getBoundingClientRect().toJSON()))
    for (const [i, r] of rects.entries()) {
      expect(r.left).toBeGreaterThanOrEqual(0)
      expect(r.right).toBeLessThanOrEqual(320)
      expect(r.height).toBeGreaterThanOrEqual(44)
      for (const q of rects.slice(i + 1))
        expect(
          r.right <= q.left || r.left >= q.right || r.bottom <= q.top || r.top >= q.bottom,
          pair,
        ).toBe(true)
    }
  }
  await page.locator('[data-globe-place=CAN]').press('Enter')
  await expect(page).toHaveURL(/year=2025.*country=CAN/)
  await expect(page.locator('[data-globe-place]')).toHaveCount(1)
})
test('the globe leaves shortcuts and IME keys alone but repeats rotation and zoom', async ({
  page,
}) => {
  await page.goto('/explore/?lang=en#topic=population')
  const globe = page.locator('#globe')
  await globe.focus()
  const frame = () => globe.evaluate((el: HTMLCanvasElement) => el.toDataURL())
  const start = await frame()
  const intercepted = await globe.evaluate((canvas) =>
    [
      { key: '=', ctrlKey: true },
      { key: '-', ctrlKey: true },
      { key: '+', metaKey: true },
      { key: 'ArrowLeft', altKey: true },
      { key: 'Home', ctrlKey: true },
      { key: 'ArrowRight', isComposing: true },
      { key: 'Enter', keyCode: 229 },
      { key: 'Enter', isComposing: true },
      { key: 'Enter', repeat: true },
    ].filter(
      (init) =>
        !canvas.dispatchEvent(
          new KeyboardEvent('keydown', { ...init, bubbles: true, cancelable: true }),
        ),
    ),
  )
  expect(intercepted).toEqual([])
  await expect(globe).toBeFocused()
  expect((await frame()) === start).toBe(true)
  for (const key of ['ArrowRight', '=']) {
    await page.keyboard.down(key)
    const first = await frame()
    await page.keyboard.down(key)
    await page.keyboard.up(key)
    expect((await frame()) === first).toBe(false)
  }
  await expect(page.locator('#minus')).toBeEnabled()
  await page.keyboard.press('-')
  await expect(page.locator('#minus')).toBeEnabled()
  await page.keyboard.press('-')
  await expect(page.locator('#minus')).toBeDisabled()
})

test('Compared places share a camera; occluded labels leave no controls; Home restores both', async ({
  page,
}) => {
  await page.goto('/explore/#topic=population&year=2021&country=MEX&vs=JPN')
  const globe = page.locator('#globe'),
    pins = page.locator('.map [data-globe-place]')
  await expect(pins).toHaveCount(2, { timeout: 1500 })
  for (let i = 0; i < 15; i++) await globe.press('ArrowRight')
  await expect(pins).toHaveCount(0)
  await globe.press('Home')
  await expect(pins).toHaveCount(2)
  await expect(page.locator('#period')).toHaveValue('2021')
})
test.describe('Globe touch', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 568 } })
  test('Lifting a second finger leaves the original globe drag in control', async ({ page }) => {
    await page.goto('/explore/#topic=population')
    await page.waitForSelector('#period')
    const url = page.url(),
      globe = page.locator('#globe'),
      frame = () => globe.evaluate((el: HTMLCanvasElement) => el.toDataURL()),
      { x, y, width } = (await globe.boundingBox())!,
      cdp = await page.context().newCDPSession(page)
    await globe.evaluate((el: HTMLCanvasElement) => {
      el.addEventListener('lostpointercapture', (event) => {
        if (event.pointerType === 'touch' && !event.isPrimary) el.dataset.secondLost = 'true'
      })
    })
    const finger = (id: number, position: number) => ({
      id,
      x: x + width * position,
      y: y + width / 2,
    })
    // Wait for native touch delivery and the draw it schedules.
    const settle = () =>
      page.evaluate(
        () =>
          new Promise<void>((done) =>
            requestAnimationFrame(() => requestAnimationFrame(() => done())),
          ),
      )
    const send = async (
      type: 'touchStart' | 'touchMove' | 'touchEnd',
      ...touchPoints: ReturnType<typeof finger>[]
    ) => {
      await cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
      await settle()
    }
    const first = finger(1, 0.63),
      second = finger(2, 0.3)
    await send('touchStart', finger(1, 0.5))
    await send('touchMove', first)
    const held = await frame()
    await send('touchStart', first, finger(2, 0.35))
    await send('touchMove', first, second)
    expect((await frame()) === held).toBe(true)
    // Chromium implicitly captures even the ignored second touch.
    await send('touchEnd', second)
    await expect(globe).toHaveAttribute('data-second-lost', 'true')
    const beforeMove = await frame()
    await send('touchMove', finger(1, 0.8))
    expect((await frame()) === beforeMove).toBe(false)
    await send('touchEnd')
    expect(
      await globe.evaluate((el: HTMLCanvasElement) => el.width / el.clientWidth),
    ).toBeGreaterThanOrEqual(2)
    const released = await frame()
    await settle()
    expect((await frame()) === released).toBe(true)
    await expect(page).toHaveURL(url)
  })
  test('A label opens its own country without a second tap through to the year control', async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date('2026-01-10T12:00Z'))
    await page.goto('/explore/#daily')
    const label = page.locator('[data-globe-place=ESP]')
    await expect(label).toBeVisible({ timeout: 1500 })
    await label.tap()
    await expect(page).toHaveURL(/year=2025.*country=ESP/)
    await expect(page.locator('#period')).toHaveValue('2025')
  })
})
test('Opening and zoom move briefly; keyboard input and reduced motion stop the camera', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.clock.install({ time: new Date('2026-01-10T12:00Z') })
  await page.clock.pauseAt(new Date('2026-01-10T12:01Z'))
  await page.goto('/explore/')
  await page.waitForSelector('#period')
  const globe = page.locator('#globe')
  const pixels = () => globe.evaluate((el: HTMLCanvasElement) => el.toDataURL())
  await page.clock.fastForward(100)
  // Saturday’s Canada–Spain view looks out over the Atlantic. Check the
  // moving canvas, not just the full-detail frame restored at rest.
  const ocean = () =>
    globe.evaluate((el: HTMLCanvasElement) => {
      const w = el.width,
        data = el.getContext('2d')!.getImageData(0, 0, w, w).data
      let blue = 0
      for (let i = 0; i < data.length; i += 4)
        if (data[i + 2] > data[i + 1] + 10 && data[i + 1] > data[i]) blue++
      return blue / (w * w)
    })
  expect(await ocean()).toBeGreaterThan(0.18)
  const start = await pixels()
  await page.clock.fastForward(300)
  expect((await pixels()) === start).toBe(false)
  await globe.press('ArrowLeft')
  const stopped = await pixels()
  await page.clock.fastForward(1500)
  expect((await pixels()) === stopped).toBe(true)
  await globe.press('+')
  await page.clock.fastForward(120)
  const moving = await pixels()
  await page.clock.fastForward(700)
  const zoomed = await pixels()
  expect(moving === zoomed).toBe(false)
  await page.clock.fastForward(1000)
  expect((await pixels()) === zoomed).toBe(true)
  await globe.press('Home')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.clock.fastForward(100)
  await expect(page.locator('#minus')).toBeDisabled({ timeout: 1500 })
  const settled = await pixels()
  await page.clock.fastForward(1400)
  expect((await pixels()) === settled).toBe(true)
})
test('Pointer input interrupts flight and restores full-resolution geometry before the next hit', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.clock.install({ time: new Date('2026-01-10T12:00Z') })
  await page.clock.pauseAt(new Date('2026-01-10T12:01Z'))
  await page.goto('/explore/')
  await page.waitForSelector('#period')
  const globe = page.locator('#globe'),
    box = (await globe.boundingBox())!
  const resolution = () => globe.evaluate((el: HTMLCanvasElement) => el.width / el.clientWidth)
  await page.clock.fastForward(250)
  expect(await resolution()).toBeLessThan(2)
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 3, box.y + box.height / 2)
  await page.mouse.up()
  expect(await resolution()).toBeGreaterThanOrEqual(2)
  const frame = () => globe.evaluate((el: HTMLCanvasElement) => el.toDataURL())
  const stopped = await frame()
  await page.clock.fastForward(1600)
  expect((await frame()) === stopped).toBe(true)
  await expect(page).toHaveURL(/#home$/)
})
for (const key of ['+', 'Home']) {
  test(`A held globe drag keeps control when pressing ${key}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.clock.install({ time: new Date('2026-01-10T12:00Z') })
    await page.clock.pauseAt(new Date('2026-01-10T12:01Z'))
    await page.goto('/explore/#topic=population')
    await page.waitForSelector('#period')
    const globe = page.locator('#globe'),
      frame = () => globe.evaluate((el: HTMLCanvasElement) => el.toDataURL()),
      resolution = () => globe.evaluate((el: HTMLCanvasElement) => el.width / el.clientWidth)
    await page.clock.fastForward(1500)
    const home = await frame()
    const { x, y, width } = (await globe.boundingBox())!
    await page.mouse.move(x + width / 2, y + width / 2)
    await page.mouse.down()
    await page.mouse.move(x + width / 3, y + width / 2)
    await page.clock.fastForward(32)
    await expect(globe).toBeFocused()
    expect(await resolution()).toBeLessThan(2)
    const beforeKey = await frame()
    await page.keyboard.press(key)
    await page.mouse.move(x + width / 4, y + width / 2)
    await page.clock.fastForward(32)
    const held = await frame()
    expect(held === beforeKey).toBe(false)
    await page.clock.fastForward(700)
    expect((await frame()) === held).toBe(true)
    await page.mouse.up()
    expect(await resolution()).toBeGreaterThanOrEqual(2)
    expect((await frame()) === home).toBe(false)
    await expect(page.locator('#minus')).toBeDisabled()

    await page.keyboard.press('+')
    await page.clock.fastForward(700)
    await expect(page.locator('#minus')).toBeEnabled()
    await page.keyboard.press('Home')
    await page.clock.fastForward(700)
    expect((await frame()) === home).toBe(true)
  })
}
test('Leaving Explore releases the captured drag before hidden moves can corrupt the camera', async ({
  page,
}) => {
  await page.goto('/explore/#topic=population')
  await page.waitForSelector('#period')
  const globe = page.locator('#globe'),
    url = page.url(),
    { x, y, width } = (await globe.boundingBox())!
  await globe.evaluate((el: HTMLCanvasElement) => {
    el.addEventListener('gotpointercapture', (e) => (el.dataset.owner = String(e.pointerId)))
    document.addEventListener(
      'click',
      () => {
        const { lon, lat, zoom } = history.state
        el.dataset.position = JSON.stringify([lon, lat, zoom])
      },
      { once: true },
    )
  })
  const captured = () =>
    globe.evaluate((el: HTMLCanvasElement) => el.hasPointerCapture(Number(el.dataset.owner)))
  const camera = () =>
    page.evaluate(() => [history.state.lon, history.state.lat, history.state.zoom])
  const initial = await camera()
  await page.mouse.move(x + width / 2, y + width / 2)
  await page.mouse.down()
  await page.mouse.move(x + width / 3, y + width / 2)
  expect(await captured()).toBe(true)
  await page.locator('#stream-browse').press('Enter')
  expect(await globe.evaluate((el) => el.clientWidth)).toBe(0)
  await expect(page).toHaveURL(/#browse$/)
  await expect(page.locator('#stream [href="#practice"]')).toBeVisible()
  const parked = await globe.evaluate((el) => JSON.parse(el.getAttribute('data-position')!))
  expect(parked).not.toEqual(initial)
  expect(parked.every(Number.isFinite)).toBe(true)
  expect.soft(await captured()).toBe(false)
  await page.mouse.move(x + width / 4, y + width / 2)
  await page.mouse.up()
  await page.locator('#stream [href="#practice"]').press('Enter')
  await page.locator('#stream [href="#play"]').press('Enter')
  await expect(page.locator('#playDaily')).toBeVisible()
  await page.locator('#stream-home').press('Enter')
  await expect(page).toHaveURL(url)
  expect(await camera()).toEqual(parked)
})
test('Leaving Explore between pointerup and click discards a pending country tap', async ({
  page,
}) => {
  await page.goto('/explore/#topic=population')
  await page.waitForSelector('#period')
  const globe = page.locator('#globe'),
    { x, y, width } = (await globe.boundingBox())!
  await globe.press('ArrowUp')
  await page.mouse.move(x + width / 2, y + width / 2)
  await expect(page.locator('#tip')).toBeVisible()
  await globe.evaluate((el) => {
    el.addEventListener('click', () => document.getElementById('stream-browse')!.click(), {
      capture: true,
      once: true,
    })
  })
  await page.mouse.down()
  await page.mouse.up()
  await expect(page).toHaveURL(/#browse$/, { timeout: 1500 })
})
test('An explicit reset retires the held gesture before the next pointer movement', async ({
  page,
}) => {
  await page.goto('/explore/#topic=population')
  await page.waitForSelector('#period')
  const globe = page.locator('#globe'),
    frame = () => globe.evaluate((el: HTMLCanvasElement) => el.toDataURL()),
    { x, y, width } = (await globe.boundingBox())!
  const home = await frame()
  await page.mouse.move(x + width / 2, y + width / 2)
  await page.mouse.down()
  await page.mouse.move(x + width / 3, y + width / 2)
  // Activate reset independently, without releasing the captured pointer.
  await page.locator('#reset').evaluate((button: HTMLButtonElement) => button.click())
  await page.mouse.move(x + 5, y + 5)
  await page.mouse.up()
  expect((await frame()) === home).toBe(true)
})
for (const reducedMotion of ['reduce', 'no-preference'] as const) {
  test(`UTC midnight leaves a held globe drag in control (${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    await page.clock.install({ time: new Date('2026-01-10T23:58:00Z') })
    await page.clock.pauseAt(new Date('2026-01-10T23:59:55Z'))
    await page.goto('/explore/?lang=en#daily')
    const globe = page.locator('#globe'),
      pins = page.locator('[data-globe-place]'),
      guesses = page.locator('#askPopulation [data-guess]')
    const frame = () => globe.evaluate((el: HTMLCanvasElement) => el.toDataURL())
    await expect(guesses).toHaveText([/Canada/, /Spain/])
    await page.clock.fastForward(4000)
    const { x, y, width } = (await globe.boundingBox())!
    await page.mouse.move(x + width / 2, y + width / 2)
    await page.mouse.down()
    await page.mouse.move(x + width * 0.65, y + width / 3)
    await page.clock.fastForward(700)
    await expect(pins).toHaveCount(2)

    await page.clock.fastForward(310)
    await expect(guesses).toHaveText([/India/, /China/])
    // The new pair is on the far side of the globe until the reader resets.
    expect(await pins.count()).toBe(0)
    const beforeMove = await frame()
    await page.mouse.move(x + width * 0.75, y + width / 3)
    await page.clock.fastForward(32)
    const held = await frame()
    expect(held === beforeMove).toBe(false)
    await page.clock.fastForward(350)
    expect((await frame()) === held).toBe(true)

    await page.mouse.up()
    expect(
      await globe.evaluate((el: HTMLCanvasElement) => el.width / el.clientWidth),
    ).toBeGreaterThanOrEqual(2)
    const released = await frame()
    await page.clock.fastForward(1000)
    expect((await frame()) === released).toBe(true)
    expect(await pins.count()).toBe(0)
    await globe.press('Home')
    await page.clock.fastForward(700)
    await expect(pins).toHaveText([/India/, /China/])
  })
}
