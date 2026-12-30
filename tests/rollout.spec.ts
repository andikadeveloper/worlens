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
