import { expect, test } from '@playwright/test'

test('keyboard rings and icon targets follow the shared control tokens', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/explore/?lang=en#home')
  await page.locator('#leaders').waitFor()
  const find = page.locator('#find')
  await page.locator('#stream-home').press('Tab')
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
  ['home', '#leaders button:first-child i i', 'background-color'],
  ['daily', '#askPopulation [data-guess]:first-child span', 'background-color'],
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
        const activeIcon = page.locator(
          '#streamPaths [aria-current] svg, #stream-you[aria-current] svg',
        )
        await expect(activeIcon).toBeVisible()
        await expect(activeIcon).toHaveCSS('width', '20px')
        await expect(page.locator(selector)).toHaveCSS(
          property,
          hash === 'home' ? 'rgb(167, 243, 229)' : 'rgb(255, 207, 116)',
        )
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

for (const lang of ['en', 'id']) {
  test(`Play prompts precede equally styled choices and source tools (${lang})`, async ({
    page,
  }) => {
    await page.goto(`/feed/?lang=${lang}#practice=indonesia-nickel`)
    const article = page.locator('[data-card]')
    await expect(article.locator('[data-pick]')).toHaveCount(3)
    await page.evaluate(() => document.fonts.ready)
    for (const [width, height] of [
      [390, 844],
      [1440, 920],
      [320, 568],
    ]) {
      await page.setViewportSize({ width, height })
      const layout = await article.evaluate((el) => {
        const prompt = el.querySelector('h1')!
        const choices = Array.from(el.querySelectorAll('[data-pick]'))
        const tools = el.querySelector('.feedTools')!
        const rects = [prompt, ...choices, tools].map((node) => node.getBoundingClientRect())
        return {
          ordered: choices.every((choice) =>
            Boolean(prompt.compareDocumentPosition(choice) & Node.DOCUMENT_POSITION_FOLLOWING),
          ),
          stacked: rects.slice(1).every((box, i) => box.top >= rects[i].bottom - 1),
          withinScreen:
            rects.at(-1)!.bottom <=
            document.querySelector('#stream')!.getBoundingClientRect().bottom + 1,
          colors: new Set(choices.map((choice) => getComputedStyle(choice).color)).size,
          overflow: el.scrollWidth > el.clientWidth,
        }
      })
      expect(layout).toEqual({
        ordered: true,
        stacked: true,
        withinScreen: true,
        colors: 1,
        overflow: false,
      })
    }
    const pick = article.locator('[data-pick="1"]')
    await pick.press('Enter')
    await expect(pick).toHaveAttribute('aria-pressed', 'true')
    await expect(article.locator('.feedPlaces')).toContainText('Indonesia')
    await article.locator('[data-reveal]').press('Enter')
    await expect(article.locator('[data-insight]')).toBeFocused()
  })
}

test('a practice story names the source for screen readers before a guess', async ({ page }) => {
  await page.goto('/feed/?lang=en#practice=indonesia-nickel')
  const source = page.getByRole('button', { name: 'Evidence and sources' })
  await expect(source).toHaveAccessibleDescription('Source: USGS', { timeout: 1500 })
  await page.locator('[data-pick="1"]').click()
  await expect(source).toHaveAccessibleDescription('Indonesia · USGS')
})

test('the Discover wordmark returns to the daily globe on desktop and phone', async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/feed/?lang=en#browse')
    await page.locator('.feedLine a[href="#home"]').click({ timeout: 1800 })
    await expect(page.locator('#leaders')).toBeVisible()
    await expect(page).toHaveURL(/#home$/)
  }
})

test('rankings and revealed actions keep a dark hover surface', async ({ page }) => {
  await page.goto('/explore/?lang=en#home')
  const row = page.locator('#leaders button').first()
  await row.hover()
  await expect(row).toHaveCSS('background-color', 'rgb(23, 53, 72)', { timeout: 1000 })
  await page.goto('/explore/?lang=en#daily')
  await page.locator('[data-guess]').first().click()
  const more = page.locator('#moreDiscoveries')
  await more.hover()
  await expect(more).toHaveCSS('background-color', 'rgb(23, 53, 72)')
})
test('first visit lets readers open the globe without completing setup', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/feed/?lang=id#feed')
  await page.locator('.feedLine a[href="#home"]').press('Enter', { timeout: 2000 })
  await expect(page.locator('#leaders')).toBeVisible()
  await page.goBack()
  await expect(page.locator('[data-skip]')).toBeVisible()
})

for (const [width, height] of [
  [320, 568],
  [390, 844],
  [1440, 920],
]) {
  test(`navigation stays put across Home, World, Learn and You at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/feed/?lang=id#feed')
    await page.locator('[data-skip]').click()
    await expect(page.locator('[data-card]')).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    const links = page.locator('#streamPaths a')
    const positions = () =>
      links.evaluateAll((items) => items.map((item) => item.getBoundingClientRect().toJSON()))
    const before = await positions()
    expect(before).toHaveLength(3)
    for (const id of ['home', 'browse', 'you', 'start']) {
      const link = page.locator('#stream-' + id)
      await link.click()
      await expect(link).toHaveAttribute('aria-current', 'page')
      expect(await positions()).toEqual(before)
    }
  })
  test(`a shared story continues into Home and Back restores the link at ${width}`, async ({
    browser,
  }) => {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: width === 390,
      isMobile: width === 390,
      reducedMotion: width === 390 ? 'no-preference' : 'reduce',
    })
    await page.goto('/feed/?lang=en#read=indonesia-nickel')
    const card = page.locator('[data-card]')
    await expect(card).toHaveAttribute('data-card', 'indonesia-nickel')
    await page.locator('#stream').evaluate((el) => (el.scrollTop = el.scrollHeight))
    if (width === 1440) {
      await page.mouse.move(760, 420)
      await page.mouse.wheel(0, 180)
    } else if (width === 390) {
      const client = await page.context().newCDPSession(page)
      for (const [type, y] of [
        ['touchStart', 540],
        ['touchMove', 480],
        ['touchMove', 400],
        ['touchMove', 300],
        ['touchEnd', 0],
      ] as const)
        await client.send('Input.dispatchTouchEvent', {
          type,
          touchPoints: y ? [{ x: 150, y }] : [],
        })
    } else await page.keyboard.press('PageDown')
    await expect(page).toHaveURL(/#feed$/, { timeout: 2000 })
    await expect(card).toBeVisible()
    await expect(card).not.toHaveAttribute('data-card', 'indonesia-nickel')
    await page.goBack()
    await expect(page).toHaveURL(/#read=indonesia-nickel$/)
    await expect(card).toHaveAttribute('data-card', 'indonesia-nickel')
    await page.close()
  })
}
for (const lang of ['en', 'id']) {
  test(`You groups reading, preferences and privacy in ${lang}`, async ({ page }) => {
    await page.goto(`/feed/?lang=${lang}#you`)
    const region = (name: string) => page.getByRole('region', { name, exact: true })
    const library = region(lang === 'en' ? 'Library' : 'Koleksi')
    await expect(library.locator('[href="#my-world"]')).toBeVisible()
    await expect(library.locator('[data-bookmarks]')).toBeVisible()
    await expect(
      region(lang === 'en' ? 'Preferences' : 'Preferensi').locator('[href="#interests"]'),
    ).toBeVisible()
    const privacy = region(lang === 'en' ? 'Privacy and data' : 'Privasi dan data')
    await expect(privacy.locator('[data-local-copy]')).toBeVisible()
    await expect(privacy.locator('[data-reset-feed]')).toBeVisible()
  })
}

test('a shared story menu can resume an existing Home visit with a click', async ({ page }) => {
  await page.goto('/feed/?lang=id#feed')
  await page.locator('[data-skip]').click()
  const card = page.locator('[data-card]')
  await expect(card).toBeVisible()
  const previous = await card.getAttribute('data-card')
  const shared = previous === 'indonesia-nickel' ? 'hormuz-week' : 'indonesia-nickel'
  await page.goto('/feed/?lang=id#read=' + shared)
  await expect(card).toHaveAttribute('data-card', shared)
  await card.locator('[data-feedback]').click()
  const next = page.getByRole('dialog').getByRole('button', { name: 'Cerita berikutnya' })
  await expect(next).toBeVisible({ timeout: 1200 })
  await next.click()
  await expect(page).toHaveURL(/#feed$/)
  await expect(card).toHaveAttribute('data-card', previous!)
  await expect(card.locator('h1')).toBeFocused()
})

for (const lang of ['en', 'id']) {
  test(`Globe opens on data with a direct table and the daily game lives in Play (${lang})`, async ({
    page,
  }) => {
    await page.goto('/feed/?lang=' + lang + '#home')
    const panel = page.locator('#reader')
    await expect(panel.locator('#leaders button')).toHaveCount(5)
    await expect(page.locator('#askPopulation')).toHaveCount(0, { timeout: 1000 })
    await expect(page.locator('[data-globe-place]')).toHaveCount(0)
    await expect(panel.locator('details')).toHaveCount(1)
    await panel.locator('#showSeries').click()
    await expect(page.getByRole('dialog').locator('table')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(panel.locator('#showSeries')).toBeFocused()
    await page.locator('#stream-browse').click()
    await page.locator('#stream a[href="#practice"]').click()
    await page.locator('#stream [href="#play"]').click()
    await page.locator('#populationGame').click()
    await expect(page.locator('#askPopulation [data-guess]')).toHaveCount(2)
    await page.locator('#stream-home').click()
    await expect(panel.locator('#leaders')).toBeVisible()
    await expect(page.locator('#askPopulation')).toHaveCount(0)
  })
  test(`stories open with context and a working scenario before any interaction (${lang})`, async ({
    page,
  }) => {
    await page.goto('/feed/?lang=' + lang + '#read=indonesia-nickel')
    await expect(page.locator('[data-card]')).toBeVisible()
    await expect(page.locator('[data-story-lede]')).toContainText(/Indonesia/, { timeout: 1000 })
    await expect(page.locator('[data-card]')).not.toContainText(/Guess the country|Tebak negara/)
    await page.goto('/feed/?lang=' + lang + '#read=hormuz-week')
    await expect(page.locator('[data-outcome]')).toContainText(/146[.,]3/)
    await page.locator('[data-pick="0"]').click()
    await expect(page.locator('[data-outcome]')).toContainText(/20[.,]9/)
    await expect(page.locator('[data-card]')).not.toContainText(
      /Right\.|Not quite\.|Benar\.|Belum tepat\./,
    )
  })
}

for (const lang of ['en', 'id'])
  test(
    'Play identifies each country pair and reading years change the evidence in ' + lang,
    async ({ page }) => {
      await page.goto('/feed/?lang=' + lang + '#play')
      await page.locator('.sug[href="#practice"]').click()
      const links = page.locator('[href^="#practice=field-"]')
      await links.first().waitFor({ timeout: 2500 })
      const labels = await links.allTextContents()
      expect(new Set(labels).size).toBe(labels.length)
      await page.goto('/feed/?lang=' + lang + '#read=field-solar-pak-2025')
      for (const [n, year, value] of [
        [0, '2016', /0[.,]7 TWh/],
        [1, '2025', /36[.,]2 TWh/],
      ] as const) {
        await page.locator('[data-pick="' + n + '"]').click()
        await expect(page.locator('.feedMeta')).toContainText(year)
        await expect(page.locator('[data-outcome]')).toContainText(value)
      }
    },
  )

test('leaving a practice card previews the same reading that follows', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.clock.install()
  await page.goto('/feed/?lang=en#practice=indonesia-nickel')
  await page.locator('[data-card] h1').focus()
  await page.clock.pauseAt(new Date(Date.now() + 5000))
  await page.keyboard.press('PageDown')
  await page.clock.runFor(50)
  const next = page.locator('[data-preview]')
  await expect(next.locator('[data-story-lede]')).toHaveCount(1, { timeout: 1000 })
  const title = await next.locator('h1').innerText()
  await page.clock.runFor(550)
  await expect(page.locator('[data-card] h1')).toHaveText(title)
})

for (const lang of ['en', 'id']) {
  test(
    'Globe keeps one dark Population overview across dates, shared links and countries in ' + lang,
    async ({ page }) => {
      for (const [width, height] of [
        [1182, 826],
        [1440, 920],
        [390, 844],
        [320, 568],
      ]) {
        await page.setViewportSize({ width, height })
        const base = '/explore/?lang=' + lang
        await page.goto(base + '#home')
        const panel = page.locator('#reader')
        const dark = async () => {
          await expect(panel).toHaveCSS('background-color', 'rgb(7, 29, 44)')
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
        }
        const overview = async () => {
          await expect(panel.locator('#leaders button')).toHaveCount(5)
          await page.evaluate(() => document.fonts.ready)
          await dark()
          const top = (await panel.boundingBox())!.y
          const title = (await panel.locator('h2').first().boundingBox())!
          expect(title.y - top).toBeGreaterThanOrEqual(width > 940 ? 24 : 12)
          if (width > 940) {
            const mapTitle = (await page.locator('#topics').boundingBox())!
            expect(
              Math.abs(title.y + title.height / 2 - mapTitle.y - mapTitle.height / 2),
            ).toBeLessThan(3)
          }
          return panel
            .locator('.worldHeading,.worldFigure,.worldSource,.trend svg,#popRanks,#leaders')
            .evaluateAll((nodes) =>
              nodes.map((el) => [
                el.textContent,
                Math.round(
                  el.getBoundingClientRect().top -
                    el.parentElement!.closest('#reader')!.getBoundingClientRect().top,
                ),
              ]),
            )
        }
        const initial = await overview()
        await page.click('#prev')
        await expect(page.locator('#period')).toHaveValue('2024')
        await dark()
        await expect(panel.locator('.worldHeading small')).toContainText('2024')
        await page.click('#next')
        expect(await overview()).toEqual(initial)
        await page.goto(base + '#topic=population&year=2025&measure=output')
        await page.reload()
        expect(await overview()).toEqual(initial)
        await page.click('#browseRankings')
        await expect(page.locator('#filter')).toBeFocused()
        await page.click('#showSeries')
        await expect(page.getByRole('dialog').locator('table')).toBeVisible()
        await page.keyboard.press('Escape')
        await page.selectOption('#period', '2016')
        await expect(panel.locator('.worldFigure [data-why=change]')).toHaveCount(0)
        await page.click('#lead-IDN')
        await expect(page.locator('#watch')).toBeVisible()
        await dark()
        await page.goBack()
        await expect(page.locator('#lead-IDN')).toBeFocused()
        await page.goto(base + '#topic=nickel&country=IDN&vs=PHL&year=2025')
        await expect(panel.locator('.pair')).toBeVisible()
        await dark()
      }
    },
  )
}

test('Globe stories stay on the same dark surface as the map', async ({ page }) => {
  await page.goto('/explore/?lang=id#story=population')
  await expect(page.locator('#storyPanel')).toBeVisible()
  await expect(page.locator('#reader')).toHaveCSS('background-color', 'rgb(7, 29, 44)')
})

test('Globe keeps hover contrast for stories and country navigation', async ({ page }) => {
  await page.goto('/explore/?lang=en#topic=population&year=2024')
  const story = page.locator('#readerStory')
  await story.hover()
  await expect(story).toHaveCSS('background-color', 'rgb(23, 53, 72)')
  await page.click('#lead-IDN')
  const back = page.locator('.readerTitle .back')
  await back.hover()
  await expect(back).toHaveCSS('background-color', 'rgb(23, 53, 72)')
})

test('oil chart follows its two legend colors on the dark panel', async ({ page }) => {
  await page.goto('/explore/?lang=en#topic=oil&country=IDN&year=2024')
  const chart = page.locator('svg.trend')
  const key = page.locator('.chartKey button')
  await expect(chart.locator('g').last()).toHaveCSS('stroke', 'rgb(167, 243, 229)')
  await expect(chart.locator('g').first()).toHaveCSS('stroke', 'rgb(255, 207, 116)')
  await expect(chart.locator('text').first()).toHaveCSS('fill', 'rgb(197, 209, 223)')
  await expect(chart.locator('text').filter({ hasText: '2024' })).toHaveCSS(
    'fill',
    'rgb(167, 243, 229)',
  )
  await key.first().hover()
  await expect(key.first()).toHaveCSS('background-color', 'rgb(23, 53, 72)')
})

test('the Population table identifies the selected year and returns to the updated map', async ({
  page,
}) => {
  for (const hash of ['topic=population&year=2025', 'home']) {
    await page.goto('/explore/?lang=en#' + hash)
    await page.click('#showSeries')
    const selected = page.locator('#modal tr.on [data-period-point][aria-current=true]')
    await expect(selected).toHaveText('2025')
    await page.locator('#modal [data-period-point="2022"]').press('Enter')
    await expect(page.locator('#modal')).toBeHidden()
    await expect(page.locator('#period')).toHaveValue('2022')
    await expect(page.locator('#period')).toBeFocused()
    await page.click('#showSeries')
    await expect(selected).toHaveText('2022')
    await page.keyboard.press('Escape')
  }
})

test('Discover and You keep the desktop title baseline and language switch still', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 920 })
  for (const lang of ['en', 'id']) {
    await page.goto('/feed/?lang=' + lang + '#browse')
    const line = page.locator('#stream .feedLine [data-lang]')
    const title = page.locator('#stream h1')
    await line.waitFor()
    await page.evaluate(() => document.fonts.ready)
    const before = await line.boundingBox()
    const top = (await title.boundingBox())!.y
    await page.locator('#stream-you').click()
    await page.locator('.feedLibrary').waitFor()
    expect.soft(await line.boundingBox()).toEqual(before)
    expect.soft((await title.boundingBox())!.y).toEqual(top)
  }
})

test('the Indonesian emissions title wraps at words with the date accessible', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/?lang=id#topic=power-intensity')
  const title = page.locator('#topics')
  await expect(title).toContainText('pembangkitan')
  await page.evaluate(() => document.fonts.ready)
  const lines = await title.evaluate((el) => {
    const text = el.firstChild!
    const start = text.textContent!.indexOf('pembangkitan')
    const range = document.createRange()
    range.setStart(text, start)
    range.setEnd(text, start + 'pembangkitan'.length)
    return range.getClientRects().length
  })
  expect(lines).toBe(1)
  await expect(page.locator('#period')).toBeInViewport({ ratio: 1 })
  expect((await title.boundingBox())!.height).toBeGreaterThanOrEqual(44)
})

test('Globe sources and Share are touch sized and the dark reader has no edition footer', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const [route, selector] of [
    ['home', '#homeTools #shareview'],
    ['topic=oil-price&country=USA', '#comparisonNote a'],
    ['topic=wars&country=BFA', '#reader .refs a'],
    ['topic=earthquakes&country=CHL', '#reader .entry a'],
    ['topic=population&country=MDG&profile=1', '#neighbors .refs a'],
  ]) {
    await page.goto('/explore/?lang=en#' + route)
    const controls = page.locator(selector + ':visible')
    await controls.first().waitFor()
    for (const c of await controls.all()) {
      const box = (await c.boundingBox())!
      expect.soft(Math.min(box.width, box.height), selector).toBeGreaterThanOrEqual(44)
    }
    await expect(page.locator('.edition')).toBeHidden()
    await expect(page.locator('#reader')).toHaveCSS('background-color', 'rgb(7, 29, 44)')
  }
})

test('Indonesian guide actions have separate touch targets for opening and sharing', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const guide of ['nickel', 'hormuz', 'population', 'income', 'china']) {
    await page.goto('/public-extra/read/' + guide + '/#id')
    const open = (await page.locator('section[lang=id] .open').boundingBox())!
    const share = (await page.locator('section[lang=id] summary').first().boundingBox())!
    expect.soft(open.height, guide).toBeGreaterThanOrEqual(44)
    expect.soft(open.y + open.height, guide).toBeLessThanOrEqual(share.y)
  }
})

for (const lang of ['id', 'en']) {
  test(
    'Globe keeps data and view actions in rows and related topics full width in ' + lang,
    async ({ page }) => {
      await page.goto('/explore/?lang=' + lang + '#home')
      await page.locator('#homeTools').waitFor()
      await page.evaluate(() => document.fonts.ready)
      for (const [width, height] of [
        [320, 568],
        [390, 844],
        [768, 1024],
        [941, 820],
        [1440, 920],
      ]) {
        await page.setViewportSize({ width, height })
        const controls = page.locator(
          '#rankings > summary, .worldActions button, #connectionsGroup button',
        )
        const boxes = await controls.evaluateAll((nodes) =>
          nodes.map((el) => {
            const rect = el.getBoundingClientRect()
            return {
              x: Math.round(rect.x),
              y: Math.round(rect.y),
              width: Math.round(rect.width),
              height: rect.height,
              clipped: el.scrollWidth > el.clientWidth + 1,
            }
          }),
        )
        const [rank, table, notes, save, share, open, ...topics] = boxes
        expect
          .soft(
            boxes.every((b) => b.width >= 44 && b.height >= 44 && !b.clipped),
            String(width),
          )
          .toBe(true)
        expect.soft(table.y).toBe(notes.y)
        expect.soft(Math.abs(table.width - notes.width)).toBeLessThanOrEqual(1)
        expect.soft([save.y, share.y, open.y]).toEqual([save.y, save.y, save.y])
        expect.soft(topics.map((b) => [b.x, b.width])).toEqual(Array(3).fill([rank.x, rank.width]))
      }
      await expect(page.locator('#connectionsGroup')).not.toContainText('↗')
      for (const id of ['save', 'shareview', 'restore', 'notes', 'showSeries']) {
        const control = page.locator('#' + id)
        await control.press('Enter')
        await expect(page.getByRole('dialog')).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(control).toBeFocused()
      }
      await page.locator('#rankings summary').press('Enter')
      await expect(page.locator('#rankings #filter')).toBeVisible()
      await page.locator('#rankings summary').press('Enter')
      await expect(page.locator('#leaders')).toBeVisible()
    },
  )
}

for (const lang of ['en', 'id']) {
  test(
    'Globe gives comparable topics a shared overview and explains one country at a time in ' + lang,
    async ({ page }) => {
      const base = '/explore/?lang=' + lang + '#topic='
      const panel = page.locator('#reader')
      await page.setViewportSize({ width: 1191, height: 854 })
      for (const topic of ['oil', 'gdp', 'coal', 'population']) {
        await page.goto(base + topic + '&year=2025')
        await expect(panel.locator('.worldHeading small')).toContainText('2025', { timeout: 2000 })
        await expect(panel.locator('#leaders button')).toHaveCount(5)
        await expect(panel.locator('#leaders button').first()).toHaveAttribute(
          'data-id',
          topic === 'population' ? 'IND' : topic === 'coal' ? 'CHN' : 'USA',
        )
        const starts = await Promise.all(
          [
            '.worldHeading',
            '.worldSource',
            'div.trend',
            '#leaders',
            '#browseRankings',
            '.worldActions',
            '.toolkit',
          ].map(async (s) => (await panel.locator(s).boundingBox())!.y),
        )
        expect(starts).toEqual([...starts].sort((a, b) => a - b))
        await panel.locator('#showSeries').click()
        await expect(page.getByRole('dialog').locator('[aria-current=true]')).toHaveText('2025')
        await page.keyboard.press('Escape')
        await panel.locator('#browseRankings').click()
        await expect(page.locator('#filter')).toBeFocused()
      }
      await page.setViewportSize({ width: 320, height: 568 })
      await page.goto(base + 'population&year=2025&country=IND')
      const amount = panel.locator('.lede .amount')
      await expect(amount).toHaveText(lang === 'en' ? '1.46 billion' : '1,46 miliar')
      await expect(panel.locator('#takeaway h3')).toContainText('India')
      await expect(panel.locator('#takeaway h3')).not.toContainText('%')
      await expect(panel.locator('div.trend details')).toHaveCount(0)
      const bottom = (await panel.locator('.trend svg').boundingBox())!
      expect(bottom.y + bottom.height).toBeLessThanOrEqual(
        (await panel.locator('#watch').boundingBox())!.y,
      )
      await amount.click()
      await expect(page.getByRole('dialog')).toContainText((1463865525).toLocaleString(lang))
      await page.keyboard.press('Escape')
      await panel.locator('#showSeries').click()
      await expect(page.getByRole('dialog').locator('table')).toContainText(
        (1463865525).toLocaleString(lang),
      )
      await page.keyboard.press('Escape')
      await expect(page.locator('#showSeries')).toBeFocused()
      for (const topic of ['wars', 'earthquakes', 'routes', 'oil-price']) {
        await page.goto(base + topic)
        await expect(panel.locator('.readerTitle')).toBeVisible()
        await expect(panel.locator('#leaders,#browseRankings')).toHaveCount(0)
        await expect(panel.locator('#notes')).toBeVisible()
      }
    },
  )
}

for (const lang of ['en', 'id']) {
  test(
    'Data tables preserve world references, producer units and single-period values in ' + lang,
    async ({ page }) => {
      const topic = '/explore/?lang=' + lang + '#topic='
      const dialog = page.getByRole('dialog')
      await page.goto(topic + 'battle-deaths&country=IDN&year=2025')
      await page.click('#showSeries')
      await expect(dialog.locator('strong').first()).toContainText(
        lang === 'en' ? 'Worldwide' : 'Seluruh dunia',
        { timeout: 1500 },
      )
      await expect(dialog.locator('table')).toContainText((153643).toLocaleString(lang))
      await page.keyboard.press('Escape')
      await page.goto(topic + 'oil&year=2025')
      const end = page.locator('#reader .trend .split small').last()
      await expect(end).toContainText(lang === 'en' ? '84.68M' : '84,68 jt')
      await page.click('#showSeries')
      await expect(dialog.locator('strong').first()).toContainText(
        lang === 'en' ? 'barrels per day' : 'barel per hari',
      )
      await expect(dialog.locator('tr.on')).toContainText((84675461).toLocaleString(lang))
      await dialog.locator('[data-period-point="2023"]').click()
      await expect(page.locator('#period')).toHaveValue('2023')
      await page.selectOption('#measure', 'share')
      await expect(page.locator('#leaders strong').first()).toContainText('%')
      await page.goto(topic + 'education-score')
      await expect(page.locator('#reader .trend')).toHaveCount(0)
      await page.click('#showSeries')
      await expect(dialog.locator('tbody tr')).toHaveCount(166)
      await expect(dialog.locator('tbody tr').first()).toContainText(
        lang === 'en' ? 'Singapore' : 'Singapura',
      )
    },
  )
}

test('Local changes name their measure and partial global charts label the gap', async ({
  page,
}) => {
  for (const lang of ['en', 'id']) {
    const topic = '/explore/?lang=' + lang + '#topic='
    await page.goto(topic + 'gdp&country=AUS&year=2025')
    await expect(page.locator('#takeaway > span')).toContainText(
      lang === 'en' ? 'GDP rose 2.6%' : 'PDB naik 2,6%',
      { timeout: 1600 },
    )
    await page.goto(topic + 'population-density&year=2024')
    const caption = page.locator('#reader .trend .kicker')
    await expect(caption).toBeVisible()
    await expect(caption).toContainText('2024')
    await expect(caption).toContainText(lang === 'en' ? 'World trend' : 'Tren dunia')
    await page.goto(topic + 'oil&year=2025&country=USA')
    await expect(page.locator('svg.trend')).toHaveAccessibleName(
      lang === 'en' ? /Data table/ : /Tabel data/,
    )
  }
})

for (const lang of ['en', 'id']) {
  test(
    'ranking dropdowns keep units, keyboard order and labels clear in ' + lang,
    async ({ page }) => {
      for (const topic of ['gdp', 'oil']) {
        await page.goto('/explore/?lang=' + lang + '#topic=' + topic + '&year=2025&measure=output')
        const coverage = page.locator('#filter')
        const measure = page.locator('#measure')
        await coverage.waitFor()
        await page.evaluate(() => document.fonts.ready)
        for (const [width, height] of [
          [1191, 854],
          [390, 844],
          [320, 568],
          [1440, 920],
        ]) {
          await page.setViewportSize({ width, height })
          const a = (await coverage.boundingBox())!
          const b = (await measure.boundingBox())!
          const heading = (await page.locator('#list').boundingBox())!
          expect(a.y).toBeGreaterThanOrEqual(heading.y + heading.height)
          if (width >= 390) expect(b.y).toBeCloseTo(a.y, 0)
          expect(a.x).toBeCloseTo(heading.x, 0)
          expect(b.x + b.width).toBeCloseTo(heading.x + heading.width, 0)
          expect(await page.locator('#list small').innerText()).toMatch(
            topic === 'gdp' ? /USD|US\$/ : /2025/,
          )
          for (const field of [coverage, measure]) {
            expect(
              await field.evaluate((el: HTMLSelectElement) => {
                const css = getComputedStyle(el)
                const ctx = document.createElement('canvas').getContext('2d')!
                ctx.font = css.fontWeight + ' ' + css.fontSize + ' ' + css.fontFamily
                const textWidth =
                  el.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight)
                return (
                  el.offsetHeight >= 44 &&
                  parseFloat(css.paddingRight) >= 30 &&
                  Array.from(el.options).every(
                    (o) => ctx.measureText(o.text).width <= textWidth + 1,
                  )
                )
              }),
            ).toBe(true)
          }
        }
        await coverage.press('Tab')
        await expect(measure).toBeFocused()
        await expect(measure).toHaveCSS('outline-width', '3px')
        await measure.selectOption('share')
        await expect(page).toHaveURL(/measure=share/)
        await coverage.selectOption('all')
        await expect(measure).toHaveValue('share')
        await expect(coverage).toHaveValue('all')
        await expect(page.locator('#period')).toHaveValue('2025')
      }
    },
  )
}

test('dialog dropdowns reserve room for an inset chevron at phone width', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/?lang=id#home')
  for (const [opener, field] of [
    ['#connections', '#tradeProduct'],
    ['#network', '.netPicker'],
  ]) {
    await page.locator(opener).click()
    const control = page.locator(field).first()
    await control.hover()
    expect(
      await control.evaluate((el) => parseFloat(getComputedStyle(el).paddingRight)),
    ).toBeGreaterThanOrEqual(30)
    await expect(control).not.toHaveCSS('background-image', 'none')
    await page.keyboard.press('Escape')
  }
})
