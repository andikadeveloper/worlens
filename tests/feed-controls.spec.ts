import { test, expect, type Locator, type Page } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { cards } from '../packages/atlas/src/feed-catalog.ts'
import { emptyProfile, type Profile } from '../packages/atlas/src/feed-profile.ts'

const copyKey = 'worlens.feed.copy.1'
// Preserve the original four-card Indonesia pool for order and pass-boundary fixtures.
const otherIndonesia = cards
  .filter(
    (c) =>
      c.countries.includes('IDN') &&
      ![
        'indonesia-nickel',
        'indonesia-coal-exports',
        'indonesia-internet',
        'indonesia-power',
      ].includes(c.id),
  )
  .map((c) => c.id)
async function expectIndonesia(card: Locator) {
  await expect(card).toHaveCount(1)
  await expect
    .poll(async () => {
      const id = await card.getAttribute('data-card')
      return cards.find((c) => c.id === id)?.countries
    })
    .toContain('IDN')
}
async function seed(page: Page, profile: Profile) {
  await page.addInitScript(
    ([key, raw]) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, raw)
    },
    [copyKey, JSON.stringify(profile)],
  )
}

test('browser copies reject oversized saves without replacing a loadable snapshot', async ({
  page,
}) => {
  const ids = Array.from({ length: 256 }, (_, i) => String(i).padStart(96, 'x'))
  const profile = { ...emptyProfile(), hidden: ids, topics: ids, formats: ids.slice(0, 148) }
  profile.formats.push('z'.repeat(65535 - JSON.stringify(profile).length - 3))
  const raw = JSON.stringify(profile)
  expect(raw.length).toBe(65535)
  await seed(page, profile)
  await page.goto('/feed/?lang=en#read=indonesia-nickel')
  await page.locator('[data-save]').click()
  await page.locator('#streamPaths [href="#you"]').click()
  await expect(page.locator('[data-unhide]')).toContainText('256')
  await page.locator('[data-local-copy]').click()
  await expect(page.locator('[data-local-status]')).toContainText('Cannot save')
  expect((await page.evaluate((key) => localStorage.getItem(key), copyKey)) === raw).toBe(true)
  await page.evaluate((key) => localStorage.setItem(key, localStorage.getItem(key) + ' '), copyKey)
  await page.reload()
  await expect(page.locator('[data-preferences]')).toHaveText('Global mix')
})

test('full lists decline additions visibly and stay saveable', async ({ page }) => {
  const full = Array.from({ length: 256 }, (_, i) => `old-${i}`)
  await seed(page, { ...emptyProfile(), saved: full, following: full, hidden: full, topics: full })
  await page.goto('/feed/?lang=en#read=indonesia-nickel')
  const save = page.locator('[data-save]')
  await save.click()
  await expect(save).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('[data-notice]')).toContainText('256')
  await expect(page.locator('[data-notice]')).toBeInViewport({ ratio: 1 })
  await page.locator('[data-reveal]').click()
  await page.locator('[data-feedback]').click()
  const follow = page.locator('[data-follow="IDN"]')
  await follow.click()
  await expect(follow).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('#stream dialog [data-options] output')).toContainText('256')
  await page.locator('[data-response="hide"]').click()
  await expect(page.locator('#stream dialog .feedList output')).toContainText('256')
  await expect(page.locator('[data-card]')).toHaveAttribute('data-card', 'indonesia-nickel')
  await page.keyboard.press('Escape')
  await page.locator('#streamPaths [href="#you"]').click()
  await page.locator('[data-unfollow="old-0"]').click()
  await page.locator('#stream [href="#interests"]').click()
  const topic = page.locator('[data-choice="trade"]')
  await topic.click()
  await expect(topic).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('#stream output')).toContainText('256')
  await page.locator('[data-apply]').click()
  await page.locator('#streamPaths [href="#you"]').click()
  await page.locator('[data-local-copy]').click()
  await expect(page.locator('[data-local-status]')).toContainText('Copy saved')
  const saved = await page.evaluate((key) => localStorage.getItem(key), copyKey)
  expect(JSON.parse(saved ?? '{}').following).toEqual(full.slice(1))
})

async function removeUnavailable(button: Locator) {
  const box = await button.boundingBox()
  expect(box?.width).toBeGreaterThanOrEqual(44)
  expect(box?.height).toBeGreaterThanOrEqual(44)
  await button.press('Enter')
  await expect(button).toHaveCount(0)
}
const snapshot = (page: Page) => page.evaluate((key) => localStorage.getItem(key), copyKey)
const legacy = Array.from({ length: 256 }, (_, i) => `old-${i}`)
for (const lang of ['en', 'id']) {
  for (const mixed of [false, true]) {
    test(`remove unavailable saved stories only: ${mixed ? 'mixed' : 'all unavailable'} (${lang})`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 320, height: 568 })
      const kept = mixed ? ['hormuz-week', 'kenya-phones'] : []
      const profile = {
        ...emptyProfile(),
        saved: [...kept, ...legacy.slice(kept.length)],
        following: ['IDN'],
        topics: ['history', 'old-0'],
        hidden: ['kenya-phones'],
      }
      await seed(page, profile)
      await page.goto(`/feed/?lang=${lang}#read=indonesia-nickel`)
      const ui = page.locator('#stream')
      const save = ui.locator('[data-save]')
      await save.click()
      await expect(save).toHaveAttribute('aria-pressed', 'false')
      await page.locator('#stream-you').click()
      const saved = ui.locator('[data-bookmarks]')
      const remove = saved.locator('[data-remove-unavailable="saved"]')
      await expect(remove).toHaveAccessibleName(
        lang === 'en'
          ? /Remove unavailable saved stories/
          : /Hapus cerita tersimpan yang tidak tersedia/,
        { timeout: 1500 },
      )
      await expect(remove).toContainText(String(256 - kept.length))
      await expect(saved.locator('a')).toHaveCount(kept.length)
      await removeUnavailable(remove)
      const focus = mixed
        ? saved.locator('a').first()
        : ui.getByRole('heading', { name: lang === 'en' ? 'Saved stories' : 'Cerita tersimpan' })
      await expect(focus).toBeFocused()
      await expect(focus).toBeInViewport({ ratio: 1 })
      await page.goBack()
      await save.click()
      await expect(save).toHaveAttribute('aria-pressed', 'true')
      await page.goForward()
      await expect(saved.locator('a')).toHaveCount(kept.length + 1)
      await expect(remove).toHaveCount(0)
      expect(await snapshot(page)).toBe(JSON.stringify(profile))
      await ui.locator('[data-local-copy]').click()
      expect(JSON.parse((await snapshot(page)) ?? '{}')).toEqual({
        ...profile,
        saved: [...kept, 'indonesia-nickel'],
      })
    })
  }
}

for (const lang of ['en', 'id']) {
  test(`full unavailable interests can be replaced one list at a time (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    const countries = legacy.map(
      (_, i) => 'X' + String.fromCharCode(65 + Math.floor(i / 26), 65 + (i % 26)),
    )
    const profile = {
      ...emptyProfile(),
      topics: legacy,
      countries,
      regions: legacy,
      formats: legacy,
      saved: ['old-0'],
      level: 'advanced',
      following: ['IDN'],
      hidden: ['hormuz-week'],
    }
    await seed(page, profile)
    await page.goto(`/feed/?lang=${lang}#you`)
    const ui = page.locator('#stream')
    await expect(ui.locator('[data-preferences]')).toHaveText(
      lang === 'en'
        ? 'Advanced · Unavailable interests (1024)'
        : 'Mahir · Minat tidak tersedia (1024)',
    )
    await ui.locator('[href="#interests"]').click()
    for (const [key, id] of [
      ['topics', 'trade'],
      ['regions', 'middle-east'],
      ['countries', 'IDN'],
      ['formats', 'map'],
    ]) {
      if (key === 'countries') await ui.locator('[data-search-place]').fill('IDN')
      if (key === 'formats') await ui.locator('summary').click()
      const group = ui.locator(`[data-options="${key}"]`)
      const choice = group.locator(`[data-choice="${id}"]`)
      await choice.press('Enter')
      await expect(choice).toHaveAttribute('aria-pressed', 'false')
      await expect(group.locator('output')).toContainText('256')
      const remove = group.locator(`[data-remove-unavailable="${key}"]`)
      await expect(remove).toHaveAccessibleName(
        lang === 'en' ? /Remove unavailable .*256/ : /Hapus .*tidak tersedia.*256/,
        { timeout: 1500 },
      )
      await removeUnavailable(remove)
      await expect(group.locator('output')).toHaveCount(0)
      await expect(group.locator('[data-choice]:focus')).toBeInViewport({ ratio: 1 })
      await choice.press('Enter')
      await expect(choice).toHaveAttribute('aria-pressed', 'true')
    }
    await page.goBack()
    const copy = ui.locator('[data-local-copy]')
    await copy.click()
    expect(JSON.parse((await snapshot(page)) ?? '{}')).toEqual(profile)
    await page.goForward()
    await expect(ui.locator('[data-apply]')).toBeVisible()
    await expect(ui.locator('[data-remove-unavailable]')).toHaveCount(0)
    await ui.locator('[data-apply]').click()
    await page.goBack()
    expect(JSON.parse((await snapshot(page)) ?? '{}')).toEqual(profile)
    await copy.click()
    expect(JSON.parse((await snapshot(page)) ?? '{}')).toEqual({
      ...profile,
      topics: ['trade'],
      countries: ['IDN'],
      regions: ['middle-east'],
      formats: ['map'],
    })
  })

  test(`unavailable interests respect filters, cancel and earlier drafts (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    const profile = {
      ...emptyProfile(),
      topics: ['history', 'map', 'technology', 'security'],
      level: 'advanced',
      formats: ['history', 'trade'],
      countries: ['IDN', 'XXX'],
      regions: ['europe', 'history'],
      saved: ['old-0', 'hormuz-week'],
    }
    await seed(page, profile)
    await page.goto(`/feed/?lang=${lang}#interests`)
    const ui = page.locator('#stream')
    const remove = ui.locator('[data-remove-unavailable="countries"]')
    await expect(remove).toContainText('(1)', { timeout: 1500 })
    await page.evaluate(() => {
      location.hash = '#you'
    })
    const edit = ui.locator('[href="#interests"]')
    await edit.click()
    await remove.click()
    await ui.locator('[data-skip]').click()
    await page.goBack()
    await edit.click()
    const search = ui.locator('[data-search-place]')
    await search.fill('no match')
    await remove.press('Enter')
    await expect(search).toBeFocused()
    await expect(search).toHaveValue('no match')
    await ui.locator('[data-apply]').click()
    await page.goBack()
    await ui.locator('[data-local-copy]').click()
    const expected = { ...profile, countries: ['IDN'] }
    expect(JSON.parse((await snapshot(page)) ?? '{}')).toEqual(expected)
    await page.goBack()
    await expect(ui.locator('[data-apply]')).toBeVisible()
    await expect(remove).toHaveCount(0)
    await ui.locator('[data-apply]').click()
    await page.locator('#stream-you').click()
    await expect(ui.locator('[data-preferences]')).toContainText('(3)')
    // The preference summary shrinks when the remaining lists are cleaned.
    await edit.evaluate((el) => el.scrollIntoView({ block: 'start' }))
    await ui.evaluate((el) => el.scrollBy(0, -5))
    await expect(edit).toBeInViewport({ ratio: 1 })
    await edit.press('Enter')
    await ui.locator('summary').click()
    await ui.locator('[data-choice="technology"]').press('Enter')
    for (const key of ['regions', 'topics', 'formats']) {
      const button = ui.locator(`[data-remove-unavailable="${key}"]`)
      await expect(button).toContainText('(1)')
      await removeUnavailable(button)
    }
    await ui.locator('[data-apply]').click()
    await page.goBack()
    await expect(edit).toBeFocused()
    await expect(edit).toBeInViewport({ ratio: 1, timeout: 1500 })
    await ui.locator('[data-local-copy]').click()
    expect(JSON.parse((await snapshot(page)) ?? '{}')).toEqual({
      ...expected,
      topics: ['history', 'security'],
      regions: ['europe'],
      formats: ['history'],
    })
  })
}

async function focusedOffset(target: Locator) {
  await expect(target).toBeFocused()
  const position = await target.evaluate((el) => {
    const panel = el.closest('#stream')!
    const bounds = panel.getBoundingClientRect()
    const foot = panel.querySelector('.feedFoot')?.getBoundingClientRect()
    const row = el.getBoundingClientRect()
    const hit = document.elementFromPoint(row.x + row.width / 2, row.y + row.height / 2)
    return {
      y: panel.scrollTop,
      top: row.top - bounds.top,
      bottom: (foot?.top ?? bounds.bottom) - row.bottom,
      hit: el.contains(hit),
    }
  })
  expect(position.top).toBeGreaterThanOrEqual(-1)
  expect(position.bottom).toBeGreaterThanOrEqual(-1)
  expect(position.hit).toBe(true)
  return position.y
}

async function positionFeedback(feedback: Locator) {
  await feedback.focus()
  await feedback.evaluate((button) => {
    const panel = button.closest('#stream')!
    panel.scrollTop +=
      button.getBoundingClientRect().bottom - panel.getBoundingClientRect().bottom + 12
  })
  const position = () =>
    feedback.evaluate((button) => {
      const panel = button.closest('#stream')!
      const row = button.getBoundingClientRect()
      const top = panel.querySelector('.feedTabs')!.getBoundingClientRect().bottom
      const overflow = row.bottom - panel.getBoundingClientRect().bottom
      return {
        scroll: panel.scrollTop,
        overflow,
        visible: row.top >= top - 1 && overflow <= 1,
        hit: button.contains(
          document.elementFromPoint(row.x + row.width / 2, row.y + row.height / 2),
        ),
      }
    })
  const before = await position()
  expect(before).toMatchObject({ visible: true, hit: true })
  expect(before.scroll).toBeGreaterThan(0)
  return { before, position }
}

async function closeFeedback(page: Page, action: 'useful' | 'dismiss' | 'Escape') {
  const dialog = page.locator('dialog.feedFeedback')
  const pending = await dialog.evaluateHandle((el) => ({
    closed: new Promise<void>((resolve) =>
      el.addEventListener('close', () => resolve(), { once: true }),
    ),
  }))
  if (action === 'Escape') await page.keyboard.press('Escape')
  else
    await dialog
      .locator(action === 'dismiss' ? '[data-dismiss]' : '[data-response="useful"]')
      .press('Enter')
  await pending.evaluate(({ closed }) => closed)
  await pending.dispose()
  await expect(dialog).toHaveCount(0)
}

for (const lang of ['en', 'id']) {
  for (const action of ['focus', 'activate']) {
    test(`desktop menu restores collapse focus on Back and Forward: ${action} (${lang})`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 920 })
      await page.goto(`/feed/?lang=${lang}#browse`)
      const you = page.locator('#stream-you')
      const toggle = page.locator('#streamPaths [data-collapse]')
      const heading = page.locator('#stream h1')
      await you.press('Enter')
      await expect(heading).toHaveText(lang === 'en' ? 'You' : 'Kamu')
      await toggle.focus()
      if (action === 'activate') await page.keyboard.press('Enter')
      await expect(toggle).toHaveAttribute('aria-expanded', String(action === 'focus'))
      await expect(toggle).toBeFocused()
      await page.goBack()
      await expect(heading).toHaveText(lang === 'en' ? 'Learn' : 'Belajar')
      await expect(you).toBeFocused()
      await toggle.focus()
      await expect(toggle).toBeFocused()
      await page.goForward()
      await expect(heading).toHaveText(lang === 'en' ? 'You' : 'Kamu')
      await expect(toggle).toBeVisible()
      await expect(toggle).toHaveAttribute('aria-expanded', String(action === 'focus'))
      await expect(toggle).toBeFocused({ timeout: 1400 })
      if (action === 'activate') await page.keyboard.press('Space')
      await expect(toggle).toHaveAttribute('aria-expanded', 'true')
      await page.goBack()
      await expect(heading).toHaveText(lang === 'en' ? 'Learn' : 'Belajar')
      await expect(toggle).toBeVisible()
      await expect(toggle).toBeFocused({ timeout: 1400 })
      await page.setViewportSize({ width: 390, height: 844 })
      await page.goForward()
      await expect(heading).toHaveText(lang === 'en' ? 'You' : 'Kamu')
      await expect(toggle).toBeHidden()
      await expect(heading).toBeFocused()
    })
  }

  for (const focus of ['desktop', 'rail', 'summary', 'hidden toggle'] as const) {
    test(`Forward restores Related independently of focus: ${focus} (${lang})`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1024, height: 180 })
      await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
      await page.goto(`/feed/?lang=${lang}#browse`)
      const ui = page.locator('#stream')
      const search = ui.locator('[data-search-stories]')
      const link = ui.locator('[data-results] a[href="#read=indonesia-nickel"]')
      const choice = ui.locator('[data-pick="1"]')
      const related = ui.locator('[data-related]')
      const toggle = page.locator('#streamPaths [data-collapse]')
      const target = {
        desktop: toggle,
        rail: page.locator('#stream-you'),
        summary: related.locator('summary'),
        'hidden toggle': toggle,
      }[focus]
      const position = () =>
        ui.evaluate((el) => ({
          y: el.scrollTop,
          max: el.scrollHeight - el.clientHeight,
          entry: history.state.streamEntry,
        }))
      await search.fill('#read=indonesia-nickel')
      await link.press('Enter')
      await page.evaluate(() => document.fonts.ready)
      await choice.press('Enter')
      await ui.locator('[data-reveal]').press('Enter')
      await expect(ui.locator('[data-insight]')).toBeFocused()
      await expect(related).toHaveJSProperty('open', true)
      const href = await related.locator('a').getAttribute('href')
      expect(href).toMatch(/^#read=.+/)
      await ui.evaluate((el) => el.scrollTo(0, el.scrollHeight))
      await target.evaluate((el) => el.focus({ preventScroll: true }))
      await expect(target).toBeFocused()
      const before = await position()
      expect(before.entry).toBeTruthy()
      expect(before.y).toBeGreaterThan(0)
      expect(before.y).toBe(before.max)
      await page.goBack()
      await expect(search).toHaveValue('#read=indonesia-nickel')
      if (focus !== 'desktop') await page.setViewportSize({ width: 320, height: 568 })
      await page.goForward()
      await expect(ui.locator('[data-card]')).toHaveAttribute('data-card', 'indonesia-nickel')
      await expect(choice).toHaveAttribute('aria-pressed', 'true')
      await expect(ui.locator('[data-insight]')).toBeVisible()
      if (focus === 'hidden toggle') await expect(toggle).toBeHidden()
      await expect(focus === 'hidden toggle' ? ui.locator('h1') : target).toBeFocused()
      await expect(related.locator('a')).toHaveAttribute('href', href!)
      const after = await position()
      expect(after.entry).toBe(before.entry)
      expect(after.max).toBeGreaterThan(0)
      if (focus !== 'desktop') expect(after.max).toBeLessThan(before.y)
      expect(after.y).toBe(Math.min(before.y, after.max))
      await expect(related).toHaveJSProperty('open', true)

      if (focus !== 'hidden toggle') return
      // Opening the same story again is a new visit, not Forward.
      await page.goBack()
      await link.press('Enter')
      await expect(related).toHaveJSProperty('open', false)
      expect((await position()).entry).not.toBe(before.entry)
      expect((await position()).y).toBe(0)
      await related.locator('summary').press('Enter')
      await expect(related).toHaveJSProperty('open', true)
      await page.locator('#stream-you').press('Enter')
      await ui.locator('[data-reset-feed]').press('Enter')
      await page.goBack()
      await expect(choice).toHaveAttribute('aria-pressed', 'false')
      await expect(ui.locator('[data-insight]')).toHaveCount(0)
      await expect(ui.locator('h1')).toBeFocused()
      expect((await position()).y).toBe(0)
    })
  }

  test(`Forward keeps the public source focused without undoing a scroll away (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
    await page.goto(`/feed/?lang=${lang}#browse`)
    const ui = page.locator('#stream')
    const link = ui.locator('[data-results] a[href="#read=indonesia-nickel"]')
    await link.press('Enter')
    await ui.locator('[data-reveal]').press('Enter')
    const source = ui.locator('.feedSource')
    await source.focus()
    await ui.evaluate((el) => el.scrollTo(0, 24))
    await expect(source).toBeFocused()
    await expect(source).not.toBeInViewport()
    await page.goBack()
    await expect(link).toBeFocused()
    await page.goForward()
    await expect(source).toBeFocused()
    await expect(source).not.toBeInViewport()
    expect(await ui.evaluate((el) => el.scrollTop)).toBe(24)
  })

  test(`unfollowing in You keeps the adjacent action in reach (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    const profile = {
      ...emptyProfile(),
      saved: cards.slice(0, 5).map((card) => card.id),
      following: ['OMN', 'middle-east', 'KEN', 'IDN', 'JPN'],
    }
    await seed(page, profile)
    await page.goto(`/feed/?lang=${lang}#read=hormuz-week`)
    await page.locator('[data-reveal]').click()
    await page.locator('#stream-you').press('Enter')
    const ui = page.locator('#stream')
    await ui.locator('summary').press('Enter')
    await page.evaluate(() => document.fonts.ready)
    const button = (key: string) => ui.locator(`[data-unfollow="${key}"]`)
    const heading = ui.getByRole('heading', { name: lang === 'en' ? 'Following' : 'Mengikuti' })
    const offset = () => ui.evaluate((el) => el.scrollTop)
    for (const [key, next] of [
      ['KEN', 'IDN'],
      ['JPN', 'IDN'],
      ['OMN', 'middle-east'],
      ['IDN', 'middle-east'],
      ['middle-east', ''],
    ]) {
      // Leave the previous row above the viewport once; otherwise keep the offset.
      const clipped = key === 'IDN'
      await button(key).evaluate((el, clip) => {
        if (clip) {
          const panel = el.closest('#stream')!
          panel.scrollTop += el.getBoundingClientRect().top - panel.getBoundingClientRect().top - 4
        } else el.scrollIntoView({ block: 'center' })
        el.focus({ preventScroll: true })
      }, clipped)
      const y = await offset()
      expect(y).toBeGreaterThan(0)
      const target = next ? button(next) : heading
      if (clipped) await expect(target).not.toBeInViewport()
      await page.keyboard.press('Enter')
      await expect(button(key)).toHaveCount(0)
      if (!clipped) expect.soft(await offset()).toBe(y)
      await expect(target).toBeFocused({ timeout: 1500 })
      await expect(target).toBeInViewport({ ratio: 1 })
      expect(
        await target.evaluate((el) => {
          const box = el.getBoundingClientRect()
          return el.contains(
            document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2),
          )
        }),
      ).toBe(true)
      await expect(ui.locator('details')).toHaveJSProperty('open', true)
    }
    await expect(ui.locator('[data-options]')).toContainText(
      lang === 'en' ? 'Open •••' : 'Buka •••',
    )
    expect(await snapshot(page)).toBe(JSON.stringify(profile))
    const y = await offset()
    await page.goBack()
    await expect(ui.locator('[data-card]')).toHaveAttribute('data-card', 'hormuz-week')
    await page.goForward()
    await expect(heading).toBeFocused()
    expect(await offset()).toBe(y)
  })

  for (const [row, following, removed, next] of [
    ['sole', ['IDN'], ['IDN'], ''],
    ['first', ['IDN', 'AUS', 'JPN'], ['IDN'], 'AUS'],
    ['middle', ['AUS', 'IDN', 'JPN'], ['IDN'], 'JPN'],
    ['last', ['AUS', 'JPN', 'IDN'], ['IDN'], 'JPN'],
    ['unchanged', ['AUS', 'IDN', 'JPN'], [], 'IDN'],
    ['shifted', ['resources', 'IDN', 'JPN'], ['resources'], 'IDN'],
    ['multiple', ['resources', 'IDN', 'JPN', 'AUS'], ['resources', 'IDN'], 'JPN'],
    ['resized', ['IDN', 'AUS'], ['IDN'], 'AUS'],
    ['scrolled away', ['IDN', 'AUS'], ['IDN'], 'AUS'],
  ] as const) {
    test(`Forward to You after story follow edits: ${row} (${lang})`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 568 })
      const profile = {
        ...emptyProfile(),
        saved: cards.slice(0, 12).map((card) => card.id),
        following: [...following],
      }
      await seed(page, profile)
      await page.goto(`/feed/?lang=${lang}#read=indonesia-nickel`)
      const ui = page.locator('#stream')
      // A turn adds the mystery to Recent without revealing the answer.
      await ui.locator('canvas').press('ArrowRight')
      await page.locator('#stream-you').press('Enter')
      await ui.locator('summary').press('Enter')
      await page.evaluate(() => document.fonts.ready)
      const button = (key: string) => ui.locator(`[data-unfollow="${key}"]`)
      const original = button('IDN')
      await original.evaluate((el) => {
        el.focus({ preventScroll: true })
        const panel = el.closest('#stream')!
        panel.scrollTop +=
          el.getBoundingClientRect().bottom - panel.getBoundingClientRect().bottom + 130
      })
      let y = await focusedOffset(original)
      expect(y).toBeGreaterThan(0)
      if (row === 'scrolled away') {
        await ui.evaluate((el) => el.scrollTo(0, 24))
        await expect(original).not.toBeInViewport()
      }
      await page.goBack()
      await ui.locator('[data-reveal]').press('Enter')
      await ui.locator('[data-feedback]').press('Enter')
      for (const key of removed) {
        const toggle = ui.locator(`[data-follow="${key}"]`)
        await expect(toggle).toHaveAttribute('aria-pressed', 'true')
        await toggle.press('Enter')
        await expect(toggle).toHaveAttribute('aria-pressed', 'false')
      }
      await closeFeedback(page, 'Escape')
      if (row === 'resized') await page.setViewportSize({ width: 320, height: 220 })
      const target = next
        ? button(next)
        : ui.getByRole('heading', { name: lang === 'en' ? 'Following' : 'Mengikuti' })
      for (const repeat of [false, true]) {
        if (repeat) {
          await page.goBack()
          await expect(ui.locator('[data-insight]')).toBeVisible()
        }
        await page.goForward()
        await expect(ui.locator('details')).toHaveJSProperty('open', true)
        await expect(ui.locator('[data-unfollow]')).toHaveCount(following.length - removed.length)
        await expect(target).toBeFocused({ timeout: 1500 })
        if (row === 'scrolled away') {
          await expect(target).not.toBeInViewport()
          expect(await ui.evaluate((el) => el.scrollTop)).toBe(24)
        } else {
          const after = await focusedOffset(target)
          if (row === 'resized' && !repeat) expect(after).toBeGreaterThan(y)
          else expect(after).toBe(y)
          y = after
        }
        expect(await page.evaluate(() => history.state)).toEqual({
          streamEntry: expect.stringMatching(/^\d+-\d+$/),
        })
        expect(await snapshot(page)).toBe(JSON.stringify(profile))
      }
    })
  }

  test(`Forward keeps the empty Following heading in view after resize (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    const profile = {
      ...emptyProfile(),
      saved: cards.slice(0, 12).map((card) => card.id),
      following: ['IDN'],
    }
    await seed(page, profile)
    await page.goto(`/feed/?lang=${lang}#browse`)
    const ui = page.locator('#stream')
    const heading = ui.locator('[data-following-heading]')
    await page.locator('#stream-you').press('Enter')
    await ui.locator('[data-unfollow="IDN"]').press('Enter')
    await expect(heading).toBeFocused()
    await page.evaluate(() => document.fonts.ready)
    await heading.evaluate((el) => {
      const panel = el.closest('#stream')!
      panel.scrollTop +=
        el.getBoundingClientRect().bottom - panel.getBoundingClientRect().bottom + 20
    })
    const before = await focusedOffset(heading)
    expect(before).toBeGreaterThan(0)
    async function revisit(height: number) {
      await page.goBack()
      await expect(ui.locator('[data-search-stories]')).toBeVisible()
      await page.setViewportSize({ width: 390, height })
      await page.goForward()
      await expect(heading).toBeFocused()
      await expect(ui.locator('[data-unfollow]')).toHaveCount(0)
    }
    await revisit(844)
    expect(await focusedOffset(heading)).toBe(before)
    await revisit(568)
    const adjusted = await focusedOffset(heading)
    expect(adjusted).toBeGreaterThan(before)
    await revisit(568)
    expect(await focusedOffset(heading)).toBe(adjusted)
    await ui.evaluate((el) => el.scrollTo(0, 24))
    await expect(heading).not.toBeInViewport()
    await revisit(568)
    expect(await ui.evaluate((el) => el.scrollTop)).toBe(24)
    await expect(heading).not.toBeInViewport()
    expect(await snapshot(page)).toBe(JSON.stringify(profile))
  })

  for (const translate of [false, true]) {
    test(`Back from a Discover result ${translate ? 'after translation' : 'without translation'} (${lang})`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 320, height: 220 })
      await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
      await page.goto(`/feed/?lang=${lang}#browse`)
      const ui = page.locator('#stream')
      const search = ui.locator('[data-search-stories]')
      const query =
        lang === 'en'
          ? 'Who pumped more crude?'
          : 'Siapa yang memproduksi lebih banyak minyak mentah?'
      await search.fill(query)
      const links = ui.locator('[data-results] a[href^="#practice="]')
      const result = links.last()
      const href = await result.getAttribute('href')
      if (!href?.startsWith('#practice=')) throw Error('Missing practice link')
      await page.evaluate(() => document.fonts.ready)
      await result.evaluate((el) => {
        el.scrollIntoView({ block: 'center' })
        el.focus({ preventScroll: true })
      })
      const before = await focusedOffset(result)
      expect(before).toBeGreaterThan(0)
      await page.keyboard.press('Enter')
      const card = ui.locator('[data-card]')
      await expect(card).toHaveAttribute('data-card', href.slice('#practice='.length))
      if (translate) await ui.locator('[data-lang]').press('Enter')
      const language = translate ? (lang === 'en' ? 'id' : 'en') : lang
      let y = before
      for (const repeat of [false, true]) {
        if (repeat) await page.goForward()
        await expect(card).toHaveAttribute('data-card', href.slice('#practice='.length))
        await expect(ui).toHaveAttribute('lang', language)
        await page.goBack()
        await expect(search).toHaveValue(query)
        await expect(ui).toHaveAttribute('lang', language)
        if (translate) await expect(links).toHaveCount(0)
        else await expect(result).toHaveAttribute('href', href)
        const offset = await focusedOffset(translate ? search : result)
        if (translate && !repeat) y = offset
        else expect(offset).toBe(y)
        expect(await page.evaluate(() => history.state)).toEqual({
          streamEntry: expect.stringMatching(/^\d+-\d+$/),
        })
      }
    })
  }

  for (const row of ['last', 'middle', 'first', 'sole', 'kept', 'clipped last', 'clipped sole']) {
    test(`Back to Saved after opening the ${row} story (${lang})`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 568 })
      const saved = cards.slice(0, row.endsWith('sole') ? 1 : 12).map((card) => card.id)
      const profile = { ...emptyProfile(), saved }
      await seed(page, profile)
      await page.goto(`/feed/?lang=${lang}#you`)
      const ui = page.locator('#stream')
      const links = ui.locator('[data-bookmarks] a')
      const index = row === 'first' ? 0 : row === 'middle' ? 6 : saved.length - 1
      const link = links.nth(index)
      const kept = row === 'kept'
      const clipped = row.startsWith('clipped')
      const next = kept ? saved[index] : (saved[index + 1] ?? saved[index - 1])
      const target = next
        ? ui.locator(`[data-bookmarks] a[href="#read=${next}"]`)
        : ui.getByRole('heading', { name: lang === 'en' ? 'Saved stories' : 'Cerita tersimpan' })
      const offset = () => ui.evaluate((el) => el.scrollTop)
      await expect(links).toHaveCount(saved.length)
      await page.evaluate(() => document.fonts.ready)
      await link.evaluate((el, clip) => {
        el.scrollIntoView({ block: clip ? 'start' : 'center' })
        // Clear fractional rounding without exposing the previous row across the 6px gap.
        if (clip) el.closest('#stream')!.scrollBy(0, -3)
        el.focus({ preventScroll: true })
      }, clipped)
      await expect(link).toBeFocused()
      await expect(link).toBeInViewport({ ratio: 1 })
      if (clipped) await expect(target).not.toBeInViewport()
      const before = await offset()
      expect(before).toBeGreaterThan(0)
      await page.keyboard.press('Enter')
      const card = ui.locator('[data-card]')
      await expect(card).toHaveAttribute('data-card', saved[index])
      // Make a duplicate in Recent. It must not replace the Saved destination.
      await card.locator('[data-reveal]').press('Enter')
      const save = card.locator('[data-save]')
      await expect(save).toHaveAttribute('aria-pressed', 'true')
      if (!kept) {
        await save.press('Enter')
        await expect(save).toHaveAttribute('aria-pressed', 'false')
      }
      let y = before
      for (const repeat of [false, true]) {
        if (repeat) {
          await page.goForward()
          await expect(card).toHaveAttribute('data-card', saved[index])
          await expect(save).toHaveAttribute('aria-pressed', String(kept))
        }
        await page.goBack()
        await expect(links).toHaveCount(kept ? saved.length : saved.length - 1)
        await expect(ui.locator(`details a[href="#read=${saved[index]}"]`)).toHaveCount(1)
        await expect(ui.locator('details')).toHaveJSProperty('open', false)
        await expect(target).toBeFocused({ timeout: 1500 })
        await expect(target).toBeInViewport({ ratio: 1 })
        expect(
          await target.evaluate((el) => {
            const box = el.getBoundingClientRect()
            return el.contains(
              document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2),
            )
          }),
        ).toBe(true)
        if (clipped && !repeat) {
          y = await offset()
          expect(y).toBeLessThan(before)
        } else expect(await offset()).toBe(y)
      }
      expect(await snapshot(page)).toBe(JSON.stringify(profile))
    })
  }

  for (const [action, change] of [
    ['unhide', 'removed'],
    ['unhide', 'unchanged'],
    ['unhide', 'scrolled away'],
    ['unhide', 'resized'],
    ['cleanup', 'removed'],
    ['cleanup', 'unchanged'],
    ['cleanup', 'scrolled away'],
    ['cleanup', 'empty'],
  ]) {
    test(`Forward to You after earlier You visit: ${action} ${change} (${lang})`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 320, height: 568 })
      const cleanup = action === 'cleanup'
      const saved = change === 'empty' ? [] : cards.slice(0, 12).map((card) => card.id)
      const profile = {
        ...emptyProfile(),
        saved: cleanup ? [...saved, 'old-0'] : saved,
        hidden: [cards[12].id],
      }
      await seed(page, profile)
      const ui = page.locator('#stream')
      const button = ui.locator(cleanup ? '[data-remove-unavailable="saved"]' : '[data-unhide]')
      const discover = ui.locator('[data-search-stories]')
      const resized = change === 'resized'
      await page.goto(`/feed/?lang=${lang}#${resized ? 'read=hormuz-week' : 'you'}`)
      if (resized) {
        await ui.locator('canvas').press('ArrowRight')
        await page.locator('#stream-you').press('Enter')
      }
      await expect(button).toBeVisible()
      await page.locator('#stream-browse').press('Enter')
      await expect(discover).toBeVisible()
      await page.locator('#stream-you').press('Enter')
      await expect(button).toBeVisible()
      if (resized) await ui.locator('summary').press('Enter')
      await page.evaluate(() => document.fonts.ready)
      await button.evaluate(
        (el, inset) => {
          el.focus({ preventScroll: true })
          const panel = el.closest('#stream')!
          panel.scrollTop +=
            el.getBoundingClientRect().top - panel.getBoundingClientRect().top - inset
        },
        cleanup ? 12 : resized ? 390 : 230,
      )
      const y = await focusedOffset(button)
      expect(y).toBeGreaterThan(0)
      const away = change === 'scrolled away'
      if (away) {
        await ui.evaluate((el, y) => el.scrollTo(0, y), cleanup ? 900 : 24)
        await expect(button).not.toBeInViewport()
      }
      const entry = await page.evaluate(() => history.state)
      await page.goBack()
      await expect(discover).toBeVisible()
      await page.goBack()
      await expect(button).toBeVisible()
      if (change !== 'unchanged') {
        await button.press('Enter')
        await expect(button).toHaveCount(0)
      }
      await page.goForward()
      await expect(discover).toBeVisible()
      if (resized) await page.setViewportSize({ width: 320, height: 220 })
      await page.goForward()
      await expect(ui.locator('[data-adapt]')).toBeVisible()
      expect(await page.evaluate(() => history.state)).toEqual(entry)
      if (resized) await expect(ui.locator('details')).toHaveJSProperty('open', true)
      await expect(ui.locator('[data-bookmarks] a')).toHaveCount(saved.length)
      expect(await snapshot(page)).toBe(JSON.stringify(profile))
      const fallback = cleanup
        ? saved.length
          ? ui.locator('[data-bookmarks] a').first()
          : ui.locator('[data-saved-heading]')
        : ui.locator('[data-adapt]')
      const target = change === 'unchanged' ? button : fallback
      await expect(target).toBeFocused({ timeout: 1500 })
      if (away) {
        await expect(target).not.toBeInViewport()
        expect(await ui.evaluate((el) => el.scrollTop)).toBe(cleanup ? 900 : 24)
      } else {
        const after = await focusedOffset(target)
        if (resized) expect(after).toBeGreaterThan(y)
        else if (change === 'empty') expect(after).toBeLessThan(y)
        else expect(after).toBe(y)
      }
    })
  }

  test(`You restores the exact focused control and scroll on Forward (${lang})`, async ({
    page,
  }) => {
    await seed(page, {
      ...emptyProfile(),
      following: ['IDN', 'trade'],
      hidden: ['hormuz-week'],
      saved: cards.slice(0, 12).map((card) => card.id),
    })
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto(`/feed/?lang=${lang}#browse`)
    await page.locator('#stream-you').press('Enter')
    const ui = page.locator('#stream')
    await ui.locator('[data-unfollow="IDN"]').focus()
    for (const action of [
      'unfollow="trade"',
      'interests',
      'unhide',
      'compare-picks',
      'adapt',
      'local-copy',
      'reset-feed',
    ]) {
      const button = ui.locator(action === 'interests' ? '[href="#interests"]' : `[data-${action}]`)
      await page.keyboard.press('Tab')
      await expect(button).toBeFocused()
      await button.evaluate((el) => el.scrollIntoView({ block: 'center' }))
      const y = await ui.evaluate((el) => el.scrollTop)
      expect(y).toBeGreaterThan(0)
      await page.goBack()
      await expect(ui.locator('[data-search-stories]')).toBeVisible()
      await page.goForward()
      await expect(button).toBeFocused({ timeout: 1400 })
      expect(await ui.evaluate((el) => el.scrollTop)).toBe(y)
      expect(await page.evaluate(() => history.state)).toEqual({
        streamEntry: expect.stringMatching(/^\d+-\d+$/),
      })
    }
  })

  for (const [selector, width, height] of [
    ['[data-adapt]', 320, 220],
    ['[data-local-copy]', 320, 220],
    ['[data-adapt]', 320, 150],
    ['[data-local-copy]', 320, 150],
    ['[data-lesson] summary', 320, 220],
    ['[data-search-place]', 320, 220],
    ['[data-choice="map"]', 1024, 180],
    ['[data-unfollow]', 568, 320],
  ] as const) {
    test(`Forward restores sheet focus on ${selector} at ${width}×${height} (${lang})`, async ({
      page,
    }) => {
      const today = selector.includes('lesson')
      const survey = selector.includes('search-place') || selector.includes('choice')
      const rotate = selector === '[data-unfollow]'
      if (rotate)
        await seed(page, {
          ...emptyProfile(),
          saved: cards.slice(0, 12).map((c) => c.id),
          following: ['IDN'],
        })
      const start = { width: width === 1024 ? width : 320, height: 568 }
      await page.setViewportSize(start)
      await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
      const route = today ? 'read=hormuz-week' : survey ? 'you' : 'browse'
      await page.goto(`/feed/?lang=${lang}#${route}`)
      const ui = page.locator('#stream')
      const opener = page.locator(
        today ? '#stream [href="#brief"]' : survey ? '#stream [href="#interests"]' : '#stream-you',
      )
      await opener.press('Enter')
      if (survey || today) await ui.locator('summary').press('Enter')
      const target = ui.locator(selector)
      await page.evaluate(() => document.fonts.ready)
      await target.evaluate((el, nearTop) => {
        el.focus({ preventScroll: true })
        const panel = el.closest('#stream')!
        const box = el.getBoundingClientRect()
        const foot = panel.querySelector('.feedFoot')?.getBoundingClientRect()
        const bounds = panel.getBoundingClientRect()
        panel.scrollTop += nearTop
          ? box.top - bounds.top - 8
          : box.bottom - (foot?.top ?? bounds.bottom) + 14
      }, rotate)
      const before = await focusedOffset(target)
      expect(before).toBeGreaterThan(0)
      async function revisit(size: { width: number; height: number }) {
        await page.goBack()
        await expect(opener).toBeFocused()
        await page.setViewportSize(size)
        await page.goForward()
        await expect(target).toBeFocused()
        if (survey || today) await expect(ui.locator('details')).toHaveJSProperty('open', survey)
      }
      await revisit(start)
      expect(await focusedOffset(target)).toBe(before)
      await revisit({ width, height })
      const adjusted = await focusedOffset(target)
      if (rotate) expect(adjusted).toBeLessThan(before)
      else expect(adjusted).toBeGreaterThan(before)
      await revisit({ width, height })
      expect(await focusedOffset(target)).toBe(adjusted)
      await ui.evaluate((el) => el.scrollTo(0, 24))
      await expect(target).not.toBeInViewport()
      await revisit({ width, height })
      expect(await ui.evaluate((el) => el.scrollTop)).toBe(24)
      await expect(target).not.toBeInViewport()
    })
  }

  for (const change of ['grows', 'shrinks']) {
    test(`Forward keeps the focused button in view when You ${change} (${lang})`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 320, height: 568 })
      const grows = change === 'grows'
      const follows = ['trade', 'OMN', 'region-middle-east']
      if (!grows)
        await seed(page, {
          ...emptyProfile(),
          saved: ['kenya-phones', 'hormuz-week'],
          following: [...follows, 'IDN'],
        })
      await page.goto(`/feed/?lang=${lang}#read=hormuz-week`)
      await page.locator('#stream-you').press('Enter')
      const ui = page.locator('#stream')
      const button = ui.locator(grows ? '[data-local-copy]' : '[data-unfollow="IDN"]')
      await button.focus()
      // Leave the button just inside the edge it will cross when the lists change.
      await ui.evaluate((stream, bottom) => {
        const row = stream.querySelector(':focus')!.getBoundingClientRect()
        const bounds = stream.getBoundingClientRect()
        stream.scrollBy(0, bottom ? row.bottom - bounds.bottom + 5 : row.top - bounds.top - 5)
      }, grows)
      await expect(button).toBeInViewport({ ratio: 1 })
      await page.goBack()
      await ui.locator('[data-save]').click()
      await ui.locator('[data-reveal]').click()
      await ui.locator('[data-feedback]').click()
      for (const key of follows) await ui.locator(`[data-follow="${key}"]`).click()
      await ui.locator('[data-dismiss]').click()
      await expect(ui.locator('dialog.feedFeedback')).toHaveCount(0)
      await page.goForward()
      await expect(ui.locator('[data-bookmarks] a')).toHaveCount(1)
      await expect(ui.locator('[data-unfollow]')).toHaveCount(grows ? follows.length : 1)
      await expect(button).toBeFocused()
      await expect(button).toBeInViewport({ ratio: 1, timeout: 1500 })
    })
  }

  const unfollow = lang === 'en' ? 'Unfollow' : 'Berhenti mengikuti'
  const unavailable = (key: string) =>
    `${key} (${lang === 'en' ? 'Unavailable' : 'Tidak tersedia'})`

  test(`restored follows distinguish a bare region from the real follow (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    const profile = { ...emptyProfile(), following: ['middle-east'] }
    await seed(page, profile)
    await page.goto(`/feed/?lang=${lang}#following`)
    const ui = page.locator('#stream')
    const empty = lang === 'en' ? 'You’re caught up' : 'Semua sudah dibaca'
    await expect(ui.locator('h1')).toHaveText(empty)
    const you = page.locator('#stream-you')
    await you.click()
    const bare = ui.locator('[data-unfollow="middle-east"]')
    const active = ui.locator('[data-unfollow="region-middle-east"]')
    const region = lang === 'en' ? 'Middle East' : 'Timur Tengah'
    const missing = unavailable('middle-east')
    await expect(ui.locator('[data-unfollow]')).toHaveCount(1)
    expect.soft(await bare.innerText()).toBe(`${missing} ×`)
    await page.evaluate(() => {
      location.hash = '#read=hormuz-week'
    })
    await ui.locator('[data-feedback]').click()
    const follow = ui.locator('[data-follow="region-middle-east"]')
    await expect(follow).toHaveAttribute('aria-pressed', 'false')
    await follow.click()
    await expect(follow).toHaveAttribute('aria-pressed', 'true')
    await ui.locator('[data-dismiss]').click()
    await expect(ui.locator('dialog.feedFeedback')).toHaveCount(0)
    await you.click()
    await expect(ui.locator('[data-unfollow]')).toHaveText([`${missing} ×`, `${region} ×`])
    await expect(bare).toHaveAccessibleName(`${unfollow} ${missing}`)
    await expect(active).toHaveAccessibleName(`${unfollow} ${region}`)
    await active.press('Enter')
    await expect(active).toHaveCount(0)
    await expect(bare).toHaveText(`${missing} ×`)
    await bare.click()
    await expect(ui.locator('[data-unfollow]')).toHaveCount(0)
    expect(await snapshot(page)).toBe(JSON.stringify(profile))
  })

  test(`restored follows use catalog keys, not survey or atlas labels (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    const missing = ['map', 'advanced', 'old-topic', 'region-trade', 'CHE']
    const profile = {
      ...emptyProfile(),
      regions: ['europe'],
      formats: ['map'],
      level: 'advanced',
      following: ['history', 'IDN', 'region-europe', ...missing],
    }
    await seed(page, profile)
    await page.goto(`/feed/?lang=${lang}#you`)
    const ui = page.locator('#stream')
    await expect(ui.locator('[data-preferences]')).toHaveText(
      lang === 'en' ? 'Europe · Maps · Advanced' : 'Eropa · Peta · Mahir',
    )
    const labels = [
      lang === 'en' ? 'History' : 'Sejarah',
      'Indonesia',
      lang === 'en' ? 'Europe' : 'Eropa',
      ...missing.map(unavailable),
    ]
    await expect(ui.locator('[data-unfollow]')).toHaveText(labels.map((label) => `${label} ×`))
    for (const [i, key] of profile.following.entries())
      await expect(ui.locator(`[data-unfollow="${key}"]`)).toHaveAccessibleName(
        `${unfollow} ${labels[i]}`,
      )
    expect(await snapshot(page)).toBe(JSON.stringify(profile))
  })

  test(`Exhausted feeds stay distinct from unavailable links (${lang})`, async ({ page }) => {
    await seed(page, {
      ...emptyProfile(),
      following: ['IDN'],
      hidden: cards.map((card) => card.id),
    })
    await page.goto(`/feed/?lang=${lang}#feed`)
    const ui = page.locator('#stream')
    const caughtUp = lang === 'en' ? 'You’re caught up' : 'Semua sudah dibaca'
    await expect(ui.locator('h1')).toHaveText(caughtUp)
    await ui.locator('[href="#following"]').click()
    await expect(page).toHaveURL(/#following$/)
    await expect(ui.locator('h1')).toHaveText(caughtUp)
  })

  for (const [route, response, action] of [
    ['#feed', 'dismiss', 'focus'],
    ['#read=hormuz-week', 'useful', 'share'],
    ['#following', 'dismiss', 'share'],
    ['#following', 'useful', 'pick'],
    ['#following', 'useful', 'save'],
    ['#following', 'useful', 'related'],
  ]) {
    test(`queued feedback close respects ${action} after ${response} on ${route} (${lang})`, async ({
      page,
      baseURL,
    }) => {
      await page.setViewportSize({ width: 1440, height: 920 })
      await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
      const first = 'hormuz-week'
      const second = 'singapore-exports'
      const profile = {
        ...emptyProfile(),
        countries: ['OMN'],
        following: action === 'related' ? ['OMN', 'trade'] : ['OMN'],
        hidden: cards.map((c) => c.id).filter((id) => id !== first && id !== second),
      }
      await seed(page, profile)
      await page.goto(`/feed/?lang=${lang}${route}`)
      const card = page.locator('[data-card]')
      await expect(card).toHaveAttribute('data-card', first)
      const edited = route === '#following'
      const related = card.locator('[data-related] a')
      if (edited) {
        await card.locator('[data-reveal]').press('Enter')
        await expect(card.locator('[data-insight]')).toBeFocused()
        await expect(related).toHaveCount(action === 'related' ? 1 : 0)
      }
      await card.locator('[data-feedback]').press('Enter')
      const modal = page.locator('dialog.feedFeedback[open]')
      if (edited)
        await modal
          .locator(action === 'related' ? '[data-follow="OMN"]' : '[data-follow="trade"]')
          .press('Enter')
      const state = await modal.evaluate(
        async (dialog: HTMLDialogElement, { action, response }) => {
          const story = document.querySelector<HTMLElement>('[data-card]')!
          let fired = false
          const closed = new Promise<void>((resolve) =>
            dialog.addEventListener(
              'close',
              () => {
                fired = true
                resolve()
              },
              { once: true },
            ),
          )
          dialog
            .querySelector<HTMLElement>(
              response === 'useful' ? '[data-response="useful"]' : '[data-dismiss]',
            )!
            .click()
          const target = story.querySelector<HTMLElement>(
            action === 'related'
              ? '[data-related] a'
              : action === 'focus'
                ? '[data-pick]'
                : `[data-${action}]`,
          )!
          target.focus()
          if (action !== 'focus' && action !== 'related') target.click()
          const focus = action === 'share' ? story.querySelector('input') : target
          const pending = !dialog.open && !fired && !!focus && document.activeElement === focus
          await closed
          return { pending, retained: story.isConnected, focused: document.activeElement === focus }
        },
        { action, response },
      )
      expect(state).toEqual({ pending: true, retained: true, focused: true })
      await expect(card).toHaveAttribute('data-card', first)
      await expect(card).toHaveAttribute('data-position', '0')
      if (edited) await expect(related).toHaveAttribute('href', '#read=' + second)
      const status = card.getByRole('status')
      if (action === 'share') {
        const link = `${baseURL}/feed/?lang=${lang}#read=${first}`
        const field = status.locator('input')
        await expect(field).toHaveValue(link)
        expect(
          await field.evaluate((el: HTMLInputElement) => [el.selectionStart, el.selectionEnd]),
        ).toEqual([0, link.length])
      } else if (action === 'save') {
        await expect(card.locator('[data-save]')).toHaveAttribute('aria-pressed', 'true')
        await expect(status).toHaveText(
          lang === 'en' ? 'Saved in You for this tab.' : 'Tersimpan di Kamu untuk tab ini.',
        )
      } else if (response === 'useful') {
        await expect(status).toHaveText(
          lang === 'en' ? 'Feedback received for this tab.' : 'Masukan diterima untuk tab ini.',
        )
      } else await expect(status).toBeEmpty()
      await expect(card.locator('[data-pick="0"]')).toHaveAttribute(
        'aria-pressed',
        String(action === 'pick'),
      )
      expect(await snapshot(page)).toBe(JSON.stringify(profile))
    })
  }

  for (const route of ['#following', '#feed', '#read=hormuz-week']) {
    test(`feedback returns after resize on ${route} (${lang})`, async ({ page }) => {
      const tall = { width: 1024, height: 300 }
      const profile = { ...emptyProfile(), following: ['OMN'] }
      await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
      await seed(page, profile)
      await page.setViewportSize(tall)
      await page.goto(`/feed/?lang=${lang}${route}`)
      const card = page.locator('#stream [data-card]')
      const feedback = card.locator('[data-feedback]')
      await expect(card).toHaveAttribute('data-card', 'hormuz-week')
      await page.evaluate(() => document.fonts.ready)
      for (const action of ['same', 'Escape', 'dismiss', 'useful', 'edited'] as const) {
        await test.step(action, async () => {
          await page.setViewportSize(tall)
          const { before, position } = await positionFeedback(feedback)
          await page.keyboard.press('Enter')
          const trade = page.locator('dialog[open] [data-follow="trade"]')
          await expect(trade).toHaveAttribute('aria-pressed', 'false')
          if (action === 'edited') {
            await trade.press('Enter')
            await expect(trade).toHaveAttribute('aria-pressed', 'true')
          }
          let scroll = before.scroll
          if (action !== 'same') {
            await page.setViewportSize({ width: 1024, height: 180 })
            const clipped = await position()
            expect(clipped.overflow).toBeGreaterThan(0)
            scroll = clipped.scroll + Math.ceil(clipped.overflow)
          }
          await closeFeedback(page, action === 'same' || action === 'edited' ? 'Escape' : action)
          await expect(card).toHaveAttribute('data-card', 'hormuz-week')
          await expect(feedback).toBeFocused()
          expect.soft(await position(), action).toMatchObject({ scroll, visible: true, hit: true })
          if (action === 'useful')
            await expect(card.getByRole('status')).toHaveText(
              lang === 'en' ? 'Feedback received for this tab.' : 'Masukan diterima untuk tab ini.',
            )
        })
      }
      expect(await snapshot(page)).toBe(JSON.stringify(profile))
    })
  }

  for (const action of ['unchanged', 'dismiss', 'Escape', 'resize'] as const) {
    test(`Following returns to visible feedback: ${action} (${lang})`, async ({ page }) => {
      const short = { width: 1024, height: 180 }
      await page.setViewportSize(action === 'resize' ? { ...short, height: 300 } : short)
      await seed(page, { ...emptyProfile(), following: ['OMN'] })
      await page.goto(`/feed/?lang=${lang}#following`)
      const card = page.locator('#stream [data-card]')
      const feedback = card.locator('[data-feedback]')
      await expect(card).toHaveAttribute('data-card', 'hormuz-week')
      await page.evaluate(() => document.fonts.ready)
      const { before, position } = await positionFeedback(feedback)
      await page.keyboard.press('Enter')
      const trade = page.locator('dialog[open] [data-follow="trade"]')
      await expect(trade).toHaveAttribute('aria-pressed', 'false')
      if (action !== 'unchanged') {
        await trade.press('Enter')
        await expect(trade).toHaveAttribute('aria-pressed', 'true')
      }
      if (action === 'resize') {
        await page.setViewportSize(short)
        expect((await position()).visible).toBe(false)
      }
      await closeFeedback(page, action === 'Escape' ? 'Escape' : 'dismiss')
      await expect(card).toHaveAttribute('data-card', 'hormuz-week')
      await expect(feedback).toBeFocused()
      const after = await position()
      if (action === 'resize') expect(after).toMatchObject({ visible: true, hit: true })
      else expect(after).toEqual(before)
    })
  }

  for (const previous of [false, true]) {
    const next = lang === 'en' ? 'Next story' : 'Cerita berikutnya'
    const back = lang === 'en' ? 'Previous story' : 'Cerita sebelumnya'
    const direction = previous ? back : next
    test(`Following refreshes the retained visit before interrupted ${direction} (${lang})`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 920 })
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await page.clock.install({ time: new Date('2026-12-27T05:59:58Z') })
      await page.clock.pauseAt(new Date('2026-12-27T06:00:00Z'))
      const keep = ['hormuz-week', 'kenya-phones', 'singapore-exports', 'us-crude-price']
      const profile = {
        ...emptyProfile(),
        countries: [previous ? 'SGP' : 'OMN'],
        following: ['OMN', 'trade', 'KEN'],
        hidden: cards.map((c) => c.id).filter((id) => !keep.includes(id)),
      }
      await seed(page, profile)
      await page.goto(`/feed/?lang=${lang}#following`)
      const card = page.locator('[data-card]')
      const feedback = card.locator('[data-feedback]')
      const modal = page.getByRole('dialog')
      const step = (name: string) => modal.getByRole('button', { name, exact: true })
      // Removing Singapore from the earlier pass also shifts Hormuz back one stop.
      if (previous) {
        for (const id of ['singapore-exports', 'kenya-phones']) {
          await expect(card).toHaveAttribute('data-card', id)
          await feedback.press('Enter')
          await step(next).press('Enter')
          await page.clock.runFor(400)
        }
      }
      await expect(card).toHaveAttribute('data-card', 'hormuz-week')
      await card.locator('[data-reveal]').click()
      const related = card.locator('[data-related]')
      await expect(related.locator('a')).toHaveAttribute('href', '#read=singapore-exports')
      await expect(card).toHaveAttribute('data-position', previous ? '2' : '0')
      if (previous) await related.locator('summary').click()
      const visit = await card.elementHandle()
      await feedback.press('Enter')
      const trade = modal.locator('[data-follow="trade"]')
      await trade.press('Enter')
      if (previous) await modal.locator('[data-follow="energy"]').press('Enter')
      // Reopen in the same task, before the old dialog's queued close and the first frame.
      const moving = await step(direction).evaluate(async (button: HTMLButtonElement) => {
        const old = button.closest('dialog')!
        const closed = new Promise<void>((resolve) =>
          old.addEventListener('close', () => resolve(), { once: true }),
        )
        button.click()
        const retained = document.querySelector<HTMLElement>('[data-card]')!
        const state = {
          preview: document.querySelector<HTMLElement>('[data-preview][inert]')?.dataset.preview,
          position: retained.dataset.position,
          link: retained.querySelector('[data-related] a')?.getAttribute('href') ?? null,
        }
        retained.querySelector<HTMLElement>('[data-feedback]')!.click()
        await closed
        return state
      })
      expect(moving).toEqual({
        preview: 'kenya-phones',
        position: previous ? '1' : '0',
        link: previous ? '#read=us-crude-price' : null,
      })
      await page.clock.runFor(400)
      await expect(page.locator('[data-preview]')).toHaveCount(0)
      await expect(modal.locator('[data-dismiss]')).toBeFocused()
      await expect(trade).toHaveAttribute('aria-pressed', 'false')
      await closeFeedback(page, 'dismiss')
      await expect(feedback).toBeFocused()
      expect(await visit.evaluate((el) => el.isConnected)).toBe(true)
      await expect(card.locator('[data-insight]')).toBeVisible()
      expect(await card.getAttribute('data-position')).toBe(previous ? '1' : '0')
      if (previous) {
        await expect(related).toHaveJSProperty('open', false)
        await expect(related.locator('a')).toHaveAttribute('href', '#read=us-crude-price')
      } else expect(await related.count()).toBe(0)
      expect(await page.evaluate((key) => localStorage.getItem(key), copyKey)).toBe(
        JSON.stringify(profile),
      )
      await feedback.press('Enter')
      await step(direction).press('Enter')
      await page.clock.runFor(400)
      await expect(card).toHaveAttribute('data-card', 'kenya-phones')
      await expect(card).toHaveAttribute('data-position', previous ? '0' : '1')
      await expect(card.locator('h1')).toBeFocused()
    })
  }

  for (const action of ['translate', 'leave and return', 'translate without paging']) {
    test(`Following ignores inert evidence on ${action} (${lang})`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 300 })
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await page.clock.install({ time: new Date('2026-12-27T05:59:58Z') })
      await page.clock.pauseAt(new Date('2026-12-27T06:00:00Z'))
      const coal = 'indonesia-coal-exports'
      const nickel = 'indonesia-nickel'
      const profile = {
        ...emptyProfile(),
        following: ['IDN'],
        countries: ['AUS'],
        hidden: cards.map((c) => c.id).filter((id) => id !== coal && id !== nickel),
      }
      await seed(page, profile)
      await page.goto(`/feed/?lang=${lang}#following`)
      const ui = page.locator('#stream')
      const card = ui.locator('[data-card]')
      const preview = ui.locator('[data-preview]')
      const pick = card.locator('[data-pick]').first()
      const bottom = () => ui.evaluate((el) => el.scrollTo(0, el.scrollHeight))
      await expect(card).toHaveAttribute('data-card', coal)
      await page.evaluate(() => document.fonts.ready)
      await pick.press('Enter')
      await bottom()
      await page.keyboard.press('PageDown')
      await page.clock.runFor(400)
      await expect(card).toHaveAttribute('data-card', nickel)
      await card.locator('[data-reveal]').press('Enter')
      await expect(card.locator('[data-insight]')).toBeFocused()
      await ui.evaluate((el) => el.scrollTo(0, 0))
      await page.keyboard.press('PageUp')
      await page.clock.runFor(400)
      await expect(card).toHaveAttribute('data-card', coal)
      await expect(card.locator('details')).toHaveCount(0)
      await bottom()
      const before = await ui.evaluate((el) => ({ y: el.scrollTop, state: history.state }))
      expect(before.y).toBeGreaterThan(0)
      expect(before.state).toEqual({ streamEntry: expect.stringMatching(/^\d+-\d+$/) })
      if (action !== 'translate without paging') {
        await page.keyboard.press('PageDown')
        await expect(preview).toHaveAttribute('data-preview', nickel)
        await expect(preview).toHaveJSProperty('inert', true)
        await expect(preview.locator('[data-related] a')).toHaveAttribute('href', `#read=${coal}`)
      } else await expect(preview).toHaveCount(0)

      const leave = action === 'leave and return'
      const trigger = leave ? page.locator('#stream-you') : ui.locator('.feedTabs [data-lang]')
      // A locator click can scroll the sticky tab before the reader takes its snapshot.
      const dispatch = await trigger.evaluateHandle((el) => {
        el.focus({ preventScroll: true })
        const events: [string, boolean, number][] = []
        for (const type of ['keydown', 'click'])
          el.addEventListener(
            type,
            (e) => events.push([type, e.isTrusted, document.querySelector('#stream')!.scrollTop]),
            { capture: true, once: true },
          )
        return events
      })
      await page.keyboard.press('Enter')
      expect(await dispatch.jsonValue()).toEqual([
        ['keydown', true, before.y],
        ['click', true, before.y],
      ])
      if (leave) {
        await expect(ui.locator('[data-bookmarks]')).toBeAttached()
        await page.goBack()
      }
      await expect(ui).toHaveAttribute('lang', leave ? lang : lang === 'en' ? 'id' : 'en')
      await page.clock.runFor(400)
      await expect(preview).toHaveCount(0)
      await expect(card).toHaveAttribute('data-card', coal)
      await expect(card).toHaveAttribute('data-position', '0')
      await expect(pick).toHaveAttribute('aria-pressed', 'true')
      await expect(card.locator('[data-reveal]')).toHaveAttribute('aria-expanded', 'false')
      await expect(trigger).toBeFocused()
      const after = await ui.evaluate((el) => ({
        y: el.scrollTop,
        max: el.scrollHeight - el.clientHeight,
        state: history.state,
      }))
      expect(after.state).toEqual(before.state)
      expect(after.max).toBeGreaterThan(0)
      expect(after.y).toBe(Math.min(before.y, after.max))
      expect(await snapshot(page)).toBe(JSON.stringify(profile))
    })
  }

  test(`Following keeps the disclosure state while updating eligible related stories (${lang})`, async ({
    page,
  }) => {
    await seed(page, { ...emptyProfile(), following: ['OMN'] })
    await page.goto(`/feed/?lang=${lang}#following`)
    const card = page.locator('[data-card="hormuz-week"]')
    const related = card.locator('[data-related]')
    await card.locator('[data-reveal]').click()
    await expect(card.locator('[data-insight]')).toBeVisible()
    await expect(related).toHaveCount(0)
    const edit = async (...keys: string[]) => {
      await card.locator('[data-feedback]').press('Enter')
      for (const key of keys) await page.locator(`[data-follow="${key}"]`).press('Enter')
      await closeFeedback(page, 'Escape')
    }
    await edit('trade')
    await expect(related.locator('a')).toBeVisible()
    await related.locator('summary').click()
    await expect(related).toHaveJSProperty('open', false)
    await edit('OMN')
    expect(await related.evaluate((el) => el.hasAttribute('open'))).toBe(false)
    await edit('OMN', 'trade')
    await expect(related).toHaveCount(0)
    await expect(card.locator('[data-insight]')).toBeVisible()
  })

  for (const result of ['replacement', 'empty']) {
    test(`Following starts ${result} at its heading after feedback (${lang})`, async ({ page }) => {
      await page.setViewportSize({ width: 1024, height: 180 })
      await seed(page, {
        ...emptyProfile(),
        following: result === 'replacement' ? ['OMN', 'IDN'] : ['OMN'],
        countries: ['OMN'],
      })
      await page.goto(`/feed/?lang=${lang}#following`)
      const panel = page.locator('#stream')
      await panel.locator('[data-card="hormuz-week"] [data-feedback]').click()
      expect(await panel.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
      await panel.locator('[data-follow="OMN"]').press('Enter')
      await closeFeedback(page, 'dismiss')
      if (result === 'replacement') await expectIndonesia(panel.locator('[data-card]'))
      else await expect(panel.locator('[data-card]')).toHaveCount(0)
      await expect(panel.locator('h1')).toBeFocused()
      expect(await panel.evaluate((el) => el.scrollTop)).toBe(0)
    })
  }

  test(`Following keeps feedback on the retained story after follow edits (${lang})`, async ({
    page,
  }) => {
    await seed(page, { ...emptyProfile(), following: ['OMN'] })
    await page.goto(`/feed/?lang=${lang}#following`)
    const card = page.locator('[data-card]')
    const feedback = card.locator('[data-feedback]')
    await expect(card).toHaveAttribute('data-card', 'hormuz-week')
    await feedback.press('Enter')
    await page.locator('[data-follow="trade"]').click()
    await closeFeedback(page, 'useful')
    await expect(card).toHaveAttribute('data-card', 'hormuz-week')
    await expect(feedback).toBeFocused()
    await expect(card.getByRole('status')).toHaveText(
      lang === 'en' ? 'Feedback received for this tab.' : 'Masukan diterima untuk tab ini.',
    )
    await feedback.press('Enter')
    const next = lang === 'en' ? 'Next story' : 'Cerita berikutnya'
    await page.getByRole('button', { name: next }).click()
    await expect(card).toHaveAttribute('data-position', '1')
    await expect(card).not.toHaveAttribute('data-card', 'hormuz-week')
    await expect(card.getByRole('status')).toBeEmpty()
  })

  test(`Following never puts feedback on a replacement story after unfollowing (${lang})`, async ({
    page,
  }) => {
    await seed(page, { ...emptyProfile(), following: ['OMN', 'IDN'], countries: ['OMN'] })
    await page.goto(`/feed/?lang=${lang}#following`)
    const card = page.locator('[data-card]')
    await expect(card).toHaveAttribute('data-card', 'hormuz-week')
    await card.locator('[data-feedback]').click()
    await page.locator('[data-follow="OMN"]').click()
    await closeFeedback(page, 'useful')
    await expectIndonesia(card)
    await expect(card.locator('h1')).toBeFocused()
    await expect(card.getByRole('status')).toBeEmpty()
  })

  test(`Following updates the open explanation on unfollow and refollow (${lang})`, async ({
    page,
  }) => {
    await seed(page, { ...emptyProfile(), following: ['IDN'] })
    await page.goto(`/feed/?lang=${lang}#following`)
    await page.locator('[data-reveal]').click()
    await page.locator('[data-feedback]').click()
    const reason = page.locator('#stream dialog[open] p')
    const follow = page.locator('[data-follow="IDN"]')
    const matched =
      lang === 'en' ? 'You follow this place or topic.' : 'Kamu mengikuti wilayah atau topik ini.'
    await expect(reason).toHaveText(matched)
    await follow.click()
    await expect(reason).toHaveText(
      lang === 'en'
        ? 'This story no longer matches what you follow.'
        : 'Cerita ini tidak lagi sesuai dengan yang kamu ikuti.',
    )
    await follow.click()
    await expect(reason).toHaveText(matched)
    await follow.click()
    await page.keyboard.press('Escape')
    await expect(page.locator('#stream h1')).toHaveText(
      lang === 'en' ? 'Follow a topic to start' : 'Ikuti topik untuk mulai',
    )
  })
}

test('Following keeps the current stop when the last follow is toggled off and back on in one dialog', async ({
  page,
}) => {
  await seed(page, { ...emptyProfile(), following: ['IDN'] })
  await page.goto('/feed/?lang=en#following')
  const card = page.locator('[data-card]')
  await card.locator('h1').press('ArrowDown')
  await expect(card).toHaveAttribute('data-position', '1')
  const current = await card.getAttribute('data-card')
  await page.locator('[data-reveal]').click()
  await page.locator('[data-feedback]').click()
  const follow = page.locator('[data-follow="IDN"]')
  await follow.click()
  await follow.click()
  await page.locator('[data-dismiss]').click()
  await page.locator('#stream [data-lang]').click()
  await expect(card).toHaveAttribute('data-position', '1', { timeout: 1400 })
  await expect(card).toHaveAttribute('data-card', current ?? '')
})

test('unfollow then hide before dismissing never leaves a stale Following position', async ({
  page,
}) => {
  await seed(page, { ...emptyProfile(), following: ['IDN'] })
  await page.goto('/feed/?lang=en#following')
  const card = page.locator('[data-card]')
  const first = await card.getAttribute('data-card')
  await card.locator('h1').press('ArrowDown')
  await expect(card).not.toHaveAttribute('data-card', first ?? '')
  await page.locator('[data-reveal]').click()
  await page.locator('[data-feedback]').click()
  await page.locator('[data-follow="IDN"]').click()
  await page.locator('[data-response="hide"]').click()
  await expect(page.locator('#stream h1')).toHaveText('Follow a topic to start')
  expect(await page.locator('[data-previous]').count()).toBe(0)
  await page.keyboard.press('ArrowUp')
  await expect(card).toHaveCount(0)
})

for (const edit of ['You', 'For You', 'unfollow and hide']) {
  test(`Following keeps eligible visits in order after ${edit}`, async ({ page }) => {
    // On this day the mixed pass visits three Indonesian stories before Hormuz.
    await page.clock.setFixedTime(new Date('2026-12-27T12:00:00Z'))
    await seed(page, {
      ...emptyProfile(),
      following: edit === 'For You' ? ['IDN'] : ['IDN', 'OMN'],
      hidden: otherIndonesia,
    })
    await page.goto('/feed/?lang=en#following')
    const card = page.locator('[data-card]')
    const retained: string[] = []
    const step = async (direction: 'Up' | 'Down', index: number) => {
      await card.locator('h1').press(`Arrow${direction}`)
      await expect(card).toHaveAttribute('data-position', String(index))
    }
    for (let i = 0; i < 3; i++) {
      if (i) await step('Down', i)
      await expect(card).toHaveAttribute('data-card', /^indonesia-/)
      retained.push((await card.getAttribute('data-card')) ?? '')
    }
    expect(new Set(retained).size).toBe(3)
    if (edit === 'unfollow and hide') {
      await step('Down', 3)
      await expect(card).toHaveAttribute('data-card', 'hormuz-week')
      await page.locator('[data-feedback]').click()
      await page.locator('[data-follow="OMN"]').click()
      await page.locator('[data-response="hide"]').click()
      await expect(card).toHaveAttribute('data-position', '3')
      await expect(card).toHaveAttribute('data-card', /^indonesia-/)
      await step('Up', 2)
    } else {
      if (edit === 'You') {
        await page.locator('#streamPaths [href="#you"]').click()
        await page.locator('[data-unfollow="OMN"]').click()
        await page.locator('#stream-start').click()
        await page.locator('[data-open-stories]').click()
      } else {
        await page.locator('#stream [href="#feed"]').click()
        await page.locator('[data-feedback]').click()
        const follow = page.locator('[data-follow="IDN"]')
        await follow.click()
        await follow.click()
        await page.locator('[data-dismiss]').click()
      }
      await page.locator('#stream [href="#following"]').click()
    }
    for (let i = retained.length - 1; i >= 0; i--) {
      await expect(card).toHaveAttribute('data-position', String(i))
      await expect(card).toHaveAttribute('data-card', retained[i])
      if (i) await step('Up', i - 1)
    }
  })
}

test('Following remembers a later pass but never reopens a removed visit after hide or reset', async ({
  page,
}) => {
  await seed(page, {
    ...emptyProfile(),
    following: ['IDN'],
    hidden: ['indonesia-internet', 'indonesia-power', ...otherIndonesia],
  })
  await page.goto('/feed/?lang=id#following')
  const card = page.locator('[data-card]')
  const first = await card.getAttribute('data-card')
  const next = async (position: number) => {
    await card.locator('h1').press('ArrowDown')
    await expect(card).toHaveAttribute('data-position', String(position))
  }
  await next(1)
  const second = await card.getAttribute('data-card')
  expect(second).not.toBe(first)
  await next(2)
  await expect(card).toHaveAttribute('data-card', first ?? '')
  const home = page.locator('#stream [href="#feed"]')
  // Activation without pointer focus still has an exact return link.
  await home.evaluate((a: HTMLAnchorElement) => a.click())
  await expect(home).toHaveAttribute('aria-current', 'page')
  await page.locator('#stream [href="#following"]').click()
  await expect(card).toHaveAttribute('data-position', '2')
  await next(3)
  await page.goBack()
  await expect(home).toHaveAttribute('aria-current', 'page')
  await page.goBack()
  await expect(card).toHaveAttribute('data-position', '2')
  await expect(card).toHaveAttribute('data-card', first ?? '')
  await expect(home).toBeFocused()
  await page.goForward()
  await expect(home).toHaveAttribute('aria-current', 'page')
  await page.goForward()
  await expect(card).toHaveAttribute('data-position', '3')
  await expect(card).toHaveAttribute('data-card', second ?? '')
  await card.locator('h1').press('ArrowUp')
  await expect(card).toHaveAttribute('data-card', first ?? '')
  await card.locator('[data-feedback]').click()
  await page.locator('[data-response="hide"]').click()
  await expect(card).toHaveAttribute('data-card', second ?? '')
  await page.goBack()
  await expect(home).toHaveAttribute('aria-current', 'page')
  await page.goBack()
  await expect(card).toHaveAttribute('data-card', second ?? '')
  await expect(card).toHaveAttribute('data-position', '0')
  await expect(card.locator('h1')).toBeFocused()
  await card.locator('[data-reveal]').click()
  await page.locator('#streamPaths [href="#you"]').click()
  await page.locator('[data-reset-feed]').click()
  await page.goBack()
  await expect(page.locator('#stream h1')).toHaveText('Ikuti topik untuk mulai')
  await expect(page.locator('#stream h1')).toBeFocused()
  await expect(card).toHaveCount(0)
})

test('restoring hidden stories preserves recent stories, position and revealed answers', async ({
  page,
}) => {
  await page.goto('/feed/?lang=en#feed')
  await page.locator('[data-skip]').click()
  await page.locator('[data-feedback]').click()
  await page.locator('[data-response="hide"]').click()
  await page.locator('[data-card] h1').press('ArrowDown')
  await expect(page.locator('[data-card]')).toHaveAttribute('data-position', '1')
  await page.locator('[data-reveal]').click()
  const card = page.locator('[data-card]')
  const id = await card.getAttribute('data-card')
  await page.locator('#streamPaths [href="#you"]').click()
  await page.locator('[data-unhide]').click()
  await expect(page.locator('[data-unhide]')).toHaveCount(0)
  await expect(page.locator('#stream details a')).toHaveAttribute('href', `#read=${id}`)
  await page.locator('#stream-start').click()
  await page.locator('[data-open-stories]').click()
  await expect(card).toHaveAttribute('data-card', id ?? '')
  await expect(card).toHaveAttribute('data-position', '1')
  await expect(card.locator('[data-insight]')).toBeVisible()
})

for (const from of ['You', 'story']) {
  test(`unfollowing from ${from} corrects the explanation without replacing the card`, async ({
    page,
  }) => {
    // Keep an unanswered non-mystery card: revealing it would give review precedence.
    await page.clock.setFixedTime(new Date('2026-12-29T06:00:00Z'))
    await seed(page, {
      ...emptyProfile(),
      following: ['IDN'],
      countries: ['IDN'],
      hidden: otherIndonesia,
    })
    await page.goto('/feed/?lang=en#feed')
    const card = page.locator('[data-card]')
    const first = await card.getAttribute('data-card')
    const reason = page.locator('#stream dialog p')
    await expect(card).toHaveAttribute('data-card', 'indonesia-coal-exports')
    await card.locator('[data-feedback]').click()
    await expect(reason).toContainText('You follow')
    if (from === 'You') {
      await page.keyboard.press('Escape')
      await page.locator('#streamPaths [href="#you"]').click()
      await page.locator('[data-unfollow="IDN"]').click()
      await page.locator('#stream-start').click()
      await page.locator('[data-open-stories]').click()
      await card.locator('[data-feedback]').click()
    } else await page.locator('[data-follow="IDN"]').click()
    await expect(card).toHaveAttribute('data-card', first ?? '')
    await expect(reason).toHaveText('Matches a place you chose.')
  })
}

for (const [j, lang] of ['en', 'id'].entries()) {
  test(`expanded evidence pairs the original question with the exact answer (${lang})`, async ({
    page,
  }) => {
    for (const id of ['new-zealand-renewables', 'philippines-nickel']) {
      const card = cards.find((c) => c.id === id)
      if (!card) throw Error(id)
      const question = card.title[j]
      await page.goto(`/feed/?lang=${lang}#practice=${id}`)
      const article = page.locator(`[data-card="${id}"]`)
      await expect(article.locator('h1')).toBeVisible()
      await expect(article).not.toContainText(question)
      if (id === 'philippines-nickel') await article.locator('[data-pick="1"]').click()
      await article.locator('[data-reveal]').click()
      const answer = article.locator('[data-insight]')
      await expect(answer).toBeFocused()
      await expect(answer).toHaveText(card.insight[j])
      await expect(article.locator('.feedNotes').getByText(question, { exact: true })).toBeVisible()
      await expect(answer).toHaveAccessibleName(question)
      await expect(answer).toHaveAccessibleDescription(card.insight[j])
    }
  })
}

for (const viewport of [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 1440, height: 920 },
]) {
  test.describe(`sharing at ${viewport.width}px`, () => {
    const phone = viewport.width < 941
    test.use({ viewport, hasTouch: phone })
    for (const lang of ['en', 'id']) {
      test(`empty #read= offers localized recovery to Discover (${lang})`, async ({ page }) => {
        await page.goto(`/feed/?lang=${lang}#read=`)
        const ui = page.locator('#stream')
        const unavailable =
          lang === 'en' ? 'This story is unavailable' : 'Cerita ini tidak tersedia'
        const recovery = ui.locator('a[href="#browse"]')
        await expect(ui.locator('h1')).toHaveText(unavailable)
        await expect(ui.locator('h1')).toBeFocused()
        await expect(ui.locator('[data-card]')).toHaveCount(0)
        await expect(recovery).toContainText(
          lang === 'en' ? 'Discover other stories' : 'Temukan cerita lain',
        )
        if (phone) await recovery.tap()
        else await recovery.press('Enter')
        await expect(ui.locator('[data-search-stories]')).toBeVisible()
        await page.goBack()
        await expect(page).toHaveURL(/#read=$/)
        await expect(recovery).toBeFocused()
        await page.goForward()
        await expect(ui.locator('[data-search-stories]')).toBeVisible()
        await page.goto(`/feed/?lang=${lang}#read=indonesia-nickel`)
        await expect(ui.locator('[data-card="indonesia-nickel"]')).toBeVisible()
        await page.goto(`/feed/?lang=${lang}#read=missing-story`)
        await expect(ui.locator('h1')).toHaveText(unavailable)
        await page.locator('#stream-home').click()
        await expect(page).toHaveURL(/#home$/)
        await expect(ui).toBeHidden()
        await expect(page.locator('#leaders')).toBeVisible()
      })

      test(`sharing after Back uses the language selected in You (${lang})`, async ({
        page,
        baseURL,
      }) => {
        const story = '#read=philippines-nickel'
        const active = lang === 'en' ? 'id' : 'en'
        await page.goto(`/feed/?lang=${lang}&token=private${story}`)
        await expect(page.locator('#stream')).toHaveAttribute('lang', lang)
        await page.locator('#streamPaths [href="#you"]').click()
        await page.locator('#stream [data-lang]').click()
        await expect(page.locator('html')).toHaveAttribute('lang', active)
        await page.goBack()
        await expect(page.locator('#stream')).toHaveAttribute('lang', active)
        const share = page.locator('[data-card="philippines-nickel"] [data-share]')
        await expect(share).toHaveAccessibleName(active === 'id' ? 'Bagikan' : 'Share')
        if (phone) await share.tap()
        else await share.press('Enter')
        const field = page.locator('[data-notice] input')
        await expect(field).toBeFocused()
        expect(await field.inputValue()).toBe(`${baseURL}/feed/?lang=${active}${story}`)
      })

      test(`mystery links wait for a guess or evidence (${lang})`, async ({ page, baseURL }) => {
        const hint =
          lang === 'en'
            ? 'Guess the country or open Evidence and sources before sharing.'
            : 'Tebak negaranya atau buka Penjelasan dan sumber sebelum membagikan cerita.'
        for (const [id, action] of [
          ['indonesia-nickel', '[data-pick="0"]'],
          ['new-zealand-renewables', '[data-reveal]'],
        ]) {
          await page.goto(`/feed/?lang=${lang}&token=private#practice=${id}`)
          const article = page.locator(`[data-card="${id}"]`)
          const share = article.locator('[data-share]')
          const activate = () => (phone ? share.tap() : share.press('Enter'))
          await activate()
          expect(await article.locator('input').count()).toBe(0)
          await expect(share).toBeFocused()
          const notice = article.getByRole('status')
          await expect(notice).toHaveText(hint)
          await expect(notice).toBeInViewport({ ratio: 1 })
          await expect(article.locator('[data-reveal]')).toHaveAttribute('aria-expanded', 'false')
          await expect(article.locator('[data-outcome]')).toBeEmpty()
          await article.locator(action).click()
          await expect(notice).not.toContainText(hint)
          await activate()
          const field = notice.getByRole('textbox')
          await expect(field).toBeFocused()
          await expect(field).toHaveValue(`${baseURL}/feed/?lang=${lang}#read=${id}`)
        }
      })
    }
  })
}

for (const lang of ['en', 'id']) {
  test(`report links identify ordinary stories but not unanswered mysteries (${lang})`, async ({
    page,
  }) => {
    const issues = 'https://github.com/andikadeveloper/worlens/issues/new'
    const dialog = page.getByRole('dialog')
    async function checkReport(id?: string) {
      await page.locator('[data-feedback]').click()
      const report = dialog.locator('[data-report]')
      const expected = id ? `${issues}?title=${encodeURIComponent('Story: ' + id)}` : issues
      expect(await report.getAttribute('href')).toBe(expected)
      await dialog.locator('[data-dismiss]').click()
      await expect(page.locator('dialog.feedFeedback')).toHaveCount(0)
    }
    for (const [id, action] of [
      ['indonesia-nickel', '[data-pick="0"]'],
      ['new-zealand-renewables', '[data-reveal]'],
    ]) {
      await page.goto(`/feed/?lang=${lang}#practice=${id}`)
      const card = page.locator(`[data-card="${id}"]`)
      await expect(card.locator('[data-outcome]')).toBeEmpty()
      await checkReport()
      await card.locator(action).click()
      await checkReport(id)
    }
    await page.goto(`/feed/?lang=${lang}#read=hormuz-week`)
    await checkReport('hormuz-week')
  })
}

test('offline sharing reveals only the story fragment after a mystery guess', async ({
  page,
  context,
}) => {
  await context.setOffline(true)
  const file = pathToFileURL('out/feed/index.html').href
  const story = '#read=indonesia-nickel'
  for (const lang of ['en', 'id']) {
    await page.goto(`${file}?lang=${lang}&token=private#practice=indonesia-nickel`)
    await expect(page.locator('#stream')).toHaveAttribute('lang', lang)
    const share = page.locator('[data-share]')
    const field = page.locator('[data-notice] input')
    await share.click()
    await expect(field).toHaveCount(0)
    await page.locator('[data-pick="0"]').click()
    await share.click()
    await expect(field).toHaveValue(story)
  }
})

test('ordinary stories can still be shared without a choice', async ({ page, baseURL }) => {
  await page.goto('/feed/?lang=en#read=philippines-nickel')
  await page.locator('[data-share]').click()
  await expect(page.locator('[data-notice] input')).toHaveValue(
    `${baseURL}/feed/?lang=en#read=philippines-nickel`,
  )
})

test('shared stories retain only a supported locale, never credentials or private queries', async ({
  page,
  baseURL,
}) => {
  const story = '#read=indonesia-nickel'
  for (const lang of ['en', 'id', 'private']) {
    const url = new URL(`/feed/?token=private&lang=${lang}&lang=other${story}`, baseURL)
    url.username = 'reader'
    url.password = 'example'
    await page.goto(url.href)
    await page.locator('[data-reveal]').click()
    await page.locator('[data-share]').click()
    const query = lang === 'private' ? '' : `?lang=${lang}`
    await expect(page.locator('[data-notice] input')).toHaveValue(
      `${baseURL}/feed/${query}${story}`,
    )
  }
})

test('Discover searches geographic and editorial results; local copies exclude activity and can be removed', async ({
  page,
}) => {
  await page.goto('/explore/?lang=en#browse')
  const stream = page.locator('#stream'),
    query = stream.locator('[data-search-stories]')
  await expect(query).toBeVisible({ timeout: 2000 })
  await query.fill('Indonesia')
  await expect(stream.locator('[data-results] a[href*="country=IDN"]').first()).toBeVisible()
  const story = stream.locator('[data-results] a[href^="#read="]').first()
  await story.click()
  await stream.locator('[data-save]').click()
  await stream.locator('[data-reveal]').click()
  const key = 'worlens.feed.copy.1'
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBeNull()
  await page.locator('#streamPaths [href="#you"]').click()
  await stream.locator('[data-local-copy]').click()
  const copy = await page.evaluate((k) => localStorage.getItem(k), key)
  expect(copy).toBeTruthy()
  expect(copy).not.toMatch(/history|signal|time|session/i)
  await page.reload()
  await expect(stream.locator('[data-bookmarks] a')).toHaveCount(1)
  await stream.locator('[data-reset-feed]').click()
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBeNull()
  await expect(stream.locator('[data-bookmarks] a')).toHaveCount(0)
  await page.reload()
  await expect(stream.locator('[data-bookmarks] a')).toHaveCount(0)
})
test('blocked deletion warns but clears the tab, activity, search and deck', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/feed/?lang=id#feed')
  await page.locator('[data-choice="trade"]').click()
  await page.locator('[data-apply]').click()
  await page.locator('[data-card] h1').press('ArrowDown')
  await expect(page.locator('[data-card]')).toHaveAttribute('data-position', '1')
  await page.locator('[data-save]').click()
  await page.locator('[data-reveal]').click()
  await page.locator('#streamPaths [href="#browse"]').click()
  const search = page.locator('[data-search-stories]')
  await search.fill('IDN')
  await page.locator('#streamPaths [href="#you"]').click()
  await expect(page.getByText('Cerita terakhir')).toHaveCount(1)
  await page.locator('[data-local-copy]').click()
  await page.evaluate(() => {
    Storage.prototype.removeItem = () => {
      throw new Error('blocked')
    }
  })
  await page.locator('[data-reset-feed]').click()
  await expect(page.locator('[data-local-status]')).toContainText(
    'Salinan peramban tidak dapat dihapus',
  )
  await expect(page.locator('[data-local-status]')).toBeInViewport()
  await expect(page.locator('[data-preferences]')).toHaveText('Seluruh dunia')
  await expect(page.locator('[data-bookmarks] a')).toHaveCount(0)
  await expect(page.getByText('Cerita terakhir')).toHaveCount(0)
  await page.locator('#streamPaths [href="#browse"]').click()
  await expect(search).toHaveValue('')
  await page.locator('#stream-start').click()
  await page.locator('[data-open-stories]').click()
  await expect(page.locator('[data-card]')).toHaveAttribute('data-position', '0')
  await page.locator('[data-card] h1').press('ArrowUp')
  await expect(page.locator('[data-card]')).toHaveAttribute('data-position', '0')
  await expect(page.locator('[data-reveal]')).toBeVisible()
})

test('Today offers dated learning, not fake current events; no requests in portable reader', async ({
  page,
}) => {
  const calls: string[] = []
  page.on('request', (req) => {
    if (req.resourceType() === 'fetch') calls.push(req.url())
  })
  await page.goto('/explore/?lang=en#brief')
  await expect(page.locator('[data-brief] a')).toHaveCount(3, { timeout: 2200 })
  await expect(page.locator('#stream')).toContainText('Historical data')
  expect(calls).toEqual([])
})
test('pausing adaptation is legible, and a fresh survey can switch languages without losing selections', async ({
  page,
}) => {
  await page.goto('/feed/?lang=en#feed')
  const root = page.locator('#stream')
  await root.locator('[data-choice="trade"]').click()
  await root.locator('[data-lang]').click({ timeout: 1800 })
  await expect(root.locator('[data-choice="trade"]')).toHaveAttribute('aria-pressed', 'true')
  await expect(root.locator('h1')).toHaveText('Apa yang menarik bagimu?')
  await root.locator('[data-apply]').click()
  await page.locator('#streamPaths [href="#you"]').click()
  const pause = root.locator('[data-adapt]')
  await expect(pause).toHaveCSS('background-color', 'rgb(0, 103, 86)')
  await pause.click()
  await expect(pause).toBeFocused()
  await expect(pause).toHaveAttribute('aria-pressed', 'false')
})
test('canceling an interest edit preserves activity, adaptation and the revealed card', async ({
  page,
}) => {
  await page.goto('/feed/?lang=en#feed')
  await page.locator('[data-skip]').click()
  await page.locator('[data-card] h1').press('ArrowDown')
  await expect(page.locator('[data-card]')).toHaveAttribute('data-position', '1')
  await page.locator('[data-reveal]').click()
  const you = page.locator('#streamPaths [href="#you"]')
  await you.click()
  await page.locator('#stream [href="#interests"]').click()
  await page.locator('[data-choice="trade"]').click()
  await page.locator('[data-session-choice]').uncheck()
  await page.locator('[data-skip]').click()
  await you.click()
  await expect(page.locator('[data-adapt]')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText('Recent stories')).toBeVisible()
  await expect(page.locator('[data-preferences]')).toHaveText('Global mix')
  await page.locator('#stream-start').click()
  await page.locator('[data-open-stories]').click()
  await expect(page.locator('[data-card]')).toHaveAttribute('data-position', '1')
  await expect(page.locator('[data-insight]')).toBeVisible()
})

test('the first survey supports opting out of adaptive ranking before viewing a card', async ({
  page,
}) => {
  await page.goto('/feed/?lang=en#feed')
  const root = page.locator('#stream')
  await root.locator('[data-session-choice]').uncheck({ timeout: 2000 })
  await root.locator('[data-skip]').click()
  await root.locator('[data-reveal]').click()
  await page.locator('#streamPaths [href="#you"]').click()
  await expect(root.locator('[data-adapt]')).toHaveAttribute('aria-pressed', 'false')
  await expect(root.getByText('Recent stories')).toHaveCount(0)
})
test('Discover browsing, related stories, feedback and a report link keep private choices local', async ({
  page,
}) => {
  await page.goto('/feed/?lang=en#browse')
  const root = page.locator('#stream')
  await root.locator('[data-browse-filter]').selectOption('topics:resources', { timeout: 2000 })
  await expect(root.locator('[data-results] a[href="#read=hormuz-week"]')).toHaveCount(0)
  await root.locator('[href="#read=indonesia-nickel"]').click()
  await root.locator('[data-reveal]').click()
  await expect(root.locator('[data-related] a').first()).toBeVisible()
  await root.locator('[data-feedback]').click()
  const url = new URL((await root.locator('[data-report]').getAttribute('href')) ?? '')
  expect(url.searchParams.get('title')).toBe('Story: indonesia-nickel')
  expect([...url.searchParams.keys()]).toEqual(['title'])
  await root.locator('[data-response="less"]').click()
  await expect(root.locator('[data-card]')).toHaveAttribute('data-card', 'indonesia-nickel')
  await page.goBack()
  await expect(root.locator('[data-browse-filter]')).toHaveValue('topics:resources')
})
test('short phone card keeps story choices visible above the menu and the mark legible', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/feed/?lang=en#read=indonesia-coal-exports')
  const root = page.locator('#stream')
  await expect(root.locator('.feedBrand svg g')).toHaveCSS('stroke', 'rgb(167, 243, 229)', {
    timeout: 1500,
  })
  await expect(root.locator('[data-pick]').first()).toBeInViewport({ ratio: 1 })
  const bottom = await root
    .locator('.feedPicks')
    .evaluate((el) => el.getBoundingClientRect().bottom)
  expect(bottom).toBeLessThanOrEqual(
    await page.locator('#streamPaths').evaluate((el) => el.getBoundingClientRect().top),
  )
})
