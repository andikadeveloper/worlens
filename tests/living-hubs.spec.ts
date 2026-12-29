import { openSection } from './open-section.ts'
import { test, expect } from '@playwright/test'

for (const lang of ['en', 'id']) {
  test(`${lang}: illustrated story highlights Indonesia and opens its nickel lesson`, async ({
    page,
  }) => {
    await page.goto('/explore/?lang=' + lang + '#learn')
    const hero = page.locator('#featured')
    await expect(hero).toBeVisible()
    await expect(hero.locator('svg[aria-hidden=true] text')).toHaveText('Indonesia', {
      timeout: 1000,
    })
    await hero.press('Enter')
    await expect(page.locator('#storyPanel')).toContainText(lang === 'en' ? 'nickel' : 'nikel')
  })

  test(`${lang}: the daily trail marks the finish only after the day's scored round`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.clock.setFixedTime(new Date('2026-12-26T14:00:00Z'))
    await page.goto('/explore/?lang=' + lang + '#play')
    const daily = page.locator('#playDaily')
    await expect(daily).toBeVisible()
    const trail = page.locator('.playLead svg[aria-hidden=true] .waypoint')
    await expect(trail).toHaveCount(3, { timeout: 1000 })
    await expect(page.locator('.playLead .summitCheck')).toHaveCount(0)
    await daily.press('Enter')
    for (const id of ['UGA', 'THA', 'MDG']) {
      await page.press(`[data-answer=${id}]`, 'Enter')
      await page.press('#playNext', 'Enter')
    }
    await expect(page.locator('#playResult')).toHaveText('3 / 3 · +25 XP')
    await page.keyboard.press('Escape')
    await expect(daily).toBeFocused()
    await expect(page.locator('.playLead .summitCheck')).toBeVisible()
    await expect(page.locator('.playLead h2')).toHaveText(
      lang === 'en' ? 'Daily challenge complete' : 'Tantangan harian selesai',
    )
  })

  test(`${lang}: collect a profile stamp and reopen it from the passport cover`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto('/explore/?lang=' + lang + '#my-world')
    const passport = page.locator('#passport')
    await expect(passport).toBeVisible()
    const choose = passport.getByRole('button', {
      name: lang === 'en' ? /Choose a country/ : /Pilih negara/,
    })
    await expect(choose).toBeVisible({ timeout: 1000 })
    const directory = (await page.locator('#directory').boundingBox())!
    const navigation = (await page.locator('#streamPaths').boundingBox())!
    expect(directory.y + directory.height + 8).toBeLessThanOrEqual(navigation.y)
    await choose.press('Enter')
    await expect(page.locator('#query')).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(choose).toBeFocused()
    await choose.press('Enter')
    await page.fill('#query', 'IDN')
    await page.keyboard.press('Enter')
    await page.press('#stampPlace', 'Enter')
    const notice = page.locator('#stampReceipt')
    await expect(notice).toBeFocused()
    await expect(notice).toContainText('Indonesia')
    await openSection(page, 'my-world', true)
    await expect(passport.locator('summary')).toContainText(
      lang === 'en' ? '1 of 239 places' : '1 dari 239 wilayah',
    )
    await passport.locator('summary').press('Enter')
    const stamp = passport.getByRole('button', { name: /Indonesia/ })
    await expect(stamp.locator('svg[aria-hidden=true] path')).toHaveAttribute('d', /^M/)
    await expect(stamp).toContainText('IDN')
    await stamp.press('Enter')
    await expect(page).toHaveURL(/country=IDN.*profile=1/)
    await expect(page.locator('#stampPlace')).toBeDisabled()
    await expect(page.locator('#stampPlace')).toHaveCSS('opacity', '1', { timeout: 1000 })
    expect(await page.evaluate(() => localStorage.getItem('worlens.study.1'))).toBeNull()
  })

  test(`${lang}: a first map or outline win celebrates the new badge and stamp once, not on replay`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.clock.setFixedTime(new Date('2026-12-26T14:00:00Z'))
    await page.goto('/explore/?lang=' + lang + '#play')
    await page.press('#playDaily', 'Enter')
    const feedback = page.locator('#playFeedback[role=status]')
    await page.press('[data-answer=UGA]', 'Enter')
    await expect(feedback).toBeFocused()
    const award = feedback.locator('.achievement')
    await expect(award).toContainText(
      lang === 'en' ? 'Badge earned: Navigator' : 'Lencana diraih: Navigator',
      { timeout: 1000 },
    )
    await expect(award).toContainText(lang === 'en' ? 'New stamp: Uganda' : 'Stempel baru: Uganda')
    await expect(award.locator('svg[aria-hidden=true]')).toHaveCSS('animation-name', 'none')
    await expect(page.locator('#playNext')).toBeInViewport({ ratio: 1, timeout: 1000 })
    const badge = (await award.locator('svg').boundingBox())!
    expect(badge.width).toBeLessThanOrEqual(48)
    await page.press('#playNext', 'Enter')
    await page.press('[data-answer=THA]', 'Enter')
    await expect(award).toContainText(
      lang === 'en' ? 'Badge earned: Detective' : 'Lencana diraih: Detektif',
    )
    await page.press('#playNext', 'Enter')
    await page.locator('[data-answer]:not([data-answer=MDG])').first().press('Enter')
    await expect(feedback).toBeFocused()
    await expect(award).toHaveCount(0)
    await page.press('#playNext', 'Enter')
    await expect(page.locator('#playResult')).toBeFocused()
    await expect(page.locator('#playResult')).toHaveText('2 / 3 · +20 XP')
    await expect(page.locator('.roundReward .scored')).toHaveCount(2)
    await page.keyboard.press('Escape')
    await page.press('#playDaily', 'Enter')
    await page.press('[data-answer=UGA]', 'Enter')
    await expect(feedback).toBeFocused()
    await expect(award).toHaveCount(0)
    await page.keyboard.press('Escape')
    await openSection(page, 'my-world', true)
    await expect(page.locator('#studyBadges .earned svg')).toHaveCount(2)
    await expect(page.locator('#passport progress')).toHaveAttribute('value', '2')
    expect(await page.evaluate(() => localStorage.getItem('worlens.study.1'))).toBeNull()
  })

  test(`${lang}: finishing a path reveals its badge in the focused result, not on replay`, async ({
    page,
  }) => {
    await page.goto('/explore/?lang=' + lang + '#learn')
    await page.press('#study', 'Enter')
    await page.press('[data-interest=oil]', 'Enter')
    const result = page.locator('#studyResult[role=status]')
    for (const replay of [false, true]) {
      for (const id of ['BRA', 'SAU', 'NGA']) {
        await page.press(`[data-try=${id}]`, 'Enter')
        await expect(result).toBeFocused()
        const award = result.locator('.achievement')
        if (id === 'NGA' && !replay)
          await expect(award).toContainText(
            lang === 'en' ? 'Badge earned: Path finisher' : 'Lencana diraih: Penuntas jalur',
            { timeout: 1000 },
          )
        else await expect(award).toHaveCount(0)
        await page.press('#studyNext', 'Enter')
      }
    }
  })
  for (const game of ['mapChallenge', 'guessCountry'])
    test(`${lang}: ${game} announces a badge within the existing live answer`, async ({ page }) => {
      await page.goto('/explore/?lang=' + lang + '#play')
      await page.press('#' + game, 'Enter')
      const map = game === 'mapChallenge'
      if (map) await page.press('#studyRound summary', 'Enter')
      await page.press(map ? '[data-pin=IND]' : '[data-guess=AUS]', 'Enter')
      const notice = page.locator(map ? '#studyHit' : '#studyReveal')
      await expect(notice).toHaveAttribute('role', 'status')
      await expect(notice.locator('.achievement')).toContainText(
        map ? 'Navigator' : lang === 'en' ? 'Detective' : 'Detektif',
        { timeout: 1000 },
      )
      await expect(page.locator(map ? '#nextMap' : '#nextGuess')).toBeFocused()
    })
}
