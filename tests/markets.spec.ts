import { test, expect, type Page, type Route, type Locator } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { policy } from '../apps/server/src/policy.ts'

const html = readFileSync('out/hosted/index.html', 'utf8')
const endpoint = '/api/live/v1/markets'
const widget = 'https://www.tradingview-widget.com/embed-widget/tickers/'
test.use({ hasTouch: true, serviceWorkers: 'block' })

// Serve the generated reader with its real CSP. No requests leave the browser.
async function open(page: Page, lang: string, configure: (route: Route) => Promise<void>) {
  const requests: string[] = []
  const frames: string[] = []
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.context().route('**/*', (route) => {
    const request = route.request()
    const url = new URL(request.url())
    if (url.hostname === '127.0.0.1' && url.pathname === '/')
      return route.fulfill({
        contentType: 'text/html',
        body: html,
        headers: { 'Content-Security-Policy': policy(html, false, true) },
      })
    if (url.href.startsWith(widget) && request.resourceType() === 'document') {
      frames.push(url.href)
      return route.fulfill({ contentType: 'text/html', body: '<!doctype html>' })
    }
    requests.push(url.href)
    if (url.href === new URL(endpoint, page.url()).href) return configure(route)
    return route.abort()
  })
  await page.goto(`/?lang=${lang}#topic=oil&country=AFG&year=2025`)
  const id = lang === 'id'
  const offer = page.getByRole('button', { name: id ? 'Pasar keuangan' : 'Markets', exact: true })
  const confirm = page.getByRole('button', {
    name: id ? 'Muat widget TradingView' : 'Load TradingView widgets',
  })
  await page.locator('#utilities').tap()
  await expect(page.locator('#checkEdition')).toBeVisible()
  await expect(offer).toBeVisible()
  expect(requests).toEqual([])
  expect(frames).toEqual([])
  return { requests, frames, errors, offer, confirm }
}

for (const lang of ['en', 'id']) {
  test(`${lang}: Markets checks only on demand and fails closed before consent`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    let attempt = 0
    const { requests, frames, errors, offer, confirm } = await open(page, lang, (route) => {
      attempt++
      if (attempt === 1) return route.fulfill({ status: 404, json: { error: 'not_found' } })
      return route.fulfill({ json: { enabled: attempt === 2 ? 'true' : true } })
    })
    const modal = page.locator('#modal')
    const panel = page.locator('#marketPanel')
    const retry = panel.getByRole('button', {
      name: lang === 'id' ? 'Coba lagi' : 'Retry',
      exact: true,
    })
    await offer.press('Enter')
    for (let i = 1; i <= 2; i++) {
      await expect(offer).toHaveAttribute('aria-expanded', 'true')
      await expect(panel).toBeVisible()
      await expect(modal).toContainText(
        lang === 'id' ? 'Pasar tidak tersedia' : 'Markets unavailable',
      )
      await expect(confirm).toHaveCount(0)
      expect(requests).toHaveLength(i)
      await expect(retry).toBeVisible()
      await target(retry)
      if (i === 1) await retry.press('Enter')
    }
    await offer.tap()
    await expect(panel).toBeHidden()
    await expect(offer).toHaveAttribute('aria-expanded', 'false')
    expect(requests).toHaveLength(2)
    await offer.tap()
    await expect(confirm).toBeVisible()
    await expect(modal).toContainText(lang === 'id' ? 'alamat IP' : 'IP address')
    await expect(modal).toContainText(lang === 'id' ? 'tertunda' : 'delayed')
    await expect(modal).toContainText(lang === 'id' ? 'pihak ketiga' : 'third party')
    await expect(modal).toContainText(lang === 'id' ? 'bahasa' : 'language')
    await expect(modal).toContainText(lang === 'id' ? 'kuki' : 'cookies')
    expect(requests).toEqual(Array(3).fill(new URL(endpoint, page.url()).href))
    await page.keyboard.press('Escape')
    await expect(modal).not.toBeVisible()
    expect(frames).toEqual([])
    expect(errors).toEqual([])
  })
}

test('Markets can collapse while checking and ignores an earlier response', async ({ page }) => {
  let release!: () => void
  const held = new Promise<void>((resolve) => {
    release = resolve
  })
  let pending = true
  const { offer, confirm, frames, requests, errors } = await open(page, 'en', async (route) => {
    if (pending) {
      pending = false
      await held
      return route.fulfill({ json: { enabled: true } })
    }
    return route.fulfill({ status: 503 })
  })
  const panel = page.locator('#marketPanel')
  try {
    await offer.click()
    await expect(panel).toContainText('Checking availability')
    await expect(offer).toHaveAttribute('aria-expanded', 'true')
    await expect.poll(() => requests.length).toBe(1)
    const cancelled = page.waitForEvent('requestfailed', (r) => r.url().endsWith(endpoint))
    await offer.press('Enter')
    await cancelled
    await expect(panel).toBeHidden()
    await expect(offer).toHaveAttribute('aria-expanded', 'false')
    await expect(offer).toBeFocused()
    await offer.press('Enter')
    await expect(panel).toContainText('Markets unavailable')
    await expect(offer).toHaveAttribute('aria-expanded', 'true')
  } finally {
    release()
  }
  await expect(panel.getByRole('button', { name: 'Retry' })).toBeVisible()
  await expect(confirm).toHaveCount(0)
  expect(requests).toHaveLength(2)
  expect(frames).toEqual([])
  expect(errors).toEqual([])
})

async function target(control: Locator) {
  const box = await control.boundingBox()
  expect(box?.width).toBeGreaterThanOrEqual(44)
  expect(box?.height).toBeGreaterThanOrEqual(44)
}

test('portable reader contains no Markets endpoint or widget host', () => {
  const file = readFileSync('out/explore/index.html', 'utf8')
  for (const name of [endpoint, widget]) {
    expect(html.includes(name)).toBe(true)
    expect(file.includes(name)).toBe(false)
  }
})

for (const lang of ['en', 'id']) {
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [1440, 920],
  ]) {
    test(`${lang} ${width}: confirm five sandboxed widgets, change currency and leave Markets`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height })
      const { requests, frames, errors, offer, confirm } = await open(page, lang, (route) =>
        route.fulfill({ json: { enabled: true } }),
      )
      const stored = () => page.evaluate(() => JSON.stringify(localStorage))
      const before = await stored()
      const quotes = page.locator('iframe')
      await target(offer)
      await offer.tap()
      await expect(confirm).toBeVisible()
      await target(confirm)
      expect(frames).toEqual([])
      await expect(quotes).toHaveCount(0)
      await page.keyboard.press('Tab')
      await expect(confirm).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(quotes).toHaveCount(5)
      await expect.poll(() => frames.length).toBe(5)
      const currency = page.getByRole('combobox', {
        name: lang === 'id' ? 'Mata uang per dolar AS' : 'Currency per US dollar',
      })
      await expect(currency).toBeFocused()
      await target(currency)
      await expect(currency).toHaveValue('IDR')
      const modal = page.locator('#modal')
      await expect(modal).toContainText(lang === 'id' ? 'tertunda' : 'delayed')
      await expect(modal).toContainText(
        lang === 'id' ? 'bukan indeks resmi' : 'not the official index',
      )
      const credit = modal.getByRole('link', { name: /TradingView/ })
      await expect(credit).toHaveAttribute('href', 'https://www.tradingview.com/markets/')
      await target(credit)
      const symbols = [
        'TVC:UKOIL',
        'OANDA:XAUUSD',
        'BITSTAMP:BTCUSD',
        'FOREXCOM:SPXUSD',
        'FX_IDC:USDIDR',
      ]
      for (const [i, symbol] of symbols.entries()) {
        const frame = quotes.nth(i)
        await expect(frame).toHaveAttribute(
          'title',
          lang === 'id' ? /TradingView.*tertunda/ : /TradingView.*delayed/,
        )
        await expect(frame).toHaveAttribute(
          'sandbox',
          'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox',
        )
        await expect(frame).toHaveAttribute('referrerpolicy', 'origin')
        const src = new URL((await frame.getAttribute('src')) ?? '')
        const config = JSON.parse(decodeURIComponent(src.hash.slice(1)))
        expect(config.symbols).toEqual([{ proName: symbol, title: expect.any(String) }])
        expect(config['page-uri']).toBe(new URL(page.url()).host + '/')
        src.hash = ''
        expect(src.href).toBe(widget + '?locale=' + lang)
      }
      expect(await modal.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
      // macOS opens a native select menu on arrow keys. Use keyboard typeahead there.
      if (process.platform === 'darwin') await currency.pressSequentially('eur')
      else await currency.press('ArrowDown')
      await expect(currency).toHaveValue('EUR')
      await expect(quotes.last()).toHaveAttribute('src', /USDEUR/)
      await expect.poll(() => frames.length).toBe(6)
      await expect(quotes).toHaveCount(5)
      expect(requests).toEqual([new URL(endpoint, page.url()).href])
      await page.keyboard.press('Escape')
      await expect(quotes).toHaveCount(0)
      await expect(page.locator('#utilities')).toBeFocused()
      await page.keyboard.press('Enter')
      await offer.press('Enter')
      await confirm.tap()
      await expect(currency).toHaveValue('IDR')
      await expect(quotes).toHaveCount(5)
      await page.locator('#about').tap()
      await expect(modal).toBeVisible()
      await expect(quotes).toHaveCount(0)
      await expect(offer).toHaveCount(0)
      await page.locator('#close').tap()
      await expect(page.locator('#period')).toHaveValue('2025')
      expect(await stored()).toBe(before)
      expect(errors).toEqual([])
    })
  }
}
