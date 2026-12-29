import { openSection } from './open-section.ts'
import { test, expect, type Page } from '@playwright/test'

async function openGames(page: Page, lang = 'en') {
  await page.goto('/explore/?lang=' + lang)
  await openSection(page, 'play')
  await expect(page.locator('#hub #playDaily')).toBeVisible()
  await expect(page.locator('#modal')).toBeHidden()
}

test('Play opens inline and refreshes the daily award on closing the round', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-26T14:00:00Z'))
  await openGames(page)
  await expect(
    page.locator('#hub :is(#studyProgress,#passport,#saveStudy,#resetStudy,#studyBadges)'),
  ).toHaveCount(0)
  await page.click('#playDaily')
  for (const id of ['UGA', 'THA', 'MDG']) {
    await page.click(`#modal [data-answer=${id}]`)
    await page.click('#playNext')
  }
  await expect(page.locator('#playResult')).toContainText('+25 XP')
  await page.keyboard.press('Escape')
  await expect(page.locator('#hub #playStats')).toHaveText('25 XP · Streak: 1')
  await expect(page.locator('#playDaily')).toContainText('Replay')
  expect(await page.evaluate(() => localStorage.getItem('worlens.study.1'))).toBeNull()
})

async function uniqueIds(page: Page) {
  const ids = await page.locator('[id]').evaluateAll((els) => els.map((el) => el.id))
  expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([])
}

for (const lang of ['en', 'id']) {
  test(`320px ${lang}: choose the game before difficulty, start explicitly and join by code`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await openGames(page, lang)
    const hub = page.locator('#hub')
    await expect(hub.locator('h1')).toHaveText(
      lang === 'en' ? 'Geography games' : 'Permainan geografi',
    )
    await expect(hub.locator('#playWorld')).toBeVisible()
    await expect(hub.locator('#playLevel')).toBeHidden()
    await hub.locator('#playWorld').press('Enter')
    await expect(hub.locator('#playWorld')).toHaveAttribute('aria-pressed', 'true')
    await expect(hub.locator('#playLevel')).toBeVisible()
    await hub.locator('[data-level="1"]').press('Enter')
    await expect(page.locator('#modal')).toBeHidden()
    await hub.locator('#startPractice').press('Enter')
    await expect(page.locator('#modal #playMap')).toBeVisible()
    const choices = page.locator('[data-answer]')
    await expect(choices).toHaveCount(3)
    const first = (await choices.first().boundingBox())!
    const last = (await choices.last().boundingBox())!
    expect(last.width).toBeGreaterThan(first.width * 2)
    await page.click('#playBack')
    await expect(page.locator('#modal')).toBeHidden()
    await page.click('#playWorld')
    await page.click('[data-level="2"]')
    await expect(hub.locator('#playRules')).toContainText(lang === 'en' ? '4 choices' : '4 pilihan')
    await page.click('#playShapes')
    await expect(hub.locator('#playWorld')).toHaveAttribute('aria-pressed', 'false')
    await expect(hub.locator('#playShapes')).toHaveAttribute('aria-pressed', 'true')
    await page.click('[data-level="3"]')
    await expect(hub.locator('#playRules')).toContainText(lang === 'en' ? '6 choices' : '6 pilihan')
    await page.click('#startPractice')
    await expect(page.locator('#playOutline')).toBeVisible()
    await expect(page.locator('[data-answer]')).toHaveCount(6)
    await page.click('#playShare summary')
    await uniqueIds(page)
    const code = await page.inputValue('#playCode')
    expect(code).toMatch(/^#challenge=1\.outline\.3\.\d{6}$/)
    await page.click('#playHint summary')
    const city = await page.locator('#playCity').innerText()
    await page.click('#playBack')
    await page.click('#playJoin summary')
    await page.fill('#playInput', code + '&score=3')
    await page.click('#playApply')
    await expect(page.locator('#playError')).toContainText(
      lang === 'en' ? 'Invalid' : 'tidak valid',
    )
    expect(
      await page.evaluate(() =>
        [document.documentElement, ...document.querySelectorAll('#hub, #hub *')].every(
          (el) => el.scrollWidth <= el.clientWidth + 1,
        ),
      ),
    ).toBe(true)
    await page.fill('#playInput', code)
    await page.click('#playApply')
    await expect(page.locator('#modal #playOutline')).toBeVisible()
    await expect(page.locator('#playCode')).toHaveValue(code)
    await expect(page.locator('#playCity')).toHaveText(city)
    await uniqueIds(page)
  })
}

test('Quiz, Guess the country and Map challenge use their original rounds', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  await openGames(page, 'id')
  await expect(page.locator('#hub #quiz')).toContainText('Kuis')
  await page.click('#quiz')
  await expect(page.locator('#modal [data-answer]')).toHaveCount(2)
  await uniqueIds(page)
  await page.locator('#modal [data-answer]').first().click()
  await expect(page.locator('#feedback')).not.toBeEmpty()
  await page.click('#close')
  await page.click('#guessCountry')
  await expect(page.locator('#modal #studyShape')).toBeVisible()
  await page.click('[data-guess=AUS]')
  await expect(page.locator('#studyReveal')).toContainText('✓')
  await page.click('#nextGuess')
  await expect(page.locator('[data-guess=BRA]')).toBeVisible()
  await page.click('#close')
  await page.click('#mapChallenge')
  await expect(page.locator('#modal')).toBeHidden()
  await expect(page.locator('#hub')).toBeHidden()
  await expect(page.locator('#globe')).toBeVisible()
  await expect(page.locator('#studyRound')).toHaveAttribute('data-round', '0')
  await page.click('#studyRound summary')
  await page.click('[data-pin=IND]')
  await page.click('#nextMap')
  await expect(page.locator('#studyRound')).toHaveAttribute('data-round', '1')
  expect(errors).toEqual([])
})
for (const lang of ['en', 'id']) {
  test(`${lang}: game previews, code recovery and feedback explain the round before the next question`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.clock.setFixedTime(new Date('2026-12-26T14:00:00Z'))
    await openGames(page, lang)
    const daily = page.locator('#playDaily')
    expect((await daily.boundingBox())!.y + (await daily.boundingBox())!.height).toBeLessThan(
      (await page.locator('#streamPaths').boundingBox())!.y,
    )
    for (const id of ['playWorld', 'playShapes'])
      await expect(page.locator(`#${id} svg path`).last()).toHaveAttribute('d', /^M/, {
        timeout: 1000,
      })
    await page.press('#playJoin summary', 'Enter')
    await page.fill('#playInput', 'partial')
    await page.press('#playApply', 'Enter')
    const code = page.locator('#playInput')
    await expect(code).toBeFocused()
    await expect(code).toHaveAttribute('aria-invalid', 'true')
    await expect(code).toHaveAccessibleDescription(lang === 'en' ? /Invalid/ : /tidak valid/)
    const error = (await page.locator('#playError').boundingBox())!
    const field = (await code.boundingBox())!
    expect(error.y).toBeGreaterThanOrEqual(field.y + field.height)
    expect(error.y + error.height).toBeLessThan((await page.locator('#playApply').boundingBox())!.y)
    await code.fill('')
    await expect(code).not.toHaveAttribute('aria-invalid', 'true')
    await daily.press('Enter')
    const progress = page.locator('.playQuestion progress')
    await expect(progress).toHaveAttribute('value', '1')
    await page.locator('[data-answer]:not([data-answer=UGA])').first().press('Enter')
    const feedback = page.locator('#playFeedback')
    await expect(feedback).toBeFocused()
    await expect(feedback).toContainText('Uganda')
    const answer = page.locator('[data-answer=UGA]')
    await expect(answer).toHaveText('✓ Uganda', { timeout: 1000 })
    await expect(answer).toHaveCSS('opacity', '1')
    expect(
      await answer.evaluate(
        (el) => getComputedStyle(el).color !== getComputedStyle(el).backgroundColor,
      ),
    ).toBe(true)
    await expect(feedback).toContainText(lang === 'en' ? 'Your pick' : 'Pilihanmu')
    await page.press('#playNext', 'Enter')
    await expect(progress).toHaveAttribute('value', '2')
    await page.press('[data-answer=THA]', 'Enter')
    await expect(feedback).toContainText(lang === 'en' ? 'Correct!' : 'Benar!')
    await page.press('#playNext', 'Enter')
    await page.press('[data-answer=MDG]', 'Enter')
    await page.press('#playNext', 'Enter')
    await expect(page.locator('#playResult')).toContainText('2 / 3 · +20 XP')
    await page.keyboard.press('Escape')
    await expect(page.locator('.playLead h2')).toHaveText(
      lang === 'en' ? 'Daily challenge complete' : 'Tantangan harian selesai',
    )
    await expect(daily).toBeFocused()
    await expect(page.locator('#playStats')).toContainText('20 XP')
  })
}
