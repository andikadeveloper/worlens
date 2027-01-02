import { test, expect } from '@playwright/test'

test('the strait map draws once on entry and again on resize', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.addInitScript(() => {
    const proto = CanvasRenderingContext2D.prototype
    const fill = proto.fillRect
    proto.fillRect = function (x, y, w, h) {
      if (
        this.canvas.closest('[data-strait]') &&
        x === 0 &&
        y === 0 &&
        w === this.canvas.clientWidth &&
        h === this.canvas.clientHeight
      ) {
        this.canvas.dataset.frames = String(Number(this.canvas.dataset.frames ?? 0) + 1)
      }
      fill.call(this, x, y, w, h)
    }
  })
  await page.goto('/feed/?lang=en#lesson=foundations.straits')
  const map = page.locator('[data-strait] canvas')
  await expect(map).toBeVisible()
  await map.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  )
  await expect(map).toHaveAttribute('data-frames', '1', { timeout: 1500 })
  await page.setViewportSize({ width: 320, height: 568 })
  await expect(map).toHaveAttribute('data-frames', '2')
})

for (const count of [1, 4]) {
  test(`Back after unsaving keeps focus in Saved lessons (${count} saved)`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto('/feed/?lang=id#lesson=foundations.geopolitics')
    const mark = page.locator('[data-mark-lesson]')
    for (let i = 0; i < count; i++) {
      if (i) await page.locator('[data-next-lesson]').press('Enter')
      await expect(mark).toHaveAttribute('aria-pressed', 'false')
      await mark.press('Enter')
    }
    await page.locator('#stream-you').press('Enter')
    const saved = page.locator('[data-saved-lessons]')
    const rows = saved.locator('a')
    await expect(rows).toHaveCount(count)
    // Remove the middle, first, last and only lesson in turn.
    for (const index of count === 1 ? [0] : [1, 0, 1, 0]) {
      const remaining = (await rows.count()) - 1
      await rows.nth(index).press('Enter')
      await expect(mark).toHaveAttribute('aria-pressed', 'true')
      await mark.press('Enter')
      await expect(mark).toHaveAttribute('aria-pressed', 'false')
      await page.goBack()
      await expect(rows).toHaveCount(remaining)
      const target = remaining ? rows.nth(Math.min(index, remaining - 1)) : saved.locator('h2')
      await expect(target).toBeFocused()
      await expect(target).toBeInViewport({ ratio: 1 })
      expect(
        await target.evaluate((el) => {
          const box = el.getBoundingClientRect()
          return el.contains(
            document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2),
          )
        }),
      ).toBe(true)
    }
    await page.goForward()
    await expect(mark).toHaveAttribute('aria-pressed', 'false')
    await page.goBack()
    await expect(saved.locator('h2')).toBeFocused()
  })
}

test('Back restores the syllabus row even when Continue now links to the same lesson', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 920 })
  await page.goto('/feed/?lang=en#course=foundations')
  const row = page.locator('[data-syllabus] a').nth(11)
  const href = await row.getAttribute('href')
  await row.focus()
  const offset = () => page.locator('#stream').evaluate((panel) => panel.scrollTop)
  const before = await offset()
  expect(before).toBeGreaterThan(0)
  await page.keyboard.press('Enter')
  await expect(page.locator('[data-mark-lesson]')).toBeVisible()
  await page.goBack()
  const lead = page.locator('[data-course-lead]')
  await expect(lead).toHaveAttribute('href', href!)
  await expect(row).toBeFocused()
  expect(await offset()).toBe(before)
  await lead.press('Enter')
  await expect(page.locator('[data-mark-lesson]')).toBeVisible()
  await page.goBack()
  await expect(lead).toBeFocused()
})

test('lesson results survive practice, save only on request, and reset clears tab answers', async ({
  page,
}) => {
  const key = 'worlens.courses.1'
  const saved = () => page.evaluate((k) => localStorage.getItem(k), key)
  const url = '/feed/?lang=en#lesson=foundations.straits'
  await page.goto(url)
  const lab = page.locator('[data-strait]')
  await lab.locator('button').last().click()
  await page.locator('[data-mark-lesson]').click()
  await expect(page.locator('[data-question]')).toHaveCount(3)
  for (const row of await page.locator('[data-question]').all())
    await row.locator('button').first().click()
  await page.locator('#stream-browse').click()
  await page.locator('#stream a[href="#practice"]').click()
  await expect(page.locator('[data-course-review]')).toBeVisible()
  const front = page.locator('[data-card-front]')
  const first = await front.innerText()
  await page.locator('[data-flip-card]').click()
  await page.locator('[data-card-known]').click()
  await expect(front).not.toHaveText(first)
  await expect(page.locator('[data-daily-question]')).toBeVisible()
  await page.locator('#stream-you').click()
  expect(await saved()).toBeNull()
  const save = page.locator('[data-save-courses]')
  await save.click()
  await expect(save).toHaveAttribute('aria-pressed', 'true')
  expect(await saved()).toContain('foundations.straits')
  await page.reload()
  await expect(page.locator('[data-saved-lessons] a')).toHaveCount(1)
  await page.locator('[data-saved-lessons] a').click()
  await lab.locator('button').last().click()
  await page.locator('[data-answer-index="0"]').first().click()
  await expect(page.locator('[data-feedback-lesson]')).toHaveCount(1)
  await page.locator('#stream-you').click()
  page.once('dialog', (d) => d.accept())
  await page.locator('[data-reset-courses]').click()
  await expect(page.locator('[data-saved-lessons] a')).toHaveCount(0)
  await expect.poll(saved).toBeNull()
  await page.goBack()
  await expect(page.locator('[data-mark-lesson]')).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('[data-feedback-lesson]')).toHaveCount(0)
  await expect(lab.locator('button[aria-pressed=true]')).toHaveCount(0)
})

test('a strategic dossier can open a course and Back restores the layer', async ({ page }) => {
  await page.goto('/feed/?lang=en#home')
  await page.getByRole('button', { name: 'World layers', exact: true }).click()
  await page.getByRole('button', { name: 'Strait of Malacca' }).click()
  const lesson = page.locator('#worldDossier a[href^="#lesson="]')
  await lesson.press('Enter')
  await expect(page.locator('[data-strait]')).toBeVisible()
  await page.goBack()
  await expect(page.locator('#worldDossier')).toContainText('Strait of Malacca')
  await expect(lesson).toBeFocused()
})
for (const lang of ['en', 'id']) {
  test(`learning dashboard and three destinations (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto('/feed/?lang=' + lang)
    await expect(page.locator('#streamPaths a')).toHaveText(
      lang === 'en' ? ['Home', 'Learn', 'World'] : ['Beranda', 'Belajar', 'Dunia'],
      { timeout: 2000 },
    )
    await expect(page).toHaveURL(/#start$/)
    await expect(page.locator('[data-dashboard]')).toBeVisible()
    await expect(page.locator('#stream-you')).toHaveAccessibleName(lang === 'en' ? 'You' : 'Kamu')
    for (const link of await page.locator('#streamPaths a').all()) {
      const box = (await link.boundingBox())!
      expect(box.width).toBeGreaterThanOrEqual(44)
      expect(box.height).toBeGreaterThanOrEqual(44)
      await expect(link).toBeInViewport({ ratio: 1 })
    }
    await page.locator('[data-open-stories]').click()
    await page.locator('[data-skip]').click()
    await expect(page.locator('[data-card]')).toBeVisible()
    await page.locator('#stream-start').click()
    await page.locator('[data-dashboard] a[href="#news"]').click()
    await expect(page.locator('[data-briefing]')).toBeVisible()
    await expect(page.locator('#stream-start')).toHaveAttribute('aria-current', 'page')
    await page.locator('#stream-browse').click()
    await expect(page.locator('[data-search-stories]')).toBeVisible()
    await page.locator('#stream-home').click()
    await expect(page.locator('#leaders')).toBeVisible()
    await page.locator('#stream-browse').click()
    await page.locator('#stream a[href="#practice"]').click()
    await expect(page.locator('[data-course-review]')).toBeVisible()
    await expect(page.locator('#stream-browse')).toHaveAttribute('aria-current', 'page')
    await expect(page.locator('#stream a[href="#curriculum"]')).toBeVisible()
    await page.locator('#stream-you').click()
    await expect(page.locator('[data-preferences]')).toBeVisible()
  })
}
for (const lang of ['en', 'id']) {
  test(`open a course, study, use evidence, return and complete a lesson (${lang})`, async ({
    page,
  }) => {
    await page.goto('/feed/?lang=' + lang)
    const ui = page.locator('#stream')
    const title = lang === 'en' ? 'Geopolitics Foundations' : 'Dasar Geopolitik'
    const lead = ui.locator('[data-course-lead]')
    await expect(ui.locator('[data-dashboard] h1')).toHaveText(title)
    await lead.click()
    await expect(page).toHaveURL(/#course=foundations$/)
    await expect(ui.locator('h1')).toHaveText(title)
    await expect(ui.locator('[data-syllabus] a')).toHaveCount(12)
    await ui.locator('[href="#lesson=foundations.straits"]').click()
    await expect(ui.locator('article h1')).toBeFocused()
    await ui.locator('[data-mark-lesson]').click()
    await expect(ui.locator('[data-mark-lesson]')).toHaveAttribute('aria-pressed', 'true')
    await ui.locator('[data-answer-index="0"]').first().click()
    await expect(ui.locator('[data-feedback-lesson]')).toHaveCount(1)
    await ui.locator('[data-activity]').click()
    await expect(page).toHaveURL(/#read=hormuz-week$/)
    await expect(ui.locator('[data-card]')).toBeVisible()
    await page.goBack()
    await expect(ui.locator('[data-activity]')).toBeFocused()
    await expect(ui.locator('[data-feedback-lesson]')).toHaveCount(1)
    await ui.locator('[data-lang]').click()
    await expect(ui.locator('[data-feedback-lesson]')).toHaveCount(1)
    for (const q of [1, 2])
      await ui.locator('[data-question]').nth(q).locator('button').first().click()
    await expect(ui.locator('[data-score]')).toBeVisible()
    await ui.locator('[data-next-lesson]').click()
    await expect(page).toHaveURL(/#lesson=foundations.leverage$/)
    await page.locator('#stream-start').click()
    await expect(lead).toHaveAttribute('href', '#lesson=foundations.leverage')
    await page.locator('#stream-you').click()
    await expect(ui.locator('[data-saved-lessons] a')).toHaveAttribute(
      'href',
      '#lesson=foundations.straits',
    )
    await page.locator('#stream-browse').click()
    await ui.locator('[href="#courses"]').click()
    await expect(ui.locator('[data-course-tile]')).toHaveCount(30)
    await ui.locator('[data-course-search]').fill('nickel')
    await expect(ui.locator('[data-course-tile]:visible[href="#course=nickel"]')).toBeVisible()
    await ui.locator('[data-course-search]').fill('////')
    await expect(ui.locator('[data-course-tile]:visible')).toHaveCount(0)
    await expect(ui.locator('[data-course-empty]')).toBeVisible()
  })
}
for (const lang of ['en', 'id'])
  test(`strait lesson shows delayed shipments and remaining inventory inline (${lang})`, async ({
    page,
  }) => {
    await page.goto(`/feed/?lang=${lang}#lesson=foundations.straits`)
    const lab = page.locator('[data-strait]')
    await expect(lab.locator('canvas')).toBeVisible({ timeout: 1800 })
    await lab.getByRole('button').first().click()
    await expect(lab.locator('output')).toContainText(
      lang === 'en' ? '20.9 million barrels' : '20,9 juta barel',
    )
    await lab.getByRole('button').last().click()
    await expect(lab.locator('output')).toContainText(
      lang === 'en' ? '146.3 million barrels' : '146,3 juta barel',
    )
    await expect(lab.locator('output')).toContainText(
      lang === 'en' ? 'four more days' : 'empat hari',
    )
    await lab.locator('canvas').press('ArrowRight')
    await expect(lab.locator('canvas')).toBeFocused()
    await page.locator('#stream [data-lang]').click()
    await expect(lab.locator('output')).toContainText(
      lang === 'id' ? '146.3 million barrels' : '146,3 juta barel',
    )
  })

test('course reset preserves an opt-in queued before confirmation but saved afterward', async ({
  page,
  context,
}) => {
  const key = 'worlens.courses.1'
  await page.goto('/feed/?lang=en#you')
  const other = await context.newPage()
  await other.goto('/feed/?lang=en#lesson=china.coal')
  await other.locator('[data-mark-lesson]').click()
  await other.locator('#stream-you').click()
  const bookmark = other.locator('[data-saved-lessons] a')
  await expect(bookmark).toHaveAttribute('href', '#lesson=china.coal')

  const held = await page.evaluateHandle(async (k) => {
    const saved = new Promise<boolean>((resolve) => {
      window.addEventListener('storage', (event) => {
        if (event.key === k) resolve(!!event.newValue?.includes('china.coal'))
      })
    })
    const release = await new Promise<() => void>((ready) => {
      void navigator.locks.request(k, () => new Promise<void>((unlock) => ready(unlock)))
    })
    return { release, saved }
  }, key)
  const save = other.locator('[data-save-courses]')
  await save.click()
  await expect(save).toBeDisabled()
  const reset = page.locator('[data-reset-courses]')
  page.once('dialog', (d) => d.accept())
  await reset.click()
  await expect(reset).toBeDisabled()
  await expect(page.locator('[data-save-courses]')).toBeDisabled()
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBeNull()
  await held.evaluate(({ release }) => release())
  await expect(reset).toBeEnabled()
  await expect(save).toBeEnabled()
  expect(await held.evaluate(({ saved }) => saved)).toBe(true)
  expect(await other.evaluate((k) => localStorage.getItem(k)?.includes('china.coal'), key)).toBe(
    true,
  )
  await expect(page.locator('[data-course-storage]')).toContainText('Another tab changed the copy')
  await expect(save).toHaveAttribute('aria-pressed', 'true')
  await other.reload()
  await expect(bookmark).toHaveAttribute('href', '#lesson=china.coal')
  await expect(save).toHaveAttribute('aria-pressed', 'true')
})

test('course reset clears answers before the storage lock and keeps new attempts', async ({
  page,
  context,
}) => {
  const key = 'worlens.courses.1'
  const saved = () => page.evaluate((k) => localStorage.getItem(k), key)
  await page.goto('/feed/?lang=en#lesson=foundations.straits')
  const questions = page.locator('[data-question]')
  const answer = (i: number) => questions.nth(i).locator('button').first()
  const feedback = page.locator('[data-feedback-lesson]')
  const lab = page.locator('[data-strait] button')
  await lab.last().click()
  await page.locator('[data-mark-lesson]').click()
  await answer(0).click()
  await expect(feedback).toHaveCount(1)
  await page.locator('#stream-you').click()
  const bookmarks = page.locator('[data-saved-lessons] a')
  await expect(bookmarks).toHaveCount(1)
  await page.locator('[data-save-courses]').click()
  await expect(page.locator('[data-save-courses]')).toHaveAttribute('aria-pressed', 'true')

  const other = await context.newPage()
  await other.goto('/feed/')
  const release = await other.evaluateHandle(
    (k) =>
      new Promise<() => void>((ready) => {
        void navigator.locks.request(k, () => new Promise<void>((unlock) => ready(unlock)))
      }),
    key,
  )
  page.once('dialog', (d) => d.accept())
  const reset = page.locator('[data-reset-courses]')
  await reset.click()
  await expect(reset).toBeDisabled()
  expect.soft(await bookmarks.count()).toBe(0)
  await page.goBack()
  await expect(questions).toHaveCount(3)
  expect.soft(await feedback.count()).toBe(0)
  expect.soft(await lab.last().getAttribute('aria-pressed')).toBe('false')
  await answer(1).click()
  expect(await saved()).toContain('foundations.straits')
  await release.evaluate((unlock) => unlock())
  await expect.poll(saved).toBeNull()
  await answer(2).click()
  await expect(page.locator('[data-score]')).toHaveCount(0)

  // Remount the lesson: the visible buttons alone can retain a discarded attempt.
  await page.locator('#stream-you').click()
  await page.goBack()
  await expect(answer(0)).toBeEnabled()
  await expect(answer(1)).toHaveAttribute('aria-pressed', 'true')
  await expect(answer(2)).toHaveAttribute('aria-pressed', 'true')
  await answer(0).click()
  await expect(page.locator('[data-score]')).toBeVisible()
  expect(await saved()).toBeNull()
})
for (const lang of ['en', 'id']) {
  test(`profile follows the language switch outside three main links (${lang})`, async ({
    page,
  }) => {
    for (const width of [320, 390, 940, 941, 1440]) {
      await page.setViewportSize({ width, height: width === 320 ? 568 : 800 })
      for (const [hash, active] of [
        ['start', 'start'],
        ['news', 'start'],
        ['practice', 'browse'],
        ['progress', 'browse'],
        ['browse', 'browse'],
        ['home', 'home'],
        ['read=hormuz-week', 'start'],
        ['you', 'you'],
      ]) {
        await page.goto(`/feed/?lang=${lang}#${hash}`)
        const profile = page.locator('#stream-you')
        await expect(profile).toBeVisible()
        await expect(profile.locator('svg')).toBeVisible()
        if (hash === 'read=hormuz-week') {
          for (const tab of await page.locator('.feedTabs a:not(.feedBrand,#stream-you)').all()) {
            expect(await tab.evaluate((el) => el.clientHeight)).toBeLessThanOrEqual(52)
          }
        }
        await expect(page.locator('#streamPaths a')).toHaveText(
          lang === 'en' ? ['Home', 'Learn', 'World'] : ['Beranda', 'Belajar', 'Dunia'],
          { timeout: 1000 },
        )
        await expect(
          page.locator('#streamPaths [aria-current], #stream-you[aria-current]'),
        ).toHaveId('stream-' + active)
        await expect(profile).toHaveAccessibleName(lang === 'en' ? 'You' : 'Kamu')
        const toggle = page.locator(hash === 'home' ? '#language' : '[data-lang]')
        await toggle.press('Tab')
        await expect(profile).toBeFocused()
        if (hash === 'you') {
          const ring = await profile.evaluate((el) => {
            const s = getComputedStyle(el)
            return [
              s.outlineStyle,
              parseFloat(s.outlineWidth),
              parseFloat(s.outlineOffset),
            ] as const
          })
          expect(ring[0]).toBe('solid')
          expect(ring[1]).toBeGreaterThanOrEqual(2)
          expect(ring[2]).toBeGreaterThan(0)
        }
        const b = (await profile.boundingBox())!,
          a = (await toggle.boundingBox())!
        expect(b.x).toBeGreaterThanOrEqual(a.x + a.width - 1)
        expect(Math.abs(b.y + b.height / 2 - a.y - a.height / 2)).toBeLessThan(2)
        expect(b.width).toBeGreaterThanOrEqual(44)
        expect(b.height).toBeGreaterThanOrEqual(44)
        await expect(profile).toBeInViewport({ ratio: 1 })
        expect(
          await profile.evaluate((el) => {
            const r = el.getBoundingClientRect()
            return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
          }),
        ).toBe(true)
      }
    }
  })
}
