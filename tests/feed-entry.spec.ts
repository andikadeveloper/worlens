import { test, expect, type Locator } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { cards } from '../packages/atlas/src/feed-catalog.ts'
import { emptyProfile } from '../packages/atlas/src/feed-profile.ts'

test('learning home leads to a skippable survey, offline, without changing #home or country links', async ({
  page,
  context,
}) => {
  const res = await page.goto('/feed/')
  expect(res?.status()).toBe(200)
  const skip = page.locator('#stream [data-skip]')
  await page.locator('[data-open-stories]').click()
  await expect(skip).toBeVisible()
  await context.setOffline(true)
  const file = pathToFileURL('out/feed/index.html').href
  await page.goto(file)
  await page.locator('[data-open-stories]').click()
  await skip.click()
  await expect(page.locator('[data-card]')).toBeVisible()
  await page.goto(file + '#home')
  await expect(page.locator('#leaders')).toBeVisible()
  await page.goto(file + '#topic=nickel&year=2025&country=IDN')
  await expect(page.locator('#takeaway')).toBeVisible()
})

test('an upward phone gesture advances one story; reverse returns to the same one', async ({
  browser,
}) => {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  await p.goto('/explore/?lang=en#feed')
  await p.locator('[data-skip]').tap()
  const card = p.locator('[data-card]')
  await expect(card).toBeVisible({ timeout: 2200 })
  const first = await card.getAttribute('data-card')
  expect(first).toBeTruthy()
  const cdp = await p.context().newCDPSession(p)
  async function swipe(y: number, dy: number) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 160, y }] })
    for (let i = 1; i <= 5; i++)
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: 160, y: y + dy * i }],
      })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  }
  await swipe(440, -30)
  await expect(card).not.toHaveAttribute('data-card', first ?? '')
  await expect(card).toHaveAttribute('data-position', '1')
  await swipe(300, 30)
  await expect(card).toHaveAttribute('data-card', first ?? '')
  await p.close()
})

for (const lang of ['en', 'id']) {
  test(`landscape shows the prompt and choices together (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 })
    await page.goto(`/feed/?lang=${lang}#read=field-copper-idn-aus-2025`)
    const card = page.locator('[data-card]')
    await expect(card.locator('[data-pick]')).toHaveCount(2)
    await page.evaluate(() => document.fonts.ready)
    const bounds = await card.evaluate((el) => {
      const top = document.querySelector('.feedTabs')!.getBoundingClientRect().bottom
      const bottom = document.querySelector('#streamPaths')!.getBoundingClientRect().top
      return Array.from(el.querySelectorAll('h1,.feedMeta,[data-pick],.feedTools button'))
        .filter((node) => {
          const b = node.getBoundingClientRect()
          return (
            b.top < top ||
            b.bottom > bottom ||
            !node.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2))
          )
        })
        .map((node) => node.tagName)
    })
    expect(bounds).toEqual([])
  })
}

for (const lang of ['en', 'id']) {
  test(`active Discover prioritizes search feedback (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto(`/feed/?lang=${lang}#browse`)
    const ui = page.locator('#stream'),
      input = ui.locator('[data-search-stories]'),
      results = ui.locator('[data-results]')
    await input.fill('zzxqwnomatch')
    await expect(results).toContainText(lang === 'en' ? 'No matches' : 'Tidak ada hasil')
    const aboveDock = async () => {
      const box = await results.boundingBox(),
        dock = await page.locator('#streamPaths').boundingBox()
      expect(box!.y + box!.height).toBeLessThanOrEqual(dock!.y)
    }
    await aboveDock()
    await expect(ui.getByRole('status')).toContainText(
      lang === 'en' ? 'No matches' : 'Tidak ada hasil',
    )
    await page.setViewportSize({ width: 844, height: 390 })
    await aboveDock()
    await input.fill('IDN')
    const first = results.locator('a').first()
    await expect(first).toHaveAttribute('href', /country=IDN/)
    const b = await first.boundingBox()
    expect(b!.y + b!.height).toBeLessThanOrEqual(
      (await page.locator('#streamPaths').boundingBox())!.y,
    )
    await expect(ui.getByRole('status')).toContainText(lang === 'en' ? 'Places: 1' : 'Wilayah: 1', {
      timeout: 1500,
    })
    await expect(input).toBeFocused()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await expect(first).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/country=IDN/)
    await page.goBack()
    await expect(first).toBeFocused()
    await expect(input).toHaveValue('IDN')
    await input.fill('')
    await input.press('Tab')
    await expect(ui.locator('[data-browse-filter]')).toBeFocused()
    for (const href of ['#courses', '#course=foundations', '#learn']) {
      await page.keyboard.press('Tab')
      await expect(ui.locator(`a[href="${href}"]`)).toBeFocused()
    }
  })
}

for (const lang of ['en', 'id']) {
  test(`country verdicts leave yes/no evidence to the original question (${lang})`, async ({
    page,
  }) => {
    const locale = lang === 'en' ? 0 : 1
    const card = page.locator('[data-card]')
    const pick = card.locator('[data-pick="1"]')
    const map = card.locator('canvas')
    const outcome = card.locator('[data-outcome]')
    for (const [id, verdict] of [
      ['philippines-nickel', ['Not quite.', 'Belum tepat.'][locale]],
      ['new-zealand-renewables', ['Right.', 'Benar.'][locale]],
    ]) {
      const source = cards.find((c) => c.id === id)!
      const text = source.insight[locale]
      const body = text.replace(/^(Yes|No|Ya|Tidak)\. /, '')
      expect(body).not.toBe(text)
      for (const revealFirst of [true, false]) {
        await page.goto(`/feed/?lang=${lang}&revealFirst=${revealFirst}#practice=${id}`)
        if (!revealFirst) {
          await pick.click()
          await expect(outcome).toHaveText(`${verdict} ${body}`)
          await expect(map).toHaveAccessibleName(new RegExp(`${verdict} .*Home`))
          expect(await map.getAttribute('aria-label')).toContain(body)
        }
        await card.locator('[data-reveal]').click()
        const insight = card.locator('[data-insight]')
        await expect(insight).toBeFocused()
        if (revealFirst) await pick.click()
        await expect(insight).toHaveAccessibleName(source.title[locale])
        await expect(insight).toHaveText(text)
        await expect(map).toHaveAccessibleName(new RegExp(`${await pick.innerText()} · ${verdict}`))
        expect.soft(await outcome.innerText()).toBe(verdict)
        expect.soft(await map.getAttribute('aria-label')).not.toContain(body)
      }
    }
  })

  test(`explain the answer once in either reveal order (${lang})`, async ({ page }) => {
    const card = page.locator('[data-card]'),
      map = card.locator('canvas'),
      result = card.locator('[data-outcome]'),
      insight = card.locator('[data-insight]')
    const instructions =
      lang === 'en'
        ? 'Drag horizontally or use left and right arrows to rotate. Home resets.'
        : 'Geser mendatar atau gunakan panah kiri dan kanan untuk memutar. Home mengatur ulang.'
    // Wait for the selected map frame, not the initial places-only label.
    const checkMap = async (choice: string) => {
      const verdict = await result.textContent()
      await expect
        .soft(map)
        .toHaveAccessibleName(`Indonesia · Australia · ${choice} · ${verdict} · ${instructions}`, {
          timeout: 1500,
        })
    }
    for (const first of [true, false]) {
      await page.goto(`/feed/?lang=${lang}&first=${first}#practice=field-copper-idn-aus-2025`)
      if (first) {
        await card.locator('[data-pick="0"]').click()
        await expect(result).toContainText('710')
        await expect(map).toHaveAccessibleName(/Indonesia · Australia · Indonesia .*710/)
      }
      await card.locator('[data-reveal]').click()
      await expect(insight).toBeFocused()
      await expect(insight).toContainText('730')
      if (!first) await card.locator('[data-pick="0"]').click()
      await expect(result).toHaveText(lang === 'en' ? 'Not quite.' : 'Belum tepat.', {
        timeout: 1500,
      })
      await checkMap('Indonesia')
      await card.locator('[data-pick="1"]').click()
      await expect(result).toHaveText(lang === 'en' ? 'Right.' : 'Benar.')
      await checkMap('Australia')
      await expect(insight).toContainText('710')
      await expect(card.locator('.feedSource')).toBeVisible()
    }
    await page.goto(`/feed/?lang=${lang}#read=hormuz-week`)
    await card.locator('[data-reveal]').click()
    await card.locator('[data-pick="2"]').click()
    await expect(result).toContainText(/146[.,]3/)
    await expect(map).toHaveAccessibleName(lang === 'en' ? /7 days · 146\.3/ : /7 hari · 146,3/)
    await expect(insight).toBeVisible()

    // When the whole result is the evidence, the map already names the choice.
    await page.goto(`/feed/?lang=${lang}#read=pakistan-border`)
    await card.locator('[data-reveal]').click()
    await card.locator('[data-pick="2"]').click()
    const choice = lang === 'en' ? 'Scope' : 'Cakupan'
    await expect(result).toHaveText(lang === 'en' ? 'Selected: Scope' : 'Pilihan: Cakupan')
    await expect(map).toHaveAccessibleName(`Pakistan · ${choice} · ${instructions}`, {
      timeout: 1500,
    })
  })
}

test.describe('Follow on a phone', () => {
  test.use({ hasTouch: true })
  for (const lang of ['en', 'id']) {
    test(`first follow opens an eligible story without saving (${lang})`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 568 })
      await page.goto(`/feed/?lang=${lang}#following`)
      const ui = page.locator('#stream'),
        topic = ui.getByRole('button', {
          name: lang === 'en' ? 'Follow Energy' : 'Ikuti Energi',
          exact: true,
        })
      await expect(ui.locator('h1')).toBeVisible()
      await expect(topic).toBeVisible({ timeout: 1500 })
      await topic.press('Enter')
      const card = ui.locator('[data-card]')
      await expect(card.locator('h1')).toBeFocused()
      const id = await card.getAttribute('data-card')
      expect(cards.find((c) => c.id === id)?.topics).toContain('energy')
      await expect(page).toHaveURL(/#following$/)
      await page.locator('#stream-you').tap()
      await ui.locator('[data-unfollow="energy"]').tap()
      await page.goBack()
      await expect(topic).toBeVisible()
      expect(await page.evaluate(() => localStorage.getItem('worlens.feed.copy.1'))).toBeNull()
    })
  }
})

function focusPosition(ui: Locator) {
  return ui.evaluate((panel) => {
    const target = document.activeElement!
    const row = target.getBoundingClientRect()
    const top = panel.querySelector('.feedTabs')!.getBoundingClientRect().bottom
    const bottom = panel.getBoundingClientRect().bottom
    return {
      y: panel.scrollTop,
      inside: row.top >= top - 1 && row.bottom <= bottom + 1,
      hit: target.contains(
        document.elementFromPoint(row.x + row.width / 2, row.y + row.height / 2),
      ),
    }
  })
}

for (const lang of ['en', 'id']) {
  for (const [selector, height] of [
    ['[data-choice]', 220],
    ['[href="#browse"]', 220],
    ['[href="#you"]', 220],
    // The question still fits below the tabs, but not centered in the entire panel.
    ['[data-choice]', 180],
  ] as const) {
    test(`Forward from empty Following replaces a visible ${selector} (${height}px, ${lang})`, async ({
      page,
    }) => {
      const id = 'mongolia-density'
      await page.setViewportSize({ width: 1440, height: 920 })
      await page.goto(`/feed/?lang=${lang}#read=${id}`)
      const ui = page.locator('#stream')
      const card = ui.locator('[data-card]')
      await ui.locator('.feedTabs a[href="#following"]').click()
      const control = ui.locator(`.feedFinish ${selector}`).first()
      await control.focus()
      expect(await focusPosition(ui)).toMatchObject({ inside: true, hit: true })
      await page.goBack()
      await expect(card).toHaveAttribute('data-card', id)
      await card.locator('[data-feedback]').click()
      await ui.locator('[data-follow="MNG"]').click()
      await ui.locator('[data-dismiss]').click()
      await expect(ui.locator('dialog')).toHaveCount(0)
      await page.setViewportSize({ width: 320, height })
      await page.goForward()
      await expect(page).toHaveURL(/#following$/)
      await expect(card).toHaveAttribute('data-card', id)
      await expect(card.locator('h1')).toBeFocused({ timeout: 1500 })
      expect(await focusPosition(ui)).toMatchObject({ inside: true, hit: true })
    })
  }

  test(`Back to empty Following after hiding the last story for a starter (${lang})`, async ({
    page,
  }) => {
    const id = 'hormuz-week'
    const hidden = cards.filter((c) => c.topics.includes('energy') && c.id !== id).map((c) => c.id)
    await page.addInitScript(
      (profile) => {
        localStorage.setItem('worlens.feed.copy.1', JSON.stringify(profile))
      },
      { ...emptyProfile(), hidden },
    )
    await page.setViewportSize({ width: 320, height: 220 })
    await page.goto(`/feed/?lang=${lang}#following`)
    const ui = page.locator('#stream')
    const starter = ui.locator('.feedFinish [data-choice="energy"]')
    await starter.focus()
    await starter.evaluate((el) => el.scrollIntoView({ block: 'center' }))
    expect(await focusPosition(ui)).toMatchObject({ inside: true, hit: true })
    await page.evaluate((id) => (location.hash = '#read=' + id), id)
    await ui.locator('[data-feedback]').click()
    await ui.locator('[data-response="hide"]').click()
    await expect(page).toHaveURL(/#feed$/)
    await page.goBack()
    await expect(ui.locator('[data-card]')).toHaveAttribute('data-card', id)
    await page.goBack()
    await expect(ui.locator('.feedFinish h1')).toBeFocused()
    await expect(starter).toHaveCount(0)
    expect(await focusPosition(ui)).toMatchObject({ inside: true, hit: true })
  })

  test(`one match offers Discover without changing Following (${lang})`, async ({ page }) => {
    await page.goto(`/feed/?lang=${lang}#read=mongolia-density`)
    const card = page.locator('[data-card]')
    await card.locator('[data-feedback]').click()
    await page.locator('[data-follow="MNG"]').click()
    await page.locator('[data-dismiss]').click()
    await page.locator('.feedTabs a[href="#following"]').click()
    await expect(card).toHaveAttribute('data-card', 'mongolia-density')
    const more = card.locator('a[href="#browse"]')
    await expect(more).toBeVisible({ timeout: 1500 })
    await more.press('Enter')
    await expect(page.locator('[data-search-stories]')).toBeVisible()
    await page.goBack()
    await expect(more).toBeFocused()
    await card.locator('[data-feedback]').click()
    await page.locator('[data-follow="KAZ"]').click()
    await page.locator('[data-dismiss]').click()
    await expect(more).toHaveCount(0)
    await expect(card).toHaveAttribute('data-card', 'mongolia-density')
  })

  for (const change of ['unchanged', 'expanded', 'expanded after scrolling away']) {
    test(`Back to a single Following match: ${change} (${lang})`, async ({ page }) => {
      const id = 'mongolia-density'
      await page.setViewportSize({ width: 320, height: 220 })
      await page.goto(`/feed/?lang=${lang}#read=${id}`)
      const ui = page.locator('#stream'),
        card = ui.locator('[data-card]'),
        more = card.locator('[data-only-match]'),
        search = ui.locator('[data-search-stories]')
      const follow = async (country: string) => {
        await card.locator('[data-feedback]').click()
        await ui.locator(`[data-follow="${country}"]`).click()
        await ui.locator('[data-dismiss]').click()
        await expect(ui.locator('dialog')).toHaveCount(0)
      }
      const position = () => focusPosition(ui)
      await follow('MNG')
      await ui.locator('.feedTabs a[href="#following"]').click()
      await expect(card).toHaveAttribute('data-card', id)
      await card.locator('[data-reveal]').click()
      await expect(card.locator('[data-insight]')).toBeFocused()
      await more.focus()
      await ui.evaluate((el) => (el.scrollTop = el.scrollHeight))
      await expect(more).toBeFocused()
      const before = await position()
      expect(before).toMatchObject({ inside: true, hit: true })
      const away = change === 'expanded after scrolling away'
      if (away) {
        await ui.evaluate((el) => (el.scrollTop = 0))
        await expect(more).not.toBeInViewport()
      }
      await page.keyboard.press('Enter')
      await search.fill('MNG')
      await ui.locator(`[data-results] a[href="#read=${id}"]`).press('Enter')
      await expect(card).toHaveAttribute('data-card', id)
      const unchanged = change === 'unchanged'
      if (!unchanged) await follow('KAZ')
      await page.goBack()
      await expect(search).toHaveValue('MNG')
      await page.goBack()
      await expect(card).toHaveAttribute('data-card', id)
      await expect(card.locator('[data-insight]')).toBeVisible()
      await expect(more).toHaveCount(unchanged ? 1 : 0)
      await expect(unchanged ? more : card.locator('h1')).toBeFocused()
      const after = await position()
      if (away) expect(after.y).toBe(0)
      else expect(after).toMatchObject({ inside: true, hit: true })
      if (unchanged) expect(after.y).toBe(before.y)
    })
  }
}

test('Back distinguishes the profile icon from the empty Following link', async ({ page }) => {
  await page.goto('/feed/?lang=en#following')
  const link = page.locator('.feedFinish a[href="#you"]')
  await link.click()
  await expect(page.locator('[data-preferences]')).toBeVisible()
  await page.goBack()
  await expect(link).toBeFocused({ timeout: 1500 })
  await page.locator('#stream-you').click()
  await expect(page.locator('[data-preferences]')).toBeVisible()
  await page.goBack()
  await expect(page.locator('#stream-you')).toBeFocused()
})
