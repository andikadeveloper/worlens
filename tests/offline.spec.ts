import { test, expect, type Page } from '@playwright/test'
import { serviceWorker } from '../scripts/offline.mjs'
import { createHash } from 'node:crypto'
import { createServer } from 'node:http'
import { existsSync, readFileSync } from 'node:fs'

// Unlike /explore/ the actual Pages bundle lives below the project prefix.
// Local pnpm build alone doesn't package it. CI always packages before e2e.
test.skip(
  !process.env.CI && !existsSync('pages/index.html'),
  'Run node scripts/package-pages.mjs first',
)
const types: Record<string, string> = {
  'index.html': 'text/html; charset=utf-8',
  'manifest.webmanifest': 'application/manifest+json',
  'icon-192.png': 'image/png',
  'icon-512.png': 'image/png',
  'sw.js': 'text/javascript',
  'atlas.js': 'text/javascript',
  'reader.js': 'text/javascript',
  LICENSE: 'text/plain; charset=utf-8',
  NOTICE: 'text/plain; charset=utf-8',
  'THIRD_PARTY_NOTICES.md': 'text/plain; charset=utf-8',
}

async function serve(
  check: (root: string, files: Record<string, Buffer>, cookies: string[]) => Promise<void>,
) {
  const files = Object.fromEntries(
    Object.keys(types).map((name) => [name, readFileSync(`pages/${name}`)]),
  )
  const cookies: string[] = []
  const server = createServer((req, res) => {
    const path = new URL(req.url!, 'http://127.0.0.1').pathname
    const name = path.slice('/worlens/'.length) || 'index.html'
    if (!path.startsWith('/worlens/') || !Object.hasOwn(types, name) || !Object.hasOwn(files, name))
      return res.writeHead(404).end()
    if (name === 'NOTICE') cookies.push(req.headers.cookie || '')
    res
      .writeHead(200, { 'Content-Type': types[name], 'Cache-Control': 'no-store' })
      .end(files[name])
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  try {
    const addr = server.address()
    if (!addr || typeof addr === 'string') throw Error('Expected TCP')
    const root = `http://127.0.0.1:${addr.port}/worlens/`
    await check(root, files, cookies)
  } finally {
    server.closeAllConnections()
    server.close()
  }
}

async function openGlobe(page: Page) {
  const globe = page.getByRole('link', { name: /^(World|Dunia)$/, exact: true })
  await expect(globe).toHaveAttribute('href', '#home')
  await globe.click()
  await expect(page.locator('#leaders')).toBeVisible()
  await expect(page.locator('#globe')).toBeVisible()
}

async function openOfflinePanel(page: Page) {
  await page.locator('[data-open-stories]').click()
  await page.locator('#stream [data-skip]').click()
  await expect(page.locator('#stream [data-card]')).toBeVisible()
  await openGlobe(page)
  await page.locator('#utilities').click()
  await page.locator('#offline summary').click({ timeout: 3000 })
  await expect(page.locator('#offline [role=status]')).toBeVisible()
}

test('the Pages introduction works without JavaScript and survives missing code', async ({
  browser,
}) => {
  await serve(async (root) => {
    for (const javaScriptEnabled of [false, true]) {
      const page = await browser.newPage({
        javaScriptEnabled,
        viewport: { width: 320, height: 568 },
        serviceWorkers: 'block',
      })
      try {
        if (javaScriptEnabled) await page.route('**/reader.js?*', (route) => route.abort())
        await page.goto(root)
        const welcome = page.locator('#welcome')
        expect(await welcome.count()).toBe(1)
        await expect(welcome).toBeVisible()
        await expect(welcome).toContainText('historical data')
        await expect(welcome).toContainText('data historis')
        await expect(welcome.locator('a[href="./read/nickel/"]').first()).toBeVisible()
        await expect(page.locator('#find')).toBeHidden()
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
      } finally {
        await page.close()
      }
    }
  })
})

for (const lang of ['en', 'id']) {
  test(`Pages opens the learning dashboard with a skippable story survey but keeps explicit #home on the globe (${lang})`, async ({
    page,
  }) => {
    await serve(async (root) => {
      const url = root + '?lang=' + lang
      await page.goto(url)
      await expect(page).toHaveURL(url + '#start')
      await page.locator('[data-open-stories]').click()
      await expect(page.locator('#stream h1')).toHaveText(
        lang === 'en' ? 'What draws you in?' : 'Apa yang menarik bagimu?',
      )
      await expect(page.locator('html')).toHaveAttribute('lang', lang)
      await expect(page).toHaveURL(url + '#feed')
      await expect(page.locator('#welcome')).toBeHidden()
      const links = page.locator('#stream .guideLinks')
      expect(await links.count()).toBe(1)
      await expect(links.locator('a[href="./read/nickel/"]')).toHaveText(
        lang === 'en' ? 'Nickel guide' : 'Panduan nikel',
      )
      await page.getByRole('button', { name: lang === 'en' ? 'Skip →' : 'Lewati →' }).press('Enter')
      await expect(page.locator('#stream [data-card]')).toBeVisible()
      await openGlobe(page)
      await expect(page).toHaveURL(url + '#home')
      // A reload keeps the same Globe navigation without opening a story.
      await page.reload()
      await expect(page.locator('.worldHeading h2')).toHaveText(
        lang === 'en' ? 'World population' : 'Penduduk dunia',
      )
      await expect(page.locator('#streamPaths')).toBeVisible()
      await expect(page.locator('#stream-home')).toHaveAttribute('aria-current', 'page')
      await expect(page.locator('#paths')).toHaveCount(0)
      await expect(page.locator('#stream')).toBeHidden()
    })
  })
}

test('installable Pages reader restores a shared comparison offline, not arbitrary URLs', async ({
  page,
  context,
}) => {
  await serve(async (root, _, cookies) => {
    await context.addCookies([{ name: 'test', value: 'cookie', url: root }])
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))
    page.on('console', (message) => {
      if (/Content Security Policy/i.test(message.text())) errors.push(message.text())
    })
    await page.goto(root)
    await expect(page.locator('[data-open-stories]')).toBeVisible()
    await openOfflinePanel(page)
    const panel = page.locator('#offline')
    await expect(panel.getByRole('status')).toHaveText('Ready offline')
    expect(cookies).toEqual([''])
    const cdp = await context.newCDPSession(page)
    const manifest = await cdp.send('Page.getAppManifest')
    expect(manifest.url).toBe(root + 'manifest.webmanifest')
    expect(manifest.manifest?.id).toBe(root)
    expect(manifest.errors).toEqual([])
    expect((await cdp.send('Page.getInstallabilityErrors')).installabilityErrors).toEqual([])
    expect(await page.evaluate(() => navigator.serviceWorker.controller?.scriptURL)).toBe(
      root + 'sw.js',
    )
    await context.setOffline(true)
    expect((await page.reload())?.fromServiceWorker()).toBe(true)
    await expect(page.locator('#leaders')).toBeVisible()
    await page.setViewportSize({ width: 320, height: 568 })
    expect((await page.goto(root))?.fromServiceWorker()).toBe(true)
    await page.locator('[data-open-stories]').click()
    await page.locator('#stream [data-skip]').click()
    await expect(page.locator('#stream [data-card]')).toBeVisible()
    const view = root + '?lang=id#topic=oil&country=IDN&vs=MYS&year=2024'
    expect((await page.goto(view))?.fromServiceWorker()).toBe(true)
    expect((await page.reload())?.fromServiceWorker()).toBe(true)
    await expect(page.locator('#reader .pair')).toBeVisible()
    await expect(page.locator('#reader')).toContainText('Indonesia')
    await expect(page.locator('#reader')).toContainText('Malaysia')
    await expect(page.locator('#period')).toHaveValue('2024')
    await expect(page.locator('#find')).toContainText('Cari negara')
    await page.locator('#utilities').click()
    await panel.locator('summary').click()
    await expect(panel.getByRole('status')).toHaveText('Siap digunakan luring')
    // Request interception and navigator.onLine are separate Chromium controls.
    await cdp.send('Network.overrideNetworkState', {
      offline: true,
      latency: 0,
      downloadThroughput: 0,
      uploadThroughput: 0,
    })
    await expect(panel.getByRole('button', { name: 'Periksa pembaruan' })).toBeDisabled({
      timeout: 2000,
    })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    await page.locator('#close').click()
    await page.locator('#language').click()
    await page.locator('#utilities').click()
    await expect(panel.getByRole('status')).toHaveText('Ready offline')
    await page.locator('#close').click()
    await page.locator('#find').click()
    await expect(page.locator('#query')).toBeVisible()
    const paths = await page.evaluate(async () => {
      const names = await caches.keys()
      return (await (await caches.open(names[0])).keys()).map((request) => request.url).sort()
    })
    expect(paths).toEqual(
      Object.keys(types)
        .filter((n) => n !== 'sw.js')
        .map((n) => {
          if (n.endsWith('.js'))
            return (
              root +
              n +
              '?v=' +
              createHash('sha256')
                .update(readFileSync('pages/' + n))
                .digest('hex')
            )
          return root + (n === 'index.html' ? '' : n)
        })
        .sort(),
    )
    expect(errors).toEqual([])
    for (const name of ['LICENSE', 'NOTICE', 'THIRD_PARTY_NOTICES.md']) {
      const doc = await page.goto(root + name)
      expect(doc?.fromServiceWorker()).toBe(true)
      expect(await doc?.text()).toBe(readFileSync(`pages/${name}`, 'utf8'))
    }
    for (const path of [
      '?other=1',
      'reader.js?v=stale',
      'atlas.js',
      'NOTICE?lang=id',
      'api/v1/oil.json',
      'topic/oil/',
      '../',
    ]) {
      const tab = await context.newPage()
      await expect(tab.goto(root + path)).rejects.toThrow(/ERR_/)
      await tab.close()
    }
  })
})

test('a rejected cache lookup falls back to the network without retrying a failed fetch', async ({
  page,
  context,
}) => {
  await serve(async (root, files) => {
    await page.goto(root)
    await expect(page.locator('#offline [role=status]')).toHaveText('Ready offline')
    const [worker] = context.serviceWorkers()
    const attempts = await worker.evaluateHandle(() => {
      const urls: string[] = []
      const network = self.fetch.bind(self)
      caches.match = async (target) => {
        if (String(target).endsWith('/NOTICE')) throw Error('Cache unavailable')
        return undefined
      }
      self.fetch = async (request) => {
        if (!(request instanceof Request)) throw Error('Expected the original request')
        urls.push(request.url)
        if (request.url.endsWith('/LICENSE')) throw Error('Network unavailable')
        return network(request)
      }
      return urls
    })
    files.NOTICE = Buffer.from('Network copy')
    const response = await page.goto(root + 'NOTICE')
    expect(response?.fromServiceWorker()).toBe(true)
    expect(await response?.text()).toBe('Network copy')
    await expect(page.goto(root + 'LICENSE')).rejects.toThrow(/ERR_/)
    expect(await attempts.jsonValue()).toEqual([root + 'NOTICE', root + 'LICENSE'])
  })
})

test('a failed rollback while an update waits preserves the active offline copy', async ({
  page,
  context,
}) => {
  await serve(async (root, files) => {
    await page.goto(root)
    const status = page.locator('#offline [role=status]')
    await expect(status).toHaveText('Ready offline')
    await openOfflinePanel(page)
    const original = files['sw.js']
    const notice = files.NOTICE
    files.NOTICE = Buffer.concat([notice, Buffer.from('\n')])
    // Emulate a release from before automatic activation.
    files['sw.js'] = Buffer.from(serviceWorker(files).replace('await self.skipWaiting()', ''))
    const update = () =>
      page.evaluate(async () => {
        await (await navigator.serviceWorker.ready).update()
      })
    await update()
    await expect(status).toContainText('Update ready')
    const staged = await page.evaluate(() => caches.keys())
    expect(staged).toHaveLength(2)

    // A is active, B is waiting. Roll back the worker but still serve B's NOTICE.
    files['sw.js'] = original
    await update()
    await expect(status).toContainText('Update failed')
    await expect(status).toContainText('Another update is ready. Close all tabs and reopen.')
    await expect(status).not.toContainText('Try again')
    await expect(page.locator('#offline button')).toBeDisabled()
    await page.evaluate(() => (document.documentElement.lang = 'id'))
    await expect(status).toContainText(
      'Pembaruan lain sudah siap. Tutup semua tab dan buka kembali.',
    )
    expect(await page.evaluate(() => caches.keys())).toEqual(staged)
    await context.setOffline(true)
    expect(await (await page.goto(root + 'NOTICE'))?.text()).toBe(notice.toString())
  })
})

test('stages complete updates only and removes stale caches for this scope only', async ({
  page,
  context,
}) => {
  await serve(async (root, files) => {
    await page.goto(root)
    const status = page.locator('#offline [role=status]')
    await expect(status).toHaveText('Ready offline')
    const original = await page.evaluate(async () => {
      await caches.open('other-app')
      return caches.keys()
    })
    expect(original).toHaveLength(2)
    const notice = Buffer.concat([files.NOTICE, Buffer.from('\n')])
    await openOfflinePanel(page)
    const update = () =>
      page.getByRole('button', { name: 'Check for updates' }).click({ timeout: 3000 })
    await update()
    await expect(status).toContainText('No update found')
    files['sw.js'] = Buffer.from(serviceWorker({ ...files, NOTICE: notice }))
    // Simulate deployment skew: the new worker is live, but its NOTICE is not.
    await update()
    await expect(status).toContainText('Update failed', { timeout: 4000 })
    expect(await page.evaluate(() => caches.keys())).toEqual(original)
    files.NOTICE = notice
    await update()
    await expect(status).toContainText('Update ready')
    // Activation and cleanup no longer depend on closing the old tab.
    await expect
      .poll(() =>
        page.evaluate(async (old) => {
          const registration = await navigator.serviceWorker.ready
          return (
            !registration.waiting &&
            registration.active === navigator.serviceWorker.controller &&
            registration.active?.state === 'activated' &&
            !(await caches.has(old))
          )
        }, original[0]),
      )
      .toBe(true)
    const updated = await page.evaluate(() => caches.keys())
    expect(updated).toHaveLength(2)
    expect(updated).toContain('other-app')
    expect(updated).not.toContain(original[0])
    await context.setOffline(true)
    await expect(status).toBeVisible()
    const navigation = page.waitForEvent('response', (r) => r.request().isNavigationRequest())
    await page.keyboard.press('Escape')
    expect((await navigation).fromServiceWorker()).toBe(true)
    await expect(page.locator('#leaders')).toBeVisible()
    await expect(page.locator('#offline [role=status]')).toHaveText('Ready offline')
    expect(await (await page.goto(root + 'NOTICE'))?.text()).toBe(notice.toString())
    await page.goto(root)
    await expect(page.locator('[data-open-stories]')).toBeVisible()
  })
})

test('Globe ends at related topics and keeps offline tools only in About Worlens', async ({
  page,
}) => {
  await serve(async (root) => {
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [1440, 920],
    ]) {
      await page.setViewportSize({ width, height })
      await page.goto(root + '?lang=id#home')
      await page.locator('#homeTools').waitFor()
      await expect(page.locator('.edition, #offline').filter({ visible: true })).toHaveCount(0)
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
      const gap = await page.evaluate(
        () => innerHeight - document.body.getBoundingClientRect().bottom,
      )
      expect(gap).toBeLessThanOrEqual(1)
      await expect(page.locator('#surprise')).toBeInViewport({ ratio: 1 })
      await expect(page.locator('#reader')).toHaveCSS('background-color', 'rgb(7, 29, 44)')
      await page.locator('#utilities').press('Enter')
      const dialog = page.getByRole('dialog', { name: 'Tentang Worlens' })
      await expect(dialog.locator('.edition')).toBeVisible()
      await expect(dialog.locator('.edition')).toHaveText('Edisi Komunitas · Data historis')
      const summary = dialog.locator('#offline summary')
      await summary.press('Enter')
      await expect(dialog.getByRole('button', { name: 'Periksa pembaruan' })).toBeVisible()
      for (const name of ['LICENSE', 'NOTICE', 'THIRD_PARTY_NOTICES.md']) {
        await expect(dialog.getByRole('link', { name, exact: true })).toHaveAttribute(
          'href',
          './' + name,
        )
      }
      expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
      await summary.press('Enter')
      await expect(dialog.locator('#offline button')).toBeHidden()
      await page.keyboard.press('Escape')
      await expect(page.locator('#utilities')).toBeFocused()
      await page.locator('#notes').click()
      await expect(page.getByRole('dialog')).toBeVisible()
      await expect(page.locator('#offline')).toBeHidden()
      await expect(page.locator('.edition')).toBeHidden()
      await page.keyboard.press('Escape')
    }
  })
})

function publish(files: Record<string, Buffer>, version: string) {
  files['index.html'] = Buffer.from(
    files['index.html']
      .toString()
      .replace('</head>', `<meta name="test-build" content="${version}"></head>`),
  )
  files['sw.js'] = Buffer.from(serviceWorker(files))
}

test('automatic update refreshes idle tabs once and waits for an open search', async ({
  page,
  context,
}) => {
  await serve(async (root, files) => {
    const other = await context.newPage()
    let visits = 0
    page.on('load', () => visits++)
    const url = root + '?lang=id#topic=gdp&year=2025&measure=share&list=missing'
    await page.goto(url)
    await expect(page.locator('#offline [role=status]')).toHaveText('Siap digunakan luring')
    await other.goto(root + '?lang=en#home')
    await expect(other.locator('#offline [role=status]')).toHaveText('Ready offline')
    await other.locator('#find').click()
    await other.locator('#query').fill('India')
    await page.locator('#list').evaluate((el) => el.scrollIntoView({ block: 'center' }))
    const y = await page.evaluate(() => scrollY)
    expect(y).toBeGreaterThan(0)
    expect(visits).toBe(1)
    publish(files, 'two')
    await context.setOffline(true)
    await context.setOffline(false)
    const marker = 'meta[name=test-build]'
    await expect(page.locator(marker)).toHaveAttribute('content', 'two', { timeout: 10000 })
    await expect(page).toHaveURL(url)
    await expect(page.locator('#measure')).toHaveValue('share')
    await expect(page.locator('#filter')).toHaveValue('missing')
    await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(y, 0)
    await expect(other.locator(marker)).toHaveCount(0)
    await expect(other.locator('#query')).toHaveValue('India')
    await other.keyboard.press('Escape')
    await expect(other.locator(marker)).toHaveAttribute('content', 'two')
    await expect(other.locator('#leaders')).toBeVisible()
    await expect(other).toHaveURL(root + '?lang=en#home')
    expect(visits).toBe(2)
  })
})

test('a periodic check keeps the current story and tab-only saves through one refresh', async ({
  page,
}) => {
  await serve(async (root, files) => {
    await page.clock.install()
    await page.goto(root)
    const status = page.locator('#offline [role=status]')
    await expect(status).toHaveText('Ready offline')
    await page.locator('[data-open-stories]').click()
    await page.locator('#stream [data-skip]').click()
    const card = page.locator('#stream [data-card]')
    await expect(card).toHaveAttribute('data-card', 'hormuz-week')
    await card.locator('h1').press('ArrowDown')
    await expect(card).not.toHaveAttribute('data-card', 'hormuz-week')
    const id = await card.getAttribute('data-card')
    expect(id).toBeTruthy()
    const save = card.locator('[data-save]')
    await save.click()
    await expect(save).toHaveAttribute('aria-pressed', 'true')
    const before = await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))
    publish(files, 'scheduled')
    await page.mouse.move(200, 200)
    await page.mouse.down()
    await page.clock.fastForward(15 * 60 * 1000)
    await expect(status).toContainText('Update ready')
    await page.clock.fastForward(10000)
    const marker = page.locator('meta[name=test-build]')
    await expect(marker).toHaveCount(0)
    await page.mouse.up()
    await page.clock.fastForward(6000)
    await expect(marker).toHaveAttribute('content', 'scheduled')
    await expect(card).toHaveAttribute('data-card', id!)
    await expect(save).toHaveAttribute('aria-pressed', 'true')
    await expect(page).toHaveURL(root + '#feed')
    expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).toBe(before)
  })
})

test('launching a cached reader checks for a release and keeps this tab’s language', async ({
  page,
}) => {
  await serve(async (root, files) => {
    await page.goto(root + '#home')
    const status = page.locator('#offline [role=status]')
    await expect(status).toHaveText('Ready offline')
    await page.evaluate(() => localStorage.setItem('worlens.language', 'id'))
    publish(files, 'launch')
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('lang', 'id')
    await expect(status).toContainText('Pembaruan siap')
    // Another window changes the browser default before this tab becomes idle.
    await page.evaluate(() => localStorage.setItem('worlens.language', 'en'))
    await expect(page.locator('meta[name=test-build]')).toHaveAttribute('content', 'launch')
    await expect(page.locator('html')).toHaveAttribute('lang', 'id')
    await expect(page).toHaveURL(root + '#home')
    expect(await page.evaluate(() => localStorage.getItem('worlens.language'))).toBe('en')
  })
})

for (const missing of ['sw.js', 'NOTICE']) {
  test(`first install retries on reconnect after a missing ${missing}`, async ({ page }) => {
    await serve(async (root, files) => {
      const original = files[missing]
      delete files[missing]
      await page.goto(root + '#home')
      const status = page.locator('#offline [role=status]')
      await expect(status).toContainText('Offline copy unavailable')
      files[missing] = original
      await page.evaluate(() => window.dispatchEvent(new Event('online')))
      await expect(status).toHaveText('Ready offline')
      expect(
        await page.evaluate(() => performance.getEntriesByType('navigation')[0].toJSON().type),
      ).toBe('navigate')
    })
  })
}

test('automatic updates protect tab-only passport progress', async ({ page }) => {
  await serve(async (root, files) => {
    await page.clock.install()
    await page.goto(root + '#country=IDN&profile=1')
    const status = page.locator('#offline [role=status]')
    await expect(status).toHaveText('Ready offline')
    await page.locator('#stampPlace').click()
    await expect(page.locator('#stampPlace')).toBeDisabled()
    publish(files, 'stamp')
    await page.evaluate(() => window.dispatchEvent(new Event('online')))
    await expect(status).toContainText('Update ready')
    await page.clock.fastForward(10000)
    await expect(page.locator('#stampPlace')).toBeDisabled()
    await expect(page.locator('meta[name=test-build]')).toHaveCount(0)
    expect(await page.evaluate(() => localStorage.getItem('worlens.study.1'))).toBeNull()
  })
})

test('updates wait for evidence reading and restore the parked globe from Discover', async ({
  page,
}) => {
  await serve(async (root, files) => {
    await page.clock.install()
    await page.goto(root + '#topic=gdp&year=2025&measure=output&country=IDN')
    const status = page.locator('#offline [role=status]')
    await expect(status).toHaveText('Ready offline')
    const url = page.url()
    await page.locator('#stream-start').click()
    await page.locator('[data-open-stories]').click()
    await page.locator('[data-skip]').click()
    await page.locator('[data-reveal]').click()
    await expect(page.locator('.feedNotes')).toBeVisible()
    publish(files, 'story')
    await page.evaluate(() => window.dispatchEvent(new Event('online')))
    await expect(status).toContainText('Update ready')
    await page.clock.fastForward(10000)
    await expect(page.locator('.feedNotes')).toBeVisible()
    await page.locator('#streamPaths a[href="#browse"]').click()
    await expect(page.locator('[data-search-stories]')).toBeVisible()
    await page.clock.fastForward(6000)
    await expect(page.locator('meta[name=test-build]')).toHaveCount(1)
    await page.locator('#stream-home').click()
    await expect(page).toHaveURL(url)
  })
})
