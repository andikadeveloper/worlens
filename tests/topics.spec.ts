import { test, expect } from '@playwright/test'

test('country proof distinguishes local EIA series from the world aggregate', async ({ page }) => {
  await page.goto('/explore/#topic=oil')
  await page.click('[data-explain=volume][data-place=WORLD]')
  await page.click('.proof summary')
  await expect(page.locator('.proof .muted')).toContainText('World aggregate')
  await page.click('#close')
  await page.click('#story')
  await page.click('[data-explain=volume][data-place=IDN]')
  await page.click('.proof summary')
  const note = await page.locator('.proof .muted').innerText()
  expect(note).toContain('EIA · International Energy Statistics · Indonesia · 2020–25')
  expect(note).not.toContain('World aggregate')
})

test('Yemen fuel calculation keeps the two litre bounds distinct', async ({ page }) => {
  await page.goto('/explore/#topic=oil&country=YEM&year=2025')
  await page.click('[data-explain=volume][data-place=YEM]')
  await page.click('.proof summary')
  expect(await page.locator('#conversion b').innerText()).toContain('1.08–1.14 million litres')
})

test('saved views reject blank fields and require year and measure', async ({ page }) => {
  await page.goto('/explore/#topic=oil')
  await page.click('#viewActions > summary')
  await page.click('#restore')
  for (const code of [
    'Atlas#topic=oil&year=&measure=output',
    'Atlas#topic=&year=2025&measure=output',
    'Atlas#topic=oil&year=2025&measure=',
    'Oil#measure=output',
    'Oil#year=2025',
  ]) {
    await page.fill('#viewcode', code)
    await page.click('#apply')
    expect(await page.locator('#status').textContent(), code).toBe('Invalid view code.')
    await expect(page.locator('#viewcode')).toBeVisible()
  }
  // Encoded parameter names still denote year and measure after parsing.
  await page.fill('#viewcode', 'Oil#%79ear=2023&%6Deasure=output&country=IDN')
  await page.click('#apply')
  await expect(page.locator('#period')).toHaveValue('2023')
  await expect(page.locator('#reader')).toContainText('Indonesia')
})

test('globe Home returns to the same passage as recenter', async ({ page }) => {
  await page.goto('/explore/#topic=routes&route=malacca')
  await expect(page.locator('#passage')).toHaveValue('malacca')
  const globe = page.locator('#globe')
  const image = () => globe.evaluate((el: HTMLCanvasElement) => el.toDataURL())
  await page.click('#reset')
  const centered = await image()
  await globe.press('ArrowRight')
  await globe.press('+')
  expect((await image()) === centered).toBe(false)
  await globe.press('Home')
  expect((await image()) === centered).toBe(true)
})

for (const width of [320, 390, 1440]) {
  test.describe(`Topic atlas ${width}`, () => {
    test.use({
      viewport: { width, height: width === 320 ? 568 : width === 390 ? 844 : 900 },
      hasTouch: width < 600,
    })
    test('passage and camera return together', async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      const activate = async (s: string) =>
        width < 600 ? page.locator(s).tap() : page.locator(s).click()
      const camera = () =>
        page.evaluate(() => [history.state.lon, history.state.lat, history.state.zoom])
      await page.goto('/explore/#topic=routes&route=malacca')
      await expect(page.locator('#passage')).toHaveValue('malacca')
      const first = await camera()
      await activate('#find')
      await page.fill('#query', 'AND')
      await activate('#pick-AND')
      await expect(page.locator('#passage')).toHaveCount(0)
      await activate('#back')
      await expect(page.locator('#passage')).toHaveValue('malacca')
      expect(await camera()).toEqual(first)
      await activate('#find')
      await page.fill('#query', 'IDN')
      await activate('#pick-IDN')
      await expect(page.locator('#passage')).toHaveValue('malacca')
      await expect(page.locator('#passage option[value=hormuz]')).toHaveCount(0)
      await activate('[data-route=sunda]')
      await page.reload()
      await expect(page.locator('#passage')).toHaveValue('sunda')
      expect(await camera()).toEqual([105.84, -5.94, 1.35])
      expect(errors).toEqual([])
    })
    test('Back restores the open passage and coastal link focus', async ({ page }) => {
      await page.goto('/explore/#topic=routes&route=malacca')
      const details = page.locator('#reader details').filter({ hasText: 'Who uses it?' })
      await details.locator('summary').click()
      const links = await details
        .locator('[data-id]')
        .evaluateAll((buttons) => buttons.map((el) => el.id))
      expect(links).not.toContain('')
      expect(new Set(links).size).toBe(links.length)
      const coast = details.locator('[data-id=IDN]')
      if (width < 600) await coast.tap()
      else await coast.click()
      await page.locator('[data-route=sunda]').click()
      await expect(page.locator('#passage')).toHaveValue('sunda')
      await page.locator('#back').click()
      await expect(page.locator('#passage')).toHaveValue('malacca')
      expect(
        await page.evaluate(() => [history.state.lon, history.state.lat, history.state.zoom]),
      ).toEqual([100.6, 3.1, 1.35])
      expect(await details.evaluate((el: HTMLDetailsElement) => el.open)).toBe(true)
      await expect(coast).toBeFocused()
      await expect(coast).toBeInViewport()
    })
    test('demo, profile and topic selection', async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      await page.goto('/explore/#topic=oil')
      await expect(page.locator('#story')).toBeVisible()
      await page.click('#topics')
      await page.click('#directory')
      await page.fill('#query', 'IDN')
      await expect(page.locator('#pick-IDN .bar')).toHaveCount(0)
      await page.click('#pick-IDN')
      await expect(page.locator('#reader')).toContainText('Indonesia')
      await page.click('#resume')
      await expect(page.locator('#reader')).toContainText('581,668')
      await page.click('#topics')
      await page.fill('#query', 'earthquakes')
      await page.click('#content [data-topic=earthquakes]')
      await expect(page.locator('#reader')).toContainText('Tanimbar')
      await expect(page.locator('#reporting')).toHaveCount(0)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      expect(errors).toEqual([])
    })
  })
}

test('Country finder explains name, city and code matches without ranking them', async ({
  page,
}) => {
  await page.goto('/explore/?lang=en')
  await page.click('#find')
  const query = page.locator('#query')
  const results = page.locator('#content')
  await expect(query).toHaveAccessibleName('Country, city or code', { timeout: 1500 })
  await expect(results.locator('[data-id]')).toHaveCount(239)
  await expect(results.locator('.bar')).toHaveCount(0)
  await expect(results.locator('#pick-ALA strong')).toHaveText('No data')
  await query.fill('ind')
  await expect(results.getByRole('status')).toContainText('5 places')
  await expect(
    results.locator('[data-id]').evaluateAll((rows) => rows.map((r) => r.id)),
  ).resolves.toEqual(['pick-IND', 'pick-IOA', 'pick-IDN', 'pick-IOT', 'pick-NAM'])
  await expect(results.getByRole('heading', { name: 'City match' })).toBeVisible()
  await expect(results.locator('#pick-NAM')).toContainText('NAM · Windhoek')
  await expect(results.locator('#pick-IDN svg[aria-hidden=true] path').first()).toHaveAttribute(
    'd',
    /^M.{30}/,
  )
  await query.fill('Jakarta')
  await expect(results.getByRole('status')).toContainText('1 place')
  await expect(results.getByRole('status')).not.toContainText('1 places')
  await expect(results.locator('#pick-IDN')).toContainText('IDN · Jakarta')
  await query.fill('UK')
  await expect(results.locator('[data-id]').first()).toHaveId('pick-GBR')
  await expect(results.locator('#pick-GBR')).toContainText('UK')
  await query.fill('UAE')
  await expect(results.locator('[data-id]').first()).toHaveId('pick-ARE')
  await query.fill('IDN')
  await expect(results.getByRole('heading', { name: 'Code match' })).toBeVisible()
  await query.press('Enter')
  await expect(page).toHaveURL(/country=IDN/)
  await page.goBack()
  await expect(page.locator('#find')).toBeFocused()
})

test('Topic finder keeps direct aliases, current topic and all subjects accessible', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/?lang=en')
  await page.click('#topics')
  const query = page.locator('#query')
  const list = page.locator('#content')
  await expect(query).toHaveAttribute('placeholder', 'Search all 52 topics', { timeout: 1500 })
  await expect(list.locator('.quickTopics button')).toHaveText([
    'Population',
    'Oil',
    'Wars',
    'GDP',
    'Nickel',
    'Earthquakes',
    'Shipping routes',
  ])
  const box = await query.boundingBox()
  const subjects = list.locator('[data-group]')
  await expect(subjects).toHaveCount(9)
  const ids = new Set<string>()
  for (const subject of await subjects.all()) {
    await subject.click()
    await expect(query).toBeFocused()
    for (const id of await list
      .locator('[data-topic]')
      .evaluateAll((items) => items.map((el) => el.getAttribute('data-topic')!)))
      ids.add(id)
    await page.click('#alltopics')
    await expect(query).toBeFocused()
  }
  expect(ids.size).toBe(52)
  await query.fill('population')
  await expect(list.locator('[aria-current=true]')).toHaveAttribute('data-topic', 'population')
  await query.fill('zztopic')
  expect(await query.boundingBox()).toEqual(box)
  await list.getByRole('button', { name: 'Clear search' }).click()
  await expect(query).toBeFocused()
  await expect(subjects).toHaveCount(9)
  await query.fill('oil')
  await query.press('Enter')
  await expect(page).toHaveURL(/topic=oil&/)
  await page.click('#language')
  await page.click('#topics')
  await expect(query).toHaveAccessibleName('Cari di 52 topik')
  await query.fill('minyak')
  await query.press('ArrowDown')
  await expect(list.locator('[data-topic=oil]')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.locator('#topics')).toBeFocused()
})

test('Directory and comparison finder preserve city context, oil units, missing and zero', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/?lang=id#topic=oil&year=2025&country=IDN')
  await page.click('#find')
  const query = page.locator('#query')
  const list = page.locator('#content')
  await expect(list.getByRole('status')).toContainText('Barel/hari · 2025')
  await expect(list.locator('#pick-IDN strong')).toHaveText('581.668')
  await expect(list.locator('#pick-AFG strong')).toHaveText('0')
  await expect(list.locator('#pick-ALA strong')).toHaveText('Tanpa data')
  await expect(list.locator('.bar')).toHaveCount(0)
  await page.click('#close')
  await page.click('#compare')
  await expect(list.locator('#pick-IDN, #pick-ALA, .bar')).toHaveCount(0)
  await expect(list.locator('#pick-AFG strong')).toHaveText('0')
  await query.fill('Cape Town')
  await expect(list.getByRole('status')).toContainText('1 wilayah')
  await expect(list.locator('#pick-ZAF small')).toHaveText('ZAF · Cape Town', { timeout: 1500 })
  await query.press('Escape')
  await expect(page.locator('#compare')).toBeFocused()
  await page.click('#topics')
  await page.click('#directory')
  await expect(list.getByRole('status')).toContainText('Profil')
  await expect(list.locator('#pick-ALA strong')).toContainText('°')
  await expect(list.locator('.bar')).toHaveCount(0)
  await query.fill('jakarta')
  await expect(list).toContainText('Kota yang cocok')
  await query.press('Enter')
  await expect(page.locator('#resume')).toBeVisible()
})

test('Topic finder uses singular coverage for a one-country series', async ({ page }) => {
  await page.goto('/explore/?lang=en')
  await page.click('#topics')
  await page.fill('#query', 'oil-price')
  await expect(page.locator('#content [data-topic=oil-price]')).toContainText(
    '1 place across periods',
    { timeout: 1500 },
  )
  await expect(page.locator('#content [role=status]')).toContainText('1 result')
})

for (const lang of ['en', 'id']) {
  test(
    'single-country topics lead with the covered place and its observation in ' + lang,
    async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 })
      for (const [topic, value] of [
        ['oil-price', 63.41],
        ['oil-exports', 3961],
        ['oil-imports', 6168],
        ['oil-reserves', 45951],
        ['us-military-outlays', 868426],
      ] as const) {
        // Exercise fresh deep links, including the initial camera recorded on mount.
        await page.goto('about:blank')
        await page.goto('/explore/?lang=' + lang + '#topic=' + topic)
        await page.locator('#row-USA').waitFor()
        expect
          .soft(await page.locator('.readerTitle h2').innerText(), topic)
          .toBe(lang === 'en' ? 'United States' : 'Amerika Serikat')
        expect.soft(await page.locator('#stats').innerText()).not.toContain('1 places listed')
        expect
          .soft(await page.locator('#stats [data-why=value][data-for=USA]').allTextContents())
          .toEqual([expect.stringContaining(value.toLocaleString(lang))])
        expect.soft(await page.evaluate(() => history.state.lon), topic).toBeLessThan(-70)
        await expect(page.locator('#compare')).toHaveCount(0)
        expect(page.url()).not.toContain('country=')
      }
      await page.locator('#stats [data-why=value]').click({ timeout: 1500 })
      await expect(page.locator('#modal')).toContainText(
        lang === 'en' ? 'United States' : 'Amerika Serikat',
      )
    },
  )

  test('scaled world units use one magnitude in ' + lang, async ({ page }) => {
    for (const [topic, amount] of [
      ['coal', 8789794.837],
      ['coal-imports', 1551668.297],
      ['coal-exports', 1482872.326],
      ['coal-reserves', 1285176.615],
      ['liquids-use', 104802.914],
      ['liquids-supply', 106485.11],
    ] as const) {
      await page.goto('/explore/?lang=' + lang + '#topic=' + topic + '&year=2025')
      const value = page.locator('#stats [data-why=value]')
      await expect(value, topic).toContainText(amount.toLocaleString(lang))
      await expect.soft(page.locator('#legend'), topic).not.toContainText(/\d\s*(?:K|M|rb|jt)\b/)
      await expect
        .soft(page.locator('#reader .trend .split').first(), topic)
        .toContainText(amount.toLocaleString(lang))
    }
  })
}
