import { test, expect, type Page } from '@playwright/test'
async function step(page: Page, down = true) {
  await page.locator('#stream').evaluate((el, b) => (el.scrollTop = b ? el.scrollHeight : 0), down)
  await page.locator('[data-card] h1').press(down ? 'ArrowDown' : 'ArrowUp')
}
async function begin(page: Page, lang = 'en') {
  await page.goto('/feed/?lang=' + lang + '#feed')
  await page.locator('[data-series-start]').click({ timeout: 2500 })
  await expect(page.locator('[data-lesson-story]')).toHaveAttribute('data-lesson-story', 'hormuz')
}
for (const lang of ['en', 'id']) {
  test(
    'three visual stories and a full swipeable map problem ' + lang,
    async ({ page, context }) => {
      await page.setViewportSize({ width: 390, height: 844 })
      await begin(page, lang)
      await context.setOffline(true)
      await page.locator('[data-card] h1').press('ArrowRight')
      await expect(page.locator('[data-slide-count]')).toHaveText('2 / 5')
      await page.locator('[data-next-slide]').click()
      await expect(page.locator('[data-card]')).toContainText(lang === 'en' ? '20.9' : '20,9')
      await page.locator('[data-lang]').click()
      await expect(page.locator('[data-slide-count]')).toHaveText('3 / 5')
      await page.locator('[data-lang]').click()
      await page.locator('[data-card] [href*="route=hormuz"]').click()
      await expect(page.locator('#reader')).toBeVisible()
      await page.goBack()
      await expect(page.locator('[data-slide-count]')).toHaveText('3 / 5')
      for (const name of ['ports', 'farms', 'crossing']) {
        await step(page)
        await expect(page.locator('[data-lesson-story]')).toHaveAttribute('data-lesson-story', name)
        if (name !== 'crossing') await page.locator('[data-next-slide]').click()
      }
      await expect(page.locator('.learnInvite,[data-related-case]')).toHaveCount(0)
      await page.locator('[data-crossing="north"]').click()
      await expect(page.locator('[data-explanation]')).toContainText(
        lang === 'en' ? 'One shipment' : 'Satu kiriman',
      )
      await page.locator('[data-crossing="east"]').click()
      await expect(page.locator('[data-explanation]')).toContainText(
        lang === 'en' ? 'Both' : 'Kedua',
      )
      await expect(page).toHaveURL(/#feed$/)
      await step(page)
      await expect(page.locator('[data-lesson-story]')).toHaveCount(0)
      await step(page, false)
      await expect(page.locator('[data-crossing="east"]')).toBeDisabled()
      await step(page, false)
      await expect(page.locator('[data-slide-count]')).toHaveText('2 / 4')
      expect(await page.evaluate(() => localStorage.getItem('worlens.learning.1'))).toBeNull()
    },
  )
}
test('skipping, saving and coming back for a different capacity check', async ({ page }) => {
  const day = new Date('2026-12-03T10:00:00Z')
  await page.clock.setFixedTime(day)
  await begin(page)
  for (let i = 0; i < 3; i++) {
    await page.locator('[data-next-slide]').click()
    await step(page)
  }
  await step(page)
  await step(page, false)
  await expect(page.locator('[data-explanation]')).toHaveCount(0)
  await page.locator('[data-crossing="east"]').click()
  await page.locator('.learnRank').click()
  await expect(page.locator('[data-series-progress]')).toContainText('1 of 1')
  await page.locator('[data-save-learning]').click()
  await expect(page.locator('[data-save-learning]')).toHaveAttribute('aria-pressed', 'true')
  await page.clock.setFixedTime(new Date(+day + 2 * 86400000))
  await page.goto('/feed/?lang=en#feed')
  await expect(page.locator('[data-lesson-story]')).toHaveAttribute('data-lesson-story', 'dock')
  for (let i = 0; i < 3; i++) await page.locator('[data-add]').click()
  await page.locator('[data-submit-load]').click()
  await expect(page.locator('[data-explanation]')).toContainText('30')
  await page.locator('.learnRank').click()
  await expect(page.locator('[data-series-progress]')).toContainText('2 of 2')
  await page.locator('[data-toggle-learning]').click()
  await page.locator('.learnActions a[href="#feed"]').click()
  await expect(page.locator('[data-card]')).toBeVisible()
  await expect(page.locator('[data-lesson-story]')).toHaveCount(0)
})
test('harder Hormuz slides compare reserves and delayed access', async ({ page }) => {
  await page.goto('/feed/?lang=en#progress')
  await page.locator('[data-depth]').selectOption('4')
  await page.locator('.learnActions a[href="#feed"]').click()
  await expect(page.locator('[data-lesson-story]')).toHaveAttribute('data-lesson-story', 'strategy')
  await page.locator('[data-next-slide]').click()
  await page.locator('[data-next-slide]').click()
  await page.locator('[data-horizon="30"]').click()
  await expect(page.locator('[data-comparison]')).toContainText('60')
  await page.locator('[data-next-slide]').click()
  await page.locator('[data-delay="12"]').click()
  await expect(page.locator('[data-comparison]')).toContainText('84')
  await page.locator('[data-next-slide]').click()
  await expect(page.locator('[data-comparison]')).toContainText('84')
})
test.describe('touch lessons', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })
  for (const reducedMotion of ['no-preference', 'reduce'] as const)
    test('swiping slides and whole stories with ' + reducedMotion, async ({ page, context }) => {
      await page.emulateMedia({ reducedMotion })
      await begin(page, 'id')
      const client = await context.newCDPSession(page)
      async function swipe(dx: number, dy: number) {
        const x = dx < 0 ? 300 : 60,
          y = dy > 0 ? 144 : 350
        await client.send('Input.dispatchTouchEvent', {
          type: 'touchStart',
          touchPoints: [{ x, y }],
        })
        for (const frac of [0.1, 0.4, 1])
          await client.send('Input.dispatchTouchEvent', {
            type: 'touchMove',
            touchPoints: [{ x: x + dx * frac, y: y + dy * frac }],
          })
        await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      }
      await swipe(-205, 0)
      await expect(page.locator('[data-slide-count]')).toHaveText('2 / 5')
      await swipe(200, 0)
      await expect(page.locator('[data-slide-count]')).toHaveText('1 / 5')
      for (const name of ['ports', 'farms', 'crossing']) {
        await swipe(0, -190)
        await expect(page.locator('[data-lesson-story]')).toHaveAttribute('data-lesson-story', name)
      }
      await swipe(0, 185)
      await expect(page.locator('[data-lesson-story]')).toHaveAttribute(
        'data-lesson-story',
        'farms',
      )
    })
})
test('map labels stay clear of buttons on a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await begin(page, 'id')
  for (let i = 0; i < 3; i++) await step(page)
  expect(
    await page.locator('.routeTask').evaluate((el) => {
      const boxes = Array.from(el.querySelectorAll('button')).map((b) => b.getBoundingClientRect())
      return Array.from(el.querySelectorAll('text,circle')).filter((node) => {
        const r = node.getBoundingClientRect()
        return boxes.some(
          (b) => r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top,
        )
      }).length
    }),
  ).toBe(0)
})
test('choosing a series while paused keeps privacy controls paused across slides', async ({
  page,
}) => {
  await page.goto('/feed/?lang=en#progress')
  await page.locator('[data-toggle-learning]').click()
  await page.locator('[data-toggle-learning]').click()
  await page.locator('[data-series-start]').click()
  await page.locator('[data-next-slide]').click()
  await expect(page.locator('[data-slide-count]')).toHaveText('2 / 5')
  await page.locator('.learnRank').click()
  await expect(page.locator('[data-toggle-learning]')).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('[data-xp]')).toHaveText('0 XP')
})
test('keyboard reaches the map before navigation and after an incorrect answer', async ({
  page,
}) => {
  await begin(page)
  for (let i = 0; i < 3; i++) await step(page)
  await page.keyboard.press('Tab')
  await expect(page.locator('[data-crossing=north]')).toBeFocused()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.locator('[data-crossing=north]')).toBeFocused()
})
test('each history entry restores its own visual and position', async ({ page }) => {
  await begin(page)
  await page.locator('[data-next-slide]').click()
  await page.locator('[data-next-slide]').click()
  await page.locator('.learnRank').click()
  await page.locator('.learnActions [href="#feed"]').click()
  await step(page)
  await expect(page.locator('[data-lesson-story]')).toHaveAttribute('data-lesson-story', 'ports')
  await page.goBack()
  await expect(page.locator('[data-level]')).toBeVisible()
  await page.goBack()
  await expect(page.locator('[data-slide-count]')).toHaveText('3 / 5')
})
test('prior deck visits survive starting visual stories from Discover', async ({ page }) => {
  await page.goto('/feed/?lang=en#feed')
  await page.locator('[data-skip]').click()
  const id = await page.locator('[data-card]').getAttribute('data-card')
  await step(page)
  await expect(page.locator('[data-card]')).not.toHaveAttribute('data-card', id!)
  await page.locator('#stream-browse').click()
  await page.locator('[data-series-start]').click()
  await expect(page.locator('[data-lesson-story]')).toBeVisible()
  await step(page, false)
  await expect(page.locator('[data-card]')).toHaveAttribute('data-card', id!)
})
test('the later challenge waits for a new Home visit and can be skipped', async ({ page }) => {
  const day = new Date('2026-12-03T10:00:00Z')
  await page.clock.setFixedTime(day)
  await begin(page)
  for (let i = 0; i < 3; i++) await step(page)
  await page.clock.setFixedTime(new Date(+day + 2 * 86400000))
  await page.locator('[data-lang]').click()
  await expect(page.locator('[data-lesson-story]')).toHaveAttribute('data-lesson-story', 'crossing')
  await page.locator('#stream-you').click()
  await page.locator('#stream-start').click()
  await page.locator('[data-open-stories]').click()
  await expect(page.locator('[data-lesson-story]')).toHaveAttribute('data-lesson-story', 'dock')
  await step(page)
  await page.locator('#stream-you').click()
  await page.locator('#stream-start').click()
  await page.locator('[data-open-stories]').click()
  await expect(page.locator('[data-lesson-story]')).toHaveCount(0)
  await page.clock.setFixedTime(new Date(+day + 3 * 86400000))
  await page.locator('#stream-you').click()
  await page.locator('#stream-start').click()
  await page.locator('[data-open-stories]').click()
  await expect(page.locator('[data-lesson-story]')).toHaveAttribute('data-lesson-story', 'dock')
})
test('a reader who skips placement reaches the visual pilot and check by swiping the ordinary feed', async ({
  page,
}) => {
  await page.goto('/feed/?lang=en#feed')
  await page.locator('[data-skip]').click()
  for (let j = 0; j < 3; j++) await step(page)
  await expect(page.locator('[data-lesson-story]')).toHaveAttribute('data-lesson-story', 'hormuz')
  for (let j = 0; j < 3; j++) await step(page)
  await expect(page.locator('[data-lesson-story]')).toHaveAttribute('data-lesson-story', 'crossing')
  await page.locator('[data-crossing="east"]').click()
  await page.locator('.learnRank').click()
  await expect(page.locator('[data-series-progress]')).toContainText('1 of 1')
  expect(await page.evaluate(() => localStorage.getItem('worlens.learning.1'))).toBeNull()
})
test('a deliberate visual visit still works with feed adaptation off', async ({ page }) => {
  await page.goto('/feed/?lang=id#feed')
  await page.locator('[data-session-choice]').uncheck()
  await page.locator('[data-series-start]').click()
  await page.locator('[data-next-slide]').click()
  await expect(page.locator('[data-slide-count]')).toHaveText('2 / 5')
  await step(page)
  await expect(page.locator('[data-lesson-story]')).toHaveAttribute('data-lesson-story', 'ports')
  await page.locator('.learnRank').click()
  await expect(page.locator('[data-xp]')).toHaveText('0 XP')
})
test('browser Back restores the original ordinary story after an explicit series', async ({
  page,
}) => {
  await page.goto('/feed/?lang=en#feed')
  await page.locator('[data-skip]').click()
  const id = await page.locator('[data-card]').getAttribute('data-card')
  await page.locator('#stream-browse').click()
  await page.locator('[data-series-start]').click()
  await expect(page.locator('[data-lesson-story]')).toBeVisible()
  await page.goBack()
  await expect(page.locator('[data-search-stories]')).toBeVisible()
  await page.goBack()
  await expect(page.locator('[data-card]')).toHaveAttribute('data-card', id!)
  await page.goForward()
  await page.goForward()
  await expect(page.locator('[data-lesson-story]')).toHaveAttribute('data-lesson-story', 'hormuz')
})
test('a direct story request takes precedence over an automatic dock check', async ({ page }) => {
  const day = new Date('2026-12-03T10:00:00Z')
  await page.clock.setFixedTime(day)
  await begin(page)
  for (let i = 0; i < 3; i++) await step(page)
  await page.locator('#stream-browse').click()
  await page.clock.setFixedTime(new Date(+day + 2 * 86400000))
  await page.locator('[data-series-start]').click()
  await expect(page.locator('[data-lesson-story]')).toHaveAttribute('data-lesson-story', 'hormuz')
})
test('placement respects the session adaptation checkbox', async ({ page }) => {
  await page.goto('/feed/?lang=en#feed')
  await page.locator('[data-session-choice]').uncheck()
  await page.locator('[data-placement]').click()
  for (let i = 0; i < 5; i++) {
    await page.locator('[data-answer]').first().click()
    await page.locator('[data-next-case]').click()
  }
  await page.locator('.learnActions a[href="#feed"]').click()
  await expect(page.locator('[data-card]')).toBeVisible()
  await expect(page.locator('[data-lesson-story]')).toHaveCount(0)
  await page.locator('#stream-you').click()
  await expect(page.locator('[data-adapt]')).toHaveAttribute('aria-pressed', 'false')
})
test('the desktop map and task stay centered together', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 920 })
  await begin(page)
  for (let i = 0; i < 3; i++) await step(page)
  for (const retry of [false, true]) {
    if (retry) await page.locator('[data-crossing=north]').click()
    const distance = await page.locator('.visualStory').evaluate((el) => {
      const box = (name: string) => el.querySelector(name)!.getBoundingClientRect()
      const diagram = box('.routeTask')
      return Math.abs(
        (box('.lessonOverline').top + box('.storyFoot').bottom - diagram.top - diagram.bottom) / 2,
      )
    })
    expect(distance).toBeLessThan(20)
  }
})
test('landscape phones keep the map beside the question', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 })
  await begin(page, 'id')
  for (let i = 0; i < 3; i++) await step(page)
  const map = await page.locator('.routeTask').boundingBox()
  const heading = await page.locator('[data-card] h1').boundingBox()
  expect(map!.width).toBeGreaterThan(330)
  expect(heading!.x).toBeGreaterThanOrEqual(map!.x + map!.width)
})
