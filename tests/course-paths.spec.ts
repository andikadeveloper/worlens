import { expect, test, type Locator } from '@playwright/test'
import { findLesson } from '../packages/atlas/src/courses.ts'

const paths = [
  {
    heading: [
      'Intermediate · Trace a shipping delay',
      'Menengah · Telusuri keterlambatan pengiriman',
    ],
    lessons: [
      'southeast-asia.hub',
      'middle-east.detour',
      'supply-chains.detour',
      'supply-chains.stock-clock',
    ],
  },
  {
    heading: ['Advanced · Test a backup supplier', 'Lanjutan · Uji pemasok cadangan'],
    lessons: [
      'minerals.refining',
      'chips.tools',
      'supply-chains.services',
      'supply-chains.booking-budget',
    ],
  },
]

async function checkReturn(link: Locator) {
  await expect(link).toBeFocused()
  await expect(link).toBeInViewport({ ratio: 1 })
  expect(
    await link.evaluate((a) => {
      const { x, y, width, height } = a.getBoundingClientRect()
      return a.contains(document.elementFromPoint(x + width / 2, y + height / 2))
    }),
  ).toBe(true)
}

for (const lang of ['en', 'id']) {
  const locale = lang === 'en' ? 0 : 1
  const next = ['Next', 'Berikutnya'][locale]
  test(`each path suggests the first unfinished lesson, even after a zero score (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto(`/feed/?lang=${lang}#courses`)
    await page.locator('[data-academy] summary').press('Enter')
    for (const { heading, lessons } of paths) {
      const track = page.getByRole('article', { name: heading[locale] })
      const current = track.locator('a[aria-current="step"]')
      // Finish the second lesson first. Revisiting a finished step must stay possible.
      for (const [index, suggested] of [
        [1, 0],
        [0, 0],
        [2, 2],
        [3, 3],
      ]) {
        await expect(current).toHaveAttribute('href', `#lesson=${lessons[suggested]}`)
        await expect(current).toContainText(next)
        const step = track.locator('ol a').nth(index)
        await step.press('Enter')
        const { quiz } = findLesson(lessons[index])!.lesson
        for (const [i, question] of quiz.entries()) {
          const wrong = (question.correct + 1) % question.options.length
          await page.locator('[data-question]').nth(i).locator('button').nth(wrong).click()
        }
        await expect(page.locator('[data-score]')).toContainText(`0/${quiz.length}`)
        await page.goBack()
        await checkReturn(step)
        await expect(step).toContainText(['Done', 'Selesai'][locale])
      }
      await expect(current).toHaveCount(0)
      await expect(track).toContainText(['Path complete', 'Jalur selesai'][locale])
      await track.locator('ol a').first().press('Enter')
      await expect(page.locator('[data-score]')).toBeVisible()
      await page.goBack()
      await expect(current).toHaveCount(0)
    }
    expect(await page.evaluate(() => localStorage.getItem('worlens.courses.1'))).toBeNull()
  })

  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [1440, 920],
  ]) {
    test.describe(`${lang} ${width}px`, () => {
      const touch = width < 940
      test.use({ viewport: { width, height }, hasTouch: touch })

      test('guided paths open any lesson and restore that step on Back', async ({ page }) => {
        await page.goto(`/feed/?lang=${lang}#courses`)
        const catalog = page.locator('[data-academy]')
        const search = catalog.getByRole('searchbox')
        const summary = catalog.locator('summary')
        await expect(search).toBeVisible()
        await expect(summary).toHaveText(
          ['Guided paths · Intermediate / Advanced', 'Jalur belajar · Menengah / Lanjutan'][locale],
        )
        await expect(catalog.locator('details[open]')).toHaveCount(0)
        await expect(catalog.locator('[data-course-tile="foundations"] b')).toBeInViewport({
          ratio: 1,
        })
        if (touch) await summary.tap()
        else {
          await search.press('Tab')
          await expect(summary).toBeFocused()
          await page.keyboard.press('Enter')
        }
        await expect(catalog.locator('details[open]')).toBeVisible()
        await page.evaluate(() => document.fonts.ready)
        for (const path of paths) {
          const track = catalog.getByRole('article', { name: path.heading[locale] })
          const links = track.locator('ol a')
          await expect(links).toHaveCount(path.lessons.length)
          for (const [i, key] of path.lessons.entries()) {
            const { course, lesson } = findLesson(key)!
            const link = links.nth(i)
            await expect(link).toHaveAttribute('href', `#lesson=${key}`)
            await expect(link).toContainText(course.title[locale])
            await expect(link).toContainText(lesson.title[locale])
            if (touch) await link.tap()
            else {
              await page.keyboard.press('Tab')
              await expect(link).toBeFocused()
              await page.keyboard.press('Enter')
            }
            await expect(catalog.locator('h1')).toHaveText(lesson.title[locale])
            await page.goBack()
            await checkReturn(link)
            await expect(links.first()).toHaveAttribute('aria-current', 'step')
          }
        }
        expect(
          await catalog.evaluate((panel) =>
            [
              document.documentElement,
              panel,
              ...panel.querySelectorAll('details, article, ol, a, summary'),
            ]
              .filter((el) => el.scrollWidth > el.clientWidth + 1)
              .map((el) => el.tagName),
          ),
        ).toEqual([])
        for (const control of await catalog.locator('summary, details a').all()) {
          const box = await control.boundingBox()
          expect(box!.width).toBeGreaterThanOrEqual(44)
          expect(box!.height).toBeGreaterThanOrEqual(44)
        }
        await search.fill('nickel')
        await expect(summary).toBeHidden()
        await search.press('Tab')
        await expect(catalog.locator('[data-course-tile]:focus')).toBeVisible()
        await search.clear()
        await expect(summary).toBeVisible()
      })
    })
  }
}
