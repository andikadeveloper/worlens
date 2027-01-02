import { expect, test, type Locator } from '@playwright/test'

function linkPosition(link: Locator) {
  return link.evaluate((node) => {
    const rect = node.getBoundingClientRect()
    return {
      focused: node === document.activeElement,
      scroll: node.closest('#stream')!.scrollTop,
      hit: node.contains(
        document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2),
      ),
    }
  })
}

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

test('automatic refresh waits until the unanswered Practice context closes', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-03-01T12:00:00Z'))
  await page.goto('/feed/?lang=en#practice')
  const canRefresh = () =>
    page.evaluate(() => dispatchEvent(new Event('worlens:before-update', { cancelable: true })))
  const reading = page.locator('[data-course-daily] summary')
  await reading.press('Enter')
  await expect(page.locator('[data-course-daily] details[open]')).toBeVisible()
  await expect(page.locator('[data-daily-option]').first()).toBeEnabled()
  expect(await canRefresh()).toBe(false)
  await reading.press('Enter')
  expect(await canRefresh()).toBe(true)
})

for (const lang of ['en', 'id']) {
  test(`Back restores Practice reading only on the same UTC day (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.clock.setFixedTime(new Date('2027-03-01T12:00:00Z'))
    await page.goto(`/feed/?lang=${lang}#practice`)
    const question = page.locator('[data-daily-question]')
    const context = page.locator('[data-course-daily] details')
    const scroll = () => page.locator('#stream').evaluate((el) => el.scrollTop)
    const persisted = () =>
      page.evaluate(() => ({
        url: location.href,
        state: history.state,
        local: { ...localStorage },
        session: { ...sessionStorage },
      }))
    await expect(question).toContainText('46%')
    const before = await persisted()
    await context.locator('summary').click()
    await context.locator('p').last().scrollIntoViewIfNeeded()
    const offset = await scroll()
    expect(offset).toBeGreaterThan(0)
    const home = page.locator('#stream-start')
    await home.click()
    await expect(page.locator('[data-dashboard]')).toBeVisible()
    await page.goBack()
    await expect(question).toContainText('46%')
    await expect(context).toHaveJSProperty('open', true)
    expect(await scroll()).toBe(offset)
    expect(await persisted()).toEqual(before)
    await home.click()
    await expect(page.locator('[data-dashboard]')).toBeVisible()
    await page.clock.setFixedTime(new Date('2027-03-02T12:00:00Z'))
    await page.goBack()
    await expect(question).toBeVisible()
    // The following workshop asks about the complement of the same share.
    await expect(question).toHaveText(
      lang === 'en'
        ? 'What does the 54% left after Indonesia’s 46% of Chinese coal imports in 2023 represent?'
        : 'Apa arti sisa 54% setelah pangsa Indonesia sebesar 46% dalam impor batu bara Tiongkok pada 2023?',
    )
    expect(await context.evaluate((el: HTMLDetailsElement) => el.open)).toBe(false)
    expect(await scroll()).toBe(0)
    expect(await persisted()).toEqual(before)
  })

  test(`Forward restores the summary only for the same Practice question (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.clock.setFixedTime(new Date('2027-03-01T12:00:00Z'))
    await page.goto(`/feed/?lang=${lang}#practice`)
    const question = page.locator('[data-daily-question]')
    const summary = page.locator('[data-course-daily] summary')
    const practice = page.locator('.learningShelf [href="#practice"]')
    await expect(question).toContainText('46%')
    await page.locator('#stream-browse').click()
    await practice.click()
    await summary.click()
    const scroll = () => page.locator('#stream').evaluate((el) => el.scrollTop)
    const offset = await scroll()
    expect(offset).toBeGreaterThan(0)
    await page.goBack()
    await expect(practice).toBeVisible()
    await page.goForward()
    await expect(summary).toBeFocused()
    await expect(page.locator('[data-course-daily] details[open]')).toBeVisible()
    expect(await scroll()).toBe(offset)
    await page.goBack()
    await expect(practice).toBeVisible()
    await page.goBack()
    await page.locator('[data-daily-option]').first().click()
    await page.locator('[data-daily-next]').click()
    const next = await question.innerText()
    expect(next).not.toContain('46%')
    await page.goForward()
    await expect(practice).toBeVisible()
    await page.goForward()
    await expect(question).toHaveText(next)
    expect(await page.locator('[data-course-daily] details[open]').count()).toBe(0)
    await expect(page.locator('#stream h1')).toBeFocused()
    expect(await scroll()).toBe(0)
  })

  for (const [day, origin, lesson] of [
    ['01-20', 'daily', 'foundations.geopolitics'],
    ['01-20', 'guidance', 'foundations.geopolitics'],
    ['03-01', 'daily', 'china.coal'],
  ]) {
    test(`Back restores the Practice ${origin} link when both links open ${lesson} (${lang})`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 320, height: 568 })
      await page.clock.setFixedTime(new Date(`2027-${day}T12:00:00Z`))
      await page.goto(`/feed/?lang=${lang}#practice`)
      await page.locator('[data-daily-option]').first().click()
      const daily = page.locator('[data-course-daily] a')
      const guidance = page.locator('[data-course-guidance] a')
      const href = `#lesson=${lesson}`
      await expect(daily).toHaveAttribute('href', href)
      await expect(guidance).toHaveAttribute('href', '#lesson=foundations.geopolitics')
      const link = origin === 'daily' ? daily : guidance
      await link.evaluate((a) => a.scrollIntoView({ block: 'center' }))
      await link.focus()
      const before = await linkPosition(link)
      if (origin === 'daily') expect(before.scroll).toBeGreaterThan(0)
      expect(before).toMatchObject({ focused: true, hit: true })
      await page.keyboard.press('Enter')
      await expect(page.locator('[data-mark-lesson]')).toBeVisible()
      if (lesson === 'china.coal') {
        await page.locator('[data-question] button').last().click()
        await expect(page.locator('[data-score]')).toContainText('0/1')
      }
      await page.goBack()
      await expect(guidance).toHaveAttribute('href', href)
      await expect(daily).toHaveAttribute('href', href)
      expect(await linkPosition(link)).toEqual(before)
    })
  }

  test(`Back restores the bottom Course overview link on the final lesson (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(`/feed/?lang=${lang}#course=foundations`)
    await page.locator('[data-syllabus] a').last().click()
    const overview = page.locator('[data-next-lesson]')
    await expect(overview).toHaveAttribute('href', '#course=foundations')
    await overview.scrollIntoViewIfNeeded()
    await overview.focus()
    const before = await linkPosition(overview)
    expect(before.scroll).toBeGreaterThan(0)
    expect(before.hit).toBe(true)
    await page.keyboard.press('Enter')
    await expect(page.locator('[data-syllabus]')).toBeVisible()
    await page.goBack()
    await expect(overview).toBeVisible()
    expect(await linkPosition(overview)).toEqual(before)
    await expect(overview).toBeFocused()
  })

  test(`filled Practice buttons retain text contrast on hover (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 920 })
    await page.clock.setFixedTime(new Date('2027-03-01T12:00:00Z'))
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
    await page.clock.setFixedTime(new Date('2027-03-01T12:00:00Z'))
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
