import { openSection } from './open-section.ts'
import { test, expect } from '@playwright/test'
import wdi from '../atlas/wdi.json' with { type: 'json' }

test('seven opening questions align with the dated globe and open the advertised pair', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  const pairs = [
    ['IND', 'CHN', ['India', 'China'], ['India', 'Tiongkok']],
    ['BRA', 'NGA', ['Brazil', 'Nigeria'], ['Brasil', 'Nigeria']],
    ['MEX', 'JPN', ['Mexico', 'Japan'], ['Meksiko', 'Jepang']],
    ['IDN', 'PAK', ['Indonesia', 'Pakistan'], ['Indonesia', 'Pakistan']],
    ['FRA', 'GBR', ['France', 'UK'], ['Prancis', 'Inggris Raya']],
    ['DEU', 'TUR', ['Germany', 'Türkiye'], ['Jerman', 'Turki']],
    ['CAN', 'ESP', ['Canada', 'Spain'], ['Kanada', 'Spanyol']],
  ] as const
  const seen = new Set<string>()
  for (const lang of ['en', 'id'])
    for (const [day, [country, vs, en, id]] of pairs.entries()) {
      await page.clock.setFixedTime(new Date(Date.UTC(2026, 0, 4 + day)))
      await page.goto('/explore/?lang=' + lang + '#daily')
      const ask = page.locator('#askPopulation')
      await expect(ask).toBeVisible({ timeout: 2000 })
      const question = await ask.innerText()
      expect(seen.has(question)).toBe(false)
      seen.add(question)
      await expect(page.locator('#globe')).toBeInViewport({ ratio: 0.6, timeout: 1400 })
      const local = lang === 'en' ? en : id
      await expect(ask.locator('h2')).toHaveText(
        lang === 'en'
          ? 'Which country has more people?'
          : 'Negara mana yang penduduknya lebih banyak?',
      )
      await expect(ask).toContainText(lang === 'en' ? '2025 estimates' : 'Estimasi 2025')
      const choices = ask.locator('[data-guess]')
      await expect(choices).toHaveCount(2)
      const navTop = (await page.locator('#streamPaths').boundingBox())!.y
      for (const [i, code] of [country, vs].entries()) {
        const choice = choices.nth(i)
        await expect(choice).toHaveAttribute('data-guess', code)
        await expect(choice).toHaveAccessibleName(local[i])
        await expect(page.locator(`[data-globe-place=${code}] span`)).toHaveText(local[i], {
          timeout: 1500,
        })
        const box = (await choice.boundingBox())!
        expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
        expect(box.y + box.height).toBeLessThanOrEqual(navTop)
      }
      const values = en.map(
        (n) =>
          wdi.population.rows[n === 'UK' ? 'United Kingdom' : n === 'Türkiye' ? 'Turkiye' : n][
            '2025'
          ],
      )
      const cue = (await ask.locator('.pairContext').boundingBox())!
      expect(cue.y + cue.height).toBeLessThanOrEqual(navTop)
      const source = (await page.locator('.worldSource').boundingBox())!
      expect(source.y + source.height).toBeLessThanOrEqual(navTop)
      const share = ((100 * (values[0] + values[1])) / wdi.population.world['2025']).toFixed(1)
      await expect(ask.locator('.pairContext')).toHaveText(
        lang === 'en'
          ? `Combined: ${share}% worldwide · World Bank`
          : `Total: ${share.replace('.', ',')}% penduduk dunia · Bank Dunia`,
        { timeout: 1200 },
      )
      const winner = values[0] > values[1] ? 0 : 1
      const gap = (Math.abs(values[0] - values[1]) / 1e6).toFixed(2)
      const pick = lang === 'en' ? 0 : 1
      await choices.nth(pick).press('Enter')
      await expect(page.locator('#discover')).toHaveAttribute(
        'data-winner',
        [country, vs][winner],
        { timeout: 1200 },
      )
      await expect(ask).toContainText(
        lang === 'en'
          ? pick === winner
            ? 'You got it'
            : 'The answer'
          : pick === winner
            ? 'Tepat sekali'
            : 'Jawabannya',
      )
      await expect(ask.locator('h2')).toHaveText(
        lang === 'en'
          ? `${local[winner]} has ${gap} million more people.`
          : `Penduduk ${local[winner]} lebih banyak ${gap.replace('.', ',')} juta jiwa.`,
      )
      const earlier = en.map(
        (n) =>
          wdi.population.rows[n === 'UK' ? 'United Kingdom' : n === 'Türkiye' ? 'Turkiye' : n][
            '2016'
          ],
      )
      const previous = local[earlier[0] > earlier[1] ? 0 : 1]
      const lead = (Math.abs(earlier[0] - earlier[1]) / 1e6).toFixed(2)
      await expect(ask.locator('.pairContext')).toHaveText(
        lang === 'en'
          ? `In 2016, ${previous} had ${lead} million more people. · World Bank`
          : `Pada 2016, penduduk ${previous} lebih banyak ${lead.replace('.', ',')} juta jiwa. · Bank Dunia`,
        { timeout: 1200 },
      )
      await expect(ask.locator('strong')).toHaveText(
        values.map((n) =>
          n.toLocaleString(lang === 'en' ? 'en-US' : 'id-ID', {
            notation: 'compact',
            maximumFractionDigits: 2,
          }),
        ),
      )
      const bars = await ask
        .locator('.barline')
        .evaluateAll((nodes) => nodes.map((el) => el.getBoundingClientRect().width))
      expect(bars[winner]).toBeGreaterThan(0)
      expect(bars[0] / bars[1]).toBeCloseTo(values[0] / values[1], 3)
      const compare = page.locator('#compareAnswer')
      await expect(compare).toBeFocused()
      const target = (await compare.boundingBox())!
      expect(target.height).toBeGreaterThanOrEqual(44)
      expect(target.y + target.height).toBeLessThanOrEqual(navTop + 1)
      const path = await compare.getAttribute('data-view')
      const expected = { topic: 'population', country, vs, year: '2025' }
      expect(Object.fromEntries(new URLSearchParams(path!.slice(1)))).toEqual(expected)
      await page.keyboard.press('Enter')
      await expect(page.locator('.pair').first()).toBeVisible()
      const view = new URLSearchParams(new URL(page.url()).hash.slice(1))
      for (const [key, value] of Object.entries(expected)) expect(view.getAll(key)).toEqual([value])
    }
})
test('World opens each destination and surprise returns to the same button', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/?lang=id')
  await expect(page.locator('#streamPaths')).toHaveText(
    /Beranda.*Berita.*Belajar.*Dunia.*Latihan/,
    {
      timeout: 1600,
    },
  )
  for (const id of ['home', 'start', 'news', 'browse', 'practice', 'you']) {
    const button = page.locator('#stream-' + id)
    await expect(button).toBeInViewport({ ratio: 1 })
    expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    await button.click()
    if (id === 'start') {
      await page.click('[data-open-stories]')
      await page.click('[data-skip]')
      await expect(page.locator('[data-card]')).toBeVisible()
    }
    await expect(button).toHaveAttribute('aria-current', 'page')
  }
  await page.click('#stream-home')
  await page.click('#surprise')
  await expect(page).toHaveURL(/topic=.*country=/)
  await page.goBack()
  await expect(page.locator('#surprise')).toBeFocused()

  await openSection(page, 'learn')
  await page.click('#study')
  await expect(page.locator('#studyPath')).toBeAttached()
})
test('an optional saved interest suggests a related pair and resumes the next question', async ({
  page,
}) => {
  await page.goto('/explore/')
  await openSection(page, 'learn')
  await page.click('#study')
  await page.click('[data-interest=oil]')
  await page.click('[data-try=IDN]')
  await page.click('#saveStudy')
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await openSection(page, 'my-world')
  await expect(page.locator('#resumePath')).toContainText('Oil production', { timeout: 1400 })
  await page.click('#resumePath')
  await expect(page.locator('#studyPath')).toContainText('2 / 3')
  await page.keyboard.press('Escape')
  await page.click('#suggestedPair')
  await expect(page).toHaveURL(/topic=oil.*country=DZA.*vs=NGA/)
  await openSection(page, 'my-world')

  await page.click('#resetStudy')
  await page.keyboard.press('Escape')
  await expect(page.locator('#resumePath')).toHaveCount(0)
  await expect(page.locator('#suggestedPair')).toHaveCount(0)
})
test('last atlas view is available in this tab only and clears with activity', async ({ page }) => {
  await page.goto('/explore/#topic=oil&country=IDN&vs=MYS&year=2024')
  await openSection(page, 'my-world')
  await expect(page.locator('#resumeView')).toContainText('2024', { timeout: 1500 })
  await page.click('#resumeView')
  await expect(page).toHaveURL(/topic=oil.*2024.*country=IDN.*vs=MYS/)
  await page.click('#brand')
  await openSection(page, 'my-world')
  await page.click('#forget')
  await page.keyboard.press('Escape')
  await expect(page.locator('#resumeView')).toHaveCount(0)
  await page.click('#brand')
  await openSection(page, 'play')
  await page.click('#populationGame')
  await page.locator('#askPopulation [data-guess]').first().click()
  await page.click('#compareAnswer')
  await expect(page.locator('.pair').first()).toBeVisible()
  await page.click('#brand')
  await openSection(page, 'my-world')
  await page.reload()
  await expect(page.locator('#resumeView')).toHaveCount(0)
})
test('activity counters are off until enabled, only aggregate this tab and can be erased', async ({
  page,
}) => {
  await page.goto('/explore/?lang=en&private=noise')
  await openSection(page, 'learn')
  await page.keyboard.press('Escape')
  await openSection(page, 'my-world')
  await expect(page.locator('#countActivity')).toHaveAttribute('aria-pressed', 'false', {
    timeout: 1400,
  })
  await page.click('#countActivity')
  await page.click('#brand')
  await page.click('#stream-start')
  await expect(page.locator('[data-dashboard]')).toBeVisible()
  await page.click('#stream-home')
  await openSection(page, 'learn')
  await page.keyboard.press('Escape')
  await openSection(page, 'my-world')
  await expect(page.locator('#usage')).toContainText('Home: 1')
  await expect(page.locator('#usage')).toContainText('Learn: 1')
  await expect(page.locator('#usage')).not.toContainText('noise')
  await page.click('#countActivity')
  await expect(page.locator('#usage')).not.toContainText('Learn: 1')
  await page.reload()
  await openSection(page, 'my-world')
  await expect(page.locator('#countActivity')).toHaveAttribute('aria-pressed', 'false')
})
test('Learn links to stories, rankings, digest and classroom without duplicate shortcuts', async ({
  page,
}) => {
  await page.goto('/explore/')
  await openSection(page, 'learn')
  await expect(page.locator('#stories')).toBeVisible({ timeout: 1500 })
  for (const id of ['stories', 'eras', 'classroom', 'studyWeek', 'stream-browse'])
    await expect(page.locator('#' + id)).toHaveCount(1)
  await page.click('#stories')
  await page.click('[data-story=china]')
  await expect(page.locator('#storyPanel')).toBeVisible()
  await page.click('#brand')
  await openSection(page, 'learn')
  await page.click('#classroom')
  await expect(page.locator('#classDesk')).toBeVisible()
  await page.evaluate(() => (location.hash = 'story=income'))
  await expect(page.locator('#storyPanel')).toBeVisible()
  await expect(page.locator('body')).not.toHaveClass(/inClass/)
  await page.goBack()
  await expect(page.locator('#classDesk')).toBeVisible()
})
test('entering a lesson from playback removes the previous topic controls', async ({ page }) => {
  await page.goto('/explore/#topic=population&year=2021&time=2016')
  await expect(page.locator('#timePanel')).toBeVisible()
  await page.evaluate(() => (location.hash = 'lesson=v1.nickel-2025-IDN'))
  await expect(page.locator('#classQuestion')).toBeVisible()
  await expect(page.locator('#timePanel,#timeOpen')).toHaveCount(0, { timeout: 1200 })
  await expect(page.locator('body')).not.toHaveClass(/time-active/)
  await page.goBack()
  await expect(page.locator('#timePanel')).toBeVisible()
})
test('the opening globe faces the day’s pair, including across the Atlantic', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-01-10T12:00Z'))
  await page.goto('/explore/#daily')
  await expect(page.locator('#askPopulation')).toContainText('Canada')
  expect(await page.evaluate(() => history.state.lon)).toBeLessThan(-10)
  await page.clock.setFixedTime(new Date('2026-01-11T12:00Z'))
  await page.goto('/explore/?lang=en#daily')
  await expect(page.locator('#askPopulation')).toContainText('India')
  expect(await page.evaluate(() => history.state.lon)).toBeGreaterThan(70)
})
