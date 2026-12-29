import { openSection } from './open-section.ts'
import { test, expect, type Page } from '@playwright/test'

const key = 'worlens.study.1'
const saved = (page: Page) => page.evaluate((k) => localStorage.getItem(k), key)

test('friend links reopen the same game with language but no arbitrary query or local path', async ({
  page,
  context,
}) => {
  await page.goto('/explore/?lang=id&unrelated=secret-note')
  await openSection(page, 'my-world')
  await page.click('#saveStudy')
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'true')
  const { generation } = JSON.parse((await saved(page))!)
  expect(generation).toMatch(/^[a-f0-9-]{36}$/)
  await openSection(page, 'play')
  await page.click('#playDaily')
  await page.click('#playShare summary')
  const code = await page.inputValue('#playCode')
  await expect(page.locator('#playLink')).toBeVisible({ timeout: 1500 })
  const url = await page.inputValue('#playLink')
  expect(url).not.toContain(generation)
  expect(url).toBe(new URL(page.url()).origin + '/explore/?lang=id' + code)
  await finish(page)
  expect(JSON.parse((await saved(page))!).generation).toBe(generation)
  const second = await context.newPage()
  await second.goto(url)
  await expect(second.locator('#playCode')).toHaveValue(code)
  await expect(second.locator('html')).toHaveAttribute('lang', 'id')
})
async function openPlay(page: Page, lang = 'en') {
  await page.goto('/explore/?lang=' + lang)
  await expect(page.locator('#stream-browse')).toBeVisible({ timeout: 2000 })
  await openSection(page, 'play')
}
async function finish(page: Page, reason = '') {
  const clues = []
  for (let i = 0; i < 3; i++) {
    clues.push((await page.locator('#playCity').textContent())?.split(': ')[1])
    const choice = page.locator('[data-answer]').first()
    await choice.press('Enter')
    await expect(choice).toBeDisabled()
    await expect(page.locator('#playFeedback')).toContainText('·')
    await page.locator('#playNext').press('Enter')
  }
  await expect(page.locator('#playResult')).toBeFocused({ timeout: 1200 })
  await expect(page.locator('#playResult')).toHaveText(/^[0-3] \/ 3 · /, { timeout: 1200 })
  if (reason) await expect(page.locator('#playResult')).toContainText(reason)
  await expect(page.locator('#playCode')).toHaveValue(
    /^#challenge=1\.(mix|outline|map)\.[123]\.\d{6}$/,
  )
  // Closing queues a second Play render. Let it finish before advancing the UTC clock.
  const dialog = page.locator('dialog')
  await dialog.evaluate((el) => {
    el.setAttribute('data-round-closing', '')
    el.addEventListener('close', () => el.removeAttribute('data-round-closing'), { once: true })
  })
  await page.click('#playBack')
  await expect(dialog).not.toHaveAttribute('data-round-closing')
  return clues
}

test('daily mix awards once per UTC day; replay is identical, rollover and gaps update streak', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date('2026-07-12T23:59:00Z'))
  await openPlay(page)
  await expect(page.locator('#playStats')).toContainText('0 XP')
  await page.click('#playDaily')
  await expect(page.locator('#playMap path').first()).toHaveAttribute('d', /^M/)
  const first = await finish(page)
  expect(new Set(first).size).toBe(3)
  const stats = page.locator('#playStats')
  await expect(stats).toContainText(/(10|15|20|25) XP/)
  await expect(stats).toContainText('Streak: 1')
  const earned = await stats.textContent()
  await page.click('#playDaily')
  expect(await finish(page)).toEqual(first)
  expect(await stats.textContent()).toEqual(earned)
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBeNull()
  await expect(page.locator('#playDaily')).toContainText('Replay')
  await page.clock.setFixedTime(new Date('2026-07-13T00:01:00Z'))
  await page.click('#playDaily')
  await expect(page.locator('[data-answer]')).toHaveCount(0, { timeout: 1200 })
  await expect(page.locator('.playLead')).toContainText('2026-07-13')
  await expect(page.locator('#playDaily')).toContainText('Start daily challenge')
  await expect(page.locator('#playDaily')).toBeFocused()
  expect(await stats.textContent()).toEqual(earned)
  await page.keyboard.press('Enter')
  await expect(page.locator('.playQuestion')).toContainText('2026-07-13 UTC')
  expect(await finish(page)).not.toEqual(first)
  await expect(stats).toContainText('Streak: 2')
  await page.clock.setFixedTime(new Date('2026-07-15T00:01:00Z'))
  await page.click('#playDaily')
  await expect(stats).toContainText('Streak: 0')
  await page.click('#playDaily')
  await finish(page)
  await expect(stats).toContainText('Streak: 1')
})

const legacy = JSON.stringify({
  enabled: true,
  interest: 'oil',
  steps: { oil: 1, gdp: 0, population: 3 },
  mapped: true,
  guessed: true,
})

test('legacy learning saves stay untouched until explicit consent to save games too', async ({
  page,
}) => {
  await page.goto('/explore/')
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, legacy])
  await page.goto('/explore/?lang=en#topic=population&country=IDN&profile=1')
  await expect(page.locator('#stampPlace')).toBeVisible({ timeout: 1500 })
  await page.click('#stampPlace')
  await expect(page.locator('#stampPlace')).toBeDisabled()
  await page.click('#brand')
  await openSection(page, 'my-world')
  await expect(page.locator('#passport')).toContainText('Indonesia')
  await openSection(page, 'play')
  await page.click('#playDaily')
  await finish(page)
  const earned = await page.locator('#playStats').textContent()
  expect(await saved(page)).toBe(legacy)
  await openSection(page, 'my-world')
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('#studyProgress')).toContainText('Save again to include games')
  await page.click('#saveStudy')
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await openSection(page, 'learn')
  await page.click('#study')
  await expect(page.locator('[data-interest=oil]')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#studyBadges')).toContainText('✓ Navigator')
  await expect(page.locator('#studyBadges')).toContainText('✓ Detective')
  await expect(page.locator('#studyBadges')).toContainText('✓ Path finisher')
  await expect(page.locator('#studyPath')).toContainText('2 / 3')
  await page.click('#close')
  await openSection(page, 'play')
  expect(await page.locator('#playStats').textContent()).toEqual(earned)
  await expect(page.locator('#playDaily')).toContainText('Replay')
  await openSection(page, 'my-world')
  await page.click('#passport summary')
  await page.click('#passport [data-view*="country=IDN"]')
  await expect(page).toHaveURL(/country=IDN.*profile=1/)
  await page.click('#brand')
  await openSection(page, 'my-world')
  await page.click('#resetStudy')
  await expect(page.locator('#playStats')).toContainText('0 XP')
  await expect(page.locator('#passport')).not.toContainText('Indonesia')
  await expect.poll(() => page.evaluate((k) => localStorage.getItem(k), key)).toBeNull()
})

test('legacy learning progress can be used and reset in Indonesian without opting in', async ({
  page,
}) => {
  await page.goto('/explore/')
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, legacy])
  await page.goto('/explore/?lang=id')
  await openSection(page, 'learn')
  await page.click('#study')
  await expect(page.locator('[data-interest=oil]')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#studyPath')).toContainText('2 / 3')
  await expect(page.locator('#studyBadges')).toContainText('✓ Detektif')
  await page.click('[data-try=SAU]')
  await page.click('#studyNext')
  expect(await saved(page)).toBe(legacy)
  await expect(page.locator('#studyProgress')).toContainText(
    'Simpan lagi untuk menyertakan permainan',
  )
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'false')
  await page.click('#resetStudy')
  await expect.poll(() => saved(page)).toBeNull()
  await expect(page.locator('#studyBadges')).not.toContainText('✓ Detektif')
  await expect(page.locator('#studyProgress')).not.toContainText('Simpan lagi')
})

test('denied storage allows tab-only awards and warns in games', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw Error('denied')
      },
    }),
  )
  await openPlay(page)
  await openSection(page, 'my-world')
  await page.click('#saveStudy')
  await openSection(page, 'play')
  await page.click('#playDaily')
  await finish(page)
  await expect(page.locator('#playStats')).toContainText('Streak: 1')
  await openSection(page, 'my-world')
  await expect(page.locator('#studyProgress')).toContainText('Storage unavailable')
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'false')
})

test('a stale game cannot overwrite revoked consent even without storage events', async ({
  page,
  context,
}) => {
  await openPlay(page)
  await openSection(page, 'my-world')
  await page.click('#saveStudy')
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'true')
  const stale = await context.newPage()
  await stale.addInitScript(() =>
    window.addEventListener('storage', (e) => e.stopImmediatePropagation()),
  )
  await openPlay(stale)
  await openSection(stale, 'my-world')
  await expect(stale.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'true')
  await openSection(stale, 'play')
  await stale.click('#playDaily')
  await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ enabled: false })), key)
  await finish(stale)
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBe('{"enabled":false}')
  await openSection(stale, 'my-world')
  await expect(stale.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'false')
})

test('a stale game missing every storage event cannot write after reset and identical opt-in', async ({
  page,
  context,
}) => {
  await page.clock.setFixedTime(new Date('2026-07-12T12:00:00Z'))
  await openPlay(page)
  await openSection(page, 'my-world')
  await page.click('#saveStudy')
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'true')
  const first = await saved(page)
  const stale = await context.newPage()
  await stale.addInitScript(() =>
    window.addEventListener('storage', (e) => e.stopImmediatePropagation()),
  )
  await openPlay(stale)
  await openSection(stale, 'my-world')
  await expect(stale.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'true')
  await openSection(stale, 'play')
  await stale.click('#playDaily')
  await page.click('#resetStudy')
  await expect.poll(() => saved(page)).toBeNull()
  await page.click('#saveStudy')
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'true')
  const renewed = await saved(page)
  await finish(stale)
  await expect(stale.locator('#playStats')).toContainText('Streak: 1')
  expect(await saved(page)).toBe(renewed)
  expect(renewed).not.toBe(first)
  await openSection(stale, 'my-world')
  await expect(stale.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'false')
  await page.reload()
  await openSection(page, 'my-world')
  await expect(page.locator('#playStats')).toHaveText('0 XP · Streak: 0')
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'true')
})

test('older saves with game fields do not imply renewed consent', async ({ page }) => {
  const older = JSON.stringify({
    ...JSON.parse(legacy),
    play: { xp: 10, day: 1, streak: 1, stamps: ['IDN'] },
  })
  await page.goto('/explore/')
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, older])
  await openPlay(page)
  await openSection(page, 'my-world')
  await expect(page.locator('#passport')).toContainText('Indonesia')
  await openSection(page, 'play')
  await page.click('#playDaily')
  await finish(page)
  expect(await saved(page)).toBe(older)
  await openSection(page, 'my-world')
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'false')
})

test('invalid stamps alone disable saving and leave the stored copy untouched', async ({
  page,
}) => {
  await openPlay(page)
  await openSection(page, 'my-world')
  await page.click('#saveStudy')
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'true')
  const copy = JSON.parse((await saved(page))!)
  for (const stamps of [['IDN', 'XXX'], ['IDN', 'IDN'], ['<img>']]) {
    const invalid = JSON.stringify({ ...copy, play: { ...copy.play, stamps } })
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, invalid])
    await page.reload()
    await openSection(page, 'my-world')
    await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'false')
    await expect(page.locator('#passport [data-view]')).toHaveCount(0)
    await openSection(page, 'play')
    await page.click('#playDaily')
    await finish(page)
    expect(await saved(page)).toBe(invalid)
  }
})

test('invalid XP cannot preselect stamps, awards or authorize writes', async ({ page }) => {
  await openPlay(page)
  await openSection(page, 'my-world')
  await page.click('#saveStudy')
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'true')
  const copy = JSON.parse((await saved(page))!)
  const invalid = JSON.stringify({ ...copy, play: { xp: -1, day: 0, streak: 1, stamps: ['IDN'] } })
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, invalid])
  await page.reload()
  await openSection(page, 'my-world')
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'false', {
    timeout: 1500,
  })
  await expect(page.locator('#playStats')).toContainText('0 XP')
  await expect(page.locator('#passport [data-view]')).toHaveCount(0)
  await openSection(page, 'play')
  await page.click('#playDaily')
  await finish(page)
  expect(await saved(page)).toBe(invalid)
})

for (const lang of ['en', 'id']) {
  test(`320px ${lang}: practice, keyboard clues, safe challenge code and identical shared round`, async ({
    page,
    context,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    const fit = async () =>
      expect(
        await page.evaluate(() =>
          [
            document.documentElement,
            ...document.querySelectorAll('dialog[open],.study,#playCode,.btns'),
          ].every((el) => el.scrollWidth <= el.clientWidth + 1),
        ),
      ).toBe(true)
    await openPlay(page, lang)
    await page.click('#playWorld')
    await expect(page.locator('#playLevel')).toBeVisible({ timeout: 1500 })
    await expect(page.locator('#hub h1')).toHaveText(
      lang === 'en' ? 'Geography games' : 'Permainan geografi',
    )
    await fit()
    await page.click('[data-level="1"]')
    await page.click('#startPractice')
    await expect(page.locator('#playMap path')).toHaveCount(2)
    await expect(page.locator('[data-answer]')).toHaveCount(3)
    await expect(page.locator('#playCity')).toBeVisible()
    await fit()
    await page.click('#playBack')
    await page.click('#playShapes')
    await page.click('[data-level="3"]')
    await page.click('#startPractice')
    await expect(page.locator('#playOutline path')).toHaveAttribute('d', /^M/)
    await expect(page.locator('[data-answer]')).toHaveCount(6)
    await expect(page.locator('#playCity')).toBeHidden()
    await page.locator('#playHint summary').press('Enter')
    await expect(page.locator('#playCity')).toBeVisible()
    const options = await page
      .locator('[data-answer]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('data-answer')))
    expect(new Set(options).size).toBe(6)
    await page.click('#playShare summary')
    const code = await page.locator('#playCode').inputValue()
    expect(code).toMatch(/^#challenge=1\.outline\.3\.[0-9]{6}$/)
    await fit()
    const questions = await finish(page)
    await expect(page.locator('#playStats')).toContainText('0 XP')
    const second = await context.newPage()
    await second.goto('/explore/?lang=en' + code)
    await expect(second.locator('#playOutline')).toBeVisible()
    expect(
      await second
        .locator('[data-answer]')
        .evaluateAll((els) => els.map((el) => el.getAttribute('data-answer'))),
    ).toEqual(options)
    expect(await finish(second)).toEqual(questions)
    await expect(second).toHaveURL(/#play$/)
    await expect(second.locator('#playDaily')).toBeVisible()
    expect(await second.evaluate((k) => localStorage.getItem(k), key)).toBeNull()
    await page.click('#playJoin summary')
    await page.fill('#playInput', code + '&score=3')
    await page.click('#playApply')
    await expect(page.locator('#playError')).toContainText(
      lang === 'en' ? 'Invalid' : 'tidak valid',
    )
    await page.fill('#playInput', code)
    await page.click('#playApply')
    expect(await finish(page)).toEqual(questions)
  })
}

test('only exact versioned challenge hashes open games, including in-place navigation', async ({
  page,
}) => {
  await page.goto('/explore/#topic=population&country=IDN&profile=1')
  await expect(page.locator('#reader h2').first()).toHaveText('Indonesia')
  await page.evaluate(() => (location.hash = '#challenge=1.mix.2.012345'))
  await expect(page.locator('#playMap')).toBeVisible({ timeout: 2000 })
  await expect(page.locator('[data-answer]')).toHaveCount(4)
  await page.goBack()
  await expect(page.locator('#modal')).not.toBeVisible()
  await expect(page.locator('#reader h2').first()).toHaveText('Indonesia')
  for (const payload of [
    '1.map.2.123456&challenge=1.map.2.123456',
    '2.map.2.123456',
    '1.map.2.12345',
    '1.map.2.1234567',
    '1.map.4.123456',
    '1.bad.2.123456',
    '1.map.2.%3112345',
    '1.map.2.123456&country=IDN',
  ]) {
    await page.goto('/explore/?invalid=' + encodeURIComponent(payload) + '#challenge=' + payload)
    await expect(page.locator('#reader h2').first()).toBeVisible()
    await expect(page.locator('#modal')).not.toBeVisible()
    await expect(page.locator('#playMap')).toHaveCount(0)
  }
})

test('legacy globe and silhouette practice continue past their old loops and award distinct stamps', async ({
  page,
}) => {
  await page.goto('/explore/')
  await openSection(page, 'play')
  await page.click('#mapChallenge')
  for (const id of ['IND', 'BRA', 'AUS', 'NGA', 'MEX']) {
    await page.click('#studyRound summary')
    await page.click(`[data-pin=${id}]`)
    await page.click('#nextMap')
  }
  await expect(page.locator('#studyRound')).toContainText('Nairobi', { timeout: 1500 })
  await page.click('#stopMap')
  await page.click('#guessCountry')
  for (const id of ['AUS', 'BRA', 'IND', 'JPN', 'ITA', 'ARG']) {
    await page.click(`[data-guess=${id}]`)
    await page.click('#nextGuess')
  }
  await expect(page.locator('#studyClue')).toContainText('Nairobi')
  await page.click('#close')
  await openSection(page, 'my-world')
  await expect(page.locator('#passport [data-view]')).toHaveCount(8)
  await expect(page.locator('#passport [data-view*="country=IND"]')).toHaveCount(1)
})

test('standalone offline challenges: a perfect shared daily stays practice, daily pays exactly 25 XP', async ({
  page,
  context,
}) => {
  const { pathToFileURL } = await import('node:url')
  const file = pathToFileURL(`${process.cwd()}/out/explore/index.html`).href
  await context.setOffline(true)
  const requests: string[] = []
  page.on('request', (req) => {
    if (/^https?:/.test(req.url())) requests.push(req.url())
  })
  await page.clock.setFixedTime(new Date('2026-12-26T14:00:00Z'))
  const code = '#challenge=1.mix.2.020813'
  await page.goto(file + '?lang=en&secret=private' + code)
  await expect(page.locator('#playCode')).toHaveValue(code)
  await expect(page.locator('#playLink')).toHaveCount(0)
  for (const daily of [false, true]) {
    if (daily) {
      await openSection(page, 'play')
      await page.click('#playDaily')
    }
    for (const [id, city] of [
      ['UGA', 'Kampala'],
      ['THA', 'Bangkok'],
      ['MDG', 'Antananarivo'],
    ]) {
      await expect(page.locator('#playCode')).toHaveValue(code)
      await expect(page.locator('#playCity')).toContainText(city)
      await page.click(`[data-answer=${id}]`)
      await expect(page.locator('#playFeedback')).toContainText('Correct!')
      await page.click('#playNext')
    }
    await expect(page.locator('#playCode')).toHaveValue(code)
    await expect(page.locator('#playResult')).toContainText(
      daily ? '3 / 3 · +25 XP' : '3 / 3 · Practice',
    )
    await page.click('#playBack')
    await openSection(page, 'my-world')
    await expect(page.locator('#passport [data-view]')).toHaveCount(3)
    await expect(page.locator('#playStats')).toHaveText(
      daily ? '25 XP · Streak: 1' : '0 XP · Streak: 0',
    )
  }
  expect(requests).toEqual([])
})

test('a stale unplayed daily refreshes before starting and still expires at midnight', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date('2026-07-11T23:59:00Z'))
  await openPlay(page)
  await page.clock.setFixedTime(new Date('2026-07-12T23:59:00Z'))
  await page.click('#playDaily')
  await expect(page.locator('.playLead')).toContainText('2026-07-12', { timeout: 1200 })
  await page.click('#playDaily')
  await expect(page.locator('.playQuestion')).toContainText('2026-07-12 UTC')
  await page.clock.setFixedTime(new Date('2026-07-13T00:01:00Z'))
  await finish(page, 'Day changed')
  await expect(page.locator('#playStats')).toHaveText('0 XP · Streak: 0')
  await expect(page.locator('.playLead')).toContainText('2026-07-13')
  await page.click('#playDaily')
  await finish(page)
  await expect(page.locator('#playStats')).toContainText('Streak: 1')
})

test('reset during a game revokes pending writes, even when a stale tab misses the storage event', async ({
  page,
  context,
}) => {
  await openPlay(page)
  await openSection(page, 'my-world')
  await page.click('#saveStudy')
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'true')
  const second = await context.newPage()
  await second.addInitScript(() =>
    window.addEventListener('storage', (e) => e.stopImmediatePropagation()),
  )
  await openPlay(second)
  await openSection(second, 'my-world')
  await expect(second.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'true')
  await openSection(second, 'play')
  await second.click('#playDaily')
  await page.click('#resetStudy')
  await expect.poll(() => page.evaluate((k) => localStorage.getItem(k), key)).toBeNull()
  await finish(second)
  await openSection(second, 'my-world')
  await expect(second.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'false')
  await expect(second.locator('#playStats')).toContainText('Streak: 1')
  await second.reload()
  await openSection(second, 'play')
  await expect(second.locator('#playStats')).toHaveText('0 XP · Streak: 0')
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBeNull()
})
