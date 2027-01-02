import { openSection } from './open-section.ts'
import { test, expect } from '@playwright/test'

test('The atlas typeface loads from the reader without an external font request', async ({
  page,
}) => {
  const fonts: string[] = []
  page.on('request', (req) => {
    if (req.resourceType() === 'font') fonts.push(req.url())
  })
  await page.goto('/explore/')
  await page.waitForSelector('#leaders')
  await page.evaluate(() => document.fonts.ready)
  expect(await page.locator('#brand').evaluate((e) => getComputedStyle(e).fontFamily)).toContain(
    'DM Sans',
  )
  expect(
    await page.evaluate(() =>
      Array.from(document.fonts).some((f) => f.family.includes('DM Sans') && f.status === 'loaded'),
    ),
  ).toBe(true)
  expect(fonts.filter((url) => !url.startsWith('data:'))).toEqual([])
})

test('Tab follows the visible order from year to globe, scale and playback', async ({ page }) => {
  await page.goto('/explore/?lang=en#topic=nickel&year=2025&country=IDN')
  await page.waitForSelector('#timeOpen')
  await page.locator('#period').press('Tab')
  await expect(page.locator('#globe')).toBeFocused({ timeout: 950 })
  await page.locator('#legend summary').press('Tab')
  await expect(page.locator('#timeOpen')).toBeFocused({ timeout: 950 })
  await page.keyboard.press('Enter')
  await expect(page.locator('#timePlay')).toBeFocused()
  await page.locator('#period').press('Tab')
  await expect(page.locator('#globe')).toBeFocused({ timeout: 950 })
})

test('Preview keeps keyboard focus on the rendered controls for short period lists', async ({
  page,
}) => {
  const { demo } = await import('../atlas/demo.mjs')
  const { buildAtlas } = await import('../scripts/build-atlas.mjs')
  const { gzipSync } = await import('node:zlib')
  const snapshot = demo()
  snapshot[3].earthquakes.years = ['2024-07', '2024-08', '2024-12']
  const body = buildAtlas(gzipSync(JSON.stringify(snapshot)))
  await page.route('/preview/', (route) => route.fulfill({ contentType: 'text/html', body }))
  await page.goto('/preview/#topic=earthquakes')
  const period = page.locator('#period')
  const prev = page.locator('#prev')
  await expect(period).toHaveValue('2024-12')
  await prev.press('Enter')
  await expect(period).toHaveValue('2024-08')
  await expect(prev).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(period).toHaveValue('2024-07')
  await expect(prev).toBeDisabled()
  await expect(period).toBeFocused()
  // macOS opens a native select menu on arrow keys. Use keyboard typeahead there.
  if (process.platform === 'darwin') await period.pressSequentially('2024-08')
  else await page.keyboard.press('ArrowDown')
  await expect(period).toHaveValue('2024-08')
  await expect(period).toBeFocused()

  await page.goto('/preview/#topic=oil')
  const year = page.locator('#year2024')
  await year.press('Enter')
  await expect(year).toHaveAttribute('aria-pressed', 'true')
  await expect(year).toBeFocused()
})

test('Short related topics and source dialogs keep their touch and reading space', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  for (const [lang, hash, label] of [
    ['id', 'gdp-growth', 'PDB'],
    ['en', 'oil', 'Use'],
  ]) {
    await page.goto(`/explore/?lang=${lang}#topic=${hash}`)
    await page.waitForSelector('#watch')
    await page.evaluate(() => document.fonts.ready)
    const link = page.getByRole('button', { name: label, exact: true }).first()
    await expect(link).toBeVisible()
    const size = (await link.boundingBox())!
    expect.soft(size.width).toBeGreaterThanOrEqual(44)
    expect.soft(size.height).toBeGreaterThanOrEqual(44)
  }
  await page.goto('/explore/?lang=en#topic=wars')
  await page.click('#notes')
  const cap = page.locator('#modal .cap'),
    first = page.locator('#content > :first-child')
  const capBox = (await cap.boundingBox())!
  expect.soft((await first.boundingBox())!.y - capBox.y - capBox.height).toBeGreaterThanOrEqual(12)
  await page.locator('#modal').evaluate((d) => (d.scrollTop = d.scrollHeight))
  await expect(page.locator('#close')).toBeInViewport({ ratio: 1 })
  await page.keyboard.press('Escape')
  await expect(page.locator('#notes')).toBeFocused()
})

test('Map keys stay visible and dated on narrow country and comparison views', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const [hash, unit] of [
    ['nickel&country=IDN', 'tonnes'],
    ['nickel&country=IDN&vs=PHL', 'tonnes'],
    ['oil&country=BGD', 'Million barrels per day'],
    ['wars&country=UKR', 'not fighting locations'],
  ]) {
    await page.goto('/explore/?lang=en#topic=' + hash + '&year=2025')
    await page.waitForSelector('#watch')
    const key = page.locator('#legend')
    await expect(key).toBeInViewport({ ratio: 1, timeout: 1400 })
    await expect(key).toContainText(unit)
    if (hash.startsWith('nickel')) {
      await expect(key.locator('.scale span')).toHaveText(['70K', '140K', '270K'])
      await key.locator('summary').press('Enter')
      await expect(key.locator('.limits')).toContainText('140,000–269,999')
      await key.locator('summary').press('Enter')
    }
    await page.click('#prev')
    await expect(page.locator('#period')).toHaveValue('2024')
    await expect(key).toContainText('2024')
  }
})

test('Atlas controls stay with the map on every route, even with a long title', async ({
  page,
}) => {
  for (const [width, height, lang] of [
    [320, 568, 'id'],
    [390, 844, 'en'],
    [1440, 920, 'en'],
  ] as const) {
    await page.setViewportSize({ width, height })
    await page.goto(`/explore/?lang=${lang}#topic=wars&year=2025`)
    await page.waitForSelector('#watch')
    const trigger = page.locator('.left #topics')
    await expect(page.locator('header #topics')).toHaveCount(0)
    await expect(trigger).toBeVisible()
    await expect(page.locator('#period')).toHaveValue('2025')
    await expect(page.locator('#period option')).toHaveCount(5)
    await page.click('#prev')
    await expect(page.locator('#period')).toHaveValue('2024')
    await expect(page.locator('#legend')).toContainText('2024')
    await expect(page.locator('#prev')).toBeFocused()
    await page.click('#next')
    await expect(page.locator('#period')).toBeFocused()
    for (const hash of [
      'topic=liquids-use',
      'topic=nickel&country=IDN',
      'topic=nickel&country=IDN&vs=PHL',
      'country=IDN&profile=1',
      'topic=earthquakes',
      'story=nickel',
    ]) {
      await page.goto(`/explore/?lang=${lang}#${hash}`)
      await expect(trigger).toBeVisible()
      await expect(page.locator('header #topics')).toHaveCount(0)
      await expect(page.locator('#brand svg')).toBeVisible()
      await expect(page.locator('#topics')).toHaveCount(1)
      await page.evaluate(() => document.fonts.ready)
      const button = (await trigger.boundingBox())!
      const head = (await page.locator('header').boundingBox())!
      const globe = (await page.locator('#globe').boundingBox())!
      const panel = (await page.locator('.main .left').boundingBox())!
      expect.soft(panel.y, hash).toBe(head.y + head.height)
      expect(button.y).toBeGreaterThanOrEqual(head.height)
      expect(button.y + button.height).toBeLessThanOrEqual(globe.y + 1)
      expect(button.height).toBeGreaterThanOrEqual(44)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      const date = page.locator('#period:visible,#when:visible')
      if (hash.includes('profile')) await expect(date).toHaveCount(0)
      else {
        await expect(date).toHaveCount(1)
        const box = (await date.boundingBox())!
        expect(box.height).toBeLessThanOrEqual(46)
        expect(box.x).toBeGreaterThanOrEqual(button.x + button.width)
        if (await page.locator('#when').isVisible())
          expect(
            await date.evaluate((el) => {
              const r = document.createRange()
              r.selectNodeContents(el)
              return r.getClientRects().length
            }),
          ).toBe(1)
      }
      await trigger.press('Enter')
      await expect(page.locator('#query')).toBeFocused()
      await page.keyboard.press('Escape')
      await expect(trigger).toBeFocused()
    }
    await openSection(page, 'play')
    await expect(page.locator('#topics')).toBeHidden()
  }
})

test('The utilities and save dialogs use the shared controls on a narrow phone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/')
  await page.waitForSelector('#leaders')
  await page.click('#utilities')
  await expect(page.locator('#close svg')).toBeVisible()
  await page.click('#close')
  await page.click('#save')
  await expect(page.locator('#viewcode')).toHaveCSS('font-size', '16px')
  await expect(page.locator('#copy')).toBeInViewport()
  await page.keyboard.press('Escape')
  await expect(page.locator('#save')).toBeFocused()
})

test('Explore puts the topic and the year on the map and keeps its scale usable', async ({
  page,
}) => {
  await page.goto('/explore/')
  await page.waitForSelector('#leaders')
  await expect(page.locator('.left #topics')).toHaveAccessibleName(/Topics.*Population/, {
    timeout: 850,
  })
  await expect(page.locator('#legend .scale')).toBeVisible()
  await page.click('#legend summary')
  await expect(page.locator('#legend')).toContainText('27,')
  await page.click('#legend summary')
  await page.click('#topics')
  await page.keyboard.press('Escape')
  await expect(page.locator('#topics')).toBeFocused()
  await openSection(page, 'learn')
  await page.click('#stream-home')
  await page.click('#topics')
  await page.click('[data-topic=nickel]')
  await expect(page.locator('header #topics')).toHaveCount(0)
  await expect(page.locator('.left #topics')).toHaveAccessibleName(/Topics.*Nickel/)
  await page.click('#brand')
  await expect(page.locator('#topics')).toHaveCount(1)
})

test('The population summary and the first five ranked places lead into the full reader', async ({
  page,
}) => {
  await page.goto('/explore/')
  await page.waitForSelector('#leaders')
  await expect(page.locator('#reader [data-why=value]')).toHaveText('8.22 billion', {
    timeout: 850,
  })
  await expect(page.locator('#leaders button')).toHaveCount(5)
  await expect(page.locator('#leaders button').first()).toContainText('India')
  await page.click('#lead-IDN')
  await expect(page).toHaveURL(/country=IDN/)
  await page.goBack()
  await expect(page.locator('#lead-IDN')).toBeFocused()
  await page.click('#rankings summary')
  await expect(page.locator('#row-IDN')).toBeVisible()
  await page.click('#language')
  await expect(page.locator('#reader [data-why=value]')).toContainText('8,22 miliar')
  await expect(page.locator('#row-IDN')).toBeVisible()
  await page.click('#reader [data-why=value]')
  await expect(page.locator('dialog')).toBeVisible()
})

test('Atlas workspace keeps the source and question together across screen sizes', async ({
  page,
}) => {
  for (const [width, height] of [
    [1440, 920],
    [390, 844],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height })
    await page.goto('/explore/?lang=en#daily')
    await page.waitForSelector('#askPopulation')
    await page.evaluate(() => document.fonts.ready)
    const map = (await page.locator('#globe').boundingBox())!
    const rank = (await page.locator('#lead-IND').boundingBox())!
    expect(map.width).toBeGreaterThan(width === 1440 ? 570 : width === 390 ? 270 : 156)
    if (width === 1440) expect(rank.x).toBeGreaterThan(map.x + map.width)
    else expect(rank.y).toBeGreaterThan(map.y + map.height)
    await expect(page.locator('.worldSource')).toBeInViewport({ ratio: 1, timeout: 850 })
    if (width < 940) {
      const source = (await page.locator('.worldSource').boundingBox())!
      expect(source.y + source.height).toBeLessThanOrEqual(
        (await page.locator('#streamPaths').boundingBox())!.y,
      )
    }
    const q = (await page.locator('#askPopulation').boundingBox())!
    expect(q.y + q.height).toBeLessThanOrEqual(
      width > 940 ? height : (await page.locator('#streamPaths').boundingBox())!.y,
    )
  }
})

test('Opening the population ranges keeps the key visible deep in the rankings', async ({
  page,
}) => {
  for (const [width, height] of [
    [941, 680],
    [1024, 768],
    [1440, 920],
  ]) {
    await page.setViewportSize({ width, height })
    await page.goto('/explore/?lang=id')
    await page.waitForSelector('#leaders')
    await page.evaluate(() => document.fonts.ready)
    await page.click('#rankings summary')
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight * 0.65))
    const summary = page.locator('#legend summary')
    await expect(summary).toBeInViewport({ ratio: 1 })
    await summary.click()
    await expect(page.locator('#legend .limits')).toBeInViewport({ ratio: 1, timeout: 1500 })
    await expect(summary).toBeInViewport({ ratio: 1 })
    await expect(page.locator('#globe')).toBeInViewport({ ratio: 1 })
    await summary.press('Enter')
    await expect(page.locator('#legend .limits')).toBeHidden()
  }
})

test('The color boundaries line up with the exact ranges, with finger-sized year controls', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/')
  await page.waitForSelector('#leaders')
  for (const lang of ['en', 'id']) {
    if (lang === 'id') await page.click('#language')
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('.worldHeading small')).toHaveCSS('font-size', '12px')
    const scale = (await page.locator('.scale').boundingBox())!
    const ticks = page.locator('.scale span')
    await expect(ticks).toHaveCount(3)
    for (const [index, tick] of (await ticks.all()).entries()) {
      const b = (await tick.boundingBox())!
      expect
        .soft(Math.abs(b.x + b.width / 2 - scale.x - (scale.width * (index + 1)) / 4))
        .toBeLessThan(1)
    }
    for (const id of ['prev', 'period', 'next']) {
      const box = (await page.locator('#' + id).boundingBox())!
      expect.soft(box.width).toBeGreaterThanOrEqual(44)
      expect.soft(box.height).toBeGreaterThanOrEqual(44)
    }
    const topic = (await page.locator('#topics').boundingBox())!
    expect
      .soft(topic.x + topic.width)
      .toBeLessThanOrEqual((await page.locator('#years').boundingBox())!.x)
    const summary = page.locator('#legend summary')
    const scaleText = (await summary.innerText()).trim().replace(/\s+/g, ' ')
    expect((await summary.textContent())?.trim().replace(/\s+/g, ' ')).toBe(scaleText)
    const description = lang === 'en' ? 'Population ranges in people' : 'Rentang jumlah penduduk'
    await expect(summary).toHaveAccessibleName(`${scaleText} · ${description}`, { timeout: 1500 })
    await summary.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('.limits')).toBeVisible()
    await page.keyboard.press('Enter')
  }
})

test('The passage stands out against the ocean', async ({ page }) => {
  await page.addInitScript(() => {
    const ctx = CanvasRenderingContext2D.prototype,
      stroke = ctx.stroke
    ctx.stroke = function (...args: [] | [Path2D]) {
      if (this.canvas.id === 'globe' && !args.length && this.lineWidth === 2.5) {
        this.canvas.dataset.colors = (this.canvas.dataset.colors || '') + this.strokeStyle
      }
      Reflect.apply(stroke, this, args)
    }
  })
  await page.goto('/explore/#topic=routes&route=malacca')
  await expect(page.locator('#globe')).toHaveAttribute('data-colors', /#/, { timeout: 1500 })
  const colors = new Set(
    (await page.locator('#globe').getAttribute('data-colors'))!.match(/#[a-f0-9]{6}/g),
  )
  expect(colors.size).toBe(1)
  function luminance(hex: string) {
    return hex
      .slice(1)
      .match(/../g)!
      .reduce((sum, c, i) => {
        const v = parseInt(c, 16) / 255
        return (
          sum +
          [0.2126, 0.7152, 0.0722][i] * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
        )
      }, 0)
  }
  for (const c of colors)
    for (const sea of ['#2c859b', '#175578', '#123861', '#0c2548'])
      expect((luminance(c) + 0.05) / (luminance(sea) + 0.05), c).toBeGreaterThanOrEqual(3)
})

test('the finder leaves IME selection and confirmation to the input method', async ({ page }) => {
  await page.goto('/explore/?lang=id#topic=population')
  await page.click('#find')
  const query = page.locator('#query')
  await query.fill('IDN')
  await expect(page.locator('#pick-IDN')).toBeVisible()
  const ignored = await query.evaluate((field) =>
    [
      { key: 'ArrowDown', isComposing: true },
      { key: 'Escape', isComposing: true },
      { key: 'Enter', isComposing: true },
      { key: 'ArrowDown', keyCode: 229 },
      { key: 'Enter', keyCode: 229 },
      { key: 'Escape', keyCode: 229 },
    ].every((init) =>
      field.dispatchEvent(
        new KeyboardEvent('keydown', { ...init, bubbles: true, cancelable: true }),
      ),
    ),
  )
  expect(ignored).toBe(true)
  await expect(query).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(page.locator('#pick-IDN')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/country=IDN/)
})

test('Empty search gives an example that works in the chosen language', async ({ page }) => {
  await page.goto('/explore/')
  await page.waitForSelector('#leaders')
  for (const [tab, example, key, en, id] of [
    ['find', 'IDN', '#pick-IDN', 'country code', 'kode negara'],
    ['topics', 'nickel', '[data-topic=nickel]', 'topic', 'topik'],
  ]) {
    for (const lang of ['en', 'id']) {
      if ((await page.locator('html').getAttribute('lang')) !== lang) await page.click('#language')
      await page.click('#' + tab)
      await page.fill('#query', 'zzzzzzzzzz')
      const status = page.locator('#content [role=status]')
      await expect(status).toContainText(lang === 'en' ? en : id)
      const prompt = lang === 'id' && example === 'nickel' ? 'nikel' : example
      await expect(status).toContainText(prompt, { timeout: 850 })
      await page.fill('#query', prompt)
      await expect(page.locator(key)).toBeVisible()
      await page.click('#close')
    }
  }
})

test('The phone topic picker gives short labels and Close a full touch target', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/?lang=en')
  await page.waitForSelector('#leaders')
  await page.click('#topics')
  await page.waitForSelector('.quickTopics [data-topic=oil]')
  await page.evaluate(() => document.fonts.ready)
  const buttons = page.locator('#close, .quickTopics button')
  await expect(buttons).toHaveCount(8)
  expect(
    await buttons.evaluateAll((items) =>
      items
        .filter((el) => {
          const { width, height } = el.getBoundingClientRect()
          return width < 44 || height < 44
        })
        .map((el) => el.id || el.textContent),
    ),
  ).toEqual([])
  await page.click('#close')
  await expect(page.locator('#topics')).toBeFocused()
})

test('The current quick topic stays readable on hover and focus', async ({ page }) => {
  await page.goto('/explore/')
  await page.waitForSelector('#leaders')
  await page.click('#topics')
  const current = page.locator('.quickTopics [aria-current=true]')
  const oil = page.locator('.quickTopics [data-topic=oil]')
  await current.hover()
  await expect(current).toHaveCSS('color', 'rgb(255, 255, 255)')
  await expect(current).toHaveCSS('background-color', 'rgb(0, 103, 86)')
  await oil.hover()
  await expect(oil).toHaveCSS('color', 'rgb(18, 47, 56)')
  await expect(oil).toHaveCSS('background-color', 'rgb(222, 237, 232)')
  await current.focus()
  await expect(current).toBeFocused()
  await expect(current).toHaveCSS('color', 'rgb(255, 255, 255)')
  await expect(current).toHaveCSS('background-color', 'rgb(0, 103, 86)')
})

test('Topic picker groups shortcuts separately from the subject directory', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/?lang=id')
  await page.waitForSelector('#leaders')
  await page.click('#topics')
  const group = page.getByRole('group', { name: 'Mulai di sini' })
  await expect(group.locator('[data-topic]')).toHaveCount(7, { timeout: 850 })
  await expect(group.locator('[data-topic=population]')).toHaveAttribute('aria-current', 'true')
  await group.locator('[data-topic=gdp]').click()
  await page.click('#topics')
  await expect(group.locator('[aria-current=true]')).toHaveAttribute('data-topic', 'gdp')
  await page.click('[data-group=Energy]')
  await page.fill('#query', 'zzzzzzz')
  await expect(page.getByRole('status')).toContainText('Semua kategori')
  await page.click('#alltopics')
  await expect(group).toBeVisible()
})

for (const width of [320, 390, 1440]) {
  test(`Country finder stays anchored through browse, clear and empty states at ${width}`, async ({
    page,
  }) => {
    const height = width === 320 ? 568 : 844
    await page.setViewportSize({ width, height })
    await page.goto('/explore/?lang=en')
    await page.click('#find')
    const modal = page.getByRole('dialog')
    const query = modal.getByRole('searchbox')
    const close = modal.getByRole('button', { name: 'Close dialog' })
    const results = page.locator('#content')
    await expect(query).toBeFocused()
    await page.evaluate(() => document.fonts.ready)
    const box = (await query.boundingBox())!
    const bounds = (await modal.boundingBox())!
    if (width < 600) expect(bounds).toEqual({ x: 0, y: 0, width, height })
    else expect(bounds.width).toBeLessThan(700)
    const closeBox = await close.boundingBox()
    await results.locator('[data-id]').last().scrollIntoViewIfNeeded()
    expect(await results.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
    expect(await close.boundingBox()).toEqual(closeBox)
    for (const text of ['ind', 'Jakarta', 'zzqq']) {
      await query.fill(text)
      expect(await query.boundingBox()).toEqual(box)
      expect(await modal.boundingBox()).toEqual(bounds)
      expect(await results.evaluate((el) => el.scrollTop)).toBe(0)
    }
    await expect(results).toContainText('0 places')
    await expect(results).toContainText('No places found')
    await results.getByRole('button', { name: 'Clear search' }).click()
    await expect(query).toBeFocused()
    await expect(query).toHaveValue('')
    await expect(results.locator('[data-id]')).toHaveCount(239)
    await query.fill('IDN')
    const clear = modal.getByRole('button', { name: 'Clear search' })
    const target = (await clear.boundingBox())!
    expect(Math.min(target.width, target.height)).toBeGreaterThanOrEqual(44)
    await clear.click()
    await expect(query).toBeFocused()
    await query.press('Escape')
    await expect(page.locator('#find')).toBeFocused()
  })
}
