import { test, expect, type Locator, type Page } from '@playwright/test'
import { cards } from '../packages/atlas/src/feed-catalog.ts'

for (const lang of ['en', 'id']) {
  test(`Back keeps the reordered Recent link in view (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    const ui = page.locator('#stream')
    const stories = cards.slice(0, 14)
    for (const { id } of stories) {
      await page.goto(`/feed/?lang=${lang}#read=${id}`)
      await expect(ui.locator('[data-card]')).toHaveAttribute('data-card', id)
      await ui.locator('[data-reveal]').click()
      await expect(ui.locator('[data-insight]')).toBeVisible()
    }
    await page.locator('#stream-you').click()
    const recent = ui.locator('details')
    await recent.locator('summary').click()
    const rows = recent.locator('a')
    await expect(rows).toHaveCount(stories.length)
    const href = `#read=${stories[0].id}`
    await expect(rows.last()).toHaveAttribute('href', href)
    const link = recent.locator(`a[href="${href}"]`)
    await link.focus()
    await link.evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await expect(link).toBeInViewport({ ratio: 1 })
    await link.press('Enter')
    await expect(ui.locator('[data-card]')).toHaveAttribute('data-card', stories[0].id)
    await ui.locator('canvas').press('ArrowRight')
    await page.goBack()
    await expect(rows.first()).toHaveAttribute('href', href)
    await expect(link).toBeFocused()
    await expect(link).toBeInViewport({ ratio: 1, timeout: 1500 })

    // Promoting a nearby row should leave the original scroll offset alone.
    const next = rows.nth(1)
    await next.focus()
    await expect(next).toBeInViewport({ ratio: 1 })
    const nextHref = await next.getAttribute('href')
    const y = await ui.evaluate((el) => el.scrollTop)
    await next.press('Enter')
    await ui.locator('canvas').press('ArrowRight')
    await page.goBack()
    await expect(rows.first()).toHaveAttribute('href', nextHref ?? '')
    await expect(rows.first()).toBeFocused()
    await expect(rows.first()).toBeInViewport({ ratio: 1 })
    expect(await ui.evaluate((el) => el.scrollTop)).toBe(y)
  })
}

async function checkReturn(
  page: Page,
  target: Locator,
  leave: () => Promise<void>,
  restore: () => Promise<void>,
  edge: 'top' | 'bottom' = 'bottom',
) {
  const position = async () => {
    await expect(target).toBeFocused()
    const result = await target.evaluate((el) => {
      const panel = el.closest('#stream')!
      const bounds = panel.getBoundingClientRect()
      const row = el.getBoundingClientRect()
      const hit = document.elementFromPoint(row.x + row.width / 2, row.y + row.height / 2)
      return {
        scroll: panel.scrollTop,
        top:
          row.top -
          (panel.querySelector('.feedTabs')?.getBoundingClientRect().bottom ?? bounds.top),
        bottom: bounds.bottom - row.bottom,
        hit: el.contains(hit),
      }
    })
    expect(result.top).toBeGreaterThanOrEqual(-1)
    expect(result.bottom).toBeGreaterThanOrEqual(-1)
    expect(result.hit).toBe(true)
    return result.scroll
  }
  await target.focus()
  if (edge === 'top') {
    await target.evaluate((el) => {
      const panel = el.closest('#stream')!
      const tabs = panel.querySelector('.feedTabs')!.getBoundingClientRect()
      panel.scrollBy(0, el.getBoundingClientRect().top - tabs.bottom - 3)
    })
  } else await target.evaluate((el) => el.scrollIntoView({ block: 'end' }))
  const y = await position()
  await leave()
  await restore()
  expect(await position()).toBe(y)
  await leave()
  await page.setViewportSize({ width: 390, height: 568 })
  await restore()
  await position()
}

for (const lang of ['en', 'id']) {
  for (const source of ['Discover', 'Related']) {
    test(`Back keeps the ${source} link visible after resize (${lang})`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 })
      await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
      const discover = source === 'Discover'
      await page.goto(`/feed/?lang=${lang}#${discover ? 'browse' : 'read=indonesia-nickel'}`)
      const root = page.locator('#stream')
      const related = root.locator('[data-related]')
      if (!discover) {
        await root.locator('[data-reveal]').click()
        await related.locator('summary').click()
      }
      const link = discover
        ? root.locator('[data-results] a[href="#read=egypt-ukraine-grain"]')
        : related.locator('a')
      const href = await link.getAttribute('href')
      if (!href?.startsWith('#read=')) throw Error('Missing story link')
      await page.evaluate(() => document.fonts.ready)
      await checkReturn(
        page,
        link,
        async () => {
          await page.keyboard.press('Enter')
          await expect(root.locator('[data-card]')).toHaveAttribute('data-card', href.slice(6))
        },
        async () => {
          await page.goBack()
          if (!discover) await expect(related).toHaveJSProperty('open', true)
          await expect(link).toHaveAttribute('href', href)
        },
      )
    })
  }

  test(`Forward keeps Share below the sticky tabs after resize (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
    await page.goto(`/feed/?lang=${lang}#browse`)
    const root = page.locator('#stream')
    await root.locator('[data-results] a[href="#read=indonesia-nickel"]').press('Enter')
    await root.locator('[data-reveal]').click()
    const related = root.locator('[data-related]')
    await related.locator('summary').click()
    await page.evaluate(() => document.fonts.ready)
    await checkReturn(
      page,
      root.locator('[data-share]'),
      async () => {
        await page.goBack()
        await expect(root.locator('[data-search-stories]')).toBeVisible()
      },
      async () => {
        await page.goForward()
        await expect(related).toHaveJSProperty('open', true)
      },
      'top',
    )
  })

  for (const source of ['Today', 'You']) {
    test(`Forward keeps the unactivated ${source} button visible after resize (${lang})`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 390, height: 844 })
      await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
      await page.goto(`/feed/?lang=${lang}#read=indonesia-nickel`)
      const today = source === 'Today'
      const root = page.locator('#stream')
      await page.locator(today ? '#stream [href="#brief"]' : '#stream-you').press('Enter')
      await page.evaluate(() => document.fonts.ready)
      const button = root.locator(today ? '[data-calendar]' : '[data-local-copy]')
      await checkReturn(
        page,
        button,
        async () => {
          await page.goBack()
          await expect(root.locator('[data-card]')).toHaveAttribute('data-card', 'indonesia-nickel')
        },
        async () => {
          await page.goForward()
        },
      )
    })
  }

  test(`Forward preserves a deliberate scroll away from Discover search after resize (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(`/feed/?lang=${lang}#you`)
    const discover = page.locator('#stream-browse')
    await discover.press('Enter')
    const root = page.locator('#stream')
    const search = root.locator('[data-search-stories]')
    await search.focus()
    await page.evaluate(() => document.fonts.ready)
    await root.evaluate((el) => el.scrollBy(0, 1200))
    const scroll = () => root.evaluate((el) => el.scrollTop)
    const y = await scroll()
    await expect(search).not.toBeInViewport()
    await page.goBack()
    await expect(discover).toBeFocused()
    await page.setViewportSize({ width: 390, height: 568 })
    await page.goForward()
    await expect(search).toBeFocused()
    expect(await scroll()).toBe(y)
  })
}

async function openEvidence(page: Page, lang: string, width: number, height: number) {
  await page.setViewportSize({ width, height })
  await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
  await page.goto(`/feed/?lang=${lang}#browse`)
  const root = page.locator('#stream')
  const link = root.locator('[data-results] a[href="#read=indonesia-nickel"]')
  const choice = root.locator('[data-pick]').first()
  const evidence = root.locator('[data-insight]')
  await link.press('Enter')
  await expect(root.locator('[data-card]')).toHaveAttribute('data-card', 'indonesia-nickel')
  await page.evaluate(() => document.fonts.ready)
  await choice.press('Enter')
  await root.locator('[data-reveal]').press('Enter')
  const nickel = cards.find((card) => card.id === 'indonesia-nickel')!
  const position = async () => {
    await expect(evidence).toBeFocused()
    await expect(evidence).toHaveAttribute('tabindex', '-1')
    await expect(evidence).toHaveText(nickel.insight[lang === 'en' ? 0 : 1])
    await expect(choice).toHaveAttribute('aria-pressed', 'true')
    return evidence.evaluate((el) => {
      const panel = el.closest('#stream')!
      const tabs = panel.querySelector('.feedTabs')!.getBoundingClientRect()
      const dock = document.querySelector('#streamPaths')!.getBoundingClientRect()
      const box = el.getBoundingClientRect()
      const limit = Math.min(
        panel.getBoundingClientRect().bottom,
        dock.left < box.right && dock.right > box.left ? dock.top : innerHeight,
      )
      const x = box.x + box.width / 2
      return {
        scroll: panel.scrollTop,
        top: box.top - tabs.bottom,
        bottom: limit - box.bottom,
        height: box.height,
        space: limit - tabs.bottom,
        hit: el.contains(document.elementFromPoint(x, box.y + box.height / 2)),
        start: el.contains(document.elementFromPoint(x, box.y + 10)),
      }
    })
  }
  const forward = async (width: number, height: number) => {
    await page.goBack()
    await expect(link).toBeFocused()
    await page.setViewportSize({ width, height })
    await page.goForward()
    return position()
  }
  return { root, position, forward }
}

function expectReadable(box: { top: number; bottom: number; hit: boolean }) {
  expect(box.top).toBeGreaterThanOrEqual(-1)
  expect(box.bottom).toBeGreaterThanOrEqual(-1)
  expect(box.hit).toBe(true)
}

for (const lang of ['en', 'id']) {
  for (const [width, height, nextWidth, nextHeight] of [
    [390, 844, 844, 390],
    [1440, 920, 320, 568],
    [320, 568, 568, 320],
  ]) {
    test(`Forward keeps focused evidence readable (${lang} ${width} → ${nextWidth})`, async ({
      page,
    }) => {
      const { position, forward } = await openEvidence(page, lang, width, height)
      const before = await position()
      expectReadable(before)
      const same = await forward(width, height)
      expectReadable(same)
      expect(same.scroll).toBe(before.scroll)
      expectReadable(await forward(nextWidth, nextHeight))
    })
  }

  test(`Forward restores partially clipped evidence (${lang})`, async ({ page }) => {
    const { position, forward } = await openEvidence(page, lang, 320, 568)
    const before = await position()
    expectReadable(before)
    // Shrink just enough to clip the last line without covering the center.
    const height = Math.round(568 - before.bottom - 10)
    expectReadable(await forward(320, height))
  })

  test(`Forward preserves a deliberate scroll away from evidence (${lang})`, async ({ page }) => {
    // With one explanation, 568px leaves part of the evidence visible at this offset.
    const { root, position, forward } = await openEvidence(page, lang, 320, 480)
    expectReadable(await position())
    await root.evaluate((el) => el.scrollTo(0, 24))
    const away = await position()
    expect(away.top).toBeGreaterThan(away.space)
    expect(away.scroll).toBe(24)
    const restored = await forward(320, 400)
    expect(restored.scroll).toBe(away.scroll)
    expect(restored.top).toBeGreaterThan(restored.space)
    await page.keyboard.press('Tab')
    await expect(root.locator('.feedSource')).toBeFocused()
  })

  test(`Initial reveal shows the start of oversized evidence (${lang})`, async ({ page }) => {
    const { position, forward } = await openEvidence(page, lang, 320, 220)
    const first = await position()
    expect(first.height).toBeGreaterThan(first.space)
    expect(Math.abs(first.top)).toBeLessThanOrEqual(1)
    expect(first.start).toBe(true)
    expect(first.hit).toBe(true)
    expect(await forward(320, 220)).toEqual(first)
  })

  test(`Forward shows the start of oversized evidence unless scrolled past (${lang})`, async ({
    page,
  }) => {
    const { root, position, forward } = await openEvidence(page, lang, 320, 568)
    expectReadable(await position())
    const tall = await forward(320, 220)
    expect(tall.height).toBeGreaterThan(tall.space)
    expect(Math.abs(tall.top)).toBeLessThanOrEqual(1)
    expect(tall.start).toBe(true)
    expect(tall.hit).toBe(true)
    expect(await forward(320, 220)).toEqual(tall)
    await root.evaluate((el) => el.scrollBy(0, 36))
    const away = await position()
    expect(away.top).toBeLessThan(-30)
    expect((await forward(320, 220)).scroll).toBe(away.scroll)
  })
}

async function openWheelFeed(page: Page, lang = 'en') {
  await page.clock.install({ time: new Date('2026-01-01T11:59:58Z') })
  await page.clock.pauseAt(new Date('2026-01-01T12:00:00Z'))
  await page.goto(`/feed/?lang=${lang}#feed`)
  await page.locator('[data-skip]').click()
}

async function trustedWheel(page: Page, root: Locator) {
  const pulses = await root.evaluateHandle((el: HTMLElement) => {
    const start = performance.now()
    const events: (number | boolean)[][] = []
    el.addEventListener('wheel', (e) => {
      events.push([
        performance.now() - start,
        e.deltaX,
        e.deltaY,
        e.ctrlKey,
        e.isTrusted,
        e.defaultPrevented,
      ])
    })
    return events
  })
  let elapsed = 0
  const expected: (number | boolean)[][] = []
  return async (ms: number, x: number, y: number, ctrl = false) => {
    await page.clock.runFor(ms)
    elapsed += ms
    if (ctrl) await page.keyboard.down('Control')
    await page.mouse.wheel(x, y)
    expected.push([elapsed, x, y, ctrl, true, false])
    await expect.poll(() => pulses.jsonValue()).toEqual(expected)
    if (ctrl) await page.keyboard.up('Control')
  }
}

for (const lang of ['en', 'id']) {
  for (const reducedMotion of ['reduce', 'no-preference'] as const) {
    for (const direction of [1, -1]) {
      for (const diagonal of ['first', 'middle']) {
        test(`native wheel momentum with diagonal ${diagonal} (${lang} ${reducedMotion} ${direction})`, async ({
          page,
        }) => {
          await page.setViewportSize({ width: 320, height: 568 })
          await page.emulateMedia({ reducedMotion })
          await openWheelFeed(page, lang)
          const root = page.locator('#stream')
          const card = root.locator('[data-card]')
          const preview = root.locator('[data-preview]')
          await page.evaluate(() => document.fonts.ready)
          if (direction < 0) {
            await card.locator('h1').focus()
            await root.evaluate((el) => (el.scrollTop = el.scrollHeight))
            await page.keyboard.press('PageDown')
            await page.clock.runFor(400)
            await expect(card).toHaveAttribute('data-position', '1')
          }
          await card.locator('[data-reveal]').click()
          await page.clock.runFor(400)
          const before = await card.getAttribute('data-card')
          const edge = await root.evaluate((el, down) => {
            const end = down ? el.scrollHeight - el.clientHeight : 0
            el.scrollTop = end + (down ? -50 : 50)
            return end
          }, direction > 0)
          const scroll = () => root.evaluate((el) => el.scrollTop)
          expect(await scroll()).toBe(edge - direction * 50)
          await page.mouse.move(160, 200)
          const pulse = await trustedWheel(page, root)
          const y = direction * 100
          await pulse(0, diagonal === 'first' ? 120 : 0, y)
          await expect.poll(scroll).toBe(edge)
          if (diagonal === 'middle') await pulse(100, 120, y)
          // A diagonal can bridge a burst right up to (but not across) the idle boundary.
          for (const [gap, x] of [
            [100, 0],
            [149, 120],
            [149, 0],
            [149, 120],
          ]) {
            await pulse(gap, x, y)
            expect(await preview.count()).toBe(0)
            expect(await card.getAttribute('data-card')).toBe(before)
          }
          await pulse(150, 0, y)
          expect(await preview.count()).toBe(reducedMotion === 'reduce' ? 0 : 1)
          await page.clock.runFor(400)
          expect(await card.getAttribute('data-position')).toBe(direction > 0 ? '1' : '0')
          expect(await card.getAttribute('data-card')).not.toBe(before)
        })
      }
    }
  }

  test(`diagonal wheel at a fitting edge banks no distance or cooldown (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 920 })
    await openWheelFeed(page, lang)
    const root = page.locator('#stream')
    const card = root.locator('[data-card]')
    expect(await root.evaluate((el) => el.scrollHeight - el.clientHeight)).toBe(0)
    await card.locator('canvas').hover()
    const pulse = await trustedWheel(page, root)
    await pulse(0, 120, 100)
    await pulse(100, 120, 100)
    await pulse(10, 0, 50)
    await pulse(10, 120, -100)
    expect(await card.getAttribute('data-position')).toBe('0')
    await pulse(100, 0, 65)
    expect(await card.getAttribute('data-position')).toBe('0')
    await pulse(1, 0, 1)
    expect(await card.getAttribute('data-position')).toBe('1')
  })
}

for (const ctrl of [true, false]) {
  test(`${ctrl ? 'zoom' : 'horizontal'} wheel does not extend native momentum`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await openWheelFeed(page)
    const root = page.locator('#stream')
    const card = root.locator('[data-card]')
    await card.locator('[data-reveal]').click()
    await root.evaluate((el) => (el.scrollTop = 0))
    const remaining = () => root.evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop)
    expect(await remaining()).toBeGreaterThan(2)
    await page.mouse.move(160, 200)
    const pulse = await trustedWheel(page, root)
    await pulse(0, 0, 1000)
    await expect.poll(remaining).toBe(0)
    await pulse(100, 120, ctrl ? 100 : 0, ctrl)
    expect(await card.getAttribute('data-position')).toBe('0')
    await pulse(50, 0, 100)
    expect(await card.getAttribute('data-position')).toBe('1')
  })
}

test('wheel cooldown discards momentum before a small reversal', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 920 })
  await openWheelFeed(page)
  const card = page.locator('[data-card]')
  const wheel = (deltaY: number) => card.dispatchEvent('wheel', { deltaY })
  await wheel(100)
  await expect(card).toHaveAttribute('data-position', '1')
  await wheel(100)
  await page.clock.setSystemTime(new Date('2026-01-01T11:00:00Z'))
  await page.clock.runFor(1000)
  await wheel(-20)
  await expect(card).toHaveAttribute('data-position', '1')
  await wheel(-50)
  await expect(card).toHaveAttribute('data-position', '0')
  await wheel(60)
  await page.clock.runFor(1000)
  await wheel(10)
  await expect(card).toHaveAttribute('data-position', '0')
})

test('wheel momentum reaching a tall card edge waits for a new gesture', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await openWheelFeed(page)
  await page.locator('[data-reveal]').click()
  const root = page.locator('#stream')
  const card = root.locator('[data-card]')
  const wheel = () => card.dispatchEvent('wheel', { deltaY: 100 })
  await root.evaluate((el) => {
    el.scrollTop = 0
  })
  await wheel()
  // Synthetic wheels don't perform the browser's default scroll.
  expect(
    await root.evaluate((el) => {
      el.scrollTop = el.scrollHeight
      return el.scrollTop
    }),
  ).toBeGreaterThan(2)
  for (const ms of [40, 60, 60, 60, 149]) {
    await page.clock.runFor(ms)
    await wheel()
  }
  await expect(card).toHaveAttribute('data-position', '0')
  await page.clock.setSystemTime(new Date('2026-01-01T11:00:00Z'))
  await page.clock.runFor(150)
  await wheel()
  await expect(card).toHaveAttribute('data-position', '1')
})

for (const lang of ['en', 'id']) {
  test(`wheel idle and cooldown survive clock rollback and ignore zoom (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 920 })
    await openWheelFeed(page, lang)
    const card = page.locator('[data-card]')
    const wheel = (deltaY: number) => card.dispatchEvent('wheel', { deltaY })
    await card.dispatchEvent('wheel', { deltaY: 100, ctrlKey: true })
    await expect(card).toHaveAttribute('data-position', '0')
    await wheel(50)
    await page.clock.setSystemTime(new Date('2026-01-01T11:00:00Z'))
    await page.clock.runFor(150)
    await wheel(25)
    await expect(card).toHaveAttribute('data-position', '0')
    await page.clock.runFor(149)
    await wheel(45)
    await expect(card).toHaveAttribute('data-position', '1')
    await page.clock.setSystemTime(new Date('2026-01-01T10:00:00Z'))
    await page.clock.runFor(549)
    await wheel(100)
    await expect(card).toHaveAttribute('data-position', '1')
    await page.clock.runFor(1)
    await wheel(100)
    await expect(card).toHaveAttribute('data-position', '2')
  })
}

for (const lang of ['en', 'id']) {
  test(`Back and Forward restore independent Home visits, focus and scroll (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.clock.setFixedTime(new Date('2026-12-27T12:00:00Z'))
    await page.goto(`/feed/?lang=${lang}#feed`)
    const root = page.locator('#stream')
    await root.locator('[data-search-place]').fill('IDN')
    await root.locator('[data-choice="IDN"]').click()
    await root.locator('[data-apply]').click()
    const card = root.locator('[data-card]')
    const today = root.locator('[href="#brief"]')
    const related = root.locator('[data-related]')
    const link = related.locator('a')
    const scroll = () => root.evaluate((el) => el.scrollTop)
    const first = await card.getAttribute('data-card')
    await card.locator('[data-reveal]').click()
    await related.locator('summary').click()
    await link.focus()
    const href = await link.getAttribute('href')
    const y = await scroll()
    expect(y).toBeGreaterThan(0)
    await today.click()
    await expect(root.locator('[data-brief]')).toBeVisible()
    await page.locator('#stream-start').click()
    await page.locator('[data-open-stories]').click()
    await expect(card).toHaveAttribute('data-card', first ?? '')
    await card.locator('h1').focus()
    await root.evaluate((el) => {
      el.scrollTop = el.scrollHeight
    })
    await page.keyboard.press('ArrowDown')
    await expect(card).toHaveAttribute('data-position', '1')
    const second = await card.getAttribute('data-card')
    expect(second).not.toBe(first)
    await card.locator('[data-reveal]').click()
    await related.locator('summary').click()
    await link.focus()
    const secondHref = await link.getAttribute('href')
    const secondY = await scroll()
    expect(secondY).toBeGreaterThan(0)
    await page.goBack()
    await expect(page.locator('[data-open-stories]')).toBeFocused()
    await page.goBack()
    await expect(root.locator('[data-brief]')).toBeVisible()
    await page.goBack()
    await expect(card).toHaveAttribute('data-card', first ?? '')
    await expect(card).toHaveAttribute('data-position', '0')
    await expect(today).toBeFocused()
    await expect(related).toHaveJSProperty('open', true)
    await expect(link).toHaveAttribute('href', href ?? '')
    expect(await scroll()).toBe(y)
    await page.goForward()
    await expect(root.locator('[data-brief]')).toBeVisible()
    await page.goForward()
    await expect(page.locator('[data-dashboard]')).toBeVisible()
    await page.goForward()
    await expect(card).toHaveAttribute('data-card', second ?? '')
    await expect(card).toHaveAttribute('data-position', '1')
    await expect(related).toHaveJSProperty('open', true)
    await expect(link).toHaveAttribute('href', secondHref ?? '')
    await expect(link).toBeFocused()
    expect(await scroll()).toBe(secondY)
    const state = await page.evaluate(() => history.state as unknown)
    expect(Object.keys(state ?? {})).toEqual(['streamEntry'])
    expect(JSON.stringify(state)).not.toContain(second)
  })
}

for (const source of ['Recent', 'Recent with bookmark', 'Related', 'Related after reveal']) {
  test(`Back restores the ${source} disclosure, exact link and scroll on a phone`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto('/feed/?lang=en#read=indonesia-nickel')
    const root = page.locator('#stream')
    await root.locator('[data-reveal]').click()
    if (source === 'Recent with bookmark') await root.locator('[data-save]').click()
    if (source.startsWith('Recent')) await page.locator('#streamPaths [href="#you"]').click()
    const details = root.locator('details')
    await details.locator('summary').click()
    const link = details.locator('a')
    await link.focus()
    const scroll = () => root.evaluate((el) => el.scrollTop)
    const y = await scroll()
    const href = await link.getAttribute('href')
    if (!href) throw Error('Missing story link')
    await link.press('Enter')
    await expect(root.locator('[data-card]')).toHaveAttribute('data-card', href.slice(6))
    if (source === 'Related after reveal') {
      expect(y).toBeGreaterThan(0)
      await root.locator('[data-reveal]').click()
      await expect(root.locator('[data-insight]')).toBeVisible()
    }
    await page.goBack()
    await expect(link).toHaveAttribute('href', href)
    await expect(details).toHaveJSProperty('open', true)
    await expect(link).toBeFocused()
    expect(await scroll()).toBe(y)
    if (source === 'Related after reveal') {
      await page.goForward()
      await expect(root.locator('[data-card]')).toHaveAttribute('data-card', href.slice(6))
      await page.goBack()
      await expect(root.locator('[data-card]')).toHaveAttribute('data-card', 'indonesia-nickel')
      expect(await details.evaluate((d) => d.hasAttribute('open'))).toBe(true)
      await expect(link).toHaveAttribute('href', href)
      await expect(link).toBeFocused()
      expect(await scroll()).toBe(y)
      await link.press('Enter')
      await expect(root.locator('[data-card]')).toHaveAttribute('data-card', href.slice(6))
      await root.locator('[data-feedback]').click()
      await root.locator('[data-response="hide"]').click()
      await expect(page).toHaveURL(/#feed$/)
      await page.evaluate(() => history.go(-2))
      await expect(root.locator('[data-card]')).toHaveAttribute('data-card', 'indonesia-nickel')
      await expect(link).not.toHaveAttribute('href', href)
      await expect(details).toHaveJSProperty('open', false)
      await expect(root.locator('h1')).toBeFocused()
    }
  })
}

for (const lang of ['en', 'id']) {
  test(`daily feed: ${lang} scroll the last few pixels before advancing`, async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-28T06:00:00Z'))
    await page.setViewportSize({ width: 390, height: 760 })
    await page.goto(`/explore/?lang=${lang}#feed`)
    const feed = page.locator('#stream'),
      card = feed.locator('[data-card]')
    await feed.locator('[data-choice="resources"]').click()
    await feed.locator('[data-search-place]').fill('IDN')
    await feed.locator('[data-choice="IDN"]').click()
    await feed.locator('[data-apply]').click()
    await expect(card).toHaveAttribute('data-card', 'indonesia-nickel')
    await card.locator('[data-save]').click()
    await card.locator('[data-reveal]').click()
    const link = card.locator('[data-globe-link]')
    await link.click()
    await expect(page.locator('#reader')).toBeVisible()
    await page.goBack()
    await expect(link).toBeFocused()
    await page.evaluate(() => document.fonts.ready)
    const remaining = () => feed.evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop)
    await feed.evaluate((el) => {
      el.scrollTop = el.scrollHeight - el.clientHeight - 5
    })
    expect(await remaining()).toBe(5)
    await page.keyboard.press('ArrowDown')
    await expect.poll(remaining).toBe(0)
    await expect(card).toHaveAttribute('data-card', 'indonesia-nickel')
    await page.keyboard.press('ArrowDown')
    await expect(card).toHaveAttribute('data-position', '1')
    await expect(card).toHaveAttribute('data-card', 'indonesia-coal-exports')
    await page.keyboard.press('ArrowUp')
    await expect(card).toHaveAttribute('data-card', 'indonesia-nickel')
  })
  test(`daily feed: ${lang} choose a region, learn, save and return from a mapped story`, async ({
    page,
  }) => {
    // The opening pick rotates by UTC day. This reading fits without an inner scroll.
    await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
    await page.setViewportSize({ width: 390, height: 844 })
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto(`/explore/?lang=${lang}#feed`)
    const feed = page.locator('#stream'),
      card = feed.locator('[data-card]')
    await feed.locator('[data-choice="resources"]').click()
    await feed.locator('[data-search-place]').fill('IDN')
    await feed.locator('[data-choice="IDN"]').click()
    await feed.locator('[data-apply]').click()
    await expect(card).toHaveCount(1, { timeout: 2200 })
    await expect(card).toContainText('Indonesia')
    const first = await card.getAttribute('data-card')
    await card.locator('[data-save]').click()
    await expect(card.locator('[data-save]')).toHaveAttribute('aria-pressed', 'true')
    await card.locator('[data-reveal]').click()
    await expect(card.locator('[data-insight]')).toBeVisible()
    const link = card.locator('[data-globe-link]'),
      target = await link.getAttribute('href')
    expect(target).toContain('country=IDN')
    await link.click()
    await expect(page.locator('#reader')).toBeVisible()
    expect(new URL(page.url()).hash).toBe(target)
    await page.goBack()
    await expect(link).toBeFocused()
    await expect(card).toHaveAttribute('data-card', first ?? '')
    await page.keyboard.press('ArrowDown')
    await expect(card).not.toHaveAttribute('data-card', first ?? '')
    await page.keyboard.press('ArrowUp')
    await expect(card).toHaveAttribute('data-card', first ?? '')
    await card.locator('[data-feedback]').click()
    await feed.locator('[data-follow="IDN"]').click()
    await feed.locator('[data-dismiss]').click()
    await feed.locator('[href="#following"]').click()
    await expect(card).toContainText('Indonesia')
    await page.locator('#streamPaths [href="#you"]').click()
    await expect(feed.locator('[data-bookmarks] a')).toHaveCount(1)
    await feed.locator('[data-bookmarks] a').click()
    await expect(card).toHaveAttribute('data-card', first ?? '')
    expect(errors).toEqual([])
  })
}
for (const key of ['Home', 'ArrowLeft', 'ArrowRight']) {
  test(`${key} takes the camera from a held horizontal drag`, async ({ page }) => {
    await page.goto('/feed/?lang=en#read=indonesia-nickel')
    const globe = page.locator('#stream canvas')
    const frame = () =>
      globe.evaluate(async (canvas: HTMLCanvasElement) => {
        await new Promise(requestAnimationFrame)
        return canvas.toDataURL()
      })
    const start = await frame()
    const rect = await globe.boundingBox()
    if (!rect) throw Error('Missing globe')
    const x = rect.x + rect.width / 2,
      y = rect.y + rect.height / 2
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + 92, y, { steps: 4 })
    const dragged = await frame()
    expect(dragged !== start).toBe(true)
    await expect(globe).toBeFocused()
    await page.keyboard.press(key)
    const commanded = await frame()
    expect(commanded !== dragged).toBe(true)
    expect(commanded === start).toBe(key === 'Home')
    await page.mouse.move(x - 64, y, { steps: 3 })
    expect((await frame()) === commanded).toBe(true)
    await page.mouse.up()
    expect((await frame()) === commanded).toBe(true)
  })
}

test('a story globe rotates horizontally without advancing, resets by keyboard and survives a language change', async ({
  page,
}) => {
  await page.goto('/feed/?lang=en#read=indonesia-nickel')
  const globe = page.locator('#stream canvas')
  const frame = () => globe.evaluate((c) => (c instanceof HTMLCanvasElement ? c.toDataURL() : ''))
  const start = await frame()
  expect(start.length).toBeGreaterThan(1000)
  const rect = await globe.boundingBox()
  if (!rect) throw Error('Missing globe')
  const x = rect.x + rect.width / 2,
    y = rect.y + rect.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 92, y, { steps: 5 })
  await page.mouse.up()
  expect((await frame()) !== start).toBe(true)
  await globe.press('Home')
  expect((await frame()) === start).toBe(true)
  await globe.press('ArrowLeft')
  expect((await frame()) !== start).toBe(true)
  await page.locator('#stream [data-lang]').click({ timeout: 1500 })
  await expect(page.locator('#stream h1')).toHaveText(
    'Bagaimana jika produksi nikel Indonesia turun?',
  )
  await expect(page.locator('#stream [data-card]')).toHaveAttribute('data-card', 'indonesia-nickel')
  await expect(page.locator('#stream .feedTabs svg')).toBeVisible()
})
test('regional following is explicit and removing the last follow empties Following immediately', async ({
  page,
}) => {
  await page.goto('/feed/?lang=en#read=indonesia-nickel')
  const feed = page.locator('#stream')
  await feed.locator('[data-reveal]').click()
  await feed.locator('[data-feedback]').click()
  const region = feed.locator('[data-follow="region-southeast-asia"]')
  await region.click({ timeout: 1800 })
  await feed.locator('[data-dismiss]').click()
  await feed.locator('[href="#following"]').click()
  await feed.locator('[data-reveal]').click()
  await feed.locator('[data-feedback]').click()
  await expect(region).toHaveAttribute('aria-pressed', 'true')
  await region.click()
  await page.keyboard.press('Escape')
  await expect(feed.locator('h1')).toHaveText('Follow a topic to start', { timeout: 2000 })
})
