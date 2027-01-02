import { cards } from '../packages/atlas/src/feed-catalog.ts'
import { emptyProfile } from '../packages/atlas/src/feed-profile.ts'

import { test, expect, type Page } from '@playwright/test'
async function down(p: Page) {
  await p.locator('#stream').evaluate((el) => (el.scrollTop = el.scrollHeight))
  await p.locator('[data-card] h1').press('ArrowDown')
}
for (const lang of ['en', 'id']) {
  test('catalog panels, sources and shared link restoration ' + lang, async ({ page }) => {
    await page.goto('/feed/?lang=' + lang + '#read=indonesia-nickel')
    const scene = page.locator('[data-card]')
    await scene.locator('[data-next-slide]').click({ timeout: 2400 })
    await expect(scene.locator('[data-slide-count]')).toHaveText('2 / 3')
    await expect(scene.locator('[data-chart]')).toBeVisible()
    await scene.locator('h1').press('ArrowRight')
    await expect(scene.locator('[data-slide-count]')).toHaveText('3 / 3')
    await page.locator('[data-lang]').click()
    await expect(scene.locator('[data-slide-count]')).toHaveText('3 / 3')
    await scene.locator('[data-reveal]').click()
    await scene.locator('[data-globe-link]').click()
    await expect(page.locator('#reader')).toBeVisible()
    await page.goBack()
    await expect(scene.locator('[data-slide-count]')).toHaveText('3 / 3')
    await scene.locator('[data-prev-slide]').click()
    await scene.locator('[data-prev-slide]').click()
    await expect(scene.locator('canvas')).toBeVisible()
  })
  test(
    'level lesson to full story check, skip, feedback and review ' + lang,
    async ({ page, context }) => {
      await page.goto('/feed/?lang=' + lang + '#browse')
      await page.locator('#stream a[href="#practice"]').click()
      await page.locator('[href="#curriculum"]').first().click({ timeout: 2200 })
      await expect(page.locator('[data-chapter]')).toHaveCount(30)
      await context.setOffline(true)
      await page.locator('[data-chapter="1"]').click()
      await expect(page.locator('[data-lesson-story="level-1"]')).toBeVisible()
      for (let i = 0; i < 2; i++) await page.locator('[data-next-slide]').click()
      await down(page)
      await expect(page.locator('[data-lesson-story="check-1"]')).toBeVisible()
      await down(page)
      await expect(page.locator('[data-lesson-story]')).toHaveCount(0)
      await page.locator('#stream').evaluate((el) => (el.scrollTop = 0))
      await page.locator('[data-card] h1').press('ArrowUp')
      await expect(page.locator('[data-judgment]')).toHaveCount(0)
      await page.locator('[data-evidence-piece]').nth(0).click()
      await page.locator('[data-evidence-piece]').nth(1).click()
      await page.locator('[data-judge]').click()
      await expect(page.locator('[data-judgment]')).toBeVisible()
      await page.locator('[data-card] [href="#curriculum"]').click()
      await expect(page.locator('[data-chapter="1"]')).toHaveAttribute(
        'data-result',
        /passed|review/,
      )
      expect(await page.evaluate(() => localStorage.getItem('worlens.learning.1'))).toBeNull()
    },
  )
}

test('a new chapter visit starts clean and an eligible case advances the next lesson', async ({
  page,
}) => {
  await page.goto('/feed/#curriculum')
  await page.locator('[data-chapter="1"]').click()
  await expect(page.locator('[data-lesson-story] svg.storyDiagram')).toBeVisible({ timeout: 1200 })
  await page.locator('[data-next-slide]').click()
  await down(page)
  for (const i of [0, 1]) await page.locator('[data-evidence-piece="' + i + '"]').click()
  await page.locator('[data-judge]').click()
  await page.locator('[data-card] [href="#curriculum"]').click()
  await expect(page.locator('[data-chapter="1"]')).toHaveAttribute('data-result', 'passed')
  await page.locator('[data-chapter="1"]').click()
  await expect(page.locator('[data-slide-count]')).toHaveText('1 / 3')
  await down(page)
  await expect(page.locator('[data-judge]')).toBeDisabled()
  await down(page)
  for (let i = 0; i < 4; i++) await down(page)
  await expect(page.locator('[data-lesson-story="level-2"]')).toBeVisible()
  await down(page)
  await expect(page.locator('[data-lesson-story="check-2"]')).toBeVisible()
})

test('explicit lessons work when every ordinary story is hidden', async ({ page }) => {
  const raw = JSON.stringify({ ...emptyProfile(), hidden: cards.map((c) => c.id) })
  await page.addInitScript((v) => localStorage.setItem('worlens.feed.copy.1', v), raw)
  await page.goto('/feed/?lang=en#curriculum')
  await page.locator('[data-chapter="2"]').click()
  await expect(page.locator('[data-lesson-story="level-2"]')).toBeVisible({ timeout: 1600 })
  await down(page)
  await expect(page.locator('[data-lesson-story="check-2"]')).toContainText('territory')
  await down(page)
  await expect(page.locator('#stream h1')).toHaveText('You’re caught up')
  expect(await page.evaluate(() => localStorage.getItem('worlens.feed.copy.1'))).toBe(raw)
})
test('fresh direct visits open on the globe while Back remembers the panel', async ({ page }) => {
  await page.goto('/feed/#read=indonesia-nickel')
  await page.locator('[data-next-slide]').click()
  await page.evaluate(() => (location.hash = 'browse'))
  await page.waitForSelector('[data-search-stories]')
  await page.evaluate(() => (location.hash = 'read=indonesia-nickel'))
  await expect(page.locator('[data-card] canvas')).toBeVisible({ timeout: 1600 })
  await page.goBack()
  await page.waitForSelector('[data-search-stories]')
  await page.goBack()
  await expect(page.locator('[data-slide-count]')).toHaveText('2 / 3')
})
test('swiping up the feed restores earlier series after reaching a new chapter', async ({
  page,
}) => {
  await page.goto('/feed/#browse')
  await page.locator('[data-series-start]').click()
  for (let n = 0; n < 8; n++) await down(page)
  await expect(page.locator('[data-lesson-story="level-1"]')).toBeVisible()
  for (let n = 0; n < 5; n++) {
    await page.locator('#stream').evaluate((e) => (e.scrollTop = 0))
    await page.locator('[data-card] h1').press('ArrowUp')
  }
  await expect(page.locator('[data-lesson-story="crossing"]')).toBeVisible({ timeout: 1600 })
})

test('curriculum status stays on its own line on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const lang of ['en', 'id']) {
    await page.goto('/feed/?lang=' + lang + '#curriculum')
    const recommended = page.locator('[data-chapter="1"] small')
    await expect(recommended).toHaveText(lang === 'en' ? 'Up next' : 'Berikutnya')
    expect(
      await recommended.evaluate((el) => {
        const title = document.createRange()
        title.selectNode(el.previousSibling!)
        return el.getBoundingClientRect().top >= title.getBoundingClientRect().bottom
      }),
    ).toBe(true)
  }
})
test('skipping an unanswered case moves on without awarding credit', async ({ page }) => {
  await page.goto('/feed/?lang=en#curriculum')
  await page.locator('[data-chapter="1"]').click()
  await down(page)
  await page.locator('[data-card] [data-advance-story]').click()
  for (let i = 0; i < 4; i++) await down(page)
  await expect(page.locator('[data-lesson-story="level-2"]')).toBeVisible({ timeout: 1500 })
  await page.locator('[data-card] [href="#curriculum"]').click()
  await expect(page.locator('[data-chapter="1"]')).toHaveAttribute('data-result', 'new')
  await expect(page.locator('[data-chapter="2"] small')).toHaveText('Up next')
  await page.locator('[data-chapter="1"]').click()
  await expect(page.locator('[data-lesson-story="level-1"]')).toBeVisible()
})
test('delayed check uses a new case and preserves the draft on translation', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-03T10:00:00Z'))
  await page.goto('/feed/?lang=en#curriculum')
  const question = page.locator('[data-card] .lessonText > p').first()
  await page.locator('[data-chapter="30"]').click()
  await down(page)
  await expect(question).toContainText(/treaty|agreement|accord/i)
  await page.locator('[data-card] [href="#curriculum"]').click()
  await page.locator('[data-chapter="1"]').click()
  await down(page)
  const initial = await question.innerText()
  for (const i of [0, 1]) await page.locator('[data-evidence-piece="' + i + '"]').click()
  await page.locator('[data-judge]').click()
  await page.clock.setFixedTime(new Date('2026-12-05T10:00:00Z'))
  await page.locator('[data-card] [href="#curriculum"]').click()
  await page.locator('[data-chapter="1"]').click()
  await down(page)
  await expect(question).not.toHaveText(initial)
  const order = () =>
    page
      .locator('[data-evidence-piece]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('data-evidence-piece')))
  const positions = await order()
  await page.locator('[data-evidence-piece="0"]').click()
  await page.locator('[data-lang]').click()
  expect(await order()).toEqual(positions)
  await expect(page.locator('[data-evidence-piece="0"]')).toHaveAttribute('aria-pressed', 'true')
  await page.locator('[data-evidence-piece="1"]').click()
  await page.locator('[data-judge]').click()
  await expect(page.locator('[data-judgment]')).toContainText('Tercatat')
})

for (const lang of ['en', 'id']) {
  test('practice lists every historical exercise and Home omits them ' + lang, async ({ page }) => {
    await page.goto('/feed/?lang=' + lang + '#practice')
    await expect(page.locator('[href^="#practice=field-"]')).toHaveCount(168, { timeout: 1800 })
    await page.locator('[href="#practice=field-population-ner-2025"]').click()
    await expect(page.locator('[data-card]')).toHaveAttribute(
      'data-card',
      'field-population-ner-2025',
    )
    await page.locator('[data-pick="1"]').click()
    await expect(page.locator('[data-outcome]')).toContainText(/27[.,]9/)
    await page.goto('/feed/?lang=' + lang + '#browse')
    await expect(page.locator('[data-results] a[href^="#read=field-"]')).toHaveCount(0)
    await expect(page.locator('[data-results] a[href^="#read="]')).toHaveCount(60)
  })
  test(
    'the Yanbu story explains the route and shows its reporting source offline ' + lang,
    async ({ page, context }) => {
      await page.goto('/feed/?lang=' + lang + '#read=us-saudi-oil')
      const card = page.locator('[data-card]')
      await expect(card.locator('h1')).toContainText(/Red Sea|Laut Merah/, { timeout: 1600 })
      await context.setOffline(true)
      await card.locator('[data-next-slide]').click()
      await expect(card.locator('[data-story-lede]')).toContainText('Yanbu')
      await expect(card.locator('[data-chart]')).toContainText(/9[.,]55/)
      await card.locator('[data-next-slide]').click()
      await expect(card.locator('[data-story-lede]')).toContainText('18%')
      await expect(card.locator('[data-context-source]')).toHaveAttribute('href', /eia.gov.*SAU/)
      await page.locator('[data-lang]').click()
      await expect(card.locator('[data-slide-count]')).toHaveText('3 / 3')
      await expect(card.locator('[data-story-lede]')).toContainText('18%')
      await card.locator('[data-reveal]').click()
      await expect(card.locator('[data-insight]')).toContainText(/13[.,]66/)
    },
  )
}

test('search opens a scored exercise and the original reading code remains usable', async ({
  page,
}) => {
  await page.goto('/feed/?lang=en#browse')
  const search = page.locator('[data-search-stories]')
  await search.fill('BRN')
  const result = page.locator('[data-results] [href="#practice=field-forest-area-brn-mys-2024"]')
  await expect(result).toBeVisible({ timeout: 1200 })
  await result.click()
  await page.locator('[data-pick="0"]').click()
  await expect(page.locator('[data-outcome]')).toContainText(/Right|Not quite/)
  await page.goBack()
  await expect(result).toBeFocused()
  await search.fill('#read=field-forest-area-brn-mys-2024')
  await page.locator('[data-results] [href="#read=field-forest-area-brn-mys-2024"]').click()
  await expect(page.locator('[data-story-lede]')).toBeVisible()
})
test('a featured story keeps learning guidance and distinguishes the observation period from the event', async ({
  page,
}) => {
  await page.goto('/feed/?lang=en#placement')
  for (let i = 0; i < 5; i++) {
    await page.locator('[data-answer]').first().click()
    await page.locator('[data-next-case]').click()
  }
  await page.evaluate(() => (location.hash = '#read=us-saudi-oil'))
  const first = page.locator('.learnHint')
  await expect(first).toBeVisible({ timeout: 1200 })
  const text = await first.innerText()
  await page.locator('.learnRank').click()
  await page.locator('[data-depth]').selectOption('5')
  await page.evaluate(() => (location.hash = '#read=us-saudi-oil'))
  await expect(first).toBeVisible()
  await expect(first).not.toHaveText(text)
  await page.locator('[data-next-slide]').click()
  await expect(page.locator('.feedMeta')).toContainText(/condensate.*2025/)
  await page.locator('[data-next-slide]').click()
  await expect(page.locator('.feedMeta')).toContainText('2024')
})
test('exercise-only countries are searchable without offering an empty story subscription', async ({
  page,
}) => {
  await page.goto('/feed/?lang=en#read=field-forest-area-brn-mys-2024')
  await page.locator('[data-feedback]').click()
  await expect(page.locator('[data-follow="BRN"]')).toHaveCount(0, { timeout: 700 })
  await expect(page.locator('[data-follow="MYS"]')).toBeVisible()
  await expect(page.locator('[data-response="more"]')).toHaveCount(0)
  await page.goto('/feed/?lang=en#interests')
  await page.locator('[data-search-place]').fill('BRN')
  await expect(page.locator('[data-choice="BRN"]')).toHaveCount(0)
  await page.addInitScript((p) => localStorage.setItem('worlens.feed.copy.1', JSON.stringify(p)), {
    ...emptyProfile(),
    following: ['BRN'],
  })
  await page.goto('/feed/?lang=id#following')
  await expect(page.locator('.feedFinish [href="#practice"]')).toBeVisible()
  await expect(page.locator('.feedFinish [data-choice]').first()).toBeVisible()
})

test('the Hormuz opening leaves the full swipe area on a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  for (const lang of ['en', 'id']) {
    await page.goto('/feed/?lang=' + lang + '#read=hormuz-week')
    await expect(page.locator('[data-card]')).toHaveAttribute('data-card', 'hormuz-week')
    await page.evaluate(() => document.fonts.ready)
    expect
      .soft(await page.locator('#stream').evaluate((el) => el.scrollHeight - el.clientHeight), lang)
      .toBe(0)
  }
})
for (const lang of ['en', 'id']) {
  test(
    'Singapore’s refinery story separates extraction and refining offline ' + lang,
    async ({ page, context }) => {
      await page.setViewportSize({ width: 320, height: 568 })
      await page.goto('/feed/?lang=' + lang + '#read=singapore-norway-crude')
      const card = page.locator('[data-card]')
      await expect(card.locator('h1')).toContainText(/refin|kilang/i, { timeout: 1200 })
      await context.setOffline(true)
      await card.locator('h1').press('ArrowRight')
      await expect(card.locator('[data-chart] dd').first()).toHaveText(/^0 /)
      await expect(card.locator('[data-chart] dd').last()).toContainText(/1[.,]86/)
      await card.locator('h1').press('ArrowRight')
      await expect(card.locator('[data-story-lede]')).toContainText('Jurong')
      await expect(card.locator('[data-context-source]')).toHaveAttribute(
        'href',
        /^https:\/\/www\.edb\.gov\.sg\//,
      )
      await card.locator('[data-reveal]').click()
      await expect(card.locator('[data-insight]')).toContainText('2025')
    },
  )
}

test('population snapshot uses its observation year while output trends keep both dates', async ({
  page,
}) => {
  for (const lang of ['en', 'id']) {
    await page.goto('/feed/?lang=' + lang + '#read=india-china-population')
    const card = page.locator('[data-card]')
    await expect(card.locator('.feedMeta')).toContainText('2016–2021')
    await card.locator('[data-next-slide]').click()
    expect(await card.locator('.feedMeta').innerText()).toMatch(/ · 2021$/)
    await page.goto('/feed/?lang=' + lang + '#read=china-gdp')
    await card.locator('[data-next-slide]').click()
    await expect(card.locator('.feedMeta')).toContainText('2016–2025')
  }
})

for (const lang of ['en', 'id']) {
  test(
    'scenario slides keep the chosen amount and duration offline ' + lang,
    async ({ page, context }) => {
      await page.goto('/feed/?lang=' + lang + '#read=indonesia-nickel')
      const card = page.locator('[data-card]')
      await expect(card.locator('[data-pick]')).toHaveCount(3)
      await context.setOffline(true)
      for (const [id, values] of [
        ['indonesia-nickel', ['260,000', '650,000', '1,300,000']],
        ['hormuz-week', ['20.9', '62.7', '146.3']],
      ] as const) {
        await page.evaluate((key) => (location.hash = 'read=' + key), id)
        await expect(card).toHaveAttribute('data-card', id)
        for (const [n, value] of values.entries()) {
          const amount =
            lang === 'en' ? value : value.replace(/[.,]/g, (ch) => (ch === ',' ? '.' : ','))
          const pick = card.locator('[data-pick]').nth(n)
          await pick.click()
          await expect(card.locator('[data-outcome]')).toContainText(amount)
          await card.locator('[data-next-slide]').click()
          const body = card.locator('[data-story-lede]')
          expect(await body.innerText()).toContain(amount)
          await card.locator('[data-next-slide]').click()
          if (id === 'hormuz-week')
            expect(await body.innerText()).toContain(
              [1, 3, 7][n] + (lang === 'id' ? ' hari' : ' day'),
            )
          await card.locator('[data-prev-slide]').click()
          await card.locator('[data-prev-slide]').click()
          await expect(pick).toHaveAttribute('aria-pressed', 'true')
        }
      }
    },
  )
}
test('Indonesian charts use the same localized country names as the story', async ({ page }) => {
  for (const [id, en, idName] of [
    ['singapore-norway-crude', 'Norway', 'Norwegia'],
    ['france-poland-power', 'France', 'Prancis'],
  ]) {
    await page.goto('/feed/?lang=id#read=' + id)
    await page.locator('[data-next-slide]').click()
    const chart = page.locator('[data-card] [data-chart]')
    expect(await chart.innerText()).toContain(idName)
    await page.locator('[data-lang]').click()
    await expect(chart).toContainText(en)
  }
})

test('shorter Hormuz choices also update the learning title and survive translation', async ({
  page,
}) => {
  await page.goto('/feed/?lang=en#placement')
  for (let i = 0; i < 5; i++) {
    await page.locator('[data-answer]').first().click()
    await page.locator('[data-next-case]').click()
  }
  await page.locator('[data-depth]').selectOption('2')
  await page.evaluate(() => (location.hash = 'read=hormuz-week'))
  const card = page.locator('[data-card]')
  await expect(card.locator('h1')).toContainText('week without Hormuz')
  await card.locator('[data-pick="1"]').click()
  expect(await card.locator('h1').innerText()).not.toContain('week')
  await card.locator('[data-next-slide]').click()
  await page.locator('[data-lang]').click()
  await expect(card.locator('[data-story-lede]')).toContainText('62,7')
  await card.locator('[data-next-slide]').click()
  await expect(card.locator('[data-story-lede]')).toContainText('3 hari')
})
