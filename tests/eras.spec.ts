import { openSection } from './open-section.ts'
import { test, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { readFileSync } from 'node:fs'

const offline = pathToFileURL('out/explore/index.html').href

test('standalone rankings keep GDP nominal and show absent places without ranks', async ({
  page,
}) => {
  await page.context().setOffline(true)
  await page.goto(offline)
  await openSection(page, 'learn')
  await expect(page.locator('#daily')).toBeVisible()
  await expect(page.locator('#eras')).toBeVisible({ timeout: 1500 })
  await page.click('#eras')
  await expect(page.locator('#eraScrub')).toHaveAttribute('aria-valuetext', '1960')
  await expect(page.locator('#eraUnit')).toContainText('current US$')
  await expect(page.locator('#eraScope')).toContainText('Modern boundaries')
  await expect(page.locator('#eraScope')).toContainText('110')
  await expect(page.locator('#eraRanks button').first()).toHaveAttribute('data-code', 'USA')
  await expect(page.locator('#eraFocus')).toContainText('Indonesia')
  await expect(page.locator('#eraFocus')).toContainText('No observation')
  await expect(page.locator('#eraFocus')).not.toContainText('#')
  await page.locator('#eraScrub').press('End')
  await expect(page.locator('#eraRanks button').nth(1)).toHaveAttribute('data-code', 'CHN')
  await expect(page.locator('#eraScope')).toContainText('197')
  await page.locator('#eraRanks button').first().click()
  await expect(page.locator('#eraFocus')).toContainText('30,769,700,000,000')
  await expect(page.locator('#eraFocus')).toContainText('#1')
  await page.keyboard.press('Escape')
  await expect(page.locator('#eras')).toBeFocused()
  await expect(page.locator('#daily')).toBeVisible()
})
test('timeline advances only on demand; pause, scrub, end, close and replay', async ({ page }) => {
  await page.clock.install()
  await page.goto('/explore/')
  await openSection(page, 'learn')
  await page.click('#eras')
  await page.selectOption('#eraMeasure', 'population')
  const play = page.locator('#eraPlay'),
    year = page.locator('#eraYear'),
    scrub = page.locator('#eraScrub')
  await expect(play).toHaveText('Play', { timeout: 1400 })
  await page.clock.fastForward(5000)
  await expect(year).toHaveText('1960')
  await play.click()
  await expect(play).toHaveText('Pause')
  await page.clock.fastForward(2100)
  await expect(year).toHaveText('1965')
  await play.click()
  await page.clock.fastForward(5000)
  await expect(year).toHaveText('1965')
  await play.click()
  await scrub.press('End')
  await expect(play).toHaveText('Play')
  await page.click('#eraPrev')
  await expect(year).toHaveText('2020')
  await expect(page.locator('#eraRanks button').first()).toHaveAttribute('data-code', 'CHN')
  await play.click()
  await page.clock.fastForward(2100)
  await expect(year).toHaveText('2025')
  await expect(page.locator('#eraRanks button').first()).toHaveAttribute('data-code', 'IND')
  await expect(page.locator('#eraFocus')).toContainText('285,721,236')
  await expect(play).toHaveText('Play')
  await expect(page.locator('#eraNext')).toBeDisabled()
  expect(
    await page.locator('#eraRanks').evaluate((el) => el.getAnimations({ subtree: true }).length),
  ).toBe(0)
  await play.click()
  await expect(year).toHaveText('1960')
  await page.click('#close')
  await page.click('#eras')
  await page.clock.fastForward(5000)
  await expect(year).toHaveText('1960')
})

test('oil coverage changes and retained places move to new positions, not invented readings', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/explore/#topic=oil&country=IDN&year=2024&time=2020')
  await expect(page.locator('#eraFromTime')).toBeVisible({ timeout: 1500 })
  const before = page.url()
  await page.click('#eraFromTime')
  await expect(page.locator('#eraMeasure')).toHaveValue('oil')
  await expect(page.locator('#eraYear')).toHaveText('1973')
  await expect(page.locator('#eraScope')).toContainText('23/239')
  await expect(page.locator('#eraFocus')).toContainText('No observation')
  await page.selectOption('#eraFollow', 'GNQ')
  await expect(page.locator('#eraFocus')).toContainText('#23 · 0')
  await page.click('#eraNext')
  await page.click('#eraNext')
  await expect(page.locator('#eraRanks button').first()).toHaveAttribute('data-code', 'SAU')
  expect(
    await page.locator('#eraRanks').evaluate((el) => el.getAnimations({ subtree: true }).length),
  ).toBeGreaterThan(0)
  await page.locator('#eraScrub').press('End')
  await page.selectOption('#eraFollow', 'ARM')
  const tie = await page.locator('#eraFocus').innerText()
  await page.selectOption('#eraFollow', 'ABW')
  expect(tie.split('#')[1]).toBe('98 · 0')
  await expect(page.locator('#eraFocus')).toContainText('#98 · 0')
  await page.click('#close')
  await expect(page).toHaveURL(before)
  await expect(page.locator('#timeScrub')).toHaveAttribute('aria-valuetext', '2024')
})
test('events jump to the exact year; never carry context or supply forward', async ({ page }) => {
  await page.goto('/explore/')
  await openSection(page, 'learn')
  await page.click('#eras')
  const event = page.locator('#eraEvent')
  await expect(event).toContainText('1960-09-24', { timeout: 1400 })
  await expect(event.locator('a')).toHaveAttribute(
    'href',
    'https://ida.worldbank.org/en/about/history',
  )
  await page.click('#eraNext')
  await expect(event.locator('a')).toHaveCount(0)
  await expect(event).not.toContainText('1960')
  await page.click('#eraPlay')
  await page.selectOption('#eraJump', '1980')
  await expect(page.locator('#eraPlay')).toHaveText('Play')
  await expect(page.locator('#eraYear')).toHaveText('1980')
  await expect(event).toContainText('1980-05-08')
  await expect(event).toContainText('smallpox')
  await expect(event.locator('a')).toHaveAttribute('href', /^https:\/\/www.who.int\//)
  await page.selectOption('#eraMeasure', 'oil')
  await expect(event).toContainText('embargo')
  const oilYears: number[] = JSON.parse(readFileSync('atlas/eras.json', 'utf8')).oil.years
  const eventYears = [1960, 1970, 1973, 1980, 1990, 1995, 2015, 2020]
  const choices = await page
    .locator('#eraJump')
    .evaluate((select: HTMLSelectElement) => Array.from(select.options, (option) => option.value))
  expect(choices).toEqual(['', ...eventYears.filter((year) => oilYears.includes(year)).map(String)])
  await expect(page.locator('#eraSource')).toContainText('U.S. Energy Information Administration')
  await page.selectOption('#eraFollow', 'SAU')
  await page.locator('#eraTrend summary').click()
  await expect(page.locator('#eraTrend [data-snapshot="2005"]')).toContainText('No observation')
  await page.locator('#eraTrend [data-snapshot="2005"]').click()
  await expect(page.locator('#eraFocus')).toContainText('No observation')
  await expect(page.locator('#eraYear')).toHaveText('2005')
  await expect(page.locator('#eraRanks [data-code="SAU"]')).toHaveCount(0)
})

test('320px offline · fertility and longevity together, English → Indonesian → English', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.context().setOffline(true)
  await page.goto(offline)
  await page.click('#language')
  await openSection(page, 'learn')
  await page.click('#eras')
  await page.selectOption('#eraMeasure', 'fertility')
  await expect(page.locator('#eraTrend')).toBeAttached({ timeout: 1400 })
  await expect(page.locator('#eraPlay')).toHaveText('Putar')
  await expect(page.locator('#eraFocus')).toContainText('5,505')
  await expect(page.locator('#eraUnit')).toContainText('kelahiran per perempuan')
  await expect(page.locator('#eraScope')).toContainText('Batas wilayah masa kini')
  await expect(page.locator('#eraSource')).toContainText('CC BY 4.0')
  await expect(page.locator('#eraSource')).toContainText('SP.DYN.TFRT.IN')
  await page.click('#eraTrend summary')
  const last = page.locator('#eraTrend [data-snapshot="2024"]')
  await expect(last).toContainText('2,115')
  await expect(last).toContainText('71,288')
  await page.selectOption('#eraMeasure', 'life')
  await page.locator('#eraScrub').press('End')
  await expect(page.locator('#eraFocus')).toContainText('71,288')
  await expect(page.locator('#eraYear')).toHaveText('2024')
  await expect(page.locator('#eraRanks button').first()).toHaveAttribute('data-code', 'MCO')
  await page.selectOption('#eraJump', '2020')
  await expect(page.locator('#eraEvent time')).toHaveAttribute('datetime', '2020-03-11')
  await expect(page.locator('#eraEvent')).toContainText('11 Maret 2020')
  await expect(page.locator('#eraEvent')).toContainText('pandemi')
  for (const metric of ['population', 'oil', 'gdp', 'fertility', 'life']) {
    await page.selectOption('#eraMeasure', metric)
    expect(await page.locator('#modal').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
    await expect(page.locator('#eraPanel')).not.toContainText(
      /No observation|current US|Follow a place|Modern boundaries|not real growth/,
    )
  }
  await page.click('#close')
  await page.click('#language')
  await page.click('#eras')
  await expect(page.locator('#eraPlay')).toHaveText('Play')
  await expect(page.locator('#eraEvent')).toContainText('1960-09-24')
})
test('long Indonesian place labels and year headings fit at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/?lang=id')
  await openSection(page, 'learn')
  await page.click('#eras')
  await page.selectOption('#eraMeasure', 'life')
  await page.selectOption('#eraFollow', 'SGS')
  await page.click('#eraTrend summary')
  const heading = page.locator('#eraTrend .era-line b').first()
  await expect(heading).toHaveText('Tahun')
  expect(await heading.evaluate((el) => el.clientHeight)).toBeLessThan(25)
  const selected = page.locator('#eraPlaceLabel')
  await expect(selected).toContainText('Georgia Selatan')
  await expect(selected).toContainText('SGS')
  expect(await selected.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
  await expect(page.locator('#eraFocus')).toContainText('Tidak ada data')
  await expect(page.locator('#eraFollow')).toHaveAccessibleName('Ikuti wilayah')
  // macOS opens a native select menu on arrow keys. Use keyboard typeahead there.
  if (process.platform === 'darwin') await page.locator('#eraFollow').pressSequentially('af')
  else await page.locator('#eraFollow').press('Home')
  await expect(selected).toContainText('AFG')
})
test('all frames rank actual observations and disclose changing coverage, units and sources', async ({
  page,
}) => {
  const tracks: Record<
    string,
    { code: string; years: number[]; rows: Record<string, (number | null)[]> }
  > = JSON.parse(readFileSync('atlas/eras.json', 'utf8'))
  await page.goto('/explore/')
  await openSection(page, 'learn')
  await page.click('#eras')
  for (const [key, track] of Object.entries(tracks)) {
    await page.selectOption('#eraMeasure', key)
    const source = page.locator('#eraSource')
    await expect(source).toContainText(track.code)
    if (key === 'oil')
      await expect(page.locator('#eraUnit')).toContainText('production', { timeout: 1200 })
    if (key === 'fertility' || key === 'life')
      await expect(page.locator('#eraInfo')).toContainText('interpolation', { timeout: 1200 })
    const frames = await page.locator('#eraScrub').evaluate((el: HTMLInputElement) => {
      return Array.from({ length: Number(el.max) + 1 }, (_, i) => {
        el.valueAsNumber = i
        el.dispatchEvent(new Event('input', { bubbles: true }))
        return {
          year: el.getAttribute('aria-valuetext'),
          scope: document.querySelector('#eraScope')?.textContent,
          date: document.querySelector('#eraEvent time')?.getAttribute('datetime'),
          rows: Array.from(
            document.querySelectorAll<HTMLButtonElement>('#eraRanks button'),
            (b) => ({ code: b.dataset.code!, rank: Number(b.querySelector('small')?.textContent) }),
          ),
        }
      })
    })
    expect(frames.map((f) => Number(f.year))).toEqual(track.years)
    frames.forEach(({ year, scope, date, rows }, i) => {
      const sorted = Object.values(track.rows)
        .map((row) => row[i])
        .filter((n): n is number => n !== null)
        .sort((a, b) => b - a)
      expect(scope).toContain(`${sorted.length}/239`)
      if (date) expect(date.slice(0, 4)).toBe(year)
      expect(rows.map((r) => track.rows[r.code][i])).toEqual(sorted.slice(0, 8))
      expect(rows.map((r) => r.rank)).toEqual(sorted.slice(0, 8).map((n) => sorted.indexOf(n) + 1))
    })
  }
})
test('country production bars use a fixed local scale; gaps are not a fall to zero', async ({
  page,
}) => {
  await page.goto('/explore/')
  await openSection(page, 'learn')
  await page.click('#eras')
  await page.selectOption('#eraMeasure', 'oil')
  await page.selectOption('#eraFollow', 'SAU')
  await page.locator('#eraTrend summary').click()
  const bars = page.locator('#eraTrend [data-snapshot] i')
  await expect(bars).toHaveCount(11, { timeout: 1200 })
  const width = (year: number) =>
    page
      .locator(`#eraTrend [data-snapshot="${year}"] i`)
      .evaluate((el: HTMLElement) => parseFloat(el.style.width))
  expect(await width(1980)).toBeGreaterThan(await width(1985))
  expect(await width(1990)).toBeGreaterThan(await width(1985))
  expect(await width(2015)).toBe(100)
  await expect(page.locator('#eraTrend [data-snapshot="2005"] i')).toHaveCount(0)
  await page.selectOption('#eraFollow', 'GNQ')
  expect(await width(1973)).toBe(0)
})
test('historical ranking scrubber has a full touch target and retains keyboard focus', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/?lang=id#learn')
  await page.click('#eras')
  const year = page.getByRole('slider', { name: 'Tahun' })
  await year.press('ArrowRight')
  await expect(year).toBeFocused()
  await expect(year).toHaveAttribute('aria-valuetext', '1965')
  await expect(page.locator('#eraYear')).toHaveText('1965')
  expect(await year.evaluate((el) => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44)
})
