import { test, expect, type Locator } from '@playwright/test'

async function railPosition(link: Locator) {
  return link.evaluate((el) => {
    const nav = el.closest('#streamPaths')!
    const bounds = nav.getBoundingClientRect()
    const row = el.getBoundingClientRect()
    const hit = document.elementFromPoint(row.x + row.width / 2, row.y + row.height / 2)
    return {
      rail: nav.scrollTop,
      reader: document.querySelector('#stream')!.scrollTop,
      visible:
        row.width >= 44 &&
        row.height >= 44 &&
        row.top >= Math.max(0, bounds.top) - 1 &&
        row.bottom <= Math.min(innerHeight, bounds.bottom) + 1,
      hit: el.contains(hit),
    }
  })
}

async function switchWhileReading(ui: Locator, y: number | 'end', sticky = false) {
  const button = ui.locator('[data-lang]')
  await expect(button).toBeVisible()
  const lang = await ui.getAttribute('lang')
  // Sheet headers aren't sticky. Focus before scrolling, then activate with the
  // keyboard so a pointer action doesn't scroll the header back into view.
  if (!sticky) await button.focus()
  const before = await ui.evaluate(async (el, y) => {
    await document.fonts.ready
    el.scrollTop = y === 'end' ? el.scrollHeight : y
    return { y: el.scrollTop, entry: history.state.streamEntry }
  }, y)
  expect(before.y).toBeGreaterThan(0)
  if (sticky) {
    // Locator.click can scroll even a visible sticky button before pointerdown.
    const box = await button.boundingBox()
    if (!box) throw Error('Missing language button')
    await ui.page().mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  } else await ui.page().keyboard.press('Enter')
  await expect(ui).toHaveAttribute('lang', lang === 'en' ? 'id' : 'en')
  const after = await ui.evaluate((el) => ({
    y: el.scrollTop,
    max: el.scrollHeight - el.clientHeight,
    entry: history.state.streamEntry,
  }))
  expect(after.entry).toBe(before.entry)
  expect.soft(after.y).toBe(Math.min(before.y, after.max))
  await expect.soft(button).toBeFocused({ timeout: 1400 })
  return after.y
}

for (const lang of ['en', 'id']) {
  test(`language switch keeps the direct reading and Recent on their own entries (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
    await page.goto(`/feed/?lang=${lang}#read=indonesia-nickel`)
    const ui = page.locator('#stream'),
      pick = ui.locator('[data-pick="1"]'),
      related = ui.locator('[data-related]'),
      link = related.locator('a')
    await pick.click()
    await ui.locator('[data-reveal]').click()
    await related.locator('summary').click()
    await expect(link).toBeVisible()
    const href = await link.getAttribute('href')
    const y = await switchWhileReading(ui, 'end', true)
    await expect.soft(related).toHaveJSProperty('open', true, { timeout: 1400 })
    await expect(link).toHaveAttribute('href', href ?? '')
    await expect(pick).toHaveAttribute('aria-pressed', 'true')
    await expect(ui.locator('[data-insight]')).toBeVisible()
    await page.locator('#stream-you').click()
    const recent = ui.locator('details a[href="#read=indonesia-nickel"]')
    await ui.locator('summary').click()
    await expect(recent).toBeVisible()
    const recentY = await switchWhileReading(ui, 510)
    await expect(recent).toBeVisible({ timeout: 1400 })
    await page.goBack()
    await expect(related).toHaveJSProperty('open', true)
    expect(await ui.evaluate((el) => el.scrollTop)).toBe(y)
    await page.goForward()
    await expect(recent).toBeVisible()
    expect(await ui.evaluate((el) => el.scrollTop)).toBe(recentY)
    await ui.locator('[data-reset-feed]').click()
    await expect(ui.locator('details')).toHaveCount(0)
    await page.goBack()
    await expect(ui.locator('[data-card]')).toHaveAttribute('data-card', 'indonesia-nickel')
    await expect(pick).toHaveAttribute('aria-pressed', 'false')
    await expect(ui.locator('[data-insight]')).toHaveCount(0)
    expect(await ui.evaluate((el) => el.scrollTop)).toBe(0)
  })
  test(`language switch preserves filtered Discover and Today (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 300 })
    await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
    await page.goto(`/feed/?lang=${lang}#browse`)
    const ui = page.locator('#stream'),
      search = ui.locator('[data-search-stories]'),
      filter = ui.locator('[data-browse-filter]'),
      nickel = ui.locator('[data-results] a[href="#read=indonesia-nickel"]')
    await search.fill('IDN')
    await filter.selectOption('topics:resources')
    await expect(nickel).toBeVisible()
    await switchWhileReading(ui, 180)
    await expect(search).toHaveValue('IDN')
    await expect(filter).toHaveValue('topics:resources')
    await nickel.click()
    await ui.locator('[href="#brief"]').click()
    const links = ui.locator('[data-brief] a')
    const list = async () => {
      await expect(links).toHaveCount(3)
      return links.evaluateAll((rows) => rows.map((row) => row.getAttribute('href')))
    }
    const original = await list()
    await switchWhileReading(ui, 'end')
    expect(await list()).toEqual(original)
  })
  for (const route of ['feed', 'following']) {
    test(`language switch keeps the active ${route} visit, not the previous card (${lang})`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 320, height: 300 })
      await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
      await page.goto(`/feed/?lang=${lang}#read=indonesia-nickel`)
      const ui = page.locator('#stream'),
        card = ui.locator('[data-card]')
      if (route === 'following') {
        await ui.locator('[data-pick="1"]').click()
        await ui.locator('[data-feedback]').click()
        await ui.locator('[data-follow="IDN"]').click()
        await ui.locator('[data-dismiss]').click()
        await expect(ui.locator('dialog')).toHaveCount(0)
      }
      const tab = ui.locator(`[href="#${route}"]`)
      await tab.click()
      if (route === 'feed') await ui.locator('[data-skip]').click()
      await expect(tab).toHaveAttribute('aria-current', 'page')
      await expect(card).toHaveAttribute('data-position', '0')
      await card.locator('[data-reveal]').click()
      await card.locator('[data-insight]').focus()
      await ui.evaluate((el) => {
        el.scrollTop = el.scrollHeight
      })
      await page.keyboard.press('PageDown')
      await expect(card).toHaveAttribute('data-position', '1')
      expect(await ui.evaluate((el) => el.scrollTop)).toBe(0)
      const id = await card.getAttribute('data-card')
      await card.locator('[data-reveal]').click()
      await card.locator('[data-related] summary').click()
      const y = await switchWhileReading(ui, 220, true)
      await expect(card).toHaveAttribute('data-position', '1')
      await expect(card).toHaveAttribute('data-card', id ?? '')
      const related = card.locator('[data-related]')
      await expect(related).toHaveJSProperty('open', true, { timeout: 1400 })
      await ui.locator('[href="#brief"]').click()
      await expect(ui.locator('[data-brief] a')).toHaveCount(3)
      await page.evaluate((route) => {
        location.hash = route
      }, route)
      await expect(related).toHaveJSProperty('open', false)
      expect(await ui.evaluate((el) => el.scrollTop)).toBe(0)
      await page.goBack()
      await expect(ui.locator('[data-brief]')).toBeVisible()
      await page.goBack()
      await expect(related).toHaveJSProperty('open', true)
      expect(await ui.evaluate((el) => el.scrollTop)).toBe(y)
    })
  }
  test(`Unavailable story links recover through Discover (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto(`/feed/?lang=${lang}#read=not-a-real-story`)
    const ui = page.locator('#stream')
    await expect(ui.locator('h1')).toHaveText(
      lang === 'en' ? 'This story is unavailable' : 'Cerita ini tidak tersedia',
      { timeout: 1400 },
    )
    const discover = ui.locator('[href="#browse"]')
    await expect(discover).toContainText(lang === 'en' ? 'Discover' : 'Temukan')
    await discover.press('Enter')
    await expect(page).toHaveURL(/#browse$/)
    await ui.locator('[data-search-stories]').fill('#read=indonesia-nickel')
    await ui.locator('[href="#read=indonesia-nickel"]').press('Enter')
    await expect(ui.locator('[data-card]')).toHaveAttribute('data-card', 'indonesia-nickel')
  })
  test(`Today history keeps only this entry’s ordered reading list (${lang})`, async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto(`/feed/?lang=${lang}#brief`)
    const ui = page.locator('#stream'),
      links = ui.locator('[data-brief] a')
    const list = () => links.evaluateAll((rows) => rows.map((row) => row.getAttribute('href')))
    const original = await list()
    expect(original).toHaveLength(3)
    const scroll = await ui.evaluate((el) => {
      el.scrollTop = 40
      return el.scrollTop
    })
    expect(scroll).toBeGreaterThan(0)
    await links.first().press('Enter')
    await ui.locator('[data-reveal]').click()
    await page.goBack()
    await expect(links).toHaveCount(3)
    expect(await list()).toEqual(original)
    await expect(links.first()).toBeFocused()
    expect(await ui.evaluate((el) => el.scrollTop)).toBe(scroll)
    expect(await page.evaluate(() => Object.keys(history.state))).toEqual(['streamEntry'])
    await page.goForward()
    await expect(ui.locator('[data-insight]')).toBeVisible()
    await ui.locator('[href="#brief"]').click()
    await expect(links).toHaveCount(3)
    const fresh = await list()
    expect(fresh).not.toEqual(original)
    await page.goBack()
    await page.goBack()
    await expect(links).toHaveCount(3)
    expect(await list()).toEqual(original)
    await expect(links.first()).toBeFocused()
    await page.goForward()
    await page.goForward()
    await expect(links).toHaveCount(3)
    expect(await list()).toEqual(fresh)
  })
  test(`Today history drops hidden stories and forgets the list on reset (${lang})`, async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
    await page.goto(`/feed/?lang=${lang}#brief`)
    const links = page.locator('[data-brief] a')
    const list = () => links.evaluateAll((rows) => rows.map((row) => row.getAttribute('href')))
    const original = await list()
    expect(original).toHaveLength(3)
    await links.first().click()
    await page.locator('[data-feedback]').click()
    await page.locator('[data-response="hide"]').click()
    await expect(page).toHaveURL(/#feed$/)
    await page.goBack()
    await page.goBack()
    await expect(links).toHaveCount(3)
    const updated = await list()
    expect(updated).not.toContain(original[0])
    expect(updated.slice(0, 2)).toEqual(original.slice(1))
    expect(new Set(updated).size).toBe(3)
    await page.locator('#stream-you').click()
    await page.locator('[data-reset-feed]').click()
    await page.goBack()
    await expect(links).toHaveCount(3)
    expect(await list()).toEqual(original)
  })
  for (const [width, height] of [
    [390, 844],
    [1440, 920],
  ])
    test(`Globe history restores rankings, scroll, camera and the global link (${lang} ${width})`, async ({
      browser,
    }) => {
      const page = await browser.newPage({
        viewport: { width, height },
        hasTouch: true,
        isMobile: width < 600,
        reducedMotion: 'reduce',
      })
      await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
      await page.goto(`/feed/?lang=${lang}#browse`)
      const nav = page.locator('#streamPaths'),
        you = page.locator('#stream-you')
      await nav.locator('[href="#home"]').tap()
      await expect(page.locator('#leaders')).toBeVisible()
      const url = page.url()
      const globe = page.locator('#globe')
      const frame = () => globe.evaluate((el: HTMLCanvasElement) => el.toDataURL())
      const initial = await frame()
      await globe.press('ArrowRight')
      const rotated = await frame()
      expect(rotated === initial).toBe(false)
      const rankings = page.locator('#rankings')
      await rankings.locator('summary').tap()
      await rankings.evaluate((el) => el.scrollIntoView())
      const position = () =>
        rankings.evaluate((el: HTMLDetailsElement) => ({ open: el.open, y: scrollY }))
      const before = await position()
      expect(before.open && before.y > 0).toBe(true)
      // A locator tap may scroll the document to center the sticky desktop header.
      const point = await you.evaluate((link) => {
        const { x, y, width, height } = link.getBoundingClientRect()
        return { x: x + width / 2, y: y + height / 2 }
      })
      await page.touchscreen.tap(point.x, point.y)
      for (let i = 0; i < 2; i++) {
        await expect(page.locator('#stream [data-reset-feed]')).toBeVisible()
        expect(await page.evaluate(() => Object.keys(history.state))).toEqual(['streamEntry'])
        await page.goBack()
        await expect(page).toHaveURL(url)
        await expect(rankings).toBeVisible()
        await page.evaluate(
          () =>
            new Promise<void>((done) =>
              requestAnimationFrame(() => requestAnimationFrame(() => done())),
            ),
        )
        expect(await position()).toEqual(before)
        await expect(you).toBeFocused()
        expect((await frame()) === rotated).toBe(true)
        if (!i) await page.goForward()
      }
      await page.close()
    })
  test(`classic history returns to the Learn feed link (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto(`/explore/?lang=${lang}#learn`)
    const link = page.locator('#hub [href="#feed"]')
    await link.evaluate((el) => el.scrollIntoView({ block: 'center' }))
    const y = await page.evaluate(() => scrollY)
    expect(y).toBeGreaterThan(0)
    await link.press('Enter')
    await expect(page.locator('#stream [data-skip]')).toBeVisible()
    await page.goBack()
    await expect(link).toBeVisible()
    expect(await page.evaluate(() => scrollY)).toBe(y)
    await expect(link).toBeFocused()
  })
  test(`Today history expires at the UTC day boundary (${lang})`, async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-27T23:59:59Z'))
    await page.goto(`/feed/?lang=${lang}#brief`)
    const links = page.locator('[data-brief] a')
    const list = () => links.evaluateAll((rows) => rows.map((row) => row.getAttribute('href')))
    const yesterday = await list()
    expect(yesterday).toHaveLength(3)
    await page.locator('#stream-you').click()
    await page.clock.setFixedTime(new Date('2026-12-28T00:00:01Z'))
    await page.goBack()
    await expect(page.locator('#stream .feedLabel')).toHaveText('2026-12-28 UTC')
    const today = await list()
    expect(today).not.toEqual(yesterday)
    await page.reload()
    await expect(links).toHaveCount(3)
    expect(await list()).toEqual(today)
  })
  test(`classic history returns from the utilities feed link without changing the map URL (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 920 })
    await page.goto(`/explore/?lang=${lang}#home`)
    await page.locator('#rankings summary').click()
    const tools = page.locator('#utilities')
    await tools.click()
    const url = page.url()
    await page.locator('#modal [href="#feed"]').click()
    await expect(page.locator('#stream [data-skip]')).toBeVisible()
    await page.goBack()
    await expect(page).toHaveURL(url)
    await expect(page.locator('#modal')).toBeHidden()
    expect(await page.locator('#rankings').evaluate((el: HTMLDetailsElement) => el.open)).toBe(true)
    await expect(tools).toBeFocused()
  })
  test(`classic history restores an expanded Play panel only on a same-tab exit (${lang})`, async ({
    page,
  }) => {
    await page.goto(`/feed/?lang=${lang}#browse`)
    await page.locator('#stream [href="#practice"]').click()
    await page.locator('#stream [href="#play"]').click()
    await page.locator('#playJoin summary').click()
    const input = page.locator('#playInput'),
      you = page.locator('#stream-you')
    await expect(input).toBeVisible()
    const snapshot = () => page.evaluate(() => JSON.stringify([location.href, history.state]))
    const before = await snapshot()
    const newTab = page.context().waitForEvent('page')
    await you.click({ modifiers: ['ControlOrMeta'] })
    const other = await newTab
    await expect(other).toHaveURL(/#you$/)
    await other.close()
    expect(await snapshot()).toBe(before)
    await you.click()
    await expect(page.locator('#stream [data-reset-feed]')).toBeVisible()
    await page.goBack()
    await expect(you).toBeFocused()
    expect(await input.isVisible()).toBe(true)
  })
  for (const afterYou of [false, true])
    test(`Globe exit restores the latest Play visit (${lang}, ${afterYou ? 'after You' : 'fresh'})`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 320, height: 568 })
      await page.goto(`/feed/?lang=${lang}#browse`)
      await page.locator('#stream [href="#practice"]').click()
      await page.locator('#stream [href="#play"]').click()
      const summary = page.locator('#playJoin summary')
      const position = () =>
        page.locator('#playJoin').evaluate((el: HTMLDetailsElement) => ({
          open: el.open,
          y: scrollY,
          focus: document.activeElement?.id,
        }))
      await summary.click()
      await expect(page.locator('#playInput')).toBeVisible()
      if (afterYou) {
        await page.evaluate(() => scrollTo(0, 80))
        await page.locator('#stream-you').press('Enter')
        await expect(page.locator('#stream [data-reset-feed]')).toBeVisible()
        await page.goBack()
        expect(await position()).toEqual({ open: true, y: 80, focus: 'stream-you' })
        await summary.click()
      }
      await page.evaluate(() => scrollTo(0, 140))
      expect(await position()).toMatchObject({ open: !afterYou, y: 140 })
      const globe = page.locator('#stream-home')
      if (afterYou) await globe.evaluate((el: HTMLElement) => el.click())
      else await globe.press('Enter')
      await expect(page).toHaveURL(/#home$/)
      await expect(page.locator('#leaders')).toBeVisible()
      await page.goBack()
      await expect(page).toHaveURL(/#play$/)
      expect(await position()).toEqual({ open: !afterYou, y: 140, focus: 'stream-home' })
    })
  test(`global exits restore the bottom of localized My World (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 920 })
    await page.goto(`/feed/?lang=${lang}#you`)
    await page.locator('#stream [href="#my-world"]').click()
    const heading = page.locator('#hub h1')
    await expect(heading).toHaveText(lang === 'en' ? 'My World' : 'Duniaku')
    const y = await page.evaluate(() => {
      scrollTo(0, document.documentElement.scrollHeight)
      return scrollY
    })
    expect(y).toBeGreaterThan(0)
    for (const exit of ['home', 'you']) {
      const link = page.locator(`#stream-${exit}`)
      await link.evaluate((el: HTMLElement) => el.focus({ preventScroll: true }))
      expect(await page.evaluate(() => scrollY)).toBe(y)
      await page.keyboard.press('Enter')
      await expect(page.locator(exit === 'home' ? '#leaders' : '#stream h1')).toBeVisible()
      await page.goBack()
      await expect(heading).toBeVisible()
      await expect(link).toBeFocused()
      expect(await page.evaluate(() => scrollY)).toBe(y)
    }
  })
  test(`Globe leaves history untouched for new tabs and the same hash (${lang})`, async ({
    page,
  }) => {
    await page.goto(`/feed/?lang=${lang}#browse`)
    await page.locator('#stream [href="#practice"]').click()
    await page.locator('#stream [href="#play"]').click()
    await page.locator('#playJoin summary').click()
    const globe = page.locator('#stream-home')
    const snapshot = () => page.evaluate(() => [location.href, history.length, history.state])
    const play = await snapshot()
    const newTab = page.context().waitForEvent('page')
    await globe.click({ modifiers: ['ControlOrMeta'] })
    const other = await newTab
    await expect(other).toHaveURL(/#home$/)
    await other.close()
    expect(await snapshot()).toEqual(play)
    await globe.click()
    await expect(page.locator('#leaders')).toBeVisible()
    await page.locator('#rankings summary').click()
    const home = await snapshot()
    await globe.click()
    expect(await snapshot()).toEqual(home)
  })
  test(`survey history restores the exact unactivated control and position (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto(`/feed/?lang=${lang}#you`)
    const ui = page.locator('#stream'),
      edit = ui.locator('[href="#interests"]')
    await edit.press('Enter')
    await page.evaluate(() => document.fonts.ready)
    for (const selector of [
      '[data-session-choice]',
      '[data-search-place]',
      '[data-options="regions"] [data-choice="middle-east"]',
      '[data-options="topics"] [data-choice="history"]',
      'summary',
      '[data-options="formats"] [data-choice="history"]',
      '[data-options="level"] [data-choice="advanced"]',
      '[data-apply]',
      '[data-skip]',
      '[data-lang]',
    ]) {
      const target = ui.locator(selector)
      await target.focus()
      await target.evaluate((el) => el.scrollIntoView({ block: 'center' }))
      const position = () =>
        target.evaluate((el) => [el.closest('main')?.scrollTop, el.getBoundingClientRect().top])
      const before = await position()
      await expect(target).toBeFocused()
      await page.goBack()
      await expect(edit).toBeFocused()
      await page.goForward()
      await expect(target).toBeFocused({ timeout: 1400 })
      await expect(target).toBeInViewport({ ratio: 1 })
      expect(await position()).toEqual(before)
      if (selector === 'summary') await page.keyboard.press('Enter')
    }
  })
  test(`survey history preserves a deliberate scroll away from the focused topic (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto(`/feed/?lang=${lang}#you`)
    const ui = page.locator('#stream'),
      edit = ui.locator('[href="#interests"]'),
      topic = ui.locator('[data-options="topics"] [data-choice]').first()
    await edit.press('Enter')
    await topic.focus()
    await page.evaluate(() => document.fonts.ready)
    const y = await ui.evaluate((el) => {
      el.scrollTop = el.scrollHeight
      return el.scrollTop
    })
    await expect(topic).toBeFocused()
    expect(await topic.evaluate((el) => el.getBoundingClientRect().bottom)).toBeLessThan(
      await ui.evaluate((el) => el.getBoundingClientRect().top),
    )
    await page.goBack()
    await expect(edit).toBeFocused()
    await page.goForward()
    await expect(topic).toBeFocused()
    expect(await ui.evaluate((el) => el.scrollTop)).toBe(y)
  })
  test(`survey history keeps a visible region above the sticky footer after resize (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(`/feed/?lang=${lang}#you`)
    const ui = page.locator('#stream'),
      edit = ui.locator('[href="#interests"]'),
      region = ui.locator('[data-options="regions"] [data-choice]').first()
    await edit.press('Enter')
    await ui.locator('summary').click()
    await page.evaluate(() => document.fonts.ready)
    await region.focus()
    // Leave the button inside the shorter viewport but behind its footer without correction.
    const height = 568
    await region.evaluate((el, h) => {
      el.closest('#stream')!.scrollTop += el.getBoundingClientRect().bottom - (h - 24)
    }, height)
    const checkRegion = async () => {
      await expect(region).toBeFocused()
      await expect(region).toBeInViewport({ ratio: 1 })
      expect(await region.evaluate((el) => el.getBoundingClientRect().bottom)).toBeLessThanOrEqual(
        await ui.locator('.feedFoot').evaluate((el) => el.getBoundingClientRect().top),
      )
    }
    await checkRegion()
    await page.goBack()
    await expect(edit).toBeFocused()
    await page.setViewportSize({ width: 390, height })
    await page.goForward()
    await checkRegion()
  })
  test(`survey drafts keep filtered results private and cancel without applying (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(`/feed/?lang=${lang}#you`)
    const ui = page.locator('#stream'),
      edit = ui.locator('[href="#interests"]'),
      search = ui.locator('[data-search-place]'),
      session = ui.locator('[data-session-choice]'),
      country = ui.locator('[data-choice="IDN"]'),
      prefs = ui.locator('[data-preferences]')
    await edit.press('Enter')
    const snapshot = () =>
      page.evaluate(() =>
        JSON.stringify([location.href, history.state, localStorage, sessionStorage]),
      )
    const before = await snapshot()
    await ui.locator('[data-choice="trade"]').click()
    await ui.locator('summary').click()
    await ui.locator('[data-choice="map"]').click()
    await ui.locator('[data-choice="advanced"]').click()
    await session.uncheck()
    await search.fill('  IdN ')
    await country.focus()
    await country.evaluate((el) => el.scrollIntoView({ block: 'center' }))
    const y = await ui.evaluate((el) => el.scrollTop)
    await page.goBack()
    await expect(prefs).toHaveText(lang === 'en' ? 'Global mix' : 'Seluruh dunia')
    await expect(ui.locator('[data-adapt]')).toHaveAttribute('aria-pressed', 'true')
    await page.goForward()
    await expect(search).toHaveValue('  IdN ', { timeout: 1400 })
    await expect(country).toBeFocused()
    await expect(country).toBeInViewport({ ratio: 1 })
    expect(await ui.evaluate((el) => el.scrollTop)).toBe(y)
    await expect(country).toHaveAttribute('aria-pressed', 'false')
    await expect(ui.locator('details[open]')).toBeVisible()
    for (const id of ['trade', 'map', 'advanced'])
      await expect(ui.locator(`[data-choice="${id}"]`)).toHaveAttribute('aria-pressed', 'true')
    await expect(session).not.toBeChecked()
    expect(await snapshot()).toBe(before)
    await country.press('Enter')
    await ui.locator('[data-skip]').press('Enter')
    await expect(ui.locator('[data-card]')).toBeVisible()
    await page.goBack()
    await expect(prefs).toHaveText(lang === 'en' ? 'Global mix' : 'Seluruh dunia')
    await expect(ui.locator('[data-adapt]')).toHaveAttribute('aria-pressed', 'true')
    await edit.click()
    await expect(search).toHaveValue('')
    await expect(country).toHaveCount(0)
    await expect(session).toBeChecked()
  })
  test(`survey entries are independent and apply keeps newer bookmarks (${lang})`, async ({
    page,
  }) => {
    await page.goto(`/feed/?lang=${lang}#interests`)
    const ui = page.locator('#stream'),
      search = ui.locator('[data-search-place]'),
      trade = ui.locator('[data-choice="trade"]'),
      country = ui.locator('[data-choice="IDN"]'),
      you = page.locator('#stream-you')
    await trade.click()
    await search.fill('IDN')
    await country.press('Enter')
    await page.evaluate(() => {
      location.hash = '#read=indonesia-nickel'
    })
    await ui.locator('[data-save]').click()
    await you.click()
    const saved = ui.locator('[data-bookmarks] [href="#read=indonesia-nickel"]')
    await expect(saved).toBeVisible()
    await ui.locator('[href="#interests"]').click()
    await expect(search).toHaveValue('')
    await expect(trade).toHaveAttribute('aria-pressed', 'false')
    await search.fill('JPN')
    await page.goBack()
    await page.goBack()
    await page.goBack()
    await expect(search).toHaveValue('IDN', { timeout: 1400 })
    await expect(country).toBeFocused()
    await expect(country).toHaveAttribute('aria-pressed', 'true')
    await page.goForward()
    await page.goForward()
    await page.goForward()
    await expect(search).toHaveValue('JPN')
    await expect(search).toBeFocused()
    await page.goBack()
    await page.goBack()
    await page.goBack()
    await ui.locator('[data-apply]').click()
    await expect(ui.locator('[data-card]')).toBeVisible()
    await you.click()
    await expect(ui.locator('[data-preferences]')).toHaveText(
      lang === 'en' ? 'Trade · Indonesia' : 'Perdagangan · Indonesia',
    )
    await expect(saved).toBeVisible()
  })
  test(`survey returns to a deselected place until reset clears the draft (${lang})`, async ({
    page,
  }) => {
    await page.goto(`/feed/?lang=${lang}#you`)
    const ui = page.locator('#stream'),
      search = ui.locator('[data-search-place]'),
      country = ui.locator('[data-choice="IDN"]'),
      session = ui.locator('[data-session-choice]')
    await ui.locator('[href="#interests"]').click()
    await session.uncheck()
    await search.fill('IDN')
    await country.click()
    await search.clear()
    await country.press('Enter')
    await expect(country).toHaveAttribute('aria-pressed', 'false')
    await page.goBack()
    await page.goForward()
    await expect(country).toBeFocused({ timeout: 1400 })
    await expect(country).toHaveAttribute('aria-pressed', 'false')
    await country.press('Enter')
    await search.fill('private search')
    await page.goBack()
    await ui.locator('[data-reset-feed]').click()
    await page.goForward()
    await expect(search).toHaveValue('')
    await expect(country).toHaveCount(0)
    await expect(session).toBeChecked()
    await expect(ui.locator('h1')).toBeFocused()
  })
  test(`survey routes keep separate drafts when a language change removes a result (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto(`/feed/?lang=${lang}#feed`)
    const ui = page.locator('#stream'),
      search = ui.locator('[data-search-place]'),
      session = ui.locator('[data-session-choice]'),
      region = ui.locator('[data-choice="southeast-asia"]'),
      query = lang === 'en' ? 'Southeast Asia' : 'Asia Tenggara'
    await session.uncheck()
    await ui.locator('summary').click()
    await search.fill(query)
    await region.press('Enter')
    await page.evaluate(() => {
      location.hash = '#interests'
    })
    await expect(session).toBeChecked({ timeout: 1400 })
    await expect(region).toHaveAttribute('aria-pressed', 'false')
    await ui.locator('[data-lang]').click()
    await expect(ui).toHaveAttribute('lang', lang === 'en' ? 'id' : 'en')
    await page.goBack()
    await expect(search).toHaveValue(query)
    await expect(region).toHaveCount(0)
    await expect(search).toBeFocused({ timeout: 1400 })
    await expect(search).toBeInViewport({ ratio: 1 })
    await expect(ui.locator('details[open]')).toBeVisible()
    await expect(session).not.toBeChecked()
    await search.clear()
    await expect(region).toHaveAttribute('aria-pressed', 'true')
  })
  for (const action of ['skip', 'apply', 'pause']) {
    test(`first survey ${action} after a direct reading (${lang})`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 568 })
      await page.goto(`/feed/?lang=${lang}#read=hormuz-week`)
      const ui = page.locator('#stream'),
        pick = ui.locator('[data-pick="1"]'),
        insight = ui.locator('[data-insight]'),
        home = page.locator('#stream-start')
      await pick.click()
      await ui.locator('[data-reveal]').click()
      await expect(insight).toBeVisible()
      await home.click()
      await page.locator('[data-open-stories]').click()
      await ui.locator('[data-choice="trade"]').click()
      if (action === 'pause') await ui.locator('[data-session-choice]').uncheck()
      await ui.locator(action === 'apply' ? '[data-apply]' : '[data-skip]').click()
      await expect(ui.locator('[data-card]')).toBeVisible()
      await page.goBack()
      await expect(page.locator('[data-open-stories]')).toBeFocused()
      await page.goBack()
      await expect(ui.locator('[data-card]')).toHaveAttribute('data-card', 'hormuz-week')
      await expect(pick).toHaveAttribute('aria-pressed', String(action !== 'pause'), {
        timeout: 1400,
      })
      if (action !== 'pause') {
        await expect(insight).toBeVisible()
        await expect(home).toBeFocused()
      } else await expect(insight).not.toBeVisible()
      await page.locator('#stream-you').click()
      await expect(ui.locator('[data-adapt]')).toHaveAttribute(
        'aria-pressed',
        String(action !== 'pause'),
      )
      await expect(ui.locator('details a[href="#read=hormuz-week"]')).toHaveCount(
        action === 'pause' ? 0 : 1,
      )
      await expect(ui.locator('[data-preferences]')).toHaveText(
        action === 'apply'
          ? lang === 'en'
            ? 'Trade'
            : 'Perdagangan'
          : lang === 'en'
            ? 'Global mix'
            : 'Seluruh dunia',
      )
    })
  }
  test(`each Discover entry retains its own search and filter (${lang})`, async ({ page }) => {
    await page.goto(`/feed/?lang=${lang}#browse`)
    const ui = page.locator('#stream'),
      search = ui.locator('[data-search-stories]'),
      filter = ui.locator('[data-browse-filter]'),
      link = ui.locator('[data-results] a[href="#read=indonesia-nickel"]')
    await search.fill('IDN')
    await filter.selectOption('topics:resources')
    await link.click()
    await page.locator('#streamPaths [href="#browse"]').click()
    await search.fill('JPN')
    await filter.selectOption('topics:trade')
    await page.goBack()
    await page.goBack()
    await expect(search).toHaveValue('IDN', { timeout: 1400 })
    await expect(filter).toHaveValue('topics:resources')
    await expect(link).toBeFocused()
    await page.goForward()
    await page.goForward()
    await expect(search).toHaveValue('JPN')
    await expect(filter).toHaveValue('topics:trade')
    expect(await page.evaluate(() => Object.keys(history.state))).toEqual(['streamEntry'])
  })
  test(`wordmark updates the feed navigation after Play and Learn (${lang})`, async ({
    browser,
  }) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
    await page.goto(`/feed/?lang=${lang}#browse`)
    const nav = page.locator('#streamPaths'),
      current = nav.locator('[aria-current="page"]')
    for (const section of ['play', 'learn']) {
      if (section === 'play') await page.locator('#stream [href="#practice"]').tap()
      await page.locator(`#stream [href="#${section}"]`).tap()
      await expect(page.locator('#hub h1')).toBeVisible()
      await expect(current).toHaveAttribute('href', '#browse')
      await page.locator('#brand').tap()
      await expect(page).toHaveURL(/#home$/)
      await expect(page.locator('#leaders')).toBeVisible()
      await expect(current).toHaveAttribute('href', '#home', { timeout: 1400 })
      await nav.locator('[href="#browse"]').tap()
    }
    await page.close()
  })
  test(`Globe language switch translates the feed navigation (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 920 })
    await page.goto(`/feed/?lang=${lang}#browse`)
    const nav = page.locator('#streamPaths')
    await nav.locator('[href="#home"]').click()
    for (const next of [lang === 'en' ? 'id' : 'en', lang]) {
      await page.locator('#language').press('Enter')
      await expect(page.locator('html')).toHaveAttribute('lang', next)
      await expect(nav).toHaveAttribute('lang', next, { timeout: 1400 })
      await expect(nav).toHaveAccessibleName(next === 'en' ? 'Main navigation' : 'Navigasi utama')
      await expect(nav.locator('a')).toHaveText(
        next === 'en' ? ['Home', 'Learn', 'World'] : ['Beranda', 'Belajar', 'Dunia'],
      )
      await expect(nav.locator('[aria-current="page"]')).toHaveAttribute('href', '#home')
    }
  })
  test(`You language switch records only real atlas readings (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto(`/feed/?lang=${lang}#you`)
    const passport = page.locator('#stream [href="#my-world"]'),
      activity = page.locator('.worldActivity'),
      opened = lang === 'en' ? 'topics opened' : 'topik dibuka'
    for (const next of [lang === 'en' ? 'id' : 'en', lang]) {
      await page.locator('#stream [data-lang]').click()
      await expect(page.locator('#stream h1')).toHaveText(next === 'en' ? 'You' : 'Kamu')
    }
    await passport.click()
    await expect(activity).toContainText(`0 ${opened}`, { timeout: 1400 })
    await expect(page.locator('#resumeView')).toHaveCount(0)
    expect(await page.evaluate(() => localStorage.getItem('worlens.study.1'))).toBeNull()
    expect(await page.evaluate(() => localStorage.getItem('worlens.community.views.1'))).toBeNull()
    await page.locator('#directory').click()
    await page.locator('#query').fill('IDN')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/country=IDN.*profile=1/)
    await expect(page.locator('#streamPaths [aria-current="page"]')).toHaveAttribute(
      'href',
      '#home',
    )
    await page.locator('#stream-you').click()
    await passport.click()
    await expect(activity).toContainText(`1 ${opened}`)
    await expect(page.locator('#resumeView')).toContainText('Indonesia')
  })
  test(`feed navigation clears the reader at fractional widths (${lang})`, async ({ page }) => {
    // Zoom keeps half a CSS pixel representable in Chromium. Frame the built files
    // directly in this fixture: the preview server disallows embedding.
    await page.setViewportSize({ width: 1900, height: 1460 })
    await page.route('/viewport', (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><iframe name="reader" style="border:0;zoom:2;height:720px"></iframe>',
      }),
    )
    for (const app of ['explore', 'feed'])
      await page.route(`/${app}/**`, (route) => route.fulfill({ path: `out/${app}/index.html` }))
    await page.goto('/viewport')
    const frame = page.frame('reader')!
    for (const width of [940, 941, 940.5]) {
      await page.locator('iframe').evaluate((el, w) => (el.style.width = `${w}px`), width)
      await frame.goto(`/explore/?lang=${lang}#home`)
      await expect(frame.locator('#leaders')).toBeVisible()
      const dock = width <= 940
      await expect(frame.locator('#streamPaths')).toHaveCSS('position', 'fixed')
      await frame.goto(`/feed/?lang=${lang}#browse`)
      const nav = frame.locator('#streamPaths')
      await expect(nav).toHaveAttribute('lang', lang)
      await expect(frame.locator('[data-search-stories]')).toBeVisible()
      const layout = await nav.evaluate((el) => {
        const box = el.getBoundingClientRect()
        const reader = document.querySelector('#stream')!.getBoundingClientRect()
        return {
          mobile: matchMedia('(max-width: 940px)').matches,
          desktop: matchMedia('(min-width: 941px)').matches,
          fractional: matchMedia('(width: 940.5px)').matches,
          docked: box.top === reader.bottom && box.bottom === innerHeight,
          beside: box.right === reader.left && reader.bottom === innerHeight,
        }
      })
      expect(layout, `${width}px`).toEqual({
        mobile: dock,
        desktop: width >= 941,
        fractional: width === 940.5,
        docked: dock,
        beside: !dock,
      })
      const controls = nav.locator('a, button:visible')
      await expect(controls).toHaveCount(dock ? 3 : 4)
      for (const control of await controls.all())
        expect(await railPosition(control)).toMatchObject({ visible: true, hit: true })
    }
  })
  for (const compact of [false, true]) {
    test(`short desktop rail scrolls independently (${lang}, ${compact ? 'compact' : 'expanded'})`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1024, height: 180 })
      await page.goto(`/feed/?lang=${lang}#browse`)
      const nav = page.locator('#streamPaths'),
        toggle = nav.locator('[data-collapse]'),
        world = nav.locator('[href="#home"]'),
        stream = page.locator('#stream')
      if (compact) await toggle.click()
      await expect(toggle).toHaveAttribute('aria-expanded', String(!compact))
      await expect(world).toHaveAccessibleName(lang === 'en' ? 'World' : 'Dunia')
      await expect(world).not.toBeInViewport()
      await nav.hover()
      await page.mouse.wheel(0, 600)
      await expect(world).toBeInViewport({ ratio: 1, timeout: 1400 })
      expect(await nav.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
      expect(await stream.evaluate((el) => el.scrollTop)).toBe(0)
      await page.mouse.wheel(0, -600)
      await expect(toggle).toBeInViewport({ ratio: 1 })

      await toggle.focus()
      for (const control of [toggle, ...(await nav.locator('a').all())]) {
        if (control !== toggle) await page.keyboard.press('Tab')
        await expect(control).toBeFocused()
        await expect(control).toBeInViewport({ ratio: 1 })
        const box = await control.boundingBox()
        expect(box?.width).toBeGreaterThanOrEqual(44)
        expect(box?.height).toBeGreaterThanOrEqual(44)
      }
      await expect(world).toBeFocused()
      expect(await stream.evaluate((el) => el.scrollTop)).toBe(0)
      // Click the exposed target without Playwright scrolling it into view.
      const box = (await world.boundingBox())!
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
      await expect(page.locator('#leaders')).toBeVisible()
    })
    for (const changed of [false, true]) {
      test(`rail history restores independent offsets (${lang}, ${compact ? 'compact' : 'expanded'}, ${changed ? 'changed' : 'unchanged'})`, async ({
        page,
      }) => {
        await page.setViewportSize({ width: 1024, height: 180 })
        await page.goto(`/feed/?lang=${lang}#browse`)
        const nav = page.locator('#streamPaths'),
          world = nav.locator('[href="#home"]'),
          stream = page.locator('#stream')
        await expect(world).toHaveAccessibleName(lang === 'en' ? 'World' : 'Dunia')
        await page.evaluate(() => document.fonts.ready)
        if (compact) await nav.locator('[data-collapse]').click()
        await stream.evaluate((el) => (el.scrollTop = 350))
        await nav.hover()
        await page.mouse.wheel(0, 600)
        await expect(world).toBeInViewport({ ratio: 1 })
        await world.focus()
        const before = await railPosition(world)
        expect(before).toMatchObject({ reader: 350, visible: true, hit: true })
        expect(before.rail).toBeGreaterThan(0)
        await page.keyboard.press('Enter')
        await expect(page.locator('#leaders')).toBeVisible()
        if (changed) {
          await nav.hover()
          await page.mouse.wheel(0, -600)
          await expect(nav).toHaveJSProperty('scrollTop', 0)
          expect(await railPosition(world)).toMatchObject({ visible: false, hit: false })
        }
        const away = await railPosition(world)
        expect(away.rail).toBe(changed ? 0 : before.rail)
        await page.goBack()
        await expect(stream.locator('[data-search-stories]')).toBeVisible()
        await expect(world).toBeFocused()
        expect(await railPosition(world)).toEqual(before)

        // Deliberately leave focus on World while scrolling it out of sight.
        await nav.hover()
        await page.mouse.wheel(0, -600)
        await expect(nav).toHaveJSProperty('scrollTop', 0)
        await expect(world).toBeFocused()
        await page.goForward()
        await expect(page.locator('#leaders')).toBeVisible()
        expect(await railPosition(world)).toEqual(away)
        await page.goBack()
        await expect(world).toBeFocused()
        expect(await railPosition(world)).toEqual({
          rail: 0,
          reader: 350,
          visible: false,
          hit: false,
        })
      })
    }
  }
  for (const [width, height] of [
    [1440, 920],
    [390, 844],
  ]) {
    test(`rail history reveals a visible link after reflow (${lang}, ${width})`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height })
      await page.goto(`/feed/?lang=${lang}#browse`)
      const world = page.locator('#stream-home'),
        stream = page.locator('#stream')
      await expect(world).toBeVisible()
      await stream.evaluate((el) => (el.scrollTop = 350))
      await world.focus()
      const before = { rail: 0, reader: 350, visible: true, hit: true }
      expect(await railPosition(world)).toEqual(before)
      await page.keyboard.press('Enter')
      await expect(page.locator('#leaders')).toBeVisible()
      await page.setViewportSize({ width: 941, height: 190 })
      await page.goBack()
      await expect(world).toBeFocused()
      const restored = await railPosition(world)
      expect(restored).toMatchObject({ reader: 350, visible: true, hit: true })
      expect(restored.rail).toBeGreaterThan(0)
      await page.goForward()
      await expect(page.locator('#leaders')).toBeVisible()
      await page.setViewportSize({ width: 320, height: 568 })
      await page.goBack()
      await expect(world).toBeFocused()
      expect(await railPosition(world)).toEqual(before)
      await expect(page.locator('#streamPaths')).toHaveCSS('position', 'fixed')
    })
  }
  test(`desktop menu announces the next toggle action (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 920 })
    await page.goto(`/feed/?lang=${lang}#browse`)
    const button = page.locator('#streamPaths [data-collapse]')
    await button.click()
    await expect(button).toHaveAccessibleName(lang === 'en' ? 'Expand menu' : 'Perluas menu', {
      timeout: 1400,
    })
    await expect(button).toBeFocused()
    await button.click()
    await expect(button).toHaveAccessibleName(lang === 'en' ? 'Collapse menu' : 'Ciutkan menu')
  })
}

for (const lang of ['en', 'id'])
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [1440, 920],
  ]) {
    test(`stream: ${lang} ${width} choose interests, navigate and return`, async ({ browser }) => {
      const page = await browser.newPage({
        viewport: { width, height },
        hasTouch: width < 600,
        reducedMotion: 'reduce',
      })
      const errors: string[] = []
      page.on('pageerror', (err) => errors.push(err.message))
      await page.goto(`/explore/?lang=${lang}#feed`)
      const ui = page.locator('#stream')
      await expect(ui.locator('h1')).toHaveText(
        lang === 'en' ? 'What draws you in?' : 'Apa yang menarik bagimu?',
        { timeout: 2500 },
      )
      await ui.locator('[data-choice="resources"]').click()
      await ui.locator('[data-search-place]').fill('IDN')
      await ui.locator('[data-choice="IDN"]').click()
      await ui.locator('[data-apply]').click()
      const nav = page.locator('#streamPaths')
      await expect(nav.locator('a')).toHaveText(
        lang === 'en' ? ['Home', 'Learn', 'World'] : ['Beranda', 'Belajar', 'Dunia'],
      )
      await nav.locator('[href="#browse"]').click()
      await ui.locator('[href="#practice"]').click()
      await ui.locator('[href="#play"]').click()
      await expect(page.locator('#playStats')).toBeVisible()
      await page.goBack()
      await expect(ui.locator('[href="#play"]')).toBeFocused()
      await page.locator('#stream-you').click()
      await ui.locator('[href="#interests"]').click()
      await expect(ui.locator('[data-choice="IDN"]')).toHaveAttribute('aria-pressed', 'true')
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      expect(errors).toEqual([])
      await page.close()
    })
  }
