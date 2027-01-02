import { test, expect } from '@playwright/test'
for (const lang of ['en', 'id'])
  test(`placement, case feedback and private progress in ${lang}`, async ({ page, context }) => {
    await page.goto('/feed/?lang=' + lang)
    await page.locator('[data-open-stories]').click()
    await page.locator('[data-placement]').click({ timeout: 3000 })
    for (let i = 0; i < 5; i++) {
      await page.locator('[data-answer]').first().click()
      await expect(page.locator('[data-feedback]')).toBeVisible()
      await page.locator('[data-next-case]').click()
    }
    await expect(page.locator('[data-level]')).toBeVisible()
    await page.locator('[data-check]').click()
    await page.locator('[data-answer]').first().click()
    await expect(page.locator('[data-feedback]')).toBeVisible()
    await page.locator('[data-next-case]').click()
    await expect(page.locator('[data-skill]')).toHaveCount(7)
    expect(await page.evaluate(() => localStorage.getItem('worlens.learning.1'))).toBeNull()
    await page.locator('[data-save-learning]').click()
    await expect(page.locator('[data-save-learning]')).toHaveAttribute('aria-pressed', 'true')
    const xp = await page.locator('[data-xp]').textContent()
    const other = await context.newPage()
    await other.goto('/feed/?lang=' + lang + '#progress')
    await expect(other.locator('[data-xp]')).toHaveText(xp!)
    await other.locator('[data-save-learning]').click()
    await expect(page.locator('[data-save-learning]')).toHaveAttribute('aria-pressed', 'false')
    await page.locator('[data-check]').click()
    await page.locator('[data-answer]').last().click()
    expect(await page.evaluate(() => localStorage.getItem('worlens.learning.1'))).toBeNull()
  })
import {
  cases,
  placement,
  application,
  trialTasks,
  type Task,
} from '../packages/atlas/src/geopolitics.ts'
import type { Page } from '@playwright/test'
async function solve(page: Page, questions: Task[], rank?: string) {
  const prompt = await page.locator('.learnCase h2').innerText()
  const question = questions.find((item) => item.context[0] === prompt)
  expect(question, prompt).toBeDefined()
  await page.locator('[data-answer]').filter({ hasText: question!.answer[0] }).first().click()
  if (questions === placement) {
    await expect(page.locator('[data-feedback]')).toHaveText('Answer saved for this set')
    await expect(page.locator('.learnCase .correct')).toHaveCount(0)
  } else await expect(page.locator('[data-feedback] strong')).toHaveText('Correct')
  if (rank) await expect(page.locator('.learnCounter strong')).toHaveText(rank, { timeout: 1000 })
  await page.locator('[data-next-case]').click()
}
test('placement changes story depth, evidence grants XP once and manual level remains available', async ({
  page,
}) => {
  await page.goto('/feed/?lang=en#placement')
  for (let i = 0; i < 5; i++) await solve(page, placement)
  await expect(page.locator('[data-level]')).toHaveText('Level 11 / 30')
  await page.evaluate(() => (location.hash = '#read=hormuz-week'))
  await expect(page.locator('#stream h1')).toContainText('week without Hormuz')
  await page.locator('[data-reveal]').click()
  await page.locator('[data-reveal]').click()
  await page.locator('.learnRank').click()
  await expect(page.locator('[data-xp]')).toHaveText('15 XP')
  await page.locator('[data-depth]').selectOption('5')
  await page.evaluate(() => (location.hash = '#read=hormuz-week'))
  await expect(page.locator('#stream h1')).toContainText('backfire')
  await page.locator('.learnRank').click()
  await expect(page.locator('[data-level]')).toHaveText('Level 11 / 30')
})
test('weekly practice, delayed transfer and a new rank on an offline phone', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  const initial = new Date('2026-12-03T10:00:00Z')
  await page.clock.setFixedTime(initial)
  await page.goto('/feed/?lang=en#progress')
  await context.setOffline(true)
  await page.locator('[href="#weekly"]').click()
  for (let i = 0; i < 3; i++) await solve(page, cases)
  await expect(page.locator('[href="#weekly"]')).toHaveCount(0)
  for (let i = 0; i < 2; i++) {
    await page.locator('[data-check]').click()
    await solve(page, cases)
  }
  await expect(page.locator('[data-level]')).toHaveText('Level 5 / 30')
  await expect(page.locator('[href="#challenge"]')).toHaveCount(0)
  await page.locator('[href="#curriculum"]').click()
  await page.locator('[data-chapter="1"]').click()
  await page.locator('[data-advance-story]').click()
  for (const i of [0, 1]) await page.locator('[data-evidence-piece="' + i + '"]').click()
  await page.locator('[data-judge]').click()
  await page.locator('[data-card] [href="#progress"]').click()
  await expect(page.locator('[href="#challenge"]')).toHaveCount(0)
  const later = new Date('2026-12-05T10:00:00Z')
  await page.clock.setFixedTime(later)
  await page.locator('#stream-you').click()
  await page.locator('.learnSummary').click()
  await page.locator('[href="#challenge"]').click()
  for (let i = 0; i < 3; i++)
    await solve(page, trialTasks(0, Math.floor(+later / 86400000)), 'Explorer')
  const q = application(0, Math.floor(+later / 86400000))
  await expect(page.locator('.learnCounter strong')).toHaveText('Explorer')
  await expect(page.locator('[data-submit-application]')).toBeDisabled()
  await page.locator('[data-quantity]').fill(String(q.quantity))
  await page.locator('[data-decision="' + q.decision + '"]').click()
  await page.locator('[data-lang]').click()
  await expect(page.locator('[data-quantity]')).toHaveValue(String(q.quantity))
  await expect(page.locator('[data-decision="' + q.decision + '"]')).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.locator('.learnCase h2')).toHaveText(q.context[1])
  await page.locator('[data-lang]').click()
  await page.locator('[data-submit-application]').click()
  await expect(page.locator('[data-feedback]')).toContainText('+100 XP')
  await page.locator('[data-next-case]').click()
  await expect(page.locator('[data-level]')).toHaveText('Level 6 / 30')
  await expect(page.locator('[data-xp]')).toHaveText('190 XP')
  await expect(page.locator('.learnHero h2')).toHaveText('Observer')
})
test('a simulation can be investigated on the map and earns XP once', async ({ page }) => {
  await page.goto('/feed/?lang=en#simulation')
  await page.locator('[data-days]').selectOption('30')
  await page.locator('[data-policy="1"]').click()
  await expect(page.locator('[data-impact]')).toContainText('60 million barrels short')
  await page.locator('#stream [href*="route=hormuz"]').click()
  await page.locator('#reader [href="#simulation"]').click()
  await expect(page.locator('[data-days]')).toHaveValue('30')
  await page.locator('[data-policy="2"]').click()
  await expect(page.locator('[data-impact]')).toContainText('100 million barrels short')
  await page.locator('[data-policy="1"]').click()
  await page.locator('#stream [href="#progress"]').click()
  await expect(page.locator('[data-xp]')).toHaveText('50 XP')
  await page.locator('[data-lang]').click()
  await expect(page.locator('.learnNotice')).toContainText('Simulasi minyak')
  page.once('dialog', (d) => d.accept())
  await page.locator('[data-reset-learning]').click()
  await page.evaluate(() => (location.hash = '#simulation'))
  await expect(page.locator('[data-days]')).toHaveValue('7')
  await page.locator('[data-policy="1"]').click()
  await page.locator('#stream [href="#progress"]').click()
  await expect(page.locator('[data-xp]')).toHaveText('0 XP')
})
test('a reader can pause learning, reset results and continue without storage', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('storage denied')
      },
    }),
  )
  await page.goto('/feed/?lang=id#progress')
  await page.locator('[data-save-learning]').click()
  await expect(page.locator('[data-storage-status]')).toContainText('tidak tersedia')
  await page.locator('[data-check]').click()
  await page.locator('[data-answer]').first().click()
  await page.locator('[data-next-case]').click()
  await page.locator('[data-toggle-learning]').click()
  await page.locator('[data-check]').click()
  await page.locator('[data-answer]').first().click()
  await page.locator('[data-next-case]').click()
  await expect(page.locator('[data-toggle-learning]')).toHaveAttribute('aria-pressed', 'false')
  await page.evaluate(() => (location.hash = '#read=hormuz-week'))
  await expect(page.locator('[data-card]')).toBeVisible()
  await expect(page.locator('.learnRank')).toHaveCount(0)
  await page.locator('#stream-you').click()
  await page.locator('.learnSummary').click()
  await expect(page.locator('[data-xp]')).toHaveText('30 XP')
  page.once('dialog', (d) => d.accept())
  await page.locator('[data-reset-learning]').click()
  await expect(page.locator('[data-xp]')).toHaveText('0 XP')
})
test('a story can lead to a relevant optional case without leaking answers into the shared link', async ({
  page,
}) => {
  await page.goto('/feed/?lang=en#read=hormuz-week')
  await page.locator('[data-reveal]').click()
  await page.locator('[data-related-case]').click({ timeout: 2000 })
  await expect(page.locator('.learnCounter strong')).toHaveText('Energy & resources')
  await expect(page).toHaveURL(/#check$/)
  await page.goBack()
  await expect(page.locator('[data-insight]')).toBeVisible()
})
import { fresh, attempt, lessonId } from '../packages/domain/src/progression.ts'
for (const crossesMidnight of [true, false])
  test(`a missed promotion step costs only the original day (crosses midnight ${crossesMidnight})`, async ({
    page,
  }) => {
    const now = new Date('2026-12-05T10:00:00Z')
    await page.clock.setFixedTime(now)
    let p = fresh()
    for (let i = 0; i < 5; i++) p = attempt(p, i, true, 1)
    p = attempt(p, lessonId(0), true, 1)
    await page.addInitScript(
      (progress) =>
        localStorage.setItem(
          'worlens.learning.1',
          JSON.stringify({ revision: crypto.randomUUID(), progress }),
        ),
      p,
    )
    await page.goto('/feed/?lang=en#challenge')
    await page
      .locator('[data-answer]')
      .filter({ hasText: trialTasks(0, Math.floor(+now / 86400000))[0].distractor[0] })
      .click()
    if (crossesMidnight) {
      await page.clock.setFixedTime(new Date(+now + 86400000))
      await page.locator('[data-next-case]').click()
      await page
        .locator('[data-answer]')
        .filter({ hasText: trialTasks(0, Math.floor(+now / 86400000))[1].distractor[0] })
        .click()
    }
    await page.locator('.learnCase [href="#progress"]').click()
    await expect(page.locator('[data-level]')).toBeVisible()
    await expect(page.locator('[href="#challenge"]')).toHaveCount(crossesMidnight ? 1 : 0)
  })
test('confirmed reset also erases a saved copy modified in another tab', async ({
  page,
  context,
}) => {
  await page.goto('/feed/?lang=en#progress')
  await page.locator('[data-save-learning]').click()
  await expect(page.locator('[data-save-learning]')).toHaveAttribute('aria-pressed', 'true')
  const other = await context.newPage()
  await other.goto('/feed/?lang=en#progress')
  await expect(other.locator('[data-save-learning]')).toHaveAttribute('aria-pressed', 'true')
  await page.locator('[data-toggle-learning]').click()
  await expect(other.locator('[data-storage-status]')).toContainText('Another tab')
  other.once('dialog', (d) => d.accept())
  await other.locator('[data-reset-learning]').click()
  await expect(other.locator('[data-storage-status]')).toContainText('This tab only')
  expect(await other.evaluate(() => localStorage.getItem('worlens.learning.1'))).toBeNull()
  await expect(page.locator('[data-save-learning]')).toHaveAttribute('aria-pressed', 'false')
})

for (const lang of ['en', 'id']) {
  test('placement keeps the unfinished set private and resumes it ' + lang, async ({ page }) => {
    await page.goto('/feed/?lang=' + lang + '#placement')
    const first = await page.locator('.learnCase h2').innerText()
    await page.locator('[data-answer]').first().click()
    await expect(page.locator('[data-feedback]')).toHaveText(
      lang === 'en' ? 'Answer saved for this set' : 'Jawaban dicatat untuk tes ini',
      { timeout: 1400 },
    )
    await expect(page.locator('.learnCase .correct')).toHaveCount(0)
    await page.locator('[data-next-case]').click()
    await page.locator('.learnCase [href="#progress"]').click()
    await page.locator('[data-placement]').click()
    expect(await page.locator('.learnCase h2').innerText()).not.toBe(first)
    await expect(page.locator('.learnCounter')).toContainText('2 / 5')
    for (let i = 1; i < 5; i++) {
      await page.locator('[data-answer]').first().click()
      if (i < 4) await expect(page.locator('.learnCase .correct')).toHaveCount(0)
      await page.locator('[data-next-case]').click()
    }
    await expect(page.locator('[data-placement-review] li')).toHaveCount(5)
    await expect(page.locator('[data-placement]')).toHaveCount(0)
  })
  test(
    'direct Hormuz case tests the supply decision and separates first tries and practice ' + lang,
    async ({ page }) => {
      await page.goto('/feed/?lang=' + lang + '#read=hormuz-week')
      await page.locator('[data-reveal]').click()
      await page.locator('[data-related-case]').click()
      await expect(page.locator('.learnCase h2')).toContainText(/refinery|tanker|kilang/i, {
        timeout: 1600,
      })
      await page.locator('[data-answer]').first().click()
      await page.locator('[data-next-case]').click()
      await expect(page.locator('[data-fresh-score]')).toContainText(/(of|dari) 1/)
      await expect(page.locator('[data-repeat-score]')).toContainText('—')
    },
  )
}

test('a recorded miss returns to Home and prevents promotion without reducing the earned level', async ({
  page,
}) => {
  const date = Date.parse('2026-12-05T10:00:00Z')
  await page.clock.setFixedTime(new Date(date))
  let p = fresh()
  for (let n = 0; n < 5; n++) p = attempt(p, lessonId(n), true, 1)
  p.series = { day: 1, bridge: true, dock: true }
  await page.addInitScript(
    (progress) =>
      localStorage.setItem(
        'worlens.learning.1',
        JSON.stringify({ revision: crypto.randomUUID(), progress }),
      ),
    p,
  )
  await page.goto('/feed/?lang=en#curriculum')
  await page.locator('[data-chapter="2"]').click()
  await page.locator('[data-advance-story]').click()
  for (const i of [0, 2]) await page.locator('[data-evidence-piece="' + i + '"]').click()
  await page.locator('[data-judge]').click()
  await page.locator('[data-card] [href="#curriculum"]').click()
  await expect(page.locator('[data-chapter="2"]')).toHaveAttribute('data-result', 'review', {
    timeout: 1500,
  })
  await page.locator('.feedList [href="#progress"]').first().click()
  await expect(page.locator('[data-level]')).toHaveText('Level 5 / 30')
  await expect(page.locator('[href="#challenge"]')).toHaveCount(0)
  await expect(page.locator('[data-skill]').nth(4)).toContainText('Review next')
  await page.clock.setFixedTime(new Date(date + 2 * 86400000))
  await page.locator('.learnActions [href="#feed"]:not([data-chapter])').click()
  for (let i = 0; i < 6 && !(await page.locator('[data-lesson-story="level-2"]').count()); i++) {
    await page.locator('#stream').evaluate((el) => (el.scrollTop = el.scrollHeight))
    await page.locator('[data-card] h1').press('ArrowDown')
  }
  await expect(page.locator('[data-lesson-story="level-2"]')).toBeVisible()
  await page.locator('[data-advance-story]').click()
  for (const i of [0, 1]) await page.locator('[data-evidence-piece="' + i + '"]').click()
  await page.locator('[data-judge]').click()
  await page.locator('[data-card] [href="#progress"]').click()
  await expect(page.locator('[href="#challenge"]')).toBeVisible()
  await expect(page.locator('[data-skill]').nth(4)).not.toContainText('Review next')
})

for (const expired of [false, true])
  test('an invalid final case cannot promote or grant XP, expired ' + expired, async ({ page }) => {
    const today = Date.parse('2026-12-06T10:00Z'),
      day = Math.floor(today / 86400000)
    await page.clock.setFixedTime(new Date(today))
    let p = fresh()
    for (let i = 0; i < 5; i++) p = attempt(p, lessonId(i), true, day - 2)
    await page.addInitScript(
      (progress) =>
        localStorage.setItem(
          'worlens.learning.1',
          JSON.stringify({ revision: crypto.randomUUID(), progress }),
        ),
      p,
    )
    await page.goto('/feed/?lang=en#challenge')
    for (let i = 0; i < 3; i++) await solve(page, trialTasks(0, day))
    const q = application(0, day)
    await page.locator('[data-decision="' + q.decision + '"]').click()
    await page.locator('[data-quantity]').fill('1.2')
    await expect(page.locator('[data-submit-application]')).toBeDisabled()
    await page.locator('[data-quantity]').fill(String(q.quantity + Number(!expired)))
    if (expired) await page.clock.setFixedTime(new Date(today + 86400000))
    await page.locator('[data-submit-application]').click()
    if (!expired) {
      await expect(page.locator('[data-feedback]')).toContainText(q.reason[0])
      await page.locator('[data-next-case]').click()
    } else await expect(page.locator('.learnNotice')).toContainText('expired')
    await expect(page.locator('[data-level]')).toHaveText('Level 5 / 30')
    await expect(page.locator('[data-xp]')).toHaveText('75 XP')
    await expect(page.locator('[href="#challenge"]')).toHaveCount(Number(expired))
  })

test('the promotion suggestion stays in the current rank even when Home has an earlier review due', async ({
  page,
}) => {
  let p = { ...fresh(), rank: 1 }
  for (let i = 7; i < 12; i++) p = attempt(p, i, true, 1)
  p = attempt(p, lessonId(0), false, 2)
  await page.addInitScript(
    (progress) =>
      localStorage.setItem(
        'worlens.learning.1',
        JSON.stringify({ revision: crypto.randomUUID(), progress }),
      ),
    p,
  )
  await page.goto('/feed/?lang=en#progress')
  await expect(page.locator('.learnHero')).toContainText('lesson check in this rank')
  await expect(page.locator('.learnHero [data-chapter]')).toHaveAttribute(
    'data-chapter',
    /^(6|7|8|9|10)$/,
    { timeout: 1200 },
  )
  await page.locator('.learnHero [data-chapter]').click()
  await page.locator('[data-advance-story]').click()
  for (const i of [0, 1]) await page.locator('[data-evidence-piece="' + i + '"]').click()
  await page.locator('[data-judge]').click()
  await page.locator('[data-card] [href="#progress"]').click()
  await expect(page.locator('.learnHero')).toContainText('in 2 days')
})

for (const lang of ['en', 'id'])
  test('same-day story answers are clearly marked as practice ' + lang, async ({ page }) => {
    await page.goto('/feed/?lang=' + lang + '#read=hormuz-week')
    const practice = lang === 'en' ? 'Practice only' : 'Latihan tanpa skor'
    for (const repeat of [false, true]) {
      if (repeat) await page.evaluate(() => (location.hash = 'read=hormuz-week'))
      await page.locator('[data-reveal]').click()
      await page.locator('[data-related-case]').click()
      if (repeat)
        await expect(page.locator('.learnCase')).toContainText(practice, { timeout: 1200 })
      await page
        .locator('[data-answer]')
        .filter({ hasText: repeat ? '10' : '40' })
        .click()
      await page.locator('[data-next-case]').click()
      if (repeat) await expect(page.locator('.learnNotice').first()).toContainText(practice)
      await expect(page.locator('[data-fresh-score]')).toHaveText(
        lang === 'en' ? '0 of 1' : '0 dari 1',
      )
      await expect(page.locator('[data-repeat-score]')).toHaveText('—')
    }
  })
