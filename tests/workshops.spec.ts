import { expect, test } from '@playwright/test'
for (const lang of ['en', 'id']) {
  test(`${lang}: move from an introductory reading to the intermediate and advanced units`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto(`/feed/?lang=${lang}#course=ww1`)
    const syllabus = page.locator('[data-syllabus]')
    await expect(syllabus.locator('h3')).toHaveCount(4, { timeout: 2500 })
    await expect(syllabus.locator('h3').nth(2)).toContainText(
      lang === 'en' ? 'Intermediate' : 'Menengah',
    )
    await expect(syllabus.locator('h3').last()).toContainText(
      lang === 'en' ? 'Advanced' : 'Lanjutan',
    )
    await expect(syllabus.locator('a')).toHaveCount(12)
    await syllabus.locator('a').nth(2).press('Enter')
    await expect(page).toHaveURL(/#lesson=ww1.armistice$/)
    await page.locator('[data-next-lesson]').press('Enter')
    await expect(page.locator('[data-question]')).toHaveCount(3)
    const activity = page.locator('[data-activity]')
    await activity.press('Enter')
    await expect(page).toHaveURL(/#lesson=ww1.july$/)
    await page.goBack()
    await expect(activity).toBeFocused()
    for (const q of await page.locator('[data-question]').all())
      await q.locator('button').first().press('Enter')
    await expect(page.locator('[data-score]')).toContainText('/3')
    await page.locator('.courseRead .courseBack').click()
    await expect(syllabus.locator('a').nth(3)).toContainText('✓')
    await syllabus.locator('a').last().click()
    await expect(page.locator('[data-next-lesson]')).toHaveAttribute('href', '#course=ww1')
    expect(await page.evaluate(() => localStorage.getItem('worlens.courses.1'))).toBeNull()
  })
}
