import { openSection } from './open-section.ts'
import { test, expect } from '@playwright/test'

test('Learn opens a dated time view; stepping changes globe, key, reader and shareable year together', async ({
  page,
}) => {
  await page.goto('/explore/')
  await openSection(page, 'learn')
  await expect(page.locator('#timeEntry')).toBeVisible({ timeout: 1200 })
  await page.click('#timeEntry')
  await expect(page.locator('#period')).toHaveValue('2024')
  await expect(page.locator('#timePanel')).toContainText('Modern boundaries')
  await page.click('#timeNext')
  await expect(page.locator('#legend')).toContainText('2025')
  await expect(page.locator('#period')).toHaveValue('2025')
  await expect(page.locator('#takeaway')).toContainText('2,600,000')
  await expect(page).toHaveURL(/year=2025.*country=IDN.*time=2024/)
  await page.reload()
  await expect(page.locator('#timeNext')).toBeDisabled()
  await page.click('#timePrev')
  await expect(page.locator('#period')).toHaveValue('2024')
  await page.goBack()
  await expect(page.locator('#timeEntry')).toBeVisible()
})
test('reduced motion waits for explicit play; pause, rewind, scrub, dialog and end stop it', async ({
  page,
}) => {
  await page.clock.install()
  await page.goto('/explore/#topic=population&year=2016&country=IDN&vs=JPN')
  await expect(page.locator('#period')).toHaveValue('2016')
  await expect(page.locator('#timeOpen')).toBeVisible({ timeout: 1100 })
  await page.click('#timeOpen')
  const slider = page.locator('#timeScrub'),
    play = page.locator('#timePlay')
  await page.clock.fastForward(5000)
  await expect(slider).toHaveAttribute('aria-valuetext', '2016')
  const pixels = () =>
    page.locator('canvas#globe').evaluate((c: HTMLCanvasElement) => c.toDataURL())
  const start = await pixels()
  await play.click()
  await expect(play).toHaveAccessibleName('Pause')
  await page.clock.fastForward(2100)
  await play.click()
  await expect(play).toHaveAccessibleName('Play')
  await page.clock.fastForward(5000)
  await expect(page.locator('#period')).toHaveValue('2017')
  await expect(page.locator('#reader .pair')).toContainText('267')
  await page.click('#timeRewind')
  await expect(page.locator('#period')).toHaveValue('2016')
  await slider.press('End')
  await expect(page.locator('#period')).toHaveValue('2025')
  await expect(slider).toBeFocused()
  // 2016 and 2017 have identical bucket membership. 2025 differs.
  expect((await pixels()) === start).toBe(false)
  await slider.press('ArrowLeft')
  await play.click()
  await page.clock.fastForward(2100)
  await expect(slider).toHaveAttribute('aria-valuetext', '2025')
  await expect(play).toHaveAccessibleName('Play')
  await play.click()
  await page.click('#find')
  await page.clock.fastForward(5000)
  await page.click('#close')
  await expect(play).toHaveAccessibleName('Play')
  await expect(page.locator('#period')).toHaveValue('2016')
  await page.selectOption('#period', '2020')
  await expect(slider).toHaveAttribute('aria-valuetext', '2020')
  await page.click('#timeClose')
  await expect(page).not.toHaveURL(/time=/)
  await expect(page).toHaveURL(/year=2020.*country=IDN&vs=JPN/)
})
test('before and after follow a pinned year and both countries, including estimates and shares', async ({
  page,
}) => {
  await page.goto('/explore/#topic=nickel&year=2025&country=IDN&vs=CHN&time=2024')
  await expect(page.locator('#timePlay')).toBeVisible()
  const idn = page.locator('#time-IDN'),
    chn = page.locator('#time-CHN')
  await expect(idn).toContainText('2,310,000', { timeout: 1000 })
  await expect(idn).toContainText('2,600,000')
  await expect(idn).toContainText('+290,000')
  await expect(idn.locator('.time-reading').first()).not.toContainText('estimate')
  await expect(idn.locator('.time-reading').last()).toContainText('estimate')
  await expect(chn.locator('.time-reading').first()).toContainText('estimate')
  await page.goto('/explore/#topic=nickel&year=2025&country=IDN&measure=share&time=2024')
  await expect(idn).toContainText('62.26%')
  await expect(idn).toContainText('66.67%')
  await expect(idn).toContainText('+4.4')
  await expect(idn).toContainText('percentage points')
  await page.selectOption('#timeAnchor', '2025')
  await expect(page).toHaveURL(/time=2025/)
  await page.selectOption('#period', '2024')
  await expect(idn).toContainText(/2024.*2025.*\+4.4/)
  await page.click('#viewActions > summary')
  await page.click('#save')
  await expect(page.locator('#viewcode')).toHaveValue(/year=2024.*time=2025/)
})
test('sparse years skip only catalog gaps; a missing country frame is not a zero or an inferred delta', async ({
  page,
}) => {
  await page.goto('/explore/#topic=medical-borrowing&country=IDN&year=2017&time=2017')
  const panel = page.locator('#timePanel'),
    pair = page.locator('#time-IDN')
  await expect(pair).toBeVisible()
  await expect(panel).toContainText('2018–2020', { timeout: 1000 })
  await expect(panel).toContainText('2023')
  await page.click('#timeNext')
  await expect(page.locator('#period')).toHaveValue('2021')
  await page.click('#timeNext')
  await expect(pair).toContainText('No observation')
  await expect(pair).not.toContainText('percentage points')
  await expect(panel).toContainText('Indonesia')
  await expect(panel).toContainText('No observation')
  await page.click('#timeNext')
  await expect(pair).toContainText('2022')
  await expect(pair).toContainText('-1.25')
  await expect(panel).not.toContainText('No observation')
  await page.click('#language')
  await expect(pair).toContainText('poin persentase')
  await expect(panel).toContainText('Tahun tanpa data')
  await page.click('#timePrev')
  await expect(panel).toContainText('Tidak ada data')
})
for (const [year, value, reading] of [
  ['2016', null, 'No observation'],
  ['2017', 1e12, '1,000,000,000,000'],
  ['2017', '1000000000001', 'No observation'],
] as const) {
  test(`GDP milestone requires two readings and a strict crossing: ${year} = ${value}`, async ({
    page,
  }) => {
    await page.addInitScript(
      ({ year, value }) => {
        // Vary just one reading in the decompressed catalog, before the reader starts.
        const parse = Response.prototype.json
        Response.prototype.json = async function () {
          const data = await parse.call(this)
          if (data[3]?.gdp) data[3].gdp.rows.Indonesia[year] = value
          return data
        }
      },
      { year, value },
    )
    await page.goto('/explore/#topic=gdp&country=IDN&year=2017&time=2016')
    await expect(page.locator('#time-IDN')).toContainText(reading)
    const context = page.locator('#timeContext')
    await expect(context).toContainText('current US dollars')
    expect(await context.textContent()).not.toContain('rose above')
  })
}
for (const width of [320, 390, 1440]) {
  test.describe(`Time ${width}`, () => {
    test.use({
      viewport: { width, height: width === 320 ? 568 : width === 390 ? 844 : 900 },
      hasTouch: width < 600,
    })
    test('bounded sourced milestones, linked chapters, working map controls and EN → ID → EN', async ({
      page,
    }) => {
      const context = page.locator('#timeContext'),
        panel = page.locator('#timePanel')
      const fit = async () => {
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
        expect(
          await page
            .locator('#timePanel button')
            .evaluateAll((nodes) =>
              nodes.every((n) => n.clientWidth >= 44 && n.clientHeight >= 44),
            ),
        ).toBe(true)
        await expect(page.locator('#legend')).toBeVisible()
        expect(
          await page.locator('#timeFrame strong').evaluate((n) => {
            const r = document.createRange()
            r.selectNodeContents(n)
            return r.getClientRects().length
          }),
        ).toBe(1)
      }
      await page.goto('/explore/#topic=nickel&year=2024&time=2024&country=IDN')
      await expect(panel).toBeVisible()
      await expect(context).toContainText('2017', { timeout: 1200 })
      await expect(context).toContainText('2018')
      await expect(context).toContainText('62.3%')
      await expect(context.locator('a').first()).toHaveAttribute('href', /usgs.gov.*2017-18.*pdf/)
      await page.click('#plus')
      await page.click('#reset')
      await fit()
      await page.click('#timeNext')
      await expect(context).toContainText('66.7%')
      await expect(context).toContainText('estimate')
      await page.click('#language')
      await expect(panel).toContainText('Batas wilayah masa kini')
      await expect(context).toContainText('66,7%')
      await expect(context).toContainText('estimasi')
      await expect(page.locator('#time-IDN')).toContainText('2.600.000')
      await fit()
      await page.click('#timeEconomy')
      await expect(context).toContainText('PDB')
      await expect(context).not.toContainText('nikel')
      await page.click('#language')
      await expect(context).toContainText('current US dollars')
      await expect(context).not.toContainText('trillion')
      await page.click('#timeNext')
      await expect(context).toContainText('trillion')
      await page.click('#timePeople')
      await expect(context).toContainText('9 July 2011')
      await expect(context.locator('a')).toHaveAttribute(
        'href',
        'https://press.un.org/en/2011/sc10318.doc.htm',
      )
      await expect(panel).toContainText('estimate')
      await fit()
      await page.goBack()
      await expect(context).toContainText('trillion')
      await page.goto('/explore/#topic=nickel&year=2025&time=2024&country=CHN')
      await expect(page.locator('#time-CHN')).toBeVisible()
      await expect(context).not.toContainText('2017')
      await expect(context).not.toContainText('South Sudan')
    })
  })
}
for (const [lang, fixed, changing] of [
  ['en', 'The color cutoffs stay fixed across years.', 'the cutoffs change with the period.'],
  ['id', 'Batas warna tetap sama setiap tahun.', 'Batas tiap kelompok berubah menurut periode.'],
]) {
  test(`rank explains the color cutoffs during and after Through time (${lang})`, async ({
    page,
  }) => {
    await page.goto(`/explore/?lang=${lang}#topic=population&country=IDN&year=2023&time=2016`)
    const rank = page.locator('[data-why="rank"][data-for="IDN"]')
    const explanation = page.locator('dialog .math')
    await rank.click()
    await expect(explanation).toContainText(fixed)
    await expect(explanation).not.toContainText(changing)
    await page.click('#close')
    await page.click('#timeClose')
    await rank.click()
    await expect(explanation).toContainText(changing)
    await expect(explanation).not.toContainText(fixed)
  })
}
test('world population uses a fixed key over time and labels the midyear threshold only in its frame', async ({
  page,
}) => {
  await page.goto('/explore/#topic=population&time=2016&year=2016')
  await expect(page.locator('#time-world')).toContainText('estimate')
  const key = page.locator('#legend span')
  const start = await key.allTextContents()
  await page.selectOption('#period', '2023')
  await expect(page.locator('#timeContext')).toContainText('8 billion')
  expect(await key.allTextContents()).toEqual(start)
  await page.click('#timeNext')
  await expect(page.locator('#timeContext')).not.toContainText('8 billion')
  await page.click('#timeClose')
  expect(await key.allTextContents()).not.toEqual(start)
})
test('qualifies mixed-source series; non-series and bad saved time codes cannot start playback', async ({
  page,
}) => {
  await page.goto('/explore/#topic=solar&country=IDN&time=2016&year=2025')
  await expect(page.locator('#time-IDN')).toBeVisible()
  await expect(page.locator('#timeCompare')).toContainText('includes estimates', { timeout: 1000 })
  await expect(page.locator('#timeFrame')).toContainText('TWh')
  await page.click('#language')
  await expect(page.locator('#timeCompare')).toContainText('mencakup estimasi')
  await page.click('#language')
  await page.click('#profile')
  await expect(page.locator('#timePanel')).toHaveCount(0)
  await page.goBack()
  await expect(page.locator('#timePanel')).toBeVisible()
  await page.goto('/explore/#topic=routes')
  await expect(page.locator('#passage')).toBeVisible()
  await expect(page.locator('#timeOpen')).toHaveCount(0)
  await page.click('#viewActions > summary')
  await page.click('#restore')
  for (const item of [
    'topic=routes&year=2026&time=2026',
    'topic=nickel&year=2025&time=2023',
    'topic=gdp&year=2025&time=2016&time=2017',
    'topic=gdp&country=IDN&profile=1&year=2025&time=2016',
  ]) {
    await page.fill('#viewcode', `Atlas#${item}&measure=output`)
    await page.click('#apply')
    await expect(page.locator('#status')).toContainText('Invalid view code')
  }
})
test('timeline scrubber has a full touch target beside single-line comparison readings', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/?lang=id#topic=nickel&year=2024&time=2024&country=IDN')
  const year = page.getByRole('slider', { name: 'Tahun pemutaran' })
  await year.press('ArrowRight')
  await expect(year).toBeFocused()
  await expect(year).toHaveAttribute('aria-valuetext', '2025')
  const values = page.locator('#time-IDN .time-reading strong')
  await expect(values).toHaveText(['2.310.000', '2.600.000'])
  expect(await year.evaluate((el) => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44)
  const [before, after] = await values.evaluateAll((els) =>
    els.map((el) => el.getBoundingClientRect().top),
  )
  expect(after).toBe(before)
})
test('Globe timeline plays and scrubs published years without opening a comparison', async ({
  page,
}) => {
  await page.clock.install()
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/?lang=en#topic=population&year=2025')
  const period = page.locator('#period')
  const play = page.getByRole('button', { name: 'Play timeline', exact: true })
  const slider = page.getByRole('slider', { name: 'Playback year' })
  await expect(period).toHaveValue('2025')
  await expect(slider).toBeVisible({ timeout: 1500 })
  expect((await slider.boundingBox())!.width).toBeGreaterThanOrEqual(100)
  await play.press('Enter')
  await expect(period).toHaveValue('2016')
  await page.clock.fastForward(1900)
  await expect(period).toHaveValue('2017')
  await expect(page.getByRole('button', { name: 'Pause timeline', exact: true })).toBeFocused()
  await slider.press('ArrowRight')
  await expect(slider).toBeFocused()
  await expect(slider).toHaveAttribute('aria-valuetext', '2018')
  await expect(play).toBeVisible()
  await page.clock.fastForward(4000)
  await expect(period).toHaveValue('2018')
  await expect(page).toHaveURL(/year=2018/)
  await expect(page).not.toHaveURL(/time=/)
  await expect(page.locator('#timeCompare')).toHaveCount(0)
  await period.selectOption('2023')
  await page.click('#next')
  await expect(slider).toHaveAttribute('aria-valuetext', '2024')
  await play.click()
  await page.clock.fastForward(1900)
  await expect(slider).toHaveAttribute('aria-valuetext', '2025')
  await expect(play).toBeVisible()
})

test.describe('Compact Globe timeline', () => {
  test.use({
    viewport: { width: 320, height: 568 },
    hasTouch: true,
    reducedMotion: 'no-preference',
  })
  test('fits both year labels and steps across a gap in Indonesian', async ({ page }) => {
    await page.goto('/explore/?lang=id#topic=medical-borrowing&year=2017')
    const slider = page.getByRole('slider', { name: 'Tahun pemutaran' })
    await expect(slider).toHaveAttribute('aria-valuetext', '2017')
    const labels = page.locator('.time-scale span')
    await expect(labels).toHaveText(['2017', '2024'])
    for (const label of await labels.all()) {
      expect(
        await label.evaluate((node) => {
          const range = document.createRange()
          range.selectNodeContents(node)
          return range.getClientRects().length
        }),
      ).toBe(1)
    }
    for (const control of [slider, page.locator('#timePlay'), page.locator('#timeOpen')]) {
      const box = (await control.boundingBox())!
      expect(box.width).toBeGreaterThanOrEqual(44)
      expect(box.height).toBeGreaterThanOrEqual(44)
      expect(box.x + box.width).toBeLessThanOrEqual(320)
    }
    await slider.press('ArrowRight')
    await expect(page.locator('#period')).toHaveValue('2021')
    await slider.tap({ position: { x: 2, y: 18 } })
    await expect(page.locator('#period')).toHaveValue('2017')
    await page.getByRole('button', { name: 'Putar linimasa' }).tap()
    await expect(page.getByRole('button', { name: 'Jeda linimasa' })).toBeVisible()
    await page.locator('#find').tap()
    await page.locator('#close').tap()
    await expect(page.getByRole('button', { name: 'Putar linimasa' })).toBeVisible()
    await page.locator('#timeOpen').tap()
    await expect(page.locator('#timeCompare')).toBeVisible()
    await expect(slider).toHaveCount(1)
    await page.locator('#timeClose').tap()
    await expect(page.locator('#timeOpen')).toBeFocused()
  })
})

test('Globe timeline stays paused after hiding the page and leaving the map', async ({ page }) => {
  await page.clock.install()
  await page.goto('/explore/#topic=population&year=2020')
  const play = page.locator('#timePlay')
  await play.click()
  await expect(play).toHaveAccessibleName('Pause timeline')
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await expect(play).toHaveAccessibleName('Play timeline')
  await play.click()
  await page.goto('/explore/#home')
  await expect(page.locator('#askPopulation')).toBeVisible()
  await expect(page.locator('#timePanel')).toHaveCount(0)
  await page.clock.fastForward(4000)
  await expect(page.locator('#askPopulation')).toBeVisible()
  await page.goBack()
  await expect(play).toHaveAccessibleName('Play timeline')
  await page.clock.fastForward(4000)
  await expect(page.locator('#period')).toHaveValue('2020')
})
