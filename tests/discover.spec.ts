import { openSection } from './open-section.ts'
import { test, expect } from '@playwright/test'
test('one-country coverage has no world rank; death estimates have ranges', async ({ page }) => {
  await page.goto('/explore/#topic=oil-reserves&country=USA')
  await page.waitForSelector('#profile')
  await expect(page.locator('[data-why=rank]')).toHaveCount(0, { timeout: 1000 })
  await expect(page.locator('#reader')).not.toContainText('No verified cause is attached')
  await page.goto('/explore/#topic=battle-deaths&year=2025')
  await page.reload()
  await expect(page.locator('#reader')).toContainText('141,388–237,196', { timeout: 1500 })
  await page.selectOption('#period', '2024')
  await expect(page.locator('#reader')).toContainText('131,580–195,831')
})
for (const width of [320, 390, 1440]) {
  test.describe(`Explore ${width}`, () => {
    test.use({
      viewport: { width, height: width === 320 ? 568 : width === 390 ? 844 : 900 },
      hasTouch: width < 600,
    })
    test('exploration starts with topics and an interactive globe', async ({ page }) => {
      await page.goto('/explore/')
      await page.waitForSelector('#globe')
      await expect(page.locator('#discover')).toBeHidden({
        timeout: 2600,
      })
      await expect(page.locator('#leaders')).toBeVisible()
      await page.click('#topics')
      await page.click('#content [data-topic=oil]')
      await expect(page.locator('#discover')).toBeHidden()
      await page.click('#story')
      await expect(page.locator('#reader')).toContainText('581,668')
      await page.click('#brand')
      await expect(page.locator('.worldHeading')).toBeVisible()
      await page.goBack()
      await expect(page.locator('#reader')).toContainText('581,668')
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    })
  })
}
test('watchlist stores a validated view locally and clears it', async ({ page }) => {
  await page.goto('/explore/#topic=oil&country=IDN&vs=MYS&year=2024')
  await page.waitForSelector('#reader .pair')
  await expect(page.locator('#watch')).toBeVisible({ timeout: 1500 })
  await page.click('#watch')
  await page.reload()
  await expect(page.locator('#watch')).toHaveAttribute('aria-pressed', 'true')
  await page.click('#brand')
  await openSection(page, 'my-world')
  await expect(page.locator('#hub')).toContainText('Indonesia')
  await page.click('#hub .pick[data-view]')
  await expect(page.locator('#reader')).toContainText('Malaysia')
  await expect(page.locator('#period')).toHaveValue('2024')
  await openSection(page, 'my-world')
  await page.click('#forget')
  await page.goto('/explore/#topic=oil&country=IDN&vs=MYS&year=2024')
  await page.reload()
  await expect(page.locator('#watch')).toHaveAttribute('aria-pressed', 'false')
})
for (const lang of ['en', 'id']) {
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [1440, 920],
  ]) {
    test.describe(`My World comparison ${lang} ${width}`, () => {
      test.use({ viewport: { width, height }, hasTouch: width < 600 })
      test('a watched place leads to a dated pair and a clean share link', async ({ page }) => {
        const en = lang === 'en'
        const base = `/explore/?lang=${lang}&ref=private`
        await page.goto(base + '#topic=gdp&country=JPN&year=2023')
        await page.press('#watch', 'Enter')
        await page.goto(base + '#topic=population&year=2024&country=IDN&all=1&list=all')
        await page.press('#watch', 'Enter')
        const storage = () => page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))
        const before = await storage()
        await openSection(page, 'my-world', true)
        await expect(page.locator('#watchHeading')).toHaveText(
          en ? 'Watchlist · 2' : 'Daftar pantauan · 2',
        )
        const card = page.locator('#watchComparison')
        await expect(card).toContainText(
          en ? 'Two places you watch' : 'Dua tempat yang kamu pantau',
          { timeout: 1500 },
        )
        await expect(card).toContainText(en ? 'Population · 2024' : 'Jumlah penduduk · 2024', {
          timeout: 1500,
        })
        await expect(card).toContainText(
          en ? 'Higher value: Indonesia' : 'Nilai lebih tinggi: Indonesia',
        )
        await expect(card).toContainText(en ? '283,487,931' : '283.487.931')
        await expect(card).toContainText(en ? 'Japan' : 'Jepang')
        await expect(card).toContainText(en ? '123,975,371' : '123.975.371')
        await expect(card).toContainText(en ? 'people' : 'jiwa')
        await expect(card.getByRole('link')).toHaveAttribute(
          'href',
          'https://data.worldbank.org/indicator/SP.POP.TOTL',
        )
        expect(
          await card.locator('small').evaluate((credit) => {
            const label = document.createRange()
            label.selectNodeContents(credit.firstChild!)
            return label.getClientRects().length
          }),
        ).toBe(1)
        const open = card.getByRole('button', {
          name: en ? /Explore the comparison/ : /Jelajahi perbandingan/,
        })
        await open.scrollIntoViewIfNeeded()
        for (const target of [open, card.getByRole('link')]) {
          const box = (await target.boundingBox())!
          expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
          expect(box.x + box.width).toBeLessThanOrEqual(width)
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
        const y = await page.evaluate(() => scrollY)
        if (width < 600) await open.tap()
        else await open.press('Enter')
        await expect(page.locator('#reader .pair')).toContainText(en ? 'Japan' : 'Jepang')
        await expect(page.locator('#period')).toHaveValue('2024')
        await expect(page.locator('#compare')).toBeVisible()
        await page.click('#viewActions > summary')
        await page.click('#shareview')
        const shared = new URL(
          `/explore/?lang=${lang}#topic=population&year=2024&measure=output&country=IDN&vs=JPN`,
          page.url(),
        ).href
        await expect(page.locator('#shareurl')).toHaveValue(shared)
        await page.click('#close')
        await page.goBack()
        await expect(open).toBeFocused()
        expect(await page.evaluate(() => scrollY)).toBe(y)
        expect(await storage()).toBe(before)
        await page.locator('.savedViews .pick').first().press('Enter')
        await expect(page).toHaveURL(/country=IDN&all=1&list=all$/)
        await expect(page.locator('#reader .pair')).toHaveCount(0)
      })
    })
  }
}
test('a saved share compares the same measure without sharing list or time controls', async ({
  page,
}) => {
  await page.goto('/explore/?lang=en#topic=oil&year=2024&measure=share&country=IDN&time=2021')
  await page.press('#watch', 'Enter')
  await openSection(page, 'my-world', true)
  const card = page.locator('#watchComparison')
  await expect(card).toContainText('Indonesia: 0.708% of world', { timeout: 1500 })
  await expect(card).toContainText('India: 0.718% of world')
  await page.click('#language')
  await expect(card).toContainText('India: 0,718% dari total dunia')
  await card.getByRole('button').press('Enter')
  await expect(page).toHaveURL(/#topic=oil&year=2024&measure=share&country=IDN&vs=IND$/)
  await expect(page.locator('#reader .pair')).toContainText('0,71%')
})
test('missing readings stay unavailable; a pair of reported zeros is a tie', async ({ page }) => {
  await page.goto('/explore/?lang=id#topic=nickel&year=2025&country=JPN')
  await page.press('#watch', 'Enter')
  await openSection(page, 'my-world', true)
  const card = page.locator('#watchComparison')
  await expect(page.locator('.savedViews .pick')).toContainText('Jepang')
  await expect(card).toHaveCount(0)
  await page.goto('/explore/?lang=id#topic=copper&year=2025&country=DEU')
  await page.press('#watch', 'Enter')
  await openSection(page, 'my-world', true)
  await expect(card).toContainText('Nilai sama')
  await expect(card).toContainText('Jerman: 0 ton')
  await expect(card).toContainText('Jepang: 0 ton')
  await expect(card).toContainText('2025 · Estimasi', { timeout: 1500 })
  await expect(card).toContainText('USGS')
  await card.getByRole('button').press('Enter')
  await expect(page).toHaveURL(/#topic=copper&year=2025&measure=output&country=DEU&vs=JPN$/)
  await expect(page.locator('.pair .amount')).toHaveText(['0', '0'])
  await page.goBack()
  await expect(card.getByRole('button')).toBeFocused()
  await page.press('[data-remove="0"]', 'Enter')
  await expect(card).toHaveCount(0)
  await expect(page.locator('[data-remove="0"]')).toBeFocused()
})
test('offline watch comparison keeps close values distinct and shares only a view code', async ({
  page,
  context,
}) => {
  const { pathToFileURL } = await import('node:url')
  await context.setOffline(true)
  const file = pathToFileURL('out/explore/index.html').href
  await page.goto(file + '?lang=en#topic=population-growth&year=2025&country=FIN')
  await page.press('#watch', 'Enter')
  await openSection(page, 'my-world', true)
  const card = page.locator('#watchComparison')
  await expect(card).toContainText('Higher value: Finland')
  await expect(card).toContainText('0.4353%', { timeout: 1500 })
  await expect(card).toContainText('0.4352%')
  await card.getByRole('button').press('Enter')
  await page.click('#viewActions > summary')
  await page.click('#shareview')
  await expect(page.locator('#viewcode')).toHaveValue(
    'Atlas#topic=population-growth&year=2025&measure=output&country=FIN&vs=BHS',
  )
})
test('when storage is blocked a single watched reading still suggests the nearest peer', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('Storage disabled')
      },
    })
  })
  await page.goto('/explore/?lang=en#topic=oil&year=2024&country=IDN')
  await page.press('#watch', 'Enter')
  await expect(page.locator('#modal')).toContainText('Storage unavailable')
  await page.click('#close')
  await openSection(page, 'my-world', true)
  await expect(page.locator('.savedViews')).toContainText('Storage unavailable')
  const card = page.locator('#watchComparison')
  await expect(card).toContainText('Closest reading', { timeout: 1500 })
  await expect(card).toContainText('Indonesia: 581,981 barrels/day')
  await expect(card).toContainText('India: 589,974 barrels/day')
  await card.getByRole('button').press('Enter')
  await expect(page.locator('#reader .pair')).toContainText('589,974')
  await page.goBack()
  await page.press('#forget', 'Enter')
  await expect(card).toHaveCount(0)
  await expect(page.locator('#directory')).toBeVisible()
})
test('learn from real numbers, then change a shipping assumption', async ({ page }) => {
  await page.goto('/explore/')
  await page.waitForSelector('#leaders')
  await openSection(page, 'play')
  await expect(page.locator('#quiz')).toBeVisible({ timeout: 1500 })
  await page.click('#quiz')
  await page.locator('[data-answer]').first().click()
  await expect(page.locator('#feedback')).toContainText('Source')
  await expect(page.locator('[data-answer]').first()).toBeDisabled()
  await page.click('#nextquiz')
  await expect(page.locator('[data-answer]').first()).toBeEnabled()
  await page.click('#close')
  await openSection(page, 'learn')
  await page.click('#hormuz')
  await expect(page.locator('#outcome')).toContainText('20.9 million')
  await page.fill('#days', '2')
  await page.fill('#divert', '25')
  await expect(page.locator('#outcome')).toContainText('31.35 million')
  await page.fill('#divert', '-1')
  await expect(page.locator('#outcome')).toContainText('Enter')
  await page.click('#see-route')
  await expect(page.locator('#passage')).toHaveValue('hormuz')
})
test('compare changes over two common years and handle zero baseline', async ({ page }) => {
  await page.goto('/explore/#topic=oil&country=IDN&vs=MYS&year=2025')
  await page.waitForSelector('#reader .pair')
  await page.click('#viewActions > summary')
  await expect(page.locator('#interval')).toBeVisible({ timeout: 1500 })
  await page.click('#interval')
  await expect(page.locator('#interval-result')).toContainText('−17.87%')
  await page.selectOption('#begin', '2024')
  await expect(page.locator('#interval-result')).toContainText('581,981')
  await expect(page.locator('#interval-result')).toContainText('Malaysia')
  await page.goto('/explore/#topic=oil&country=ATA&year=2025')
  await page.reload()
  await page.click('#viewActions > summary')
  await page.click('#interval')
  await expect(page.locator('#interval-result')).toContainText('zero')
})
test('general profile has dated figures, map neighbors and a share link', async ({ page }) => {
  await page.goto('/explore/#country=IDN&profile=1')
  await page.waitForSelector('#resume')
  await expect(page.locator('#reader')).toContainText('At a glance', { timeout: 1500 })
  await expect(page.locator('#reader .keyrow[data-topic=oil]')).toContainText('581,668')
  await expect(page.locator('#neighbors')).toContainText('Malaysia')
  await page.click('#viewActions > summary')
  await page.click('#shareview')
  const link = await page.locator('#shareurl').inputValue()
  await page.goto(link)
  await page.reload()
  await expect(page.locator('#resume')).toBeVisible()
  await page.click('#neighbors [data-id=MYS]')
  await expect(page.locator('h1')).toHaveText('Malaysia')
})
test('return from a country preserves the opening map and the saved code opens correctly', async ({
  page,
}) => {
  await page.goto('/explore/')
  await page.waitForSelector('#leaders')
  await page.click('#find')
  await page.fill('#query', 'IDN')
  await page.click('#pick-IDN')
  await page.click('#back')
  await expect(page.locator('#leaders')).toBeVisible({ timeout: 1500 })
  await page.click('#save')
  await expect(page.locator('#viewcode')).toHaveValue(/^Atlas#topic=.+&year=.+&measure=output/)
})
test('all flagship subjects have records, dates and source explanations', async ({ page }) => {
  const issues: string[] = []
  page.on('pageerror', (e) => issues.push(e.message))
  await page.goto('/explore/')
  await page.waitForSelector('#leaders')
  await page.click('#topics')
  for (const key of ['wars', 'routes', 'population', 'gdp', 'oil', 'nickel'])
    await expect(page.locator('#content [data-topic=' + key + ']')).toBeVisible()
  await page.click('#content [data-topic=wars]')
  await expect(page.locator('#legend')).toContainText('not fighting locations')
  await expect(page.locator('#reader')).toContainText('not a live map')
  await expect(page.locator('#stats')).toContainText('13')
  await page.selectOption('#period', '2021')
  await expect(page.locator('#when')).toHaveText('2021')
  await page.click('#brand')
  await page.click('#topics')
  await page.click('#content [data-topic=nickel]')
  await page.click('#row-IDN')
  await expect(page.locator('#reader')).toContainText('processing plants')
  await expect(page.locator('#reader')).toContainText('66.7%')
  await page.click('#brand')
  await openSection(page, 'learn')
  await page.click('#hub [data-view*="vs=IDN"]')
  await expect(page.locator('#reader')).toContainText('output per person')
  await page.click('#viewActions > summary')
  await page.click('#interval')
  await expect(page.locator('#interval-result')).toContainText('Japan')
  await page.click('#close')
  await page.click('#brand')
  await page.click('#topics')
  await page.click('#content [data-topic=population]')
  await page.click('#find')
  await page.fill('#query', 'IDN')
  await page.click('#pick-IDN')
  await page.click('[data-why=value][data-for=IDN]')
  await expect(page.locator('#content')).toContainText('worldwide')
  await expect(page.locator('#content a').first()).toHaveAttribute('href', /^https:/)
  expect(issues).toEqual([])
})
test('a reveal survives translation and comparison Back without saving a guess or earning XP', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date('2026-01-10T12:00Z'))
  await page.goto('/explore/?lang=en#daily')
  const question = page.locator('#askPopulation')
  const compare = page.locator('#compareAnswer')
  const saved = () =>
    page.evaluate(() =>
      JSON.stringify([history.state, location.href, localStorage, sessionStorage]),
    )
  await expect(question).toContainText('Canada')
  const before = await saved()
  await page.click('[data-guess=CAN]')
  await expect(question).toContainText('The answer')
  await expect(question).toContainText('Spain has 7.71 million more people.')
  expect(await saved()).toBe(before)
  await page.click('#language')
  await expect(question).toContainText('Jawabannya', { timeout: 1200 })
  await expect(question).toContainText('Penduduk Spanyol lebih banyak 7,71 juta jiwa.')
  await expect(compare).toHaveAccessibleName('Jelajahi perbandingan')
  await compare.press('Enter')
  await expect(page.locator('.pair').first()).toContainText('Kanada')
  await page.goBack()
  await expect(compare).toBeFocused()
  await expect(page.locator('#discover')).toHaveAttribute('data-winner', 'ESP')
  await page.click('#language')
  await expect(question).toContainText('The answer')
  await openSection(page, 'my-world')
  await expect(page.locator('#playStats')).toHaveText('0 XP · Streak: 0')
  await page.goBack()
  await expect(page).toHaveURL(/#you$/)
  await page.goBack()
  await expect(question).toContainText('The answer')
  await page.reload()
  await expect(question.locator('[data-guess]')).toHaveCount(2)
  await expect(page.locator('#discover')).not.toHaveAttribute('data-winner')
})
test('reopening Learn after UTC midnight matches a fresh tab’s daily discovery', async ({
  page,
  context,
}) => {
  await page.clock.setFixedTime(new Date('2026-02-03T23:59:59Z'))
  await page.goto('/explore/?lang=en#learn')
  const daily = page.locator('#daily')
  const yesterday = await daily.getAttribute('data-view')
  await page.click('#stream-home')
  await expect(daily).toBeHidden()

  await page.clock.setFixedTime(new Date('2026-02-04T00:00:00Z'))
  await openSection(page, 'learn')
  await expect(daily).toBeVisible()
  const fresh = await context.newPage()
  await fresh.goto('/explore/?lang=en#learn')
  const today = fresh.locator('#daily')
  await expect(today).toHaveAttribute('data-view', /^#topic=population&/)
  const expected = await today.getAttribute('data-view')
  expect(expected).not.toBe(yesterday)
  expect(await daily.getAttribute('data-view')).toBe(expected)
  expect(await daily.innerText()).toBe(await today.innerText())
})
test.describe('Learn daily discovery', () => {
  test.use({ timezoneId: 'Asia/Jakarta', viewport: { width: 320, height: 568 }, hasTouch: true })

  test.beforeEach(async ({ page }) => {
    await page.clock.install({ time: new Date('2026-02-03T23:58:00Z') })
    await page.clock.pauseAt(new Date('2026-02-03T23:59:55Z'))
  })

  test('an open card rolls over at UTC midnight without moving the reader', async ({ page }) => {
    await page.goto('/explore/?lang=id#learn')
    const daily = page.locator('#daily')
    await expect(daily).toHaveAttribute('data-view', /^#topic=liquids-use&/)
    await daily.focus()
    await page.evaluate(() => window.scrollBy(0, -100))
    const y = await page.evaluate(() => window.scrollY)
    expect(y).toBeGreaterThan(0)
    await page.clock.fastForward(4999)
    await expect(daily).toHaveAttribute('data-view', /^#topic=liquids-use&/)
    await page.clock.fastForward(1)
    await expect(daily).toHaveAttribute('data-view', '#topic=population&country=CHN&year=2025', {
      timeout: 1200,
    })
    await expect(daily).toContainText('Temuan hari ini')
    await expect(daily).toContainText('Tiongkok')
    await expect(daily).toContainText('jiwa')
    await expect(daily).toBeFocused()
    expect(await page.evaluate(() => window.scrollY)).toBe(y)
    await page.focus('#studyWeek')
    await page.clock.fastForward(86400000)
    await expect(daily).toHaveAttribute('data-view', /^#topic=gdp&/)
    await expect(page.locator('#studyWeek')).toBeFocused()
    await expect(page).toHaveURL(/lang=id#learn$/)
  })

  test('holding Space across midnight cannot choose the replacement', async ({ page }) => {
    await page.goto('/explore/?lang=en#learn')
    const daily = page.locator('#daily')
    await daily.focus()
    const previous = await daily.evaluateHandle((button: HTMLButtonElement) => button)
    await page.keyboard.down('Space')
    await page.clock.fastForward(5000)
    await page.keyboard.down('Space') // auto-repeat after the card changes
    await page.keyboard.up('Space')
    expect(await page.evaluate(() => location.hash)).toBe('#learn')
    expect(await previous.evaluate((button) => button.isConnected)).toBe(false)
    await previous.evaluate((button) => button.click())
    await expect(daily).toBeFocused()
    await expect(daily).toContainText('China')
    await page.keyboard.press('Space')
    await expect(page).toHaveURL(/#topic=population.*year=2025.*country=CHN/)
    await page.goBack()
    await expect(page).toHaveURL(/#learn$/)
    await expect(daily).toBeFocused()
  })

  for (const input of ['tap', 'Enter']) {
    test(`a stale ${input} before the timer only refreshes the card`, async ({ page }) => {
      await page.goto('/explore/?lang=en#learn')
      const daily = page.locator('#daily')
      await daily.focus()
      await page.clock.setSystemTime(new Date('2026-02-04T00:00Z'))
      await expect(daily).toHaveAttribute('data-view', /^#topic=liquids-use&/)
      if (input === 'tap') await daily.locator('strong').tap()
      else {
        await page.keyboard.down('Enter')
        expect(await page.evaluate(() => location.hash)).toBe('#learn')
        await page.keyboard.down('Enter') // auto-repeat on the newly focused button
        await page.keyboard.up('Enter')
      }
      expect(await page.evaluate(() => location.hash)).toBe('#learn')
      await expect(daily).toBeFocused()
      await expect(daily).toContainText('China')
      await page.clock.fastForward(5000)
      if (input === 'tap') await daily.tap()
      else await page.keyboard.press('Enter')
      await expect(page).toHaveURL(/#topic=population.*year=2025.*country=CHN/)
      await page.goBack()
      await expect(page).toHaveURL(/#learn$/)
      await expect(daily).toBeFocused()
    })
  }

  for (const event of ['focus', 'visibilitychange']) {
    test(`resuming on ${event} refreshes before the timer and rearms for UTC`, async ({ page }) => {
      await page.goto('/explore/?lang=en#learn')
      await page.click('#language')
      const daily = page.locator('#daily')
      await daily.focus()
      await page.clock.setSystemTime(new Date('2026-02-04T23:59:58Z'))
      await page.evaluate((type) => {
        const target = type === 'focus' ? window : document
        target.dispatchEvent(new Event(type))
      }, event)
      await expect(daily).toContainText('Tiongkok', { timeout: 1200 })
      await expect(daily).toBeFocused()
      await page.clock.fastForward(2000)
      await expect(daily).toHaveAttribute('data-view', /^#topic=gdp&/)
      await expect(daily).toContainText('Temuan hari ini')
      await expect(daily).toBeFocused()
    })
  }

  test('a cancelled touch does not swallow a current mouse click', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/explore/?lang=en#learn')
    const daily = page.locator('#daily')
    await daily.scrollIntoViewIfNeeded()
    const box = (await daily.boundingBox())!
    const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
    const cdp = await page.context().newCDPSession(page)
    await page.mouse.move(point.x, point.y)
    await page.mouse.down()
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] })
    await page.mouse.up()
    await expect(page).toHaveURL(/#topic=liquids-use.*year=2025.*country=USA/)
  })

  for (const end of ['pointercancel', 'pointerup']) {
    test(`a delayed touch click survives an unrelated ${end} outside the card`, async ({
      page,
    }) => {
      await page.goto('/explore/?lang=en#learn')
      const daily = page.locator('#daily')
      const touch = { pointerType: 'touch', pointerId: 7, isPrimary: true, bubbles: true }
      await daily.evaluate(
        (button, { touch, end }) => {
          const pen = { ...touch, pointerType: 'pen', pointerId: 8 }
          button.dispatchEvent(new PointerEvent('pointerdown', touch))
          button.dispatchEvent(new PointerEvent('pointerdown', pen))
          button.dispatchEvent(new PointerEvent('pointerup', touch))
          document.body.dispatchEvent(new PointerEvent(end, pen))
        },
        { touch, end },
      )
      await page.clock.fastForward(250)
      await daily.evaluate((button, init) => {
        button.dispatchEvent(new PointerEvent('click', { ...init, detail: 1 }))
      }, touch)
      await expect(page).toHaveURL(/#topic=liquids-use.*year=2025.*country=USA/)
    })

    test(`a ${end} without a click cannot authorize a later click with the same ID`, async ({
      page,
    }) => {
      await page.goto('/explore/?lang=en#learn')
      const daily = page.locator('#daily')
      const touch = { pointerType: 'touch', pointerId: 7, isPrimary: true, bubbles: true }
      await daily.evaluate(
        (button, { touch, end }) => {
          button.dispatchEvent(new PointerEvent('pointerdown', touch))
          button.dispatchEvent(new PointerEvent(end, touch))
        },
        { touch, end },
      )
      if (end === 'pointerup') await page.clock.fastForward(1000)
      await daily.evaluate((button, init) => {
        button.dispatchEvent(new PointerEvent('click', { ...init, detail: 1 }))
      }, touch)
      expect(new URL(page.url()).hash).toBe('#learn')
      // A fresh tap or a pointer-free assistive click still works.
      if (end === 'pointerup') await daily.tap()
      else await daily.evaluate((button: HTMLButtonElement) => button.click())
      await expect(page).toHaveURL(/#topic=liquids-use&/)
    })
  }

  test('overlapping releases authorize only their own click, once each', async ({ page }) => {
    await page.goto('/explore/?lang=en#learn')
    const accepted = await page.locator('#daily').evaluate((button) => {
      // Observe clicks that reached the hub without navigating away after the first one.
      const clicks: number[] = []
      document.querySelector('#sectionBody')!.addEventListener('click', (event) => {
        event.stopPropagation()
        clicks.push(event instanceof PointerEvent ? event.pointerId : -1)
      })
      const touch = { pointerType: 'touch', pointerId: 7, isPrimary: true, bubbles: true }
      const pen = { ...touch, pointerType: 'pen', pointerId: 8 }
      for (const pointer of [touch, pen]) {
        button.dispatchEvent(new PointerEvent('pointerdown', pointer))
        button.dispatchEvent(new PointerEvent('pointerup', pointer))
      }
      button.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
      for (const pointer of [touch, touch, pen, pen])
        button.dispatchEvent(new PointerEvent('click', { ...pointer, detail: 1 }))
      return clicks
    })
    expect(accepted).toEqual([7, 8])
  })

  for (const withMouse of [false, true]) {
    const suffix = withMouse ? ' even with a new mouse press' : ''
    test(`a touch started before midnight cannot open the next discovery${suffix}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 390, height: 844 })
      await page.goto('/explore/?lang=en#learn')
      const daily = page.locator('#daily')
      await daily.scrollIntoViewIfNeeded()
      const box = (await daily.boundingBox())!
      const point = { x: box.x + 35, y: box.y + 32 }
      const cdp = await page.context().newCDPSession(page)
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] })
      await page.clock.fastForward(5000)
      await expect(daily).toContainText('China')
      if (withMouse) {
        await page.mouse.move(point.x, point.y)
        await page.mouse.down()
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      expect(await page.evaluate(() => location.hash)).toBe('#learn')
      if (withMouse) {
        await page.mouse.move(0, 0)
        await page.mouse.up()
      }
      await daily.tap()
      await expect(page).toHaveURL(/#topic=population.*year=2025.*country=CHN/)
    })
  }
})
test('Back preserves the Home camera on the same UTC day and recenters it after midnight', async ({
  page,
}) => {
  await page.clock.install({ time: new Date('2026-01-10T23:58:00Z') })
  await page.clock.pauseAt(new Date('2026-01-10T23:59:55Z'))
  await page.goto('/explore/?lang=en#daily')
  await expect(page.locator('[data-guess=CAN]')).toBeVisible()
  await page.press('#plus', 'Enter')
  await openSection(page, 'learn')
  await page.goBack()
  await expect(page).toHaveURL(/#browse$/)
  await page.goBack()
  await expect(page.locator('[data-guess=CAN]')).toBeVisible()
  await expect(page.locator('#minus')).toBeEnabled()
  await page.goForward()
  await page.goForward()
  await expect(page).toHaveURL(/#learn$/)
  await page.clock.fastForward(5100)
  await page.goBack()
  await page.goBack()
  await expect(page.locator('[data-guess=IND]')).toBeVisible()
  await expect(page.locator('[data-globe-place=IND]')).toBeVisible({ timeout: 1200 })
  await expect(page.locator('[data-globe-place=CHN]')).toBeVisible()
  await expect(page.locator('#minus')).toBeDisabled()
  await openSection(page, 'learn')
  await page.goBack()
  await page.goBack()
  expect(await page.evaluate(() => history.state.lon)).toBeGreaterThan(70)
  await page.goForward()
  await page.click('#stream-home')
  await expect(page.locator('#leaders')).toBeVisible()
  await expect(page.locator('[data-globe-place=IND]')).toHaveCount(0)
})
test('returning from a country uses the rendered Home day even if its midnight timer was late', async ({
  page,
}) => {
  await page.clock.install({ time: new Date('2026-01-10T23:58:00Z') })
  await page.clock.pauseAt(new Date('2026-01-10T23:59:55Z'))
  await page.goto('/explore/?lang=en#daily')
  await expect(page.locator('[data-guess=CAN]')).toBeVisible()
  await page.press('#plus', 'Enter')
  await page.clock.setSystemTime(new Date('2026-01-11T00:00Z'))
  await page.press('#lead-IND', 'Enter')
  await page.press('#back', 'Enter')
  await expect(page.locator('[data-guess=IND]')).toBeVisible()
  await expect(page.locator('#minus')).toBeDisabled({ timeout: 1200 })
  await expect(page.locator('[data-globe-place=CHN]')).toBeVisible()
})
test('a stale guess or comparison at UTC midnight refreshes the pair instead of answering or opening it', async ({
  page,
}) => {
  await page.clock.install({ time: new Date('2026-01-10T23:58:00Z') })
  await page.clock.pauseAt(new Date('2026-01-10T23:59:59Z'))
  await page.goto('/explore/?lang=en#daily')
  await expect(page.locator('#askPopulation')).toContainText('Canada')
  await page.clock.setSystemTime(new Date('2026-01-11T00:00Z'))
  await page.press('[data-guess=ESP]', 'Enter')
  await expect(page.locator('[data-guess=IND]')).toBeFocused({ timeout: 1200 })
  await expect(page.locator('[data-guess=CHN]')).toHaveAccessibleName('China')
  await expect(page.locator('#discover')).not.toHaveAttribute('data-winner')
  await expect(page.locator('#compareAnswer')).toHaveCount(0)
  await page.keyboard.press('Enter')
  await expect(page.locator('#discover')).toHaveAttribute('data-winner', 'IND')
  await page.clock.setSystemTime(new Date('2026-01-18T00:00Z'))
  await page.press('#compareAnswer', 'Enter')
  await expect(page).toHaveURL(/#daily$/)
  await expect(page.locator('[data-guess=IND]')).toBeFocused()
  await expect(page.locator('#discover')).not.toHaveAttribute('data-winner')
})
test('an open reveal resets at UTC midnight without moving focus out of the reader', async ({
  page,
}) => {
  await page.clock.install({ time: new Date('2026-01-10T23:58:00Z') })
  await page.clock.pauseAt(new Date('2026-01-10T23:59:55Z'))
  await page.goto('/explore/?lang=id#daily')
  await page.press('[data-guess=ESP]', 'Enter')
  await expect(page.locator('#askPopulation')).toContainText('Spanyol')
  await page.clock.fastForward(5100)
  await expect(page.locator('[data-guess=IND]')).toBeFocused({ timeout: 1200 })
  await expect(page.locator('[data-guess=CHN]')).toHaveAccessibleName('Tiongkok')
  await expect(page.locator('#discover')).not.toHaveAttribute('data-winner')
  await page.click('#language')
  await expect(page.locator('[data-guess=CHN]')).toHaveAccessibleName('China')
})
test('a clock rollback preserves the focused reveal and zoom until the new UTC midnight', async ({
  page,
}) => {
  const issues: string[] = []
  page.on('pageerror', (e) => issues.push(e.message))
  await page.clock.install({ time: new Date('2026-01-10T23:58:00Z') })
  await page.clock.pauseAt(new Date('2026-01-10T23:59:55Z'))
  await page.goto('/explore/?lang=en#daily')
  await page.press('#plus', 'Enter')
  await page.press('[data-guess=ESP]', 'Enter')
  const compare = page.locator('#compareAnswer')
  await expect(compare).toBeFocused()
  await expect(page.locator('#minus')).toBeEnabled()
  await page.clock.setSystemTime(new Date('2026-01-10T23:59:45Z'))
  await page.clock.fastForward(5000)
  expect(issues).toEqual([])
  await expect(compare).toBeFocused()
  await expect(page.locator('#minus')).toBeEnabled()
  await expect(page.locator('#discover')).toHaveAttribute('data-winner', 'ESP')
  await page.clock.fastForward(10000)
  await expect(page.locator('[data-guess=IND]')).toBeFocused({ timeout: 1200 })
  await expect(page.locator('#minus')).toBeDisabled()
  await expect(page.locator('#discover')).not.toHaveAttribute('data-winner')
})
for (const reducedMotion of ['reduce', 'no-preference'] as const) {
  test(`holding Space on France cannot open Germany at midnight (${reducedMotion})`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion })
    await page.clock.install({ time: new Date('2026-01-08T23:58:00Z') })
    await page.clock.pauseAt(new Date('2026-01-08T23:59:55Z'))
    await page.goto('/explore/?lang=en#daily')
    const france = page.locator('[data-globe-place=FRA]')
    const germany = page.locator('[data-globe-place=DEU]')
    await france.focus()
    await page.clock.fastForward(1500)
    await expect(france).toBeFocused()
    const oldLabel = await france.evaluateHandle((button: HTMLButtonElement) => button)
    await page.keyboard.down('Space')
    await page.clock.fastForward(3500)
    await expect(germany).toHaveAccessibleName('Explore Germany')
    await page.keyboard.up('Space')
    expect(await page.evaluate(() => location.hash)).toBe('#daily')
    expect(await oldLabel.evaluate((button) => button.isConnected)).toBe(false)
    await oldLabel.evaluate((button) => button.click())
    expect(await page.evaluate(() => location.hash)).toBe('#daily')
    await germany.focus()
    await page.clock.fastForward(700)
    await expect(germany).toBeFocused()
    await page.keyboard.press('Space')
    await expect(page).toHaveURL(/country=DEU/)
  })
}
test('a stale globe label cannot open a country before the midnight timer runs', async ({
  page,
}) => {
  await page.clock.install({ time: new Date('2026-01-08T23:58:00Z') })
  await page.clock.pauseAt(new Date('2026-01-08T23:59:55Z'))
  await page.goto('/explore/?lang=en#daily')
  await page.focus('[data-globe-place=FRA]')
  await page.clock.setSystemTime(new Date('2026-01-09T00:00Z'))
  await page.keyboard.press('Enter')
  expect(await page.evaluate(() => location.hash)).toBe('#daily')
  await expect(page.locator('[data-globe-place=DEU]')).toHaveAccessibleName('Explore Germany')
})
test('more discoveries compare the same pair on dated density and growth', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.clock.setFixedTime(new Date('2026-01-06T12:00Z'))
  await page.goto('/explore/?lang=en#daily')
  const more = page.locator('#moreDiscoveries')
  await expect(page.locator('[data-guess=MEX]')).toBeVisible()
  await expect(more).toHaveCount(0)
  await page.click('[data-guess=JPN]')
  await expect(more).toHaveAttribute('aria-expanded', 'false', { timeout: 1200 })
  await more.press('Enter')
  await expect(more).toHaveAttribute('aria-expanded', 'true')
  const density = page.locator('#discoverDensity')
  await expect(density).toContainText('Which is more densely populated? · 2024')
  await density.press('Enter')
  await expect(page).toHaveURL(/topic=population-density.*year=2024.*country=MEX.*vs=JPN/)
  await expect(page.locator('.pair').first()).toContainText('Mexico')
  await page.goBack()
  await expect(density).toBeFocused()
  await page.click('#language')
  await expect(density).toContainText('Mana yang lebih padat penduduknya? · 2024')
  const growth = page.locator('#discoverGrowth')
  await expect(growth).toContainText('Mana yang pertumbuhan penduduknya lebih cepat? · 2025')
  for (const button of await page.locator('#askPopulation button').all()) {
    const box = (await button.boundingBox())!
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
    expect(box.x + box.width).toBeLessThanOrEqual(320)
  }
  await growth.click()
  await expect(page).toHaveURL(/topic=population-growth.*year=2025.*country=MEX.*vs=JPN/)
  await expect(page.locator('.pair').first()).toContainText('Jepang')
  await page.goBack()
  await expect(growth).toBeFocused()
  await more.click()
  await expect(growth).toBeHidden()
})
test('the answer stays beside the globe and only moves when motion is enabled', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.clock.setFixedTime(new Date('2026-01-10T12:00Z'))
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    await page.emulateMedia({ reducedMotion })
    await page.goto('/explore/?lang=en#daily')
    await page.waitForSelector('[data-guess=ESP]')
    await page.evaluate(() => document.fonts.ready)
    const globe = await page.locator('#globe').boundingBox()
    await page.click('[data-guess=ESP]')
    await expect(page.locator('#compareAnswer')).toBeFocused()
    const animations = await page
      .locator('#askPopulation .barline')
      .evaluateAll((nodes) => nodes.map((el) => getComputedStyle(el).animationName))
    expect(animations).toEqual(
      reducedMotion === 'reduce' ? ['none', 'none'] : ['populationBar', 'populationBar'],
    )
    expect((await page.locator('#globe').boundingBox())!.y).toBe(globe!.y)
    await expect(page.locator('#askPopulation h2')).toHaveText(
      'Spain has 7.71 million more people.',
    )
    await page.reload()
  }
})
