import { expect, test } from '@playwright/test'

test('subject artwork follows the topic across countries and translations, not the profile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  const paths = new Set()
  for (const [id, title] of [
    ['population', 'Population'],
    ['oil', 'Oil production'],
    ['gdp', 'GDP'],
    ['nickel', 'Nickel mine production'],
    ['cereal-yield', 'Cereal yield'],
    ['wars', 'Wars'],
    ['internet-use', 'Internet use · age 15+'],
    ['health-score', 'Health score · HCI+'],
    ['earthquakes', 'Selected earthquakes'],
  ]) {
    await page.goto('/explore/?lang=en#topic=' + id)
    await expect(page.locator('#topics')).toHaveText(title)
    const icon = page.locator('.readerTitle svg[aria-hidden=true]')
    await expect(icon).toBeVisible({ timeout: 1500 })
    paths.add(await icon.locator('path').getAttribute('d'))
    if (id === 'population') {
      await page.click('#row-IDN')
      await page.click('#language')
      await expect(page.locator('html')).toHaveAttribute('lang', 'id')
      await expect(page.locator('#topics')).toHaveText('Jumlah penduduk')
      await expect(page.locator('.readerTitle h2')).toHaveText('Indonesia')
      expect(paths.has(await icon.locator('path').getAttribute('d'))).toBe(true)
      await page.click('#profile')
      await expect(page.locator('#background')).toBeVisible()
      await expect(icon).toHaveCount(0)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  }
  expect(paths.size).toBe(9)
})

test('a dated story continues the reading and Back restores the keyboard journey', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/explore/?lang=id#topic=nickel&country=IDN&year=2024')
  const story = page.locator('#readerStory')
  await expect(story).toContainText('Tambang nikel Indonesia', { timeout: 1500 })
  await expect(story).toContainText('2024–25')
  await story.press('Enter')
  await expect(page).toHaveURL(/#story=nickel$/)
  await expect(page.locator('#storyPanel h2')).toContainText('Dua dari setiap tiga ton')
  await page.goBack()
  await expect(story).toBeFocused()
  await expect(page.locator('#period')).toHaveValue('2024')
  await page.goto('/explore/?lang=en#topic=gdp&country=CHN')
  await expect(story).toContainText('The rise of manufacturing in China')
  await page.goto('/explore/?lang=en#topic=wars&country=UKR')
  await expect(page.locator('.lede')).toBeVisible()
  await expect(story).toHaveCount(0)
})

test('trend wash follows continuous observations only; a signed axis and a dashed peer stay distinct', async ({
  page,
}) => {
  await page.goto('/explore/?lang=en#home')
  const chart = page.locator('#reader > .trend svg')
  await expect(chart.locator('polygon')).toBeVisible({ timeout: 1500 })
  const points = await chart
    .locator('circle')
    .evaluateAll((nodes) =>
      nodes.map((p) => [p.getAttribute('cx'), p.getAttribute('cy')].join(',')),
    )
  expect(points).toHaveLength(10)
  await expect(chart.locator('polygon')).toHaveAttribute(
    'points',
    `9,85 ${points.join(' ')} 297,85`,
  )
  await page.goto('/explore/?lang=id#topic=medical-borrowing&country=IDN&year=2021')
  await expect(chart.locator('circle')).toHaveCount(3)
  await expect(chart.locator('polygon, path[stroke-width]')).toHaveCount(0)
  await page.goto('/explore/?lang=en#topic=net-migration&country=IDN&vs=COL&year=2025')
  await expect(chart.locator('polygon')).toHaveCount(0)
  const baseline = chart.locator('line.zero')
  await expect(baseline).not.toHaveCSS('stroke', 'none')
  const y = Number(await baseline.getAttribute('y1'))
  const dots = await chart
    .locator('circle[r="5"]')
    .evaluateAll((nodes) => nodes.map((p) => Number(p.getAttribute('cy'))))
  expect(dots[0]).toBeGreaterThan(y)
  expect(dots[1]).toBeLessThan(y)
  await expect(chart.locator('path[stroke-width]').last()).not.toHaveCSS('stroke-dasharray', 'none')
  await expect(chart.locator('circle[r="5"]')).toHaveCount(2)
})

test('comparison bars share a scale without treating missing or signed readings as output', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 })
  const bars = page.locator('.pair h3 .bar i')
  await page.goto('/explore/?lang=en#topic=nickel&year=2025&country=IDN&vs=PHL')
  await expect(bars).toHaveCount(2, { timeout: 1500 })
  const widths = () =>
    bars.evaluateAll((nodes) => nodes.map((el) => el.getBoundingClientRect().width))
  const [idn, phl] = await widths()
  expect(phl / idn).toBeCloseTo(270000 / 2600000, 3)
  await page.click('#swap')
  expect(await widths()).toEqual([phl, idn])
  await page.goto('/explore/?lang=id#topic=oil&year=2025&country=NOR&vs=SGP')
  await expect(page.locator('.pair .amount').last()).toHaveText('0')
  expect((await widths())[1]).toBe(0)
  for (const [topic, title] of [
    ['coal', 'Coal production'],
    ['net-migration', 'Net migration'],
  ]) {
    await page.goto('/explore/?lang=en#topic=' + topic + '&country=IDN&vs=COL&year=2025')
    await expect(page.locator('#topics')).toHaveText(title)
    await expect(page.locator('.pair h3')).toHaveCount(2)
    await expect(bars).toHaveCount(0)
  }
})

test('trend and ranking reveal only on entry, never while stepping or playing', async ({
  page,
}) => {
  const chart = page.locator('#reader .trend svg'),
    rank = page.locator('#row-IND .bar i'),
    play = page.locator('#timePlay')
  const playbackInterval = 1800
  await page.clock.install({ time: new Date('2026-01-10T12:00Z') })
  await page.clock.pauseAt(new Date('2026-01-10T12:01Z'))
  await page.goto('/explore/?lang=en#topic=population&year=2020')
  await expect(chart).toHaveCSS('animation-name', 'none')
  await expect(rank).toHaveCSS('animation-name', 'none')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.reload()
  await expect(chart).not.toHaveCSS('animation-name', 'none', { timeout: 1500 })
  await expect(rank).not.toHaveCSS('animation-name', 'none')
  await page.click('#next')
  await expect(page.locator('#period')).toHaveValue('2021')
  await expect(chart).toHaveCSS('animation-name', 'none')
  await expect(rank).toHaveCSS('animation-name', 'none')
  await page.click('#timeOpen')
  await play.click()
  await page.clock.runFor(playbackInterval)
  await expect(page.locator('#period')).toHaveValue('2022')
  await expect(play).toHaveAccessibleName('Pause')
  await expect(chart).toHaveCSS('animation-name', 'none')
  await expect(rank).toHaveCSS('animation-name', 'none')
  await play.click()
  await expect(play).toHaveAccessibleName('Play')
  await expect(play).toBeFocused()
  await page.clock.runFor(playbackInterval)
  await expect(page.locator('#period')).toHaveValue('2022')
  await expect(play).toBeFocused()
})

test('story step markers and result bars update with a keyboard choice, including reported zero', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/explore/?lang=en#story=income&step=2')
  const progress = page.locator('#storyPanel progress'),
    bar = page.locator('#storyResult .bar i')
  await expect(progress).toHaveAttribute('value', '2')
  await expect(progress).not.toHaveCSS('mask-image', 'none', { timeout: 1500 })
  await expect(bar).toHaveCSS('animation-name', 'none')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const choice = page.locator('#storyChoice1')
  await choice.press('Space')
  await expect(choice).toBeFocused()
  await expect(choice).toHaveAttribute('aria-pressed', 'true')
  await expect(bar).toHaveCSS('width', '0px')
  await expect(page.locator('#storyResult strong')).toContainText('0 ')
  await page.locator('#storyChoice0').press('Enter')
  await expect(bar).not.toHaveCSS('width', '0px')
  await expect(bar).not.toHaveCSS('animation-name', 'none')
  await page.click('#storyNext')
  await expect(progress).toHaveAttribute('value', '3')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('current date follows the scrubber across a pinned year and both countries', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/explore/?lang=id#topic=population&year=2020&time=2021&country=IDN&vs=MYS')
  const active = page.locator('.time-reading[aria-current=date] span')
  await expect(active).toHaveText(['Sebelum · 2020', 'Sebelum · 2020'], { timeout: 1500 })
  const slider = page.locator('#timeScrub')
  await slider.press('ArrowRight')
  await expect(active).toHaveText(['Pilihan · 2021', 'Pilihan · 2021'])
  await slider.press('ArrowRight')
  await expect(active).toHaveText(['Sesudah · 2022', 'Sesudah · 2022'])
  await expect(slider).toBeFocused()
  await page.click('#language')
  await expect(active).toHaveText(['After · 2022', 'After · 2022'])
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('historical ranking tracks show the full scale without drawing a missing local bar', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/explore/?lang=en#learn')
  await page.click('#eras')
  await page.selectOption('#eraMeasure', 'oil')
  await page.selectOption('#eraFollow', 'SAU')
  const second = page.locator('#eraRanks button').nth(1)
  const width = await second.evaluate((el) => parseFloat(getComputedStyle(el, '::before').width))
  expect(width).toBeGreaterThan((await second.locator('i').boundingBox())!.width)
  await page.click('#eraTrend summary')
  const missing = page.locator('#eraTrend [data-snapshot="2005"]')
  await expect(missing).toContainText('No observation')
  await expect(missing.locator('i')).toHaveCount(0)
  await missing.press('Enter')
  await expect(page.locator('#eraFocus')).toBeFocused()
  await expect(page.locator('#eraFocus')).toContainText('No observation')
  expect(await page.locator('#eraPanel').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
})
