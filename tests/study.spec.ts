import { test, expect, type Page } from '@playwright/test'
const key = 'worlens.study.1'
async function openStudy(page: Page, lang = 'en') {
  await page.goto('/explore/?lang=' + lang)
  await page.click('#learn')
  await expect(page.locator('#study')).toBeVisible({ timeout: 1500 })
  await page.click('#study')
}
async function fit(page: Page) {
  expect(
    await page.evaluate(() =>
      [document.documentElement, ...document.querySelectorAll('dialog[open],.study')].every(
        (el) => el.scrollWidth <= el.clientWidth + 1,
      ),
    ),
  ).toBe(true)
}
test('interest sets an evidence-backed three stop path without persistence', async ({ page }) => {
  await openStudy(page)
  await page.click('[data-interest=oil]')
  await expect(page.locator('#studyPath')).toContainText('Oil production')
  await page.click('[data-try=IDN]')
  await expect(page.locator('#studyResult')).toContainText('581,668')
  await expect(page.locator('#studyResult')).toContainText('EIA')
  await expect(page.locator('[data-try]').first()).toBeDisabled()
  await page.click('#studyNext')
  await expect(page.locator('#studyPath')).toContainText('2 / 3')
  await page.click('[data-interest=population]')
  await expect(page.locator('#studyPath')).toContainText('Population')
  await expect(page.locator('#studyPath')).toContainText('1 / 3')
  await page.click('[data-interest=oil]')
  await expect(page.locator('#studyPath')).toContainText('2 / 3')
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBeNull()
  await page.reload()
  await page.click('#study')
  await expect(page.locator('#studyPath')).not.toContainText('2 / 3')
})
test('opt-in saves only learning; reset leaves watchlist and session counters intact', async ({
  page,
}) => {
  await openStudy(page)
  await expect(page.locator('#saveStudy')).toBeVisible({ timeout: 1000 })
  await page.click('#saveStudy')
  await page.click('[data-interest=gdp]')
  for (const id of ['JPN', 'USA', 'AUS']) {
    await page.click(`[data-try=${id}]`)
    if (id !== 'AUS') await page.click('#studyNext')
  }
  await expect(page.locator('#studyBadges')).toContainText('✓ Path finisher')
  await expect
    .poll(() => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}').steps?.gdp, key))
    .toBe(3)
  await page.reload()
  await page.click('#study')
  await expect(page.locator('#studyBadges')).toContainText('✓ Path finisher')
  await expect(page.locator('[data-interest=gdp]')).toHaveAttribute('aria-pressed', 'true')
  await page.click('[data-try=JPN]')
  await page.click('#close')
  await page.click('#library')
  await expect(page.locator('#hub')).toContainText('1 correct out of 1')
  await page.click('#forget')
  await page.click('#learn')
  await page.click('#study')
  await expect(page.locator('#studyBadges')).toContainText('✓ Path finisher')
  await expect(page.locator('#studyPath')).toContainText('2 / 3', { timeout: 1000 })
  await page.click('[data-try=USA]')
  await page.click('#resetStudy')
  await expect(page.locator('#studyBadges')).not.toContainText('✓ Path finisher')
  await expect.poll(() => page.evaluate((k) => localStorage.getItem(k), key)).toBeNull()
  await page.click('#close')
  await page.click('#library')
  await expect(page.locator('#hub')).toContainText('1 correct out of 1')
})
test('replay keeps the next question across path switches and saved reloads', async ({ page }) => {
  await openStudy(page)
  await page.click('[data-interest=oil]')
  for (const id of ['BRA', 'SAU', 'NGA', 'BRA']) {
    await page.click(`[data-try=${id}]`)
    await page.click('#studyNext')
  }
  await page.click('[data-interest=gdp]')
  await page.click('[data-interest=oil]')
  await expect(page.locator('#studyPath')).toContainText('2 / 3', { timeout: 1000 })
  await expect(page.locator('#studyBadges')).toContainText('✓ Path finisher')
  await page.click('[data-try=SAU]')
  await page.click('#saveStudy')
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await page.click('#study')
  await expect(page.locator('#studyPath')).toContainText('3 / 3')
  await expect(page.locator('#studyBadges')).toContainText('✓ Path finisher')
})
for (const failure of ['unsupported', 'denied']) {
  test(`locks ${failure}: saving falls back to this tab only`, async ({ page }) => {
    await page.addInitScript((mode) => {
      Object.defineProperty(navigator, 'locks', {
        value:
          mode === 'unsupported' ? undefined : { request: () => Promise.reject(Error('denied')) },
      })
    }, failure)
    await openStudy(page)
    await page.click('#saveStudy')
    await page.click('[data-interest=oil]')
    await page.click('[data-try=BRA]')
    await page.click('#close')
    await page.click('#study')
    await expect(page.locator('#studyPath')).toContainText('2 / 3')
    expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBeNull()
    await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'false')
    await expect(page.locator('#studyProgress')).toContainText('Storage unavailable')
  })
}
test('blocked storage keeps progress in memory and shows a warning', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw Error('blocked')
      },
    })
  })
  await openStudy(page, 'id')
  await expect(page.locator('#saveStudy')).toBeVisible({ timeout: 1000 })
  await page.click('#saveStudy')
  await page.click('[data-interest=oil]')
  await page.click('[data-try=BRA]')
  await expect(page.locator('#studyProgress')).toContainText('tab ini')
  await page.click('#close')
  await page.click('#study')
  await expect(page.locator('#studyPath')).toContainText('2 / 3')
})
for (const width of [320, 390, 1440])
  for (const lang of ['en', 'id']) {
    test.describe(`study ${width} ${lang}`, () => {
      test.use({
        viewport: { width, height: width === 320 ? 568 : width === 390 ? 844 : 900 },
        hasTouch: width < 600,
      })
      test('guided quiz explains unit, gap and ratio with keyboard progression', async ({
        page,
      }) => {
        await openStudy(page, lang)
        await page.click('[data-interest=oil]')
        await page.click('[data-try=BRA]')
        const result = page.locator('#studyResult')
        await expect(result).toContainText(
          lang === 'en' ? 'lease condensate' : 'kondensat lapangan',
          { timeout: 1000 },
        )
        await fit(page)
        expect(
          await result.evaluate(
            (el) =>
              el.getBoundingClientRect().top >=
              document.querySelector('#modal .cap')!.getBoundingClientRect().bottom - 1,
          ),
        ).toBe(true)
        await page.locator('#studyNext').press('Enter')
        await expect(page.locator('[data-try]').first()).toBeFocused()
        await page.keyboard.press('Enter')
        await expect(result).toContainText(lang === 'en' ? 'Gap' : 'Selisih')
        await expect(result).toContainText(lang === 'en' ? '4,584,816' : '4.584.816')
        await page.click('#studyNext')
        await page.click('[data-try=NGA]')
        await expect(result).toContainText(lang === 'en' ? '1.4 times' : '1,4 kali')
        await fit(page)
        await result.locator('[data-view]').click()
        await expect(page).toHaveURL(/country=DZA.*vs=NGA/)
        await expect(page.locator('#reader .pair')).toBeVisible()
      })
      test('map challenge accepts an actual globe hit and releases the globe', async ({ page }) => {
        await page.goto('/explore/?lang=' + lang + '#play')
        await expect(page.locator('#mapChallenge')).toBeVisible({ timeout: 1000 })
        await page.click('#mapChallenge')
        const round = page.locator('#studyRound')
        await expect(round).toContainText('New Delhi')
        expect(
          await page.locator('#stopMap').evaluate((el) => {
            const range = document.createRange()
            range.selectNodeContents(el)
            return range.getClientRects().length
          }),
        ).toBe(1)
        await round.locator('summary').click()
        await page.click('[data-pin=CHN]')
        await expect(round).toContainText(lang === 'en' ? 'Try again' : 'Coba lagi')
        const globe = page.locator('#globe')
        if (width < 600) await globe.tap()
        else await globe.click()
        await expect(round).toContainText('✓ India')
        await expect(page).toHaveURL(/#home$/)
        await fit(page)
        await page.click('#nextMap')
        await expect(round).toContainText('Brasília')
        await page.click('#stopMap')
        await expect(round).toHaveCount(0)
        await page.click('#library')
        await expect(page.locator('#studyBadges')).toContainText('✓ Navigator')
        await page.goBack()
        await page.goBack()
        await globe.click()
        await expect(page).toHaveURL(/country=BRA/)
      })
      test('guess a country by outline or city and earn a badge', async ({ page }) => {
        await page.goto('/explore/?lang=' + lang + '#play')
        await expect(page.locator('#guessCountry')).toBeVisible({ timeout: 1000 })
        await page.click('#guessCountry')
        await expect(page.locator('#studyShape path')).toHaveAttribute('d', /^M/)
        await expect(page.locator('#studyClue')).toContainText('Canberra')
        await page.click('[data-guess=AUS]')
        await expect(page.locator('#studyReveal')).toContainText('✓ Australia')
        await expect(page.locator('[data-guess=AUS]')).toBeDisabled()
        await fit(page)
        await page.click('#nextGuess')
        await page.click('[data-guess=IND]')
        await expect(page.locator('#studyReveal')).toContainText(
          lang === 'en' ? 'Brazil' : 'Brasil',
        )
        await page.click('#backStudy')
        await page.click('#library')
        await expect(page.locator('#studyBadges')).toContainText(
          lang === 'en' ? '✓ Detective' : '✓ Detektif',
        )
      })
      test('weekly digest uses dated comparisons and exports a bilingual story offline', async ({
        page,
      }) => {
        const external: string[] = []
        page.on('request', (req) => {
          if (/^https?:/.test(req.url()) && new URL(req.url()).hostname !== '127.0.0.1')
            external.push(req.url())
        })
        await page.clock.setFixedTime(new Date('2026-07-12T23:59:00Z'))
        await page.goto('/explore/?lang=' + lang + '#learn')
        await expect(page.locator('#studyWeek')).toBeVisible({ timeout: 1000 })
        await page.click('#studyWeek')
        await expect(page.locator('#content')).toContainText(
          lang === 'en' ? 'not current news' : 'bukan berita terkini',
        )
        await expect(page.locator('#studyDate')).toHaveAttribute('datetime', '2026-07-06')
        const stories = page.locator('.studyStory')
        await expect(stories).toHaveCount(3)
        const first = await stories.first().textContent()
        for (const row of await stories.all()) {
          await expect(row).toContainText('2025')
          await expect(row.locator('a')).toHaveAttribute('href', /^https:/)
          const hit = page.waitForEvent('download')
          await row.locator('[data-story-file]').click()
          const file = await hit
          expect(file.suggestedFilename()).toMatch(/^worlens-.*-2025.svg$/)
          const stream = await file.createReadStream()
          let svg = ''
          for await (const chunk of stream) svg += chunk
          expect(svg).toContain('Historical data')
          expect(svg).toContain('Data historis')
          expect(svg).toMatch(/World Bank|Energy Information Administration/)
          expect(svg).not.toMatch(/<script|href=|study\.1|file:\/\//)
          expect(
            await page.evaluate((text) => {
              const xml = new DOMParser().parseFromString(text, 'image/svg+xml')
              const image = xml.documentElement
              if (xml.querySelector('parsererror') || image.querySelectorAll('rect').length < 3)
                return false
              document.body.append(image)
              const ok = Array.from(image.querySelectorAll('text')).every((t) => {
                const b = t.getBBox()
                return b.x + b.width <= 900 && b.y + b.height <= 1100
              })
              image.remove()
              return ok
            }, svg),
          ).toBe(true)
        }
        await fit(page)
        await page.clock.setFixedTime(new Date('2026-07-13T00:01:00Z'))
        await page.reload()

        await page.click('#studyWeek')
        await expect(page.locator('#studyDate')).toHaveAttribute('datetime', '2026-07-13')
        expect(await stories.first().textContent()).not.toBe(first)
        expect(external).toEqual([])
      })
    })
  }
test('a second tab cannot silently opt back in after reset', async ({ page, context }) => {
  await openStudy(page)
  await page.click('#saveStudy')
  const second = await context.newPage()
  await openStudy(second)
  await expect(second.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'true')
  await page.click('#resetStudy')
  await second.click('[data-interest=gdp]')
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBeNull()
  await expect(second.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'false')
})
test('withdrawal during another tab’s update stays revoked on reload', async ({ page }) => {
  await openStudy(page)
  await page.click('#saveStudy')
  await expect.poll(() => page.evaluate((k) => localStorage.getItem(k), key)).not.toBeNull()
  const popup = page.waitForEvent('popup')
  await page.evaluate(() => {
    window.open(location.href)
  })
  const second = await popup
  await second.click('#study')
  await expect(second.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'true')
  // Revoke in the opener just after the stale tab reads consent, before it writes.
  await second.evaluate((k) => {
    const read = Storage.prototype.getItem
    Storage.prototype.getItem = function (name) {
      const value = read.call(this, name)
      if (name === k) {
        Storage.prototype.getItem = read
        window.opener.document.querySelector('#saveStudy').click()
      }
      return value
    }
  }, key)
  await second.click('[data-interest=gdp]')
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'false')
  await page.reload()
  await page.click('#study')
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBeNull()
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'false')
  await expect(second.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'false')
})
test('invalid saved input cannot preselect an interest or authorize writes', async ({ page }) => {
  await page.goto('/explore/')
  const invalid = JSON.stringify({
    enabled: true,
    interest: '__proto__',
    steps: { population: 3, gdp: 3, oil: 3 },
  })
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, invalid])
  await page.reload()
  await page.click('#learn')
  await page.click('#study')
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('#studyBadges')).not.toContainText('✓ Path finisher')
  await page.click('[data-interest=gdp]')
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBe(invalid)
})
test('removing the saved copy keeps the tab usable; reset does not clear unrelated views', async ({
  page,
}) => {
  await page.goto('/explore/#topic=oil&country=IDN&year=2025')
  await page.click('#watch')
  await page.click('#brand')
  await page.click('#learn')
  await page.click('#study')
  await page.click('#saveStudy')
  await page.click('[data-interest=oil]')
  await page.click('[data-try=BRA]')
  await page.click('#saveStudy')
  await page.click('#close')
  await page.click('#study')
  await expect(page.locator('#studyPath')).toContainText('2 / 3')
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBeNull()
  await page.click('#resetStudy')
  await page.click('#close')
  await page.click('#library')
  await expect(page.locator('#hub')).toContainText('Indonesia')
})
