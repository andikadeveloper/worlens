import { test, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'

test('feed-first standalone opens with a skippable survey, offline, without changing #home or country links', async ({
  page,
  context,
}) => {
  const res = await page.goto('/feed/')
  expect(res?.status()).toBe(200)
  const skip = page.locator('#stream [data-skip]')
  await expect(skip).toBeVisible()
  await context.setOffline(true)
  const file = pathToFileURL('out/feed/index.html').href
  await page.goto(file)
  await skip.click()
  await expect(page.locator('[data-card]')).toBeVisible()
  await page.goto(file + '#home')
  await expect(page.locator('#askPopulation')).toBeVisible()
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
