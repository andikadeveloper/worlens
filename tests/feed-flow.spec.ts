import { test, expect } from '@playwright/test'

import { cards } from '../packages/atlas/src/feed-catalog.ts'
import { emptyProfile } from '../packages/atlas/src/feed-profile.ts'

test('a held swipe commits the displayed neighbour across UTC midnight', async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'no-preference',
  })
  const pool = ['indonesia-nickel', 'hormuz-week', 'kenya-phones']
  await page.addInitScript((p) => localStorage.setItem('worlens.feed.copy.1', JSON.stringify(p)), {
    ...emptyProfile(),
    countries: ['IDN'],
    hidden: cards.map((c) => c.id).filter((id) => !pool.includes(id)),
  })
  await page.clock.setFixedTime(new Date('2026-12-27T23:59:59Z'))
  await page.goto('/feed/?lang=en#feed')
  const card = page.locator('[data-card]')
  await expect(card).toHaveAttribute('data-card', pool[0])
  const session = await page.context().newCDPSession(page)
  for (const y of [540, 500, 460, 420, 380, 340, 300])
    await session.send('Input.dispatchTouchEvent', {
      type: y === 540 ? 'touchStart' : 'touchMove',
      touchPoints: [{ x: 140, y }],
    })
  const preview = page.locator('[data-preview]')
  await expect(preview).toBeInViewport()
  const target = await preview.getAttribute('data-preview')
  expect(pool.slice(1)).toContain(target)
  await page.clock.setFixedTime(new Date('2026-12-28T00:00:01Z'))
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect(preview).toHaveCount(0)
  await expect(card).toHaveAttribute('data-card', target ?? '', { timeout: 1500 })
  await page.keyboard.press('ArrowDown')
  await expect(card).toHaveAttribute('data-card', pool.slice(1).find((id) => id !== target) ?? '')
  await page.close()
})

test.describe('swipe release coordinates', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  for (const lang of ['en', 'id']) {
    for (const device of ['touch', 'mouse']) {
      for (const reducedMotion of ['no-preference', 'reduce'] as const) {
        test(`${device} settles only the owner's preview (${lang}, ${reducedMotion})`, async ({
          page,
        }) => {
          await page.emulateMedia({ reducedMotion })
          await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
          const first = 'indonesia-nickel'
          const pool = [first, 'hormuz-week', 'kenya-phones']
          await page.addInitScript(
            (p) => localStorage.setItem('worlens.feed.copy.1', JSON.stringify(p)),
            {
              ...emptyProfile(),
              countries: ['IDN'],
              hidden: cards.map((c) => c.id).filter((id) => !pool.includes(id)),
            },
          )
          await page.goto(`/feed/?lang=${lang}#feed`)
          const card = page.locator('[data-card]')
          const visual = card.locator('.feedVisual')
          const preview = page.locator('[data-preview]')
          await expect(card).toHaveAttribute('data-card', first)
          await page.evaluate(() => document.fonts.ready)
          expect(
            await page.locator('#stream').evaluate((el) => el.scrollHeight - el.clientHeight),
          ).toBeLessThanOrEqual(2)
          const session = await page.context().newCDPSession(page)
          // CDP touchEnd cannot supply a new coordinate, and mouse.up() reuses the last move.
          async function point(type: 'start' | 'move' | 'end', y: number) {
            if (device === 'touch') {
              await visual.evaluate(
                (target, { type, y }) => {
                  const t = new Touch({ target, identifier: 57, clientX: 128, clientY: y })
                  const active = type === 'end' ? [] : [t]
                  target.dispatchEvent(
                    new TouchEvent('touch' + type, {
                      touches: active,
                      targetTouches: active,
                      changedTouches: [t],
                      bubbles: true,
                      cancelable: true,
                    }),
                  )
                },
                { type, y },
              )
            } else {
              await session.send('Input.dispatchMouseEvent', {
                type:
                  type === 'start'
                    ? 'mousePressed'
                    : type === 'move'
                      ? 'mouseMoved'
                      : 'mouseReleased',
                x: 128,
                y,
                button: 'left',
                buttons: type === 'end' ? 0 : 1,
                clickCount: type === 'move' ? 0 : 1,
              })
            }
          }
          async function hold(delta: number) {
            const y = await card.locator('canvas').evaluate((el) => {
              const rect = el.getBoundingClientRect()
              return Math.floor(rect.y + rect.height * 0.64)
            })
            await point('start', y)
            await point('move', y + delta)
            await expect(preview).toBeInViewport()
            return y
          }
          async function release(y: number, expected: string, position: string) {
            await point('end', y)
            await expect(preview).toHaveCount(0)
            expect(await card.getAttribute('data-card')).toBe(expected)
            expect(await card.getAttribute('data-position')).toBe(position)
          }

          const start = await hold(-200)
          const next = await preview.getAttribute('data-preview')
          expect(pool.slice(1)).toContain(next)
          await point('move', start)
          await release(start, first, '0')
          // Return without a final move, then retreat below the non-flick threshold.
          await release(await hold(-200), first, '0')
          await release((await hold(-200)) - 80, first, '0')

          const y = await hold(-200)
          await visual.evaluate(
            (target, { device, y }) => {
              target.dispatchEvent(
                device === 'touch'
                  ? new TouchEvent('touchend', {
                      bubbles: true,
                      touches: [new Touch({ target, identifier: 57, clientY: y - 200 })],
                      changedTouches: [new Touch({ target, identifier: 99, clientY: y })],
                    })
                  : new PointerEvent('pointerup', {
                      bubbles: true,
                      pointerId: 99,
                      pointerType: 'mouse',
                      clientY: y,
                    }),
              )
            },
            { device, y },
          )
          await expect(preview).toHaveAttribute('data-preview', next ?? '')
          await release(y - 200, next ?? '', '1')
          // Both directions are now available. Crossing only on release must not open either.
          const back = await hold(200)
          await expect(preview).toHaveAttribute('data-preview', first)
          await release(back - 200, next ?? '', '1')
          await release((await hold(200)) + 200, first, '0')
        })
      }
    }
  }
})

test.describe('touch flick after reversing a swipe', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  const pool = ['indonesia-nickel', 'hormuz-week', 'kenya-phones']
  for (const lang of ['en', 'id']) {
    // On the first card a move past the origin has no previous story to preview.
    for (const [start, sign] of [
      [1, 1],
      [1, -1],
      [0, 1],
    ]) {
      for (const offset of start ? [-1, 0, 1] : [-1]) {
        test(`${lang}: ${start} → ${start + sign} via ${offset}px`, async ({ page }) => {
          await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
          await page.addInitScript(
            (p) => localStorage.setItem('worlens.feed.copy.1', JSON.stringify(p)),
            {
              ...emptyProfile(),
              countries: ['IDN'],
              hidden: cards.map((c) => c.id).filter((id) => !pool.includes(id)),
            },
          )
          await page.goto(`/feed/?lang=${lang}#feed`)
          const card = page.locator('[data-card]')
          await expect(card).toHaveAttribute('data-card', pool[0])
          await page.evaluate(() => document.fonts.ready)
          if (start) await page.keyboard.press('ArrowDown')
          await expect(card).toHaveAttribute('data-card', pool[start])
          expect(
            await page.locator('#stream').evaluate((el) => el.scrollHeight - el.clientHeight),
          ).toBeLessThanOrEqual(2)

          async function swipe(moveMs: number, holdMs: number, expected: number) {
            const previews = await card.locator('.feedVisual').evaluate(
              (target, { sign, offset, moveMs, holdMs }) => {
                function send(type: string, dy: number, time: number) {
                  const point = new Touch({
                    target,
                    identifier: 18,
                    clientX: 140,
                    clientY: 430 - sign * dy,
                  })
                  const active = type === 'touchend' ? [] : [point]
                  const event = new TouchEvent(type, {
                    bubbles: true,
                    cancelable: true,
                    touches: active,
                    targetTouches: active,
                    changedTouches: [point],
                  })
                  Object.defineProperty(event, 'timeStamp', { value: time })
                  target.dispatchEvent(event)
                  return document.querySelector<HTMLElement>('[data-preview]')?.dataset.preview
                }
                send('touchstart', 0, 1000)
                const held = send('touchmove', 200, 1080)
                const returned = send('touchmove', offset, 1220)
                const flick = send('touchmove', 60, 1220 + moveMs)
                send('touchend', 60, 1220 + moveMs + holdMs)
                return [held, returned, flick]
              },
              { sign, offset, moveMs, holdMs },
            )
            const next = pool[start + sign]
            expect(previews).toEqual([next, offset ? pool[start + sign * offset] : undefined, next])
            await expect(page.locator('[data-preview]')).toHaveCount(0)
            expect(await card.getAttribute('data-card')).toBe(pool[expected])
            expect(await card.getAttribute('data-position')).toBe(String(expected))
          }

          if (!offset || !start) {
            await swipe(160, 15, start) // Too slow to flick.
            await swipe(40, 120, start) // Paused before release.
          }
          await swipe(40, 15, start + sign)
        })
      }
    }
  }
})

for (const lang of ['en', 'id']) {
  for (const action of ['share', 'pick', 'save', 'play-time', 'camera']) {
    test(`outgoing card keeps the newer ${action} action (${lang})`, async ({ page, baseURL }) => {
      await page.setViewportSize({ width: 1440, height: 920 })
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await page.clock.install({ time: new Date('2026-12-27T06:00:00Z') })
      await page.clock.pauseAt(new Date('2026-12-27T06:00:02Z'))
      const first = 'brazil-forest'
      const second = 'kenya-phones'
      await page.addInitScript(
        (p) => localStorage.setItem('worlens.feed.copy.1', JSON.stringify(p)),
        {
          ...emptyProfile(),
          countries: ['BRA'],
          hidden: cards.map((c) => c.id).filter((id) => id !== first && id !== second),
        },
      )
      await page.goto(`/feed/?lang=${lang}#feed`)
      const card = page.locator('[data-card]')
      await expect(card).toHaveAttribute('data-card', first)
      await page.evaluate(() => document.fonts.ready)
      expect(
        await page.locator('#stream').evaluate((el) => el.scrollHeight - el.clientHeight),
      ).toBeLessThanOrEqual(2)
      const camera = action === 'camera'
      const control = card.locator(camera ? 'canvas' : `[data-${action}]`).first()
      const pixels = () =>
        card.locator('canvas').evaluate((el: HTMLCanvasElement) => el.toDataURL())
      const original = camera && (await pixels())
      const preview = page.locator('[data-preview][inert]')
      await control.press('ArrowDown')
      await expect(preview).toHaveAttribute('data-preview', second)
      await page.keyboard.press(camera ? 'ArrowRight' : 'Enter')
      const field = card.locator('[data-notice] input')
      const focused = action === 'share' ? field : control
      await expect(focused).toBeFocused()
      const turned = camera && (await pixels())
      if (camera) expect(turned !== original).toBe(true)
      await page.clock.runFor(500)
      expect(await card.getAttribute('data-card')).toBe(first)
      await expect(card).toHaveAttribute('data-position', '0')
      await expect(preview).toHaveCount(0)
      await expect(focused).toBeFocused()
      if (action === 'share') {
        const link = `${baseURL}/feed/?lang=${lang}#read=${first}`
        await expect(field).toHaveValue(link)
        expect(
          await field.evaluate((el: HTMLInputElement) => [el.selectionStart, el.selectionEnd]),
        ).toEqual([0, link.length])
      } else if (camera) expect((await pixels()) === turned).toBe(true)
      else await expect(control).toHaveAttribute('aria-pressed', 'true')
      if (action === 'play-time') {
        await page.clock.runFor(800)
        await expect(card.locator('[data-pick="1"]')).toHaveAttribute('aria-pressed', 'true')
      }
      // Moving focus alone must not undo the next deliberate step.
      await control.press('ArrowDown')
      await expect(preview).toHaveAttribute('data-preview', second)
      await card.locator('h1').focus()
      await page.clock.runFor(500)
      await expect(card).toHaveAttribute('data-card', second)
      await expect(card).toHaveAttribute('data-position', '1')
      await expect(card.locator('h1')).toBeFocused()
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.keyboard.press('ArrowUp')
      await expect(card).toHaveAttribute('data-card', first)
      await expect(preview).toHaveCount(0)
    })
  }
}

test('opening feedback interrupts an animated keyboard step and keeps modal focus', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.clock.install({ time: new Date('2026-12-27T06:00:00Z') })
  await page.clock.pauseAt(new Date('2026-12-27T06:00:02Z'))
  await page.goto('/feed/?lang=en#feed')
  await page.locator('[data-skip]').click()
  const card = page.locator('[data-card]')
  const trigger = card.locator('[data-feedback]')
  const first = await card.getAttribute('data-card')
  await trigger.press('ArrowDown')
  const preview = page.locator('[data-preview]')
  await expect(preview).toHaveCount(1)
  await page.keyboard.press('Enter')
  const modal = page.getByRole('dialog', { name: 'Why this story?' })
  await expect(modal).toBeVisible()
  await page.clock.runFor(500)
  await expect(card).toHaveAttribute('data-card', first ?? '', { timeout: 1000 })
  await expect(preview).toHaveCount(0)
  await expect(modal.getByRole('button', { name: 'Close' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await page.clock.runFor(500)
  await expect(card).toHaveAttribute('data-position', '1')
})

for (const [width, height] of [
  [320, 568],
  [390, 844],
  [1440, 920],
]) {
  test(`tap-only story navigation stays in feedback in both languages ${width}`, async ({
    browser,
  }) => {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: true,
      reducedMotion: width === 320 ? 'reduce' : 'no-preference',
    })
    const card = page.locator('[data-card]')
    const open = card.locator('[data-feedback]')
    const modal = page.getByRole('dialog')
    for (const [lang, prev, next] of [
      ['en', 'Previous story', 'Next story'],
      ['id', 'Cerita sebelumnya', 'Cerita berikutnya'],
    ]) {
      await page.goto(`/feed/?lang=${lang}#feed`)
      await page.locator('[data-skip]').tap()
      const first = await card.getAttribute('data-card')
      const back = modal.getByRole('button', { name: prev, exact: true })
      const forward = modal.getByRole('button', { name: next, exact: true })
      await expect(page.getByRole('button', { name: next })).toHaveCount(0)
      await open.tap()
      await expect(back).toHaveCount(0)
      await expect(forward).toBeVisible({ timeout: 1500 })
      await forward.tap()
      await expect(modal).toHaveCount(0)
      await expect(card).toHaveAttribute('data-position', '1')
      await expect(card).not.toHaveAttribute('data-card', first ?? '')
      await expect(card.locator('h1')).toBeFocused()
      await open.tap()
      for (const button of [back, forward]) {
        const bounds = await button.boundingBox()
        expect(bounds?.width).toBeGreaterThanOrEqual(44)
        expect(bounds?.height).toBeGreaterThanOrEqual(44)
        await expect(button).toBeInViewport({ ratio: 1 })
      }
      await back.tap()
      await expect(card).toHaveAttribute('data-card', first ?? '')
      await expect(card).toHaveAttribute('data-position', '0')
      await expect(card.locator('h1')).toBeFocused()
    }
    await page.close()
  })
}

for (const [lang, next] of [
  ['en', 'Next story'],
  ['id', 'Cerita berikutnya'],
]) {
  test(`Following keeps reopened feedback independent of the pending close (${lang})`, async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
    await page.addInitScript(
      (p) => localStorage.setItem('worlens.feed.copy.1', JSON.stringify(p)),
      { ...emptyProfile(), following: ['OMN'] },
    )
    await page.goto(`/feed/?lang=${lang}#following`)
    const card = page.locator('[data-card]')
    const open = card.locator('[data-feedback]')
    const modal = page.getByRole('dialog')
    const trade = modal.locator('[data-follow="trade"]')
    const forward = modal.getByRole('button', { name: next, exact: true })
    const reopen = (action: string) =>
      modal.evaluate(async (old, selector) => {
        const closed = new Promise<void>((resolve) =>
          old.addEventListener('close', () => resolve(), { once: true }),
        )
        old.querySelector<HTMLElement>(selector)!.click()
        document.querySelector<HTMLElement>('#stream [data-feedback]')!.click()
        const current = document.querySelector<HTMLDialogElement>('#stream dialog[open]')
        await closed
        return {
          opened: !!current && current !== old,
          retained: !!current?.isConnected && current.open,
        }
      }, action)

    await expect(card).toHaveAttribute('data-card', 'hormuz-week')
    await open.click()
    await expect(forward).toHaveCount(0)
    await expect(trade).toHaveAttribute('aria-pressed', 'false')
    await trade.click()
    await expect(trade).toHaveAttribute('aria-pressed', 'true')
    expect(await reopen('[data-dismiss]')).toEqual({ opened: true, retained: true })
    await expect(modal.locator('[data-dismiss]')).toBeFocused()
    await expect(trade).toHaveAttribute('aria-pressed', 'true')
    await expect(forward).toBeVisible()
    await trade.click()
    await expect(forward).toHaveCount(0)
    await page.keyboard.press('Escape')
    await expect(page.locator('#stream dialog')).toHaveCount(0)
    await expect(open).toBeFocused()

    await open.press('Enter')
    await expect(trade).toHaveAttribute('aria-pressed', 'false')
    expect(await reopen('[data-response="useful"]')).toEqual({ opened: true, retained: true })
    await expect(card.locator('[data-notice]')).toBeEmpty()
    await modal.locator('[data-follow="OMN"]').click()
    expect(await reopen('[data-dismiss]')).toEqual({ opened: false, retained: false })
    await expect(page.locator('#stream h1')).toHaveText(
      lang === 'en' ? 'Follow a topic to start' : 'Ikuti topik untuk mulai',
    )
  })

  test(`Following advances from a merged visit without reopening feedback (${lang})`, async ({
    page,
  }) => {
    const coal = 'indonesia-coal-exports'
    const nickel = 'indonesia-nickel'
    const visible = [coal, nickel, 'hormuz-week']
    await page.addInitScript(
      (p) => localStorage.setItem('worlens.feed.copy.1', JSON.stringify(p)),
      {
        ...emptyProfile(),
        countries: ['AUS'],
        following: ['IDN'],
        hidden: cards.map((c) => c.id).filter((id) => !visible.includes(id)),
      },
    )
    await page.goto(`/feed/?lang=${lang}#following`)
    const card = page.locator('[data-card]')
    const modal = page.getByRole('dialog')
    const forward = modal.getByRole('button', { name: next, exact: true })
    for (const id of [coal, nickel]) {
      await expect(card).toHaveAttribute('data-card', id)
      await card.locator('[data-feedback]').click()
      await forward.click()
    }
    await expect(card).toHaveAttribute('data-card', coal)
    await expect(card).toHaveAttribute('data-position', '2')
    await card.locator('[data-feedback]').click()
    await modal.locator('[data-follow="trade"]').click()
    await modal.locator('[data-follow="IDN"]').click()
    await expect(forward).toBeVisible({ timeout: 1500 })
    await forward.click()
    await expect(card).toHaveAttribute('data-card', 'hormuz-week')
    await expect(card).toHaveAttribute('data-position', '1')
    await expect(card.locator('h1')).toBeFocused()
  })
}

test('menu directions reflect pending follows, reversals, hiding and direct links', async ({
  page,
}) => {
  const pair = ['hormuz-week', 'kenya-phones']
  await page.addInitScript((p) => localStorage.setItem('worlens.feed.copy.1', JSON.stringify(p)), {
    ...emptyProfile(),
    countries: ['OMN'],
    following: ['OMN', 'KEN'],
    hidden: cards.map((c) => c.id).filter((id) => !pair.includes(id)),
  })
  await page.goto('/feed/?lang=en#following')
  const card = page.locator('[data-card]')
  const open = card.locator('[data-feedback]')
  const modal = page.getByRole('dialog')
  const directions = modal.getByRole('button', { name: /^(Previous|Next) story$/ })
  await expect(card).toHaveAttribute('data-card', pair[0])
  await open.press('Enter')
  await expect(directions).toHaveText(['Next story'], { timeout: 1500 })
  await directions.press('Enter')
  await expect(card).toHaveAttribute('data-card', pair[1])
  await card.locator('[data-reveal]').click()
  await open.click()
  const follow = modal.locator('[data-follow="KEN"]')
  await follow.click()
  await expect(directions).toHaveCount(0)
  await follow.click()
  await expect(directions).toHaveText(['Previous story', 'Next story'])
  await directions.first().press('Space')
  await expect(card).toHaveAttribute('data-card', pair[0])
  await open.click()
  await modal.locator('[data-response="hide"]').click()
  await expect(card).toHaveAttribute('data-card', pair[1])
  await open.click()
  await expect(modal).toBeVisible()
  await expect(directions).toHaveCount(0)
  await page.goto('/feed/?lang=en#read=hormuz-week')
  await open.click()
  await expect(modal).toBeVisible()
  // The hidden story is still readable by link. Only the remaining eligible
  // story is offered, with no navigation once it is the sole feed item.
  await expect(directions).toHaveText(['Next story'], { timeout: 1200 })
  await directions.press('Enter')
  await expect(page).toHaveURL(/#feed$/)
  await expect(page.locator('.feedNext')).toHaveCount(0, { timeout: 1000 })
  await expect(card).toHaveAttribute('data-card', pair[1])
  await open.click()
  await expect(modal).toBeVisible()
  await expect(directions).toHaveCount(0)
})

test('blocked reduced motion edge retains evidence, scroll and focus', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.addInitScript((p) => localStorage.setItem('worlens.feed.copy.1', JSON.stringify(p)), {
    ...emptyProfile(),
    following: ['OMN'],
  })
  await page.goto('/feed/?lang=en#following')
  await expect(page.locator('[data-card]')).toHaveAttribute('data-card', 'hormuz-week')
  await page.locator('[data-reveal]').click()
  const root = page.locator('#stream'),
    link = root.locator('[data-globe-link]')
  await link.focus()
  const y = await root.evaluate((el) => {
    el.scrollTop = el.scrollHeight
    return el.scrollTop
  })
  expect(y).toBeGreaterThan(0)
  await page.keyboard.press('ArrowDown')
  expect(await root.evaluate((el) => el.scrollTop)).toBe(y)
  await expect(link).toBeFocused()
})

test('keyboard globe rotation takes ownership from time playback', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.clock.install({ time: new Date('2026-12-27T06:00:00Z') })
  await page.clock.pauseAt(new Date('2026-12-27T06:00:02Z'))
  await page.goto('/feed/?lang=en#read=brazil-forest')
  const play = page.locator('[data-play-time]')
  await play.click()
  await expect(play).toHaveAttribute('aria-pressed', 'true')
  await page.locator('#stream canvas').press('ArrowRight')
  await page.clock.runFor(1500)
  expect(await page.locator('[data-outcome]').innerText()).toContain('61.4%')
  await expect(play).toHaveAttribute('aria-pressed', 'false')
})
for (const [deltaMode, deltaY] of [
  [1, 3],
  [2, 1],
])
  test(`non-pixel wheel input advances at edge: ${deltaMode}`, async ({ page }) => {
    await page.goto('/feed/?lang=en#feed')
    await page.locator('[data-skip]').click()
    const card = page.locator('[data-card]')
    await expect(card).toHaveAttribute('data-position', '0')
    await card.dispatchEvent('wheel', { deltaMode, deltaY, bubbles: true, cancelable: true })
    await expect(card).toHaveAttribute('data-position', '1', { timeout: 1400 })
  })

test('mystery follow options do not identify the country until guessed', async ({ page }) => {
  await page.goto('/feed/?lang=en#practice=indonesia-nickel')
  const open = page.locator('[data-feedback]')
  await open.click()
  const modal = page.locator('#stream dialog[open]')
  await expect(modal).toBeVisible()
  expect(await modal.innerText()).not.toContain('Indonesia')
  await expect(modal.locator('[data-follow="IDN"]')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await page.locator('[data-pick="0"]').click()
  await open.click()
  await expect(modal.locator('[data-follow="IDN"]')).toHaveAccessibleName('Indonesia')
})

test('Discover labels the Hormuz flow period rather than the atlas reference', async ({ page }) => {
  await page.goto('/feed/?lang=en#browse')
  await page.locator('[data-search-stories]').fill('Hormuz')
  await expect(page.locator('[data-results] a[href="#read=hormuz-week"] small')).toHaveText(
    'Jan–Jun 2025',
    { timeout: 1400 },
  )
})

for (const [width, height] of [
  [320, 568],
  [390, 844],
]) {
  test(`held swipe previews the actual next scene, reverses and commits once ${width}`, async ({
    browser,
  }) => {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: true,
      isMobile: true,
      reducedMotion: 'no-preference',
    })
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto('/feed/?lang=en#feed')
    await page.locator('[data-skip]').tap()
    const card = page.locator('[data-card]'),
      nav = page.locator('#streamPaths'),
      next = page.locator('[data-preview]')
    const first = await card.getAttribute('data-card'),
      bounds = await nav.boundingBox()
    const y = () => card.evaluate((e) => e.getBoundingClientRect().top)
    const top = await y()
    const c = await page.context().newCDPSession(page)
    const touch = (
      type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel',
      cy = 0,
      x = 128,
    ) => c.send('Input.dispatchTouchEvent', { type, touchPoints: cy ? [{ x, y: cy }] : [] })
    async function hold() {
      await touch('touchStart', 430)
      for (let n = 410; n >= 230; n -= 20) await touch('touchMove', n)
    }
    await hold()
    await expect.poll(y, { timeout: 1000 }).toBeLessThan(top - 155)
    expect(await y()).toBeGreaterThan(top - 215)
    const target = await next.getAttribute('data-preview')
    expect(target).toBeTruthy()
    expect(target).not.toBe(first)
    await expect(next).toBeInViewport()
    await expect(next).toHaveJSProperty('inert', true)
    expect(await nav.boundingBox()).toEqual(bounds)
    await expect(card).toHaveAttribute('data-card', first ?? '')
    for (let n = 250; n <= 410; n += 20) await touch('touchMove', n)
    await touch('touchEnd')
    await expect(next).toHaveCount(0)
    expect(await y()).toBe(top)
    await hold()
    await touch('touchCancel')
    await expect(next).toHaveCount(0)
    await expect(card).toHaveAttribute('data-card', first ?? '')
    await hold()
    await touch('touchMove', 110)
    await touch('touchEnd')
    await expect(card).toHaveAttribute('data-card', target ?? '')
    await expect(next).toHaveCount(0)
    await expect(
      page.locator('.feedSteps,[data-next],[data-previous],[role=progressbar]'),
    ).toHaveCount(0)
    await expect(nav.locator('a')).toHaveText(['Home', 'News', 'Learn', 'World', 'Practice', ''])
    await page.keyboard.press('ArrowUp')
    await expect(card).toHaveAttribute('data-card', first ?? '')
    await page.close()
    expect(errors).toEqual([])
  })
}

test('the globe is not cropped to an oval and timelines honour interruption', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.clock.install({ time: new Date('2026-12-27T06:00:00Z') })
  await page.clock.pauseAt(new Date('2026-12-27T06:00:02Z'))
  await page.goto('/feed/?lang=en#read=brazil-forest')
  const canvas = page.locator('#stream canvas'),
    play = page.locator('[data-play-time]'),
    outcome = page.locator('[data-outcome]')
  expect(await canvas.evaluate((c) => getComputedStyle(c).borderRadius)).toBe('0px')
  await play.click()
  await expect(outcome).toContainText('61.4%')
  await expect(canvas).toHaveAccessibleName(/2016.*61.4%/, { timeout: 1000 })
  await expect(page.locator('.feedMeta')).toContainText('2016')
  await play.click()
  await page.clock.runFor(1500)
  await expect(outcome).toContainText('61.4%')
  await play.click()
  await page.clock.runFor(1250)
  await expect(outcome).toContainText('58.5%')
  await play.click()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.clock.runFor(50)
  await expect(outcome).toContainText('58.5%')
  await expect(play).toHaveAttribute('aria-pressed', 'false')
})

test('Hormuz labels the flow window and changes the route annotation on choice', async ({
  page,
}) => {
  await page.goto('/feed/?lang=en#read=hormuz-week')
  const canvas = page.locator('#stream canvas')
  const pixels = () => canvas.evaluate((c) => (c instanceof HTMLCanvasElement ? c.toDataURL() : ''))
  await page.locator('[data-pick="0"]').click()
  const before = await pixels()
  await page.locator('[data-pick="2"]').click()
  await expect(canvas).toHaveAccessibleName(/7 days.*146.3/, { timeout: 1000 })
  expect((await pixels()) !== before).toBe(true)
  await expect(page.locator('.feedMeta')).toContainText('Jan–Jun 2025')
})

test('border choices center and label the other party without changing the route', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 920 })
  // Observe the text painted on the real canvas, not just the prose in its accessible name.
  await page.addInitScript(() => {
    const { fillText } = CanvasRenderingContext2D.prototype
    CanvasRenderingContext2D.prototype.fillText = function (...args) {
      fillText.apply(this, args)
      this.canvas.dataset.lastLabel = args[0]
    }
  })
  const map = page.locator('[data-card] canvas')
  const pick = (index: number) => page.locator(`[data-pick="${index}"]`)
  const pixels = () => map.evaluate((c: HTMLCanvasElement) => c.toDataURL())
  async function focused(country: string, route: string) {
    await expect(map).toHaveAttribute('data-last-label', country, { timeout: 1500 })
    await expect(map).toHaveAccessibleName(new RegExp(`^Map focus: ${country} · ${route} · `))
    await expect(page.locator('.feedPlaces')).toHaveText(new RegExp(`^${route} · `))
    // Check both the seafoam center pin and the shaded country outside the pin and labels.
    const paint = await map.evaluate((c: HTMLCanvasElement) => {
      const ctx = c.getContext('2d')!
      const x = Math.round(c.width * 0.46),
        y = Math.round(c.height * 0.49)
      const band = ctx.getImageData(x - 70, y - 10, 140, 20).data
      let highlighted = 0
      for (let i = 0; i < band.length; i += 4) {
        if (Math.abs(((i / 4) % 140) - 70) < 12) continue
        if (band[i] > 120 && band[i] < 170 && band[i + 1] > 200 && band[i + 2] > 190) highlighted++
      }
      return { pin: Array.from(ctx.getImageData(x, y, 1, 1).data), highlighted }
    })
    expect(paint.pin).toEqual([148, 228, 215, 255])
    expect(paint.highlighted).toBeGreaterThan(20)
  }
  await page.goto('/feed/?lang=en#read=pakistan-border')
  await expect(map).toHaveAttribute('data-last-label', 'Pakistan')
  await pick(0).press('Enter')
  await focused('India', 'Pakistan')
  const india = await pixels()
  await pick(1).press('Space')
  await expect(pick(1)).toBeFocused()
  await focused('Afghanistan', 'Pakistan')
  const afghanistan = await pixels()
  expect(afghanistan !== india).toBe(true)
  await map.press('ArrowRight')
  expect((await pixels()) !== afghanistan).toBe(true)
  await map.press('Home')
  expect((await pixels()) === afghanistan).toBe(true)
  await page.locator('#streamPaths [href="#you"]').click()
  await page.goBack()
  await expect(pick(1)).toHaveAttribute('aria-pressed', 'true')
  await focused('Afghanistan', 'Pakistan')
  await pick(2).press('Enter')
  await expect(map).toHaveAttribute('data-last-label', 'Pakistan')
  await expect(map).toHaveAccessibleName(/^Pakistan · Scope · Of the 5/)
  for (const [id, route, party] of [
    ['cambodia-border', 'Cambodia', 'Thailand'],
    ['ukraine-war', 'Ukraine', 'Russia'],
  ]) {
    await page.goto(`/feed/?lang=en#read=${id}`)
    await expect(page.locator('[data-card]')).toHaveAttribute('data-card', id)
    await pick(0).press('Enter')
    await focused(party, route)
    await pick(1).press('Enter')
    await expect(map).toHaveAttribute('data-last-label', route)
  }
})

for (const [width, height] of [
  [320, 568],
  [390, 844],
  [1440, 920],
]) {
  test(`party focus and country answers follow the language and reset ${width}`, async ({
    browser,
  }) => {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: true })
    const map = page.locator('[data-card] canvas')
    const pick = (index: number) => page.locator(`[data-pick="${index}"]`)
    const outcome = page.locator('[data-outcome]')
    await page.goto('/feed/?lang=en#read=ukraine-war')
    await pick(0).tap()
    await expect(map).toHaveAccessibleName(/^Map focus: Russia · Ukraine · Parties/)
    await page.locator('[data-lang]').tap()
    await expect(map).toHaveAccessibleName(/^Fokus peta: Rusia · Ukraina · Pihak/)
    await page.locator('#streamPaths [href="#you"]').tap()
    await page.locator('[data-reset-feed]').tap()
    await page.goBack()
    await expect(map).toHaveAccessibleName(/^Ukraina · Geser/)
    await expect(pick(0)).toHaveAttribute('aria-pressed', 'false')
    for (const lang of ['en', 'id']) {
      await page.goto(`/feed/?lang=${lang}#practice=new-zealand-renewables`)
      await expect(pick(1)).toHaveText(lang === 'en' ? 'New Zealand' : 'Selandia Baru')
      await pick(1).press('Enter')
      await expect(outcome).toHaveText(
        lang === 'en'
          ? /^Right\. Ember .*New Zealand.*39\.1 TWh/
          : /^Benar\. Ember .*Selandia Baru.*39,1 TWh/,
      )
      await page.goto(`/feed/?lang=${lang}#practice=philippines-nickel`)
      await expect(page.locator('[data-card] h1')).toHaveText(
        lang === 'en' ? /^Which country .*nickel\?$/ : /^Negara mana .*nikel\?$/,
      )
      await pick(1).press('Space')
      await expect(outcome).toHaveText(
        lang === 'en' ? /^Not quite\. The Philippines/ : /^Belum tepat\. Pada 2025/,
      )
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      )
    }
    await page.close()
  })
}

test('pause and clear activity forgets interactive answers too', async ({ page }) => {
  await page.goto('/feed/?lang=en#read=hormuz-week')
  const pick = page.locator('[data-pick="1"]')
  await pick.click()
  await expect(pick).toHaveAttribute('aria-pressed', 'true')
  await page.locator('#streamPaths [href="#you"]').click()
  await page.locator('[data-adapt]').click()
  await page.goBack()
  await expect(pick).toHaveAttribute('aria-pressed', 'false', { timeout: 1500 })
  await expect(page.locator('[data-outcome]')).toContainText('146.3')
})

test.describe('share touch ownership', () => {
  test.use({ viewport: { width: 1440, height: 920 }, hasTouch: true })

  for (const lang of ['en', 'id']) {
    for (const reducedMotion of ['reduce', 'no-preference'] as const) {
      for (const [release, input] of [
        ['before Save', 'PageDown'],
        ['after Save', 'PageDown'],
        ['after Save', 'wheel'],
        ['cancel after Save', 'wheel'],
      ]) {
        test(`${input} after share touch ${release} (${lang}, ${reducedMotion})`, async ({
          page,
        }) => {
          await page.emulateMedia({ reducedMotion })
          await page.clock.install({ time: new Date('2026-12-27T05:59:58Z') })
          await page.clock.pauseAt(new Date('2026-12-27T06:00:00Z'))
          const first = 'hormuz-week'
          const next = 'kenya-phones'
          await page.addInitScript(
            (p) => localStorage.setItem('worlens.feed.copy.1', JSON.stringify(p)),
            {
              ...emptyProfile(),
              countries: ['OMN'],
              hidden: cards.map((c) => c.id).filter((id) => id !== first && id !== next),
            },
          )
          await page.goto(`/feed/?lang=${lang}#feed`)
          const root = page.locator('#stream')
          const card = root.locator('[data-card]')
          await expect(card).toHaveAttribute('data-card', first)
          await page.evaluate(() => document.fonts.ready)
          await card.locator('[data-share]').press('Enter')
          const field = card.locator('[data-notice] input')
          await expect(field).toBeFocused()
          expect(
            await root.evaluate((el) => el.scrollHeight - el.clientHeight),
          ).toBeLessThanOrEqual(2)
          const point = await field.evaluate((el: HTMLInputElement) => {
            const b = el.getBoundingClientRect()
            const x = b.left + b.width / 2,
              y = b.top + b.height / 2
            if (
              document.elementFromPoint(x, y) !== el ||
              el.selectionStart !== 0 ||
              el.selectionEnd !== el.value.length
            )
              throw Error('Share link not selected and reachable')
            return { x, y }
          })
          const events = await field.evaluateHandle((el) => {
            const trace: unknown[] = []
            for (const type of ['touchstart', 'touchend', 'touchcancel'])
              el.addEventListener(type, (e) => trace.push([type, el.isConnected, e.isTrusted]))
            return trace
          })
          const session = await page.context().newCDPSession(page)
          const { result } = await session.send('Runtime.evaluate', { expression: 'document' })
          const listeners = async () => {
            const { listeners } = await session.send('DOMDebugger.getEventListeners', {
              objectId: result.objectId!,
              depth: 0,
            })
            return listeners.filter((l) => l.type === 'touchstart').length
          }
          const baseline = await listeners()
          await session.send('Input.dispatchTouchEvent', {
            type: 'touchStart',
            touchPoints: [point],
          })
          const before = release === 'before Save'
          const type = release === 'cancel after Save' ? 'touchCancel' : 'touchEnd'
          const lift = () => session.send('Input.dispatchTouchEvent', { type, touchPoints: [] })
          if (before) await lift()
          const save = card.locator('[data-save]')
          await save.press('Enter')
          await expect(save).toHaveAttribute('aria-pressed', 'true')
          await expect(field).toHaveCount(0)
          if (!before) await lift()
          await expect
            .poll(() => events.jsonValue())
            .toEqual([
              ['touchstart', true, true],
              [type.toLowerCase(), before, true],
            ])
          await page.clock.runFor(400)
          expect(await card.getAttribute('data-position')).toBe('0')
          await expect(root.locator('[data-preview]')).toHaveCount(0)
          expect.soft(await listeners()).toBe(baseline)
          if (input === 'PageDown') await save.press('PageDown')
          else {
            await card.locator('canvas').hover()
            await page.mouse.wheel(0, 100)
          }
          await page.clock.runFor(600)
          expect(await card.getAttribute('data-position')).toBe('1')
          expect(await card.getAttribute('data-card')).toBe(next)
        })
      }
    }
  }
})

test.describe('feedback touch ownership', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  for (const lang of ['en', 'id']) {
    for (const reducedMotion of ['reduce', 'no-preference'] as const) {
      for (const input of ['PageDown', 'wheel']) {
        for (const release of ['before Escape', 'after Escape', 'cancel after Escape']) {
          test(`${input} after feedback touch ${release} (${lang}, ${reducedMotion})`, async ({
            page,
          }) => {
            await page.emulateMedia({ reducedMotion })
            await page.clock.install({ time: new Date('2026-12-27T05:59:58Z') })
            await page.clock.pauseAt(new Date('2026-12-27T06:00:00Z'))
            await page.goto(`/feed/?lang=${lang}#feed`)
            await page.locator('[data-skip]').click()
            const root = page.locator('#stream')
            const card = root.locator('[data-card]')
            const trigger = card.locator('[data-feedback]')
            const first = await card.getAttribute('data-card')
            await page.evaluate(() => document.fonts.ready)
            expect(
              await root.evaluate((el) => el.scrollHeight - el.clientHeight),
            ).toBeLessThanOrEqual(2)
            await trigger.press('Enter')
            const heading = root.locator('dialog[open] strong')
            // After dismissal the last event reaches the heading, not its former ancestors.
            const trace = await heading.evaluateHandle((el) => {
              const events: unknown[] = []
              for (const type of ['touchstart', 'touchend', 'touchcancel'])
                el.addEventListener(type, (e) => events.push([type, el.isConnected, e.isTrusted]))
              return events
            })
            const point = await heading.evaluate((el) => {
              const b = el.getBoundingClientRect()
              return { x: b.left + b.width / 2, y: b.top + b.height / 2 }
            })
            const session = await page.context().newCDPSession(page)
            await session.send('Input.dispatchTouchEvent', {
              type: 'touchStart',
              touchPoints: [point],
            })
            const before = release === 'before Escape'
            const type = release === 'cancel after Escape' ? 'touchCancel' : 'touchEnd'
            const lift = () => session.send('Input.dispatchTouchEvent', { type, touchPoints: [] })
            if (before) await lift()
            await page.keyboard.press('Escape')
            await expect(root.locator('dialog')).toHaveCount(0)
            if (!before) await lift()
            await expect
              .poll(() => trace.jsonValue())
              .toEqual([
                ['touchstart', true, true],
                [type.toLowerCase(), before, true],
              ])
            await page.clock.runFor(300)
            expect(await card.getAttribute('data-card')).toBe(first)
            if (input === 'PageDown') await trigger.press('PageDown')
            else {
              await card.locator('canvas').hover()
              await page.mouse.wheel(0, 100)
            }
            await page.clock.runFor(600)
            expect(await card.getAttribute('data-position')).toBe('1')
            expect(await card.getAttribute('data-card')).not.toBe(first)
          })
        }
      }
    }
  }
})

test.describe('interrupted touch swipe', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })

  for (const lang of ['en', 'id']) {
    for (const reducedMotion of ['no-preference', 'reduce'] as const) {
      for (const [where, phase, release] of [
        ['.feedTabs', 'preview', 'touchEnd'],
        ['#streamPaths', 'preview', 'touchCancel'],
        ['.feedFrame', 'preview', 'touchEnd'],
        ['.feedTabs', 'before lock', 'touchEnd'],
      ] as const) {
        test(`second finger at ${where} cancels paging (${phase}) (${lang}, ${reducedMotion})`, async ({
          page,
        }) => {
          await page.emulateMedia({ reducedMotion })
          await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
          await page.goto(`/feed/?lang=${lang}#feed`)
          await page.locator('[data-skip]').click()
          const card = page.locator('[data-card]')
          const globe = card.locator('canvas')
          const preview = page.locator('[data-preview]')
          const first = await card.getAttribute('data-card')
          await globe.focus()
          await page.evaluate(() => document.fonts.ready)
          expect(
            await page.locator('#stream').evaluate((el) => el.scrollHeight - el.clientHeight),
          ).toBeLessThanOrEqual(2)
          const owner = await globe.evaluate((el) => {
            const b = el.getBoundingClientRect()
            const x = Math.round(b.left + b.width * 0.4)
            const y = Math.round(b.top + b.height * 0.65)
            if (document.elementFromPoint(x, y) !== el) throw Error('Obscured globe')
            return { id: 1, x, y }
          })
          const moved = { ...owner, y: owner.y - 200 }
          const session = await page.context().newCDPSession(page)
          const touch = (
            type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel',
            ...touchPoints: (typeof owner)[]
          ) => session.send('Input.dispatchTouchEvent', { type, touchPoints })
          const trace = await page.evaluateHandle(() => {
            const events: unknown[] = []
            for (const type of ['touchstart', 'touchend', 'touchcancel'] as const)
              document.addEventListener(
                type,
                (e) => {
                  const target = e.target as Element
                  const area = target.closest('.feedFrame')
                    ? '.feedFrame'
                    : target.closest('#streamPaths')
                      ? '#streamPaths'
                      : target.matches('.feedTabs')
                        ? '.feedTabs'
                        : 'other'
                  events.push([
                    type,
                    area,
                    e.changedTouches[0].identifier,
                    e.touches.length,
                    e.isTrusted,
                  ])
                },
                true,
              )
            return events
          })
          await touch('touchStart', owner)
          let next: string | null = null
          if (phase === 'preview') {
            await touch('touchMove', moved)
            await expect(preview).toBeInViewport()
            next = await preview.getAttribute('data-preview')
            expect(next).not.toBe(first)
          }
          const second = await page.locator(where).evaluate((el) => {
            const b = el.getBoundingClientRect()
            for (let y = Math.ceil(b.top) + 2; y < b.bottom; y += 4)
              for (let x = 2; x < innerWidth; x += 4) {
                const hit = document.elementFromPoint(x, y)
                if (hit && el.contains(hit) && !hit.closest('a,button,input,summary'))
                  return { id: 2, x, y }
              }
            throw Error('No gap for second touch')
          })
          await touch('touchStart', phase === 'preview' ? moved : owner, second)
          await touch('touchEnd', second)
          if (phase === 'before lock') await touch('touchMove', moved)
          const held = await preview.count()
          if (where !== '.feedTabs') {
            // Cancel paging, but do not hand the held contact to another device.
            await page.keyboard.press('PageDown')
            expect(await card.getAttribute('data-position')).toBe('0')
            expect(await preview.count()).toBe(0)
            await page.mouse.move(owner.x, owner.y)
            await page.mouse.down()
            await page.mouse.move(moved.x, moved.y)
            expect(await preview.count()).toBe(0)
            await page.mouse.up()
          }
          await touch(release)
          await expect
            .poll(() => trace.jsonValue())
            .toEqual([
              ['touchstart', '.feedFrame', 1, 1, true],
              ['touchstart', where, 2, 2, true],
              ['touchend', where, 2, 1, true],
              [release.toLowerCase(), '.feedFrame', 1, 0, true],
            ])
          await expect(preview).toHaveCount(0)
          expect({
            held,
            card: await card.getAttribute('data-card'),
            position: await card.getAttribute('data-position'),
          }).toEqual({ held: 0, card: first, position: '0' })
          expect(await card.evaluate((el) => el.style.transform)).toBe('')

          await touch('touchStart', owner)
          await touch('touchMove', moved)
          await expect(preview).toBeInViewport()
          const fresh = await preview.getAttribute('data-preview')
          if (next) expect(fresh).toBe(next)
          await touch('touchEnd')
          await expect(card).toHaveAttribute('data-card', fresh!)
          await expect(card).toHaveAttribute('data-position', '1')
        })
      }
    }
  }
})

test.describe('first touch axis on the globe', () => {
  test.use({ viewport: { width: 1440, height: 920 }, hasTouch: true, isMobile: true })

  for (const lang of ['en', 'id']) {
    test(`a turn before the first touchmove cannot also page (${lang})`, async ({ page }) => {
      await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
      await page.goto(`/feed/?lang=${lang}#feed`)
      await page.locator('[data-skip]').click()
      const card = page.locator('[data-card]')
      const globe = card.locator('canvas')
      const preview = page.locator('[data-preview]')
      const first = await card.getAttribute('data-card')
      await page.evaluate(() => document.fonts.ready)
      const { x, y } = await globe.evaluate((el) => {
        const rect = el.getBoundingClientRect()
        const x = Math.round(rect.left + rect.width * 0.28)
        const y = Math.round(rect.top + rect.height * 0.53)
        if (document.elementFromPoint(x, y) !== el) throw Error('Obscured globe')
        return { x, y }
      })
      const session = await page.context().newCDPSession(page)
      const touch = (
        type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel',
        dx = 0,
        dy = 0,
      ) =>
        session.send('Input.dispatchTouchEvent', {
          type,
          touchPoints:
            type === 'touchStart' || type === 'touchMove' ? [{ x: x + dx, y: y + dy }] : [],
        })
      const pixels = () => globe.evaluate((el: HTMLCanvasElement) => el.toDataURL())
      const initial = await pixels()
      await touch('touchStart')
      // Chromium can deliver a pointermove to the canvas before any touchmove.
      await touch('touchMove', 8)
      await expect.poll(async () => (await pixels()) !== initial).toBe(true)
      const lead = await pixels()
      await touch('touchMove', 8, -200)
      const held = await preview.count()
      await touch('touchEnd')
      expect({ held, card: await card.getAttribute('data-card') }).toEqual({ held: 0, card: first })

      // Crossing the other axis must not surrender the captured rotation to native pan.
      await touch('touchStart')
      await touch('touchMove', -8)
      await expect.poll(async () => (await pixels()) !== lead).toBe(true)
      const left = await pixels()
      await touch('touchMove', -8, -200)
      await touch('touchMove', -80, -200)
      await expect.poll(async () => (await pixels()) !== left, { timeout: 1500 }).toBe(true)
      expect(await preview.count()).toBe(0)
      await touch('touchCancel')

      // A fresh vertical contact owns its axis even if it then veers sideways.
      const turned = await pixels()
      await touch('touchStart')
      await touch('touchMove', 0, -8)
      await touch('touchMove', 90, -8)
      await touch('touchMove', 90, -200)
      await expect(preview).toBeInViewport({ timeout: 1500 })
      expect((await pixels()) === turned).toBe(true)
      await touch('touchCancel')
      await expect(preview).toHaveCount(0)
      await expect(card).toHaveAttribute('data-card', first ?? '')

      await touch('touchStart')
      await touch('touchMove', 0, -200)
      await expect(preview).toBeInViewport()
      const next = await preview.getAttribute('data-preview')
      expect(next).not.toBe(first)
      await touch('touchEnd')
      await expect(card).toHaveAttribute('data-card', next ?? '')
    })
  }
})

test.describe('hybrid globe gestures', () => {
  test.use({ viewport: { width: 1440, height: 920 }, hasTouch: true })

  for (const lang of ['en', 'id']) {
    for (const owner of ['mouse', 'pen', 'touch'] as const) {
      for (const reducedMotion of ['reduce', 'no-preference'] as const) {
        test(`feedback retires a held ${owner} rotation (${lang}, ${reducedMotion})`, async ({
          page,
        }) => {
          await page.emulateMedia({ reducedMotion })
          await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
          await page.goto(`/feed/?lang=${lang}#feed`)
          await page.locator('[data-skip]').click()
          const card = page.locator('[data-card]')
          const globe = card.locator('canvas')
          const trigger = card.locator('[data-feedback]')
          const first = await card.getAttribute('data-card')
          await globe.focus()
          await page.evaluate(() => document.fonts.ready)
          const bounds = await globe.boundingBox()
          if (!bounds) throw Error('Missing globe')
          const x = Math.round(bounds.x + bounds.width * 0.28)
          const y = Math.round(bounds.y + bounds.height * 0.53)
          const session = await page.context().newCDPSession(page)
          const point = (type: 'start' | 'move' | 'end', dx: number) => {
            if (owner === 'touch')
              return session.send('Input.dispatchTouchEvent', {
                type: type === 'start' ? 'touchStart' : type === 'move' ? 'touchMove' : 'touchEnd',
                touchPoints: type === 'end' ? [] : [{ x: x + dx, y }],
              })
            return session.send('Input.dispatchMouseEvent', {
              type:
                type === 'start'
                  ? 'mousePressed'
                  : type === 'move'
                    ? 'mouseMoved'
                    : 'mouseReleased',
              pointerType: owner,
              button: 'left',
              buttons: type === 'end' ? 0 : 1,
              x: x + dx,
              y,
            })
          }
          const pixels = () => globe.evaluate((el: HTMLCanvasElement) => el.toDataURL())
          const initial = await pixels()
          await point('start', 0)
          await point('move', 80)
          await expect.poll(async () => (await pixels()) !== initial).toBe(true)
          const held = await pixels()
          // The choices now follow the prompt and precede the four story tools.
          for (const control of [
            ...(await card.locator('.feedPicks button').all()),
            card.locator('[data-reveal]'),
            card.locator('[data-save]'),
            card.locator('[data-share]'),
          ]) {
            await page.keyboard.press('Tab')
            await expect(control).toBeFocused()
          }
          await page.keyboard.press('Tab')
          await expect(trigger).toBeFocused()
          await page.keyboard.press('Enter')
          await expect(page.locator('dialog[open] [data-dismiss]')).toBeFocused()
          await page.keyboard.press('Escape')
          await expect(page.locator('#stream dialog')).toHaveCount(0)
          await expect(trigger).toBeFocused()
          expect((await pixels()) === held).toBe(true)

          // A real move must reach the old canvas and have time to paint before we page.
          await globe.evaluate((el) => {
            el.addEventListener(
              'pointermove',
              () =>
                requestAnimationFrame(() => {
                  requestAnimationFrame(() => el.setAttribute('data-moved', ''))
                }),
              { once: true },
            )
          })
          await point('move', 155)
          await expect(globe).toHaveAttribute('data-moved', '')
          expect((await pixels()) === held).toBe(true)
          await expect(card).toHaveAttribute('data-card', first!)
          await expect(page.locator('[data-preview]')).toHaveCount(0)
          await session.send('Input.dispatchMouseEvent', {
            type: 'mouseWheel',
            x: x + 155,
            y,
            deltaX: 0,
            deltaY: 100,
            buttons: owner === 'mouse' ? 1 : 0,
          })
          await expect(card).toHaveAttribute('data-position', '1')
          await point('end', 155)
          await expect(card.locator('h1')).toBeFocused()
          await page.keyboard.press('PageUp')
          await expect(card).toHaveAttribute('data-card', first!)
          await expect(card).toHaveAttribute('data-position', '0')
        })
      }
    }

    for (const [owner, phase, key, reducedMotion] of [
      ['mouse', 'start', 'ArrowRight', 'reduce'],
      ['mouse', 'start', 'ArrowRight', 'no-preference'],
      ['mouse', 'preview', 'Home', 'no-preference'],
      ['mouse', 'rotation', 'Enter', 'reduce'],
      ['touch', 'start', 'ArrowLeft', 'no-preference'],
      ['touch', 'preview', 'Space', 'reduce'],
      ['pen', 'rotation', 'Home', 'no-preference'],
    ] as const) {
      test(`camera takeover at ${owner} ${phase} via ${key} (${lang}, ${reducedMotion})`, async ({
        page,
      }) => {
        await page.emulateMedia({ reducedMotion })
        await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
        await page.goto(`/feed/?lang=${lang}#feed`)
        await page.locator('[data-skip]').click()
        const card = page.locator('[data-card]')
        const globe = card.locator('canvas')
        const preview = page.locator('[data-preview]')
        const first = await card.getAttribute('data-card')
        await globe.focus()
        await page.evaluate(() => document.fonts.ready)
        expect(
          await page.locator('#stream').evaluate((el) => el.scrollHeight - el.clientHeight),
        ).toBeLessThanOrEqual(2)
        const { x, y } = await globe.evaluate((el) => {
          const rect = el.getBoundingClientRect()
          const x = Math.round(rect.left + rect.width * 0.3)
          const y = Math.round(rect.top + rect.height / 2)
          if (document.elementFromPoint(x, y) !== el) throw Error('Obscured globe')
          return { x, y }
        })
        const session = await page.context().newCDPSession(page)
        const point = (type: 'start' | 'move' | 'end', dx = 0, dy = 0) => {
          if (owner === 'touch')
            return session.send('Input.dispatchTouchEvent', {
              type:
                type === 'start'
                  ? 'touchStart'
                  : type === 'move'
                    ? 'touchMove'
                    : phase === 'preview'
                      ? 'touchCancel'
                      : 'touchEnd',
              touchPoints: type === 'end' ? [] : [{ x: x + dx, y: y + dy }],
            })
          return session.send('Input.dispatchMouseEvent', {
            type:
              type === 'start' ? 'mousePressed' : type === 'move' ? 'mouseMoved' : 'mouseReleased',
            pointerType: owner,
            button: 'left',
            buttons: type === 'end' ? 0 : 1,
            x: x + dx,
            y: y + dy,
          })
        }
        const pixels = () => globe.evaluate((el: HTMLCanvasElement) => el.toDataURL())
        const initial = await pixels()
        if (phase === 'preview') await page.keyboard.press('ArrowRight')
        await point('start')
        if (phase === 'rotation') {
          await point('move', 80)
          await expect.poll(async () => (await pixels()) !== initial).toBe(true)
        }
        if (phase === 'preview') {
          await point('move', 0, -160)
          await expect(preview).toBeInViewport()
        }
        const held = await pixels()
        await page.keyboard.press(key)
        const commanded = await pixels()
        expect(commanded !== held).toBe(true)
        expect(commanded === initial).toBe(phase !== 'start')
        const interrupted = await preview.count()
        const dx = phase === 'rotation' ? 140 : 0
        await point('move', dx, -200)
        // Retiring the swipe must not let other input steal the held contact.
        if (phase !== 'start') {
          await page.keyboard.press('PageDown')
          await globe.dispatchEvent('wheel', { deltaY: 100 })
        }
        const moved = await preview.count()
        await point('end', dx, -200)
        await expect(preview).toHaveCount(0)
        expect({ interrupted, moved, card: await card.getAttribute('data-card') }).toEqual({
          interrupted: 0,
          moved: 0,
          card: first,
        })
        expect((await pixels()) === commanded).toBe(true)
        expect(await card.getAttribute('data-position')).toBe('0')
        expect(await card.evaluate((el) => el.style.transform)).toBe('')

        await page.mouse.move(x, y)
        await page.mouse.down()
        await page.mouse.move(x, y - 200)
        await expect(preview).toBeInViewport({ timeout: 1500 })
        const next = await preview.getAttribute('data-preview')
        expect(next).not.toBe(first)
        await page.mouse.up()
        await expect(card).toHaveAttribute('data-card', next!)
        await expect(card).toHaveAttribute('data-position', '1')
      })
    }

    for (const [owner, phase, input] of [
      ['touch', 'rotation', 'wheel'],
      ['mouse', 'rotation', 'wheel'],
      ['pen', 'rotation', 'wheel'],
      ['mouse', 'rotation', 'PageDown'],
      ['touch', 'before lock', 'ArrowDown'],
      ['mouse', 'preview', 'wheel'],
    ] as const) {
      test(`held ${owner} ${phase} blocks paging by ${input} (${lang})`, async ({ page }) => {
        await page.clock.install({ time: new Date('2026-12-27T05:59:58Z') })
        await page.clock.pauseAt(new Date('2026-12-27T06:00:00Z'))
        await page.goto(`/feed/?lang=${lang}#feed`)
        await page.locator('[data-skip]').click()
        const card = page.locator('[data-card]')
        const globe = card.locator('canvas')
        const preview = page.locator('[data-preview]')
        await globe.focus()
        await page.evaluate(() => document.fonts.ready)
        expect(
          await page.locator('#stream').evaluate((el) => el.scrollHeight - el.clientHeight),
        ).toBeLessThanOrEqual(2)
        const { x, y } = await globe.evaluate((el) => {
          const rect = el.getBoundingClientRect()
          const x = Math.round(rect.left + rect.width * 0.3)
          const y = Math.round(rect.top + rect.height / 2)
          if (document.elementFromPoint(x, y) !== el) throw Error('Obscured globe')
          return { x, y }
        })
        const session = await page.context().newCDPSession(page)
        async function point(type: 'start' | 'move' | 'end', dx = 0, dy = 0) {
          if (owner === 'touch')
            return session.send('Input.dispatchTouchEvent', {
              type: type === 'start' ? 'touchStart' : type === 'move' ? 'touchMove' : 'touchCancel',
              touchPoints: type === 'end' ? [] : [{ x: x + dx, y: y + dy }],
            })
          return session.send('Input.dispatchMouseEvent', {
            type:
              type === 'start' ? 'mousePressed' : type === 'move' ? 'mouseMoved' : 'mouseReleased',
            pointerType: owner,
            button: 'left',
            buttons: type === 'end' ? 0 : 1,
            x: x + dx,
            y: y + dy,
          })
        }
        const pixels = async () => {
          await page.clock.runFor(16)
          return globe.evaluate((el: HTMLCanvasElement) => el.toDataURL())
        }
        // Chrome may deliver a coalesced touch move after the first clock tick.
        const rotated = (before: string) =>
          expect.poll(async () => (await pixels()) !== before, { timeout: 1500 }).toBe(true)
        const wheel = (deltaY: number) => globe.dispatchEvent('wheel', { deltaY })
        const initial = await pixels()
        await point('start')
        if (phase === 'rotation') {
          await point('move', 90)
          await rotated(initial)
        }
        if (phase === 'preview') {
          await point('move', 0, -200)
          await expect(preview).toBeInViewport()
        }
        const held = await pixels()
        const next = phase === 'preview' ? await preview.getAttribute('data-preview') : null
        if (input === 'wheel') await wheel(100)
        else await page.keyboard.press(input)
        expect(await card.getAttribute('data-position')).toBe('0')
        await page.keyboard.press('ArrowDown')
        await wheel(100)
        expect(await card.getAttribute('data-position')).toBe('0')
        if (phase === 'preview') {
          expect(await preview.getAttribute('data-preview')).toBe(next)
          await point('move', 0, -220)
          await point('end', 0, -220)
          expect(await card.getAttribute('data-card')).toBe(next)
          return
        }
        expect(await preview.count()).toBe(0)
        await point('move', 150)
        await rotated(held)
        await wheel(50)
        // CDP can acknowledge cancellation before the canvas receives it.
        const cancelled =
          owner === 'touch'
            ? await globe.evaluateHandle((el) => {
                const events: boolean[] = []
                el.addEventListener('touchcancel', (e) => events.push(e.isTrusted), { once: true })
                return events
              })
            : null
        await point('end', 150)
        if (cancelled) await expect.poll(() => cancelled.jsonValue()).toEqual([true])
        // No partial wheel distance or cooldown may leak across release or cancellation.
        await wheel(65)
        expect(await card.getAttribute('data-position')).toBe('0')
        await wheel(1)
        expect(await card.getAttribute('data-position')).toBe('1')
        await page.keyboard.press('PageUp')
        expect(await card.getAttribute('data-position')).toBe('0')
      })
    }

    for (const where of ['canvas', 'heading']) {
      test(`a second finger on the ${where} before axis lock preserves globe ownership (${lang})`, async ({
        page,
      }) => {
        await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
        await page.goto(`/feed/?lang=${lang}#feed`)
        await page.locator('[data-skip]').click()
        const card = page.locator('[data-card]')
        const globe = card.locator('canvas')
        const preview = page.locator('[data-preview]')
        const first = await card.getAttribute('data-card')
        await page.evaluate(() => document.fonts.ready)
        expect(
          await page.locator('#stream').evaluate((el) => el.scrollHeight - el.clientHeight),
        ).toBeLessThanOrEqual(2)
        const point = (selector: string, fraction: number) =>
          card.locator(selector).evaluate((el, f) => {
            const rect = el.getBoundingClientRect()
            const x = Math.round(rect.left + rect.width * f)
            const y = Math.round(rect.top + rect.height / 2)
            if (document.elementFromPoint(x, y) !== el) throw Error('Obscured touch target')
            return { x, y }
          }, fraction)
        const { x, y } = await point('canvas', 0.3)
        const owner = { id: 1, x, y }
        const second = { id: 2, ...(await point(where === 'canvas' ? 'canvas' : 'h1', 0.65)) }
        const session = await page.context().newCDPSession(page)
        const touch = (
          type: 'touchStart' | 'touchMove' | 'touchEnd',
          ...touchPoints: (typeof owner)[]
        ) => session.send('Input.dispatchTouchEvent', { type, touchPoints })
        const pixels = () => globe.evaluate((el: HTMLCanvasElement) => el.toDataURL())
        const initial = await pixels()
        await touch('touchStart', owner)
        await touch('touchStart', owner, second)
        await touch('touchEnd', second)
        await touch('touchMove', { ...owner, x: x + 100 })
        await expect.poll(async () => (await pixels()) !== initial).toBe(true)

        async function swipe() {
          await page.mouse.move(x, y)
          await page.mouse.down()
          await page.mouse.move(x, y - 210, { steps: 6 })
        }
        await swipe()
        expect(await preview.count()).toBe(0)
        await page.mouse.up()
        await expect(card).toHaveAttribute('data-card', first ?? '')
        await touch('touchEnd')
        await swipe()
        await expect(preview).toBeInViewport()
        const next = await preview.getAttribute('data-preview')
        expect(next).not.toBe(first)
        await page.mouse.up()
        await expect(card).toHaveAttribute('data-card', next ?? '')
      })
    }
  }

  for (const [owner, other] of [
    ['mouse', 'touch'],
    ['touch', 'mouse'],
    ['pen', 'mouse'],
    ['pen', 'touch'],
  ] as const) {
    for (const reducedMotion of ['no-preference', 'reduce'] as const) {
      const second = owner === 'pen' ? other : 'second'
      test(`held ${owner} rotation excludes a ${second} swipe (${reducedMotion})`, async ({
        page,
      }) => {
        const errors: string[] = []
        page.on('pageerror', (e) => errors.push(e.message))
        await page.emulateMedia({ reducedMotion })
        await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
        await page.addInitScript(
          (p) => localStorage.setItem('worlens.feed.copy.1', JSON.stringify(p)),
          emptyProfile(),
        )
        await page.goto('/feed/?lang=en#feed')
        const card = page.locator('[data-card]')
        const globe = card.locator('canvas')
        const preview = page.locator('[data-preview]')
        const first = await card.getAttribute('data-card')
        await page.evaluate(() => document.fonts.ready)
        const pixels = () =>
          globe.evaluate(async (canvas: HTMLCanvasElement) => {
            await new Promise(requestAnimationFrame)
            return canvas.toDataURL()
          })
        const bounds = await globe.boundingBox()
        if (!bounds) throw Error('Missing globe')
        const x = Math.round(bounds.x + bounds.width * 0.29)
        const y = Math.round(bounds.y + bounds.height * 0.55)
        expect(
          await globe.evaluate((el, p) => document.elementFromPoint(p.x, p.y) === el, { x, y }),
        ).toBe(true)
        const session = await page.context().newCDPSession(page)
        const touch = (
          type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel',
          dx = 0,
          dy = 0,
        ) =>
          session.send('Input.dispatchTouchEvent', {
            type,
            touchPoints:
              type === 'touchStart' || type === 'touchMove' ? [{ x: x + dx, y: y + dy }] : [],
          })
        const mouse = {
          start: async () => {
            await page.mouse.move(x, y)
            await page.mouse.down()
          },
          move: (dx: number, dy: number) => page.mouse.move(x + dx, y + dy),
          end: () => page.mouse.up(),
        }
        const finger = {
          start: () => touch('touchStart'),
          move: (dx: number, dy: number) => touch('touchMove', dx, dy),
          end: () => touch('touchEnd'),
        }
        const stylus = (type: 'mousePressed' | 'mouseMoved' | 'mouseReleased', dx = 0) =>
          session.send('Input.dispatchMouseEvent', {
            type,
            pointerType: 'pen',
            button: 'left',
            buttons: type === 'mouseReleased' ? 0 : 1,
            x: x + dx,
            y,
            clickCount: 1,
          })
        const pen = {
          start: () => stylus('mousePressed'),
          move: (dx: number) => stylus('mouseMoved', dx),
          end: () => stylus('mouseReleased'),
        }
        const rotate = { mouse, touch: finger, pen }[owner]
        const swipe = other === 'mouse' ? mouse : finger
        const otherPen = (...types: string[]) =>
          globe.evaluate(
            (el, { types, x, y }) => {
              for (const type of types)
                el.dispatchEvent(
                  new PointerEvent(type, {
                    bubbles: true,
                    pointerId: 9001,
                    pointerType: 'pen',
                    isPrimary: true,
                    clientX: type === 'pointerdown' ? x : x + 105,
                    clientY: y,
                  }),
                )
            },
            { types, x, y },
          )
        async function holdSwipe() {
          await swipe.start()
          for (let n = 1; n <= 8; n++) await swipe.move(n, -26 * n)
        }
        const initial = await pixels()
        await rotate.start()
        await rotate.move(92, 0)
        // CDP input can arrive before the map's queued animation frame paints.
        await expect.poll(async () => (await pixels()) !== initial, { timeout: 1500 }).toBe(true)
        const held = await pixels()
        if (owner === 'pen')
          await otherPen('pointermove', 'pointercancel', 'lostpointercapture', 'pointerup')
        await holdSwipe()
        expect(await preview.count()).toBe(0)
        await swipe.end()
        if (other === 'touch') {
          await finger.start()
          await finger.move(-72, 0)
          await touch('touchCancel')
        }
        expect((await pixels()) === held).toBe(true)
        await rotate.move(148, 0)
        await expect.poll(async () => (await pixels()) !== held, { timeout: 1500 }).toBe(true)
        await expect(card).toHaveAttribute('data-card', first ?? '')
        if (owner === 'touch') await touch('touchCancel')
        else await rotate.end()

        // The rejected device can now swipe. A new rotation cannot hijack that swipe either.
        await holdSwipe()
        await expect(preview).toBeInViewport()
        const target = await preview.getAttribute('data-preview')
        expect(target).not.toBe(first)
        const swiping = await pixels()
        if (owner === 'pen' && other === 'mouse') {
          // CDP's pen release also drops real mouse capture. Send an independent pen instead.
          await otherPen('pointerdown', 'pointermove', 'pointerup')
        } else {
          await rotate.start()
          await rotate.move(105, 0)
          await rotate.end()
        }
        expect((await pixels()) === swiping).toBe(true)
        await swipe.end()
        await expect(card).toHaveAttribute('data-card', target ?? '')
        await expect(preview).toHaveCount(0)
        const next = await pixels()
        await rotate.start()
        await rotate.move(75, 0)
        await rotate.end()
        expect((await pixels()) !== next).toBe(true)
        expect(errors).toEqual([])
      })
    }
  }
})

test('vertical mouse drag releases over the adjoining scene and respects a reduced motion change', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 920 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/feed/?lang=en#feed')
  await page.locator('[data-skip]').click()
  const card = page.locator('[data-card]'),
    next = page.locator('[data-preview]')
  const first = await card.getAttribute('data-card')
  await page.mouse.move(438, 580)
  await page.mouse.down()
  await page.mouse.move(441, 360, { steps: 6 })
  await expect(next).toBeInViewport({ timeout: 1500 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.mouse.up()
  await expect(next).toHaveCount(0)
  await expect(card).not.toHaveAttribute('data-card', first ?? '')
  await page.keyboard.press('ArrowUp')
  await expect(card).toHaveAttribute('data-card', first ?? '')
})

for (const lang of ['en', 'id']) {
  test(`held edge pulses keep native wheel momentum grouped through release (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.clock.install({ time: new Date('2026-12-27T05:59:58Z') })
    await page.clock.pauseAt(new Date('2026-12-27T06:00:00Z'))
    await page.goto(`/feed/?lang=${lang}#feed`)
    await page.locator('[data-skip]').click()
    await page.locator('[data-reveal]').click()
    const root = page.locator('#stream')
    const card = root.locator('[data-card]')
    const globe = card.locator('canvas')
    await page.evaluate(() => document.fonts.ready)
    await root.evaluate((el) => (el.scrollTop = 0))
    await page.clock.runFor(400)
    const pixels = () => globe.evaluate((el: HTMLCanvasElement) => el.toDataURL())
    const initial = await pixels()
    await page.mouse.move(110, 200)
    await page.mouse.down()
    await page.mouse.move(165, 200)
    await page.clock.runFor(48)
    expect((await pixels()) !== initial).toBe(true)
    await page.mouse.wheel(0, 1000)
    await expect.poll(() => root.evaluate((el) => el.scrollTop)).toBeGreaterThan(2)
    await root.evaluate((el) => (el.scrollTop = el.scrollHeight))
    const pulse = async (ms: number) => {
      await page.clock.runFor(ms)
      await card.dispatchEvent('wheel', { deltaY: 100 })
      return card.getAttribute('data-position')
    }
    expect(await pulse(100)).toBe('0')
    expect(await pulse(100)).toBe('0')
    await page.mouse.up()
    expect(await pulse(20)).toBe('0')
    expect(await pulse(149)).toBe('0')
    expect(await pulse(150)).toBe('1')
  })
}

for (const lang of ['en', 'id']) {
  for (const reducedMotion of ['reduce', 'no-preference'] as const) {
    for (const [direction, gap] of [
      [1, 100],
      [1, 149],
      [1, 150],
      [-1, 149],
    ]) {
      test(`sticky tabs to frame wheel momentum (${lang}, ${reducedMotion}, ${direction}, ${gap}ms)`, async ({
        page,
      }) => {
        await page.setViewportSize({ width: 320, height: 568 })
        await page.emulateMedia({ reducedMotion })
        await page.clock.install({ time: new Date('2026-12-27T05:59:58Z') })
        await page.clock.pauseAt(new Date('2026-12-27T06:00:00Z'))
        await page.goto(`/feed/?lang=${lang}#feed`)
        await page.locator('[data-skip]').click()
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
        const first = await card.getAttribute('data-card')
        const edge = await root.evaluate((el, direction) => {
          const end = direction > 0 ? el.scrollHeight - el.clientHeight : 0
          el.scrollTop = end - direction * 50
          return end
        }, direction)
        const offset = () => root.evaluate((el) => el.scrollTop)
        expect(await offset()).toBe(edge - direction * 50)
        const tabs = await root.locator('.feedTabs').evaluate((el) => {
          const b = el.getBoundingClientRect()
          for (let y = Math.ceil(b.top) + 3; y < b.bottom; y += 3)
            for (let x = 12; x < innerWidth - 12; x += 3)
              if (document.elementFromPoint(x, y) === el) return { x, y }
          throw Error('No gap between tabs')
        })
        const trace = await root.evaluateHandle((el: HTMLElement) => {
          const events: unknown[] = []
          const start = performance.now()
          el.addEventListener('wheel', (e) => {
            const hit = e.target as Element
            events.push([
              performance.now() - start,
              hit.matches('.feedTabs') ? 'tabs' : hit.closest('.feedFrame') ? 'frame' : 'other',
              e.deltaY,
              e.isTrusted,
              e.defaultPrevented,
            ])
          })
          return events
        })
        const expected: unknown[] = []
        let elapsed = 0
        const pulse = async (target: 'tabs' | 'frame', ms: number) => {
          await page.clock.runFor(ms)
          elapsed += ms
          if (target === 'tabs') await page.mouse.move(tabs.x, tabs.y)
          else await page.mouse.move(160, 200)
          await page.mouse.wheel(0, direction * 100)
          expected.push([elapsed, target, direction * 100, true, false])
          await expect.poll(() => trace.jsonValue()).toEqual(expected)
        }
        await pulse('tabs', 0)
        await expect.poll(offset).toBe(edge)
        expect(await card.getAttribute('data-card')).toBe(first)
        await pulse('frame', gap)
        if (gap < 150) {
          expect(await preview.count()).toBe(0)
          expect(await card.getAttribute('data-card')).toBe(first)
          // Even after the idle boundary, tabs themselves cannot advance a story.
          await pulse('tabs', 150)
          expect(await preview.count()).toBe(0)
          expect(await card.getAttribute('data-card')).toBe(first)
          await pulse('frame', 150)
        }
        expect(await preview.count()).toBe(reducedMotion === 'reduce' ? 0 : 1)
        await page.clock.runFor(400)
        expect(await card.getAttribute('data-position')).toBe(direction > 0 ? '1' : '0')
        expect(await card.getAttribute('data-card')).not.toBe(first)
      })
    }
  }
}

test('a wheel scroll during rotation keeps its momentum inside tall evidence', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.clock.install({ time: new Date('2026-01-01T11:59:58Z') })
  await page.clock.pauseAt(new Date('2026-01-01T12:00:00Z'))
  await page.goto('/feed/?lang=id#feed')
  await page.locator('[data-skip]').click()
  await page.locator('[data-reveal]').click()
  const root = page.locator('#stream')
  const card = root.locator('[data-card]')
  await root.evaluate((el) => (el.scrollTop = 0))
  await page.mouse.move(110, 200)
  await page.mouse.down()
  await page.mouse.move(160, 200)
  await page.mouse.wheel(0, 1000)
  await expect.poll(() => root.evaluate((el) => el.scrollTop)).toBeGreaterThan(2)
  await page.mouse.up()
  await root.evaluate((el) => (el.scrollTop = el.scrollHeight))
  await card.dispatchEvent('wheel', { deltaY: 100 })
  expect(await card.getAttribute('data-position')).toBe('0')
  await page.clock.runFor(150)
  await card.dispatchEvent('wheel', { deltaY: 100 })
  expect(await card.getAttribute('data-position')).toBe('1')
})

test('native wheel scrolls evidence first, ignores momentum and advances on a new gesture', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.clock.install({ time: new Date('2026-01-01T11:59:58Z') })
  await page.clock.pauseAt(new Date('2026-01-01T12:00:00Z'))
  await page.goto('/feed/?lang=en#feed')
  await page.locator('[data-skip]').click()
  await page.locator('[data-reveal]').click()
  const root = page.locator('#stream'),
    card = root.locator('[data-card]'),
    first = await card.getAttribute('data-card')
  await root.evaluate((el) => (el.scrollTop = 0))
  await page.mouse.move(160, 280)
  await page.mouse.wheel(0, 800)
  await expect.poll(() => root.evaluate((el) => el.scrollTop)).toBeGreaterThan(2)
  await page.mouse.wheel(0, 130)
  await expect(card).toHaveAttribute('data-card', first ?? '')
  await page.clock.runFor(1000)
  await page.mouse.wheel(0, 130)
  await expect(card).not.toHaveAttribute('data-card', first ?? '')
})

test('an answer updates the map, stays selected across language and resets with the profile', async ({
  page,
}) => {
  await page.goto('/feed/?lang=en#read=indonesia-coal-exports')
  const choice = page.locator('[data-pick="0"]')
  await expect(choice).toHaveText('Indonesia', { timeout: 1500 })
  const pixels = () =>
    page
      .locator('#stream canvas')
      .evaluate((c) => (c instanceof HTMLCanvasElement ? c.toDataURL() : ''))
  const before = await pixels()
  await choice.click()
  await expect(page.locator('[data-outcome]')).toContainText('523')
  expect((await pixels()) !== before).toBe(true)
  await page.locator('[data-lang]').click()
  await expect(choice).toHaveAttribute('aria-pressed', 'true')
  await page.locator('#streamPaths [href="#you"]').click()
  await page.locator('[data-reset-feed]').click()
  await page.goBack()
  await expect(choice).toHaveAttribute('aria-pressed', 'false')
})
for (const lang of ['en', 'id']) {
  test(`living comparison keeps both readings on the globe after a wrong guess (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.addInitScript(() => {
      const proto = CanvasRenderingContext2D.prototype
      const { fillText, fillRect } = proto
      proto.fillRect = function (...args) {
        if (args[0] === 0 && args[1] === 0) this.canvas.dataset.painted = ''
        fillRect.apply(this, args)
      }
      proto.fillText = function (...args) {
        this.canvas.dataset.painted += '|' + args[0]
        fillText.apply(this, args)
      }
    })
    await page.goto(`/feed/?lang=${lang}#practice=field-copper-idn-aus-2025`)
    const globe = page.locator('[data-card] canvas')
    const painted = () => globe.getAttribute('data-painted')
    const gap = page.locator('[data-gap]')
    await expect(globe).toBeVisible()
    expect(await painted()).not.toMatch(/710|730/)
    await expect(gap).not.toBeVisible()
    for (const n of [0, 1]) {
      await page.locator(`[data-pick="${n}"]`).press('Enter')
      const text = await painted()
      expect(text).toContain(
        lang === 'en' ? 'Indonesia|710,000 tonnes' : 'Indonesia|710.000 ton metrik',
      )
      expect(text).toContain(
        lang === 'en' ? 'Australia|730,000 tonnes' : 'Australia|730.000 ton metrik',
      )
      await expect(gap).toHaveText(
        lang === 'en' ? 'Australia +20,000 tonnes' : 'Australia +20.000 ton metrik',
      )
      await expect(gap).toBeInViewport()
      await page.locator('[data-reveal]').click()
      expect(await painted()).toContain('730')
    }
    await page.goto(`/feed/?lang=${lang}#practice=field-solar-pak-2025`)
    await expect(page.locator('[data-card]')).toHaveAttribute('data-card', 'field-solar-pak-2025')
    await page.locator('[data-pick="0"]').press('Enter')
    expect(await painted()).toContain(
      lang === 'en' ? '2016 · 0.7 TWh|2025 · 36.2 TWh' : '2016 · 0,7 TWh|2025 · 36,2 TWh',
    )
    await page.goto(`/feed/?lang=${lang}#practice=kenya-power`)
    await expect(page.locator('[data-card]')).toHaveAttribute('data-card', 'kenya-power')
    await page.locator('[data-pick="1"]').press('Enter')
    expect(await painted()).toBe(lang === 'en' ? '|Kenya|2024 · 77.0%' : '|Kenya|2024 · 77,0%')
  })
}
test('a globe flight yields to the reader and stops drawing at the reduced motion destination', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.clock.install({ time: new Date('2026-01-03T08:00:00Z') })
  await page.clock.pauseAt(new Date('2026-01-03T08:00:02Z'))
  await page.addInitScript(() => {
    const { fillRect } = CanvasRenderingContext2D.prototype
    CanvasRenderingContext2D.prototype.fillRect = function (...args) {
      if (args[0] === 0 && args[1] === 0)
        this.canvas.dataset.draws = String(Number(this.canvas.dataset.draws || 0) + 1)
      fillRect.apply(this, args)
    }
  })
  await page.goto('/feed/?lang=en#read=yemen-red-sea')
  const map = page.locator('[data-card] canvas')
  const frame = () => map.evaluate((c: HTMLCanvasElement) => c.toDataURL())
  const pick = (n: number) => page.locator(`[data-pick="${n}"]`).press('Enter')
  await page.evaluate(() => document.fonts.ready)
  const pixels = () => map.evaluate((c: HTMLCanvasElement) => c.width / c.clientWidth)
  const resting = await pixels()
  const synchronous = await map.evaluate((c) => {
    const before = c.dataset.draws
    c.closest('article')!.querySelector<HTMLButtonElement>('[data-pick="0"]')!.click()
    return c.dataset.draws !== before
  })
  expect(synchronous).toBe(false)
  await page.clock.runFor(64)
  const early = await frame()
  expect(await pixels()).toBeLessThan(resting)
  await page.clock.runFor(112)
  expect((await frame()) !== early).toBe(true)
  await page.mouse.move(110, 145)
  await page.mouse.down()
  await page.mouse.move(165, 145)
  await page.mouse.up()
  await page.clock.runFor(48)
  const held = await frame()
  await page.clock.runFor(600)
  expect((await frame()) === held).toBe(true)
  await map.press('Home')
  const home = await frame()
  expect(home !== held).toBe(true)
  await pick(1)
  await page.clock.runFor(96)
  await pick(0)
  await page.clock.runFor(48)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.clock.runFor(50)
  expect((await frame()) === home).toBe(true)
  expect(await pixels()).toBe(resting)
  await expect(map).toHaveAccessibleName(/United Kingdom/)
  const draws = await map.getAttribute('data-draws')
  await page.clock.runFor(1200)
  expect(await map.getAttribute('data-draws')).toBe(draws)
})

test.describe('feed flight takeover', () => {
  test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference' })

  test.beforeEach(async ({ page }) => {
    await page.clock.install({ time: new Date('2026-01-03T08:00:00Z') })
    await page.clock.pauseAt(new Date('2026-01-03T08:00:02Z'))
    await page.goto('/feed/?lang=en#read=field-copper-idn-aus-2025')
    await expect(page.locator('[data-card] canvas')).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
  })

  test('undoing a keyboard turn keeps the interrupted view until Home', async ({ page }) => {
    const map = page.locator('[data-card] canvas')
    const pixels = () => map.evaluate((c: HTMLCanvasElement) => c.toDataURL())
    const choice = page.locator('[data-pick="0"]')
    await choice.press('Enter')
    await page.clock.runFor(192)
    await map.press('ArrowRight')
    const right = await pixels()
    await page.keyboard.press('ArrowLeft')
    const undone = await pixels()
    expect(undone !== right).toBe(true)
    await page.clock.runFor(600)
    expect((await pixels()) === undone).toBe(true)
    // Compare full-detail redraws: a moving frame uses lower resolution.
    await page.keyboard.press('ArrowRight')
    expect((await pixels()) === right).toBe(true)
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('Home')
    const home = await pixels()
    expect(home !== undone).toBe(true)
    for (const key of ['Enter', 'Space']) {
      await page.keyboard.press('ArrowRight')
      expect((await pixels()) !== home).toBe(true)
      await page.keyboard.press(key)
      expect((await pixels()) === home).toBe(true)
    }
    await expect(map).toBeFocused()
    await expect(choice).toHaveAttribute('aria-pressed', 'true')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await map.press('ArrowLeft')
    await choice.press('Enter')
    expect((await pixels()) === home).toBe(true)
    await expect(choice).toBeFocused()
  })

  test('pointerdown before the first frame keeps the rotated view', async ({ page }) => {
    // Keep both verdicts on one line so the canvas does not resize between picks.
    await page.setViewportSize({ width: 1440, height: 920 })
    const map = page.locator('[data-card] canvas')
    const pixels = () => map.evaluate((c: HTMLCanvasElement) => c.toDataURL())
    // Both choices paint the same readings, so only the camera should move.
    await page.locator('[data-pick="0"]').press('Enter')
    await page.clock.runFor(600)
    const initial = await pixels()
    await map.press('ArrowRight')
    const rotated = await pixels()
    expect(rotated !== initial).toBe(true)
    const other = page.locator('[data-pick="1"]')
    const height = await map.evaluate((c) => c.clientHeight)
    await other.press('Enter')
    expect(await map.evaluate((c) => c.clientHeight)).toBe(height)
    await expect(other).toBeFocused()
    expect((await pixels()) === rotated).toBe(true)
    await map.hover()
    await page.mouse.down()
    await expect(map).toBeFocused()
    expect((await pixels()) === rotated).toBe(true)
    await page.mouse.up()
    await page.clock.runFor(600)
    expect((await pixels()) === rotated).toBe(true)
    await expect(other).toHaveAttribute('aria-pressed', 'true')
    await page.keyboard.press('Home')
    const home = await pixels()
    expect(home !== rotated && home !== initial).toBe(true)
  })
})

test('a lit atmosphere separates the globe from space', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/feed/?lang=en#read=field-copper-idn-aus-2025')
  const globe = page.locator('[data-card] canvas')
  await expect(globe).toBeVisible()
  const light = await globe.evaluate((el: HTMLCanvasElement) => {
    const ctx = el.getContext('2d')!
    const column = ctx.getImageData(
      Math.round(el.width * 0.46),
      0,
      1,
      Math.floor(el.height * 0.24),
    ).data
    return Math.max(...column.filter((_, i) => i % 4 === 2))
  })
  expect(light).toBeGreaterThan(200)
})
