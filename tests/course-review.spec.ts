import { expect, test, type Locator } from '@playwright/test'

function luminance(rgb: string) {
  expect(rgb).toMatch(/^rgb\(\d+, \d+, \d+\)$/)
  const [r, g, b] = rgb.match(/\d+/g)!.map((value) => {
    const c = Number(value) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

async function checkHover(button: Locator) {
  await button.hover()
  const { color, backgroundColor, hovered } = await button.evaluate((node) => {
    const { color, backgroundColor } = getComputedStyle(node)
    return { color, backgroundColor, hovered: node.matches(':hover') }
  })
  expect(hovered).toBe(true)
  const text = luminance(color)
  const fill = luminance(backgroundColor)
  const contrast = (Math.max(text, fill) + 0.05) / (Math.min(text, fill) + 0.05)
  expect.soft(contrast, await button.innerText()).toBeGreaterThanOrEqual(4.5)
}

for (const lang of ['en', 'id']) {
  test(`filled Practice buttons retain text contrast on hover (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 920 })
    await page.clock.setFixedTime(new Date('2027-01-23T12:00:00Z'))
    await page.goto(`/feed/?lang=${lang}#lesson=china.coal`)
    await page.locator('[data-question] button').first().click()
    await page.locator('#stream-browse').click()
    await page.locator('#stream a[href="#practice"]').click()
    const flip = page.locator('[data-flip-card]')
    await checkHover(flip)
    await flip.click()
    await checkHover(page.locator('[data-card-known]'))
    await page.locator('[data-daily-option]').last().click()
    await checkHover(page.locator('[data-daily-option].right'))
    await checkHover(page.locator('[data-daily-next]'))
  })

  test(`daily quiz offers the current lesson’s evidence before answering (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.clock.setFixedTime(new Date('2027-01-23T12:00:00Z'))
    await page.goto(`/feed/?lang=${lang}#practice`)
    const quiz = page.locator('[data-course-daily]')
    const reading = quiz.locator('summary')
    const options = quiz.locator('[data-daily-option]')
    const feedback = quiz.locator('[data-daily-explanation]')
    await expect(quiz.locator('[data-daily-question]')).toContainText('46%')
    await expect(options.first()).toBeEnabled()
    await expect(reading).toHaveText(lang === 'en' ? 'Read the context' : 'Baca konteks soal')
    const coal = quiz.getByText(lang === 'en' ? 'In 2023 Indonesia' : 'Pada 2023 Indonesia')
    await expect(coal).toBeHidden()
    await reading.press('Enter')
    await expect(coal).toBeVisible()
    await expect(coal).toContainText(
      lang === 'en'
        ? 'Indonesia’s share of Chinese coal imports fell to 46%'
        : 'pangsa Indonesia dalam impor batu bara Tiongkok turun menjadi 46%',
    )
    await expect(quiz.getByText(/US EIA · China/)).toBeVisible()
    await expect(feedback).toHaveCount(0)
    await page.keyboard.press('Tab')
    await expect(options.first()).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(feedback).toBeFocused()
    await expect(feedback.locator('strong')).toHaveText(lang === 'en' ? 'Correct' : 'Benar')
    await quiz.locator('[data-daily-next]').press('Enter')
    await page.keyboard.press('Tab')
    await expect(reading).toBeFocused()
    const rail = quiz.getByText(lang === 'en' ? 'Imagine crates of fruit' : 'Bayangkan peti buah')
    await expect(rail).toBeHidden()
    await page.keyboard.press('Space')
    await expect(rail).toBeVisible()
    await expect(coal).toHaveCount(0)
    await expect(feedback).toHaveCount(0)
    await expect(options.first()).toBeEnabled()
  })
}
