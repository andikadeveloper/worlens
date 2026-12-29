import { test, expect, type Route } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { emptyProfile } from '../packages/atlas/src/feed-profile.ts'

test('private preference copies require explicit actions, never automatic upload or silent conflict resolution', async ({
  page,
}) => {
  const log: string[] = []
  const referrers: string[] = []
  const profile = { ...emptyProfile(), topics: ['resources'], countries: ['IDN'] }
  await page.route('**/*', (route) => {
    const req = route.request(),
      u = new URL(req.url())
    if (u.pathname === '/')
      return route.fulfill({
        contentType: 'text/html',
        body: readFileSync('out/hosted/index.html'),
      })
    log.push(req.method() + ' ' + u.pathname)
    if (req.method() === 'PUT') referrers.push(req.headers().referer)
    if (req.method() === 'GET') return route.fulfill({ json: { version: 2, profile } })
    if (req.method() === 'PUT') return route.fulfill({ status: 409 })
    return route.fulfill({ status: 401 })
  })
  await page.goto('/?lang=en#you')
  const ui = page.locator('#stream')
  await expect(ui.locator('[data-check-account]')).toBeVisible({ timeout: 2200 })
  expect(log).toEqual([])
  await ui.locator('[data-check-account]').click()
  await ui.locator('[data-restore-account]').click()
  await expect(ui.locator('[data-preferences]')).toContainText('Indonesia')
  await ui.locator('[data-check-account]').click()
  await ui.locator('[data-upload-account]').click()
  await expect(ui.locator('[data-account-status]')).toContainText('changed')
  await expect(ui.locator('[data-upload-account]')).toHaveCount(0)
  expect(log).toEqual([
    'GET /api/account/v1/profile',
    'GET /api/account/v1/profile',
    'GET /api/account/v1/profile',
    'PUT /api/account/v1/profile',
  ])
  expect(readFileSync('out/explore/index.html', 'utf8')).not.toContain('/api/account/v1/profile')
  expect(referrers).toEqual([new URL('/', page.url()).href])
  await ui.locator('[data-check-account]').click()
  await expect(ui.locator('[data-restore-account]')).toBeVisible()
  const staleAttempt = await page.evaluate(() => {
    const buttons = document.querySelectorAll<HTMLButtonElement>(
      '[data-restore-account], [data-upload-account]',
    )
    window.dispatchEvent(new Event('pagehide'))
    for (const button of buttons) button.click()
    return document.querySelector<HTMLButtonElement>('[data-check-account]')?.disabled
  })
  expect(staleAttempt).toBe(false)
  await expect(ui.locator('[data-restore-account]')).toHaveCount(0, { timeout: 1500 })
})

for (const lang of ['en', 'id']) {
  test(`preview the account counts before replacing a copy, then clear on exit (${lang})`, async ({
    page,
  }) => {
    const requests: string[] = []
    const profile = {
      ...emptyProfile(),
      following: ['IDN', 'trade'],
      saved: ['hormuz-week'],
      hidden: ['indonesia-nickel'],
    }
    await page.route('**/*', (route) => {
      const req = route.request()
      if (new URL(req.url()).pathname === '/')
        return route.fulfill({
          contentType: 'text/html',
          body: readFileSync('out/hosted/index.html'),
        })
      requests.push(req.method())
      return route.fulfill({ json: { version: 3, profile } })
    })
    await page.goto(`/?lang=${lang}#you`)
    const preview = page.locator('[data-account-summary]')
    await expect(page.locator('[data-check-account]')).toBeVisible()
    await expect(preview).toHaveCount(0)
    await page.locator('[data-check-account]').click()
    await expect(preview).toHaveText(
      lang === 'en'
        ? 'Account copy · Following: 2 · Saved: 1 · Hidden: 1'
        : 'Salinan akun · Diikuti: 2 · Tersimpan: 1 · Tersembunyi: 1',
      { timeout: 2000 },
    )
    await expect(page.locator('[data-preferences]')).not.toContainText('Indonesia')
    await page.evaluate(() => window.dispatchEvent(new Event('pagehide')))
    await expect(preview).toHaveCount(0)
    expect(requests).toEqual(['GET'])
  })
}

test('restore rechecks the signed-in session and the exact live revision', async ({ page }) => {
  const profile = { ...emptyProfile(), countries: ['IDN'] }
  const live = { json: { version: 2, profile } }
  const log: string[] = []
  const checks = [
    { status: 401 },
    { status: 409 },
    { json: { version: 3, profile } },
    { json: { version: 0, profile: null }, headers: { 'X-Worlens-Create': 'a'.repeat(48) } },
  ]
  const replies = checks.flatMap((reply) => [live, reply])
  await page.route('**/*', (route) => {
    const req = route.request()
    if (new URL(req.url()).pathname === '/')
      return route.fulfill({
        contentType: 'text/html',
        body: readFileSync('out/hosted/index.html'),
      })
    log.push(req.method())
    return route.fulfill(replies.shift() ?? { status: 500 })
  })
  await page.goto('/?lang=en#you')
  for (const reply of checks) {
    await page.locator('[data-check-account]').click()
    await page.locator('[data-restore-account]').click()
    await expect(page.locator('[data-preferences]')).toHaveText('Global mix')
    await expect(page.locator('[data-account-status]')).toContainText(
      reply.status === 401 ? 'Sign in' : 'changed',
    )
    await expect(page.locator('[data-restore-account], [data-upload-account]')).toHaveCount(0)
  }
  expect(log).toEqual(checks.flatMap(() => ['GET', 'GET']))
})

for (const method of ['GET', 'PUT', 'DELETE']) {
  test(`${method} requires a complete HTTP 200 JSON account response`, async ({ page }) => {
    const type = 'Application/JSON; charset=UTF-8'
    const live = JSON.stringify({ version: 2, profile: emptyProfile() })
    const valid =
      method === 'DELETE' ? { version: 0, profile: null } : { version: 3, profile: emptyProfile() }
    const body = JSON.stringify(valid)
    const replies = [
      { status: 202, contentType: type, body },
      { status: 200, contentType: 'application/jsonp', body },
      { status: 200, contentType: 'text/plain', body },
      { status: 200, contentType: type, body: JSON.stringify({ ...valid, extra: true }) },
      { status: 200, contentType: type, body: `{"version":1,${body.slice(1)}` },
      { status: 200, contentType: type, body: body.replace(/\d+/, '$&.00000000000000001') },
      { status: 200, contentType: type, body: body.padEnd(65552) },
      { status: 200, contentType: type, body: Buffer.concat([Buffer.from(body), Buffer.of(0xff)]) },
    ]
    const log: string[] = []
    let reply = replies[0]
    await page.route('**/*', (route) => {
      const req = route.request()
      if (new URL(req.url()).pathname === '/')
        return route.fulfill({
          contentType: 'text/html',
          body: readFileSync('out/hosted/index.html'),
        })
      log.push(req.method())
      return route.fulfill(req.method() === method ? reply : { contentType: type, body: live })
    })
    await page.goto('/?lang=en#you')
    page.on('dialog', (dialog) => dialog.accept())
    const check = page.locator('[data-check-account]')
    for (reply of replies) {
      await check.click()
      if (method === 'PUT') await page.locator('[data-upload-account]').click()
      if (method === 'DELETE') await page.locator('[data-delete-account]').click()
      await expect(check).toBeEnabled()
      const status = await page.locator('[data-account-status]').textContent()
      expect
        .soft(status, `${reply.status} ${reply.contentType} (${reply.body.length} bytes)`)
        .toContain('Could not confirm')
      await expect(
        page.locator('[data-upload-account], [data-delete-account], [data-restore-account]'),
      ).toHaveCount(0)
    }
    await expect(page.locator('[data-preferences]')).toHaveText('Global mix')
    expect(log).toEqual(replies.flatMap(() => (method === 'GET' ? ['GET'] : ['GET', method])))
  })
}

for (const lang of ['en', 'id']) {
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [1440, 920],
  ]) {
    test.describe(`${lang} ${width}: pending account copy`, () => {
      test.use({ viewport: { width, height }, hasTouch: width < 400 })
      for (const [action, scenario] of [
        ['upload', 'no edits'],
        ['upload', 'cleanup'],
        ['upload', 'echo matches cleanup instead of submission'],
        ['restore', 'no edits'],
        ['restore', 'cleanup'],
      ] as const) {
        test(`${action}: ${scenario}`, async ({ page }) => {
          const local = { ...emptyProfile(), saved: ['old-saved', 'indonesia-nickel'] }
          const cleaned = { ...local, saved: ['indonesia-nickel'] }
          const remote = { ...local, countries: ['IDN'] }
          const edited = scenario !== 'no edits'
          const wrongEcho = scenario === 'echo matches cleanup instead of submission'
          const upload = action === 'upload'
          const log: string[] = []
          let held: Route | undefined
          await page.addInitScript(
            (p) => localStorage.setItem('worlens.feed.copy.1', JSON.stringify(p)),
            local,
          )
          await page.route('**/*', (route) => {
            const req = route.request()
            const path = new URL(req.url()).pathname
            if (path === '/')
              return route.fulfill({
                contentType: 'text/html',
                body: readFileSync('out/hosted/index.html'),
              })
            expect(path).toBe('/api/account/v1/profile')
            log.push(req.method())
            if (log.length === 1) return route.fulfill({ json: { version: 2, profile: remote } })
            if (log.length === 2) held = route
            else return route.fulfill({ status: 409 })
          })
          await page.goto(`/?lang=${lang}#you`)
          const check = page.locator('[data-check-account]')
          const remove = page.locator('[data-remove-unavailable="saved"]')
          const status = page.locator('[data-account-status]')
          await expect(remove).toBeVisible()
          expect(log).toEqual([])
          await check.click()
          await page.locator(`[data-${action}-account]`).click()
          await expect.poll(() => log).toEqual(['GET', upload ? 'PUT' : 'GET'])
          await expect(check).toBeDisabled()
          if (!held) throw Error('Missing account request')
          if (upload) expect(held.request().postDataJSON()).toEqual({ version: 2, profile: local })
          if (edited) {
            if (width < 400) await remove.tap()
            else await remove.press('Enter')
            await expect(remove).toHaveCount(0)
          }
          await held.fulfill({
            json: upload
              ? { version: 3, profile: wrongEcho ? cleaned : local }
              : { version: 2, profile: remote },
          })
          await expect(check).toBeEnabled()
          const message = await status.textContent()
          if (wrongEcho)
            expect
              .soft(message)
              .toContain(lang === 'en' ? 'Could not confirm' : 'belum dapat dikonfirmasi')
          else if (upload && edited)
            expect
              .soft(message)
              .toBe(
                lang === 'en'
                  ? 'Account copy updated. Newer changes in this tab were not uploaded.'
                  : 'Salinan akun diperbarui. Perubahan terbaru di tab ini tidak ikut diunggah.',
              )
          else if (upload)
            expect
              .soft(message)
              .toBe(lang === 'en' ? 'Account copy updated.' : 'Salinan akun diperbarui.')
          else if (edited)
            expect
              .soft(message)
              .toBe(
                lang === 'en'
                  ? 'Preferences changed in this tab. Nothing was restored. Check the account again.'
                  : 'Preferensi di tab ini berubah. Tidak ada yang dipulihkan. Periksa akun lagi.',
              )
          expect.soft(await remove.count()).toBe(edited ? 0 : 1)
          await expect(page.locator('[data-bookmarks] a')).toHaveAttribute(
            'href',
            '#read=indonesia-nickel',
          )
          const browserCopy = () => page.evaluate(() => localStorage.getItem('worlens.feed.copy.1'))
          expect(await browserCopy()).toBe(JSON.stringify(local))
          // Only an explicit save reveals the current tab's complete profile in browser storage.
          await page.locator('[data-local-copy]').click()
          expect
            .soft(JSON.parse((await browserCopy()) ?? '{}'))
            .toEqual(edited ? cleaned : upload ? local : remote)
          expect(log).toEqual(['GET', upload ? 'PUT' : 'GET'])
          if (!upload || wrongEcho)
            expect(await page.locator('[data-account-actions]').textContent()).toBe('')
          else {
            expect(await page.locator('[data-upload-account]').count()).toBe(1)
            const next = page.waitForRequest('**/api/account/v1/profile')
            await page.locator('[data-upload-account]').click()
            expect((await next).postDataJSON()).toEqual({
              version: 3,
              profile: edited ? cleaned : local,
            })
          }
        })
      }
    })

    test.describe(`${lang} ${width}: account errors`, () => {
      test.use({ viewport: { width, height }, hasTouch: width < 400 })
      test('oversized preferences without saves or follows: local limit and HTTP 413', async ({
        page,
      }) => {
        const ids = Array.from({ length: 256 }, (_, i) => String(i).padStart(96, 'x'))
        const profile = { ...emptyProfile(), hidden: ids, topics: ids, formats: ids.slice(0, 148) }
        profile.formats.push('z'.repeat(65535 - JSON.stringify(profile).length - 3))
        const raw = JSON.stringify(profile)
        expect(raw.length).toBe(65535)
        expect(Buffer.byteLength(JSON.stringify({ version: 0, profile }))).toBeGreaterThan(65536)
        await page.addInitScript((copy) => localStorage.setItem('worlens.feed.copy.1', copy), raw)
        const log: string[] = []
        const uploads: unknown[] = []
        await page.route('**/*', (route) => {
          const req = route.request()
          if (new URL(req.url()).pathname === '/')
            return route.fulfill({
              contentType: 'text/html',
              body: readFileSync('out/hosted/index.html'),
            })
          expect(req.url()).toBe(new URL('/api/account/v1/profile', page.url()).href)
          log.push(req.method())
          if (req.method() === 'GET')
            return route.fulfill({
              json: { version: 0, profile: null },
              headers: { 'X-Worlens-Create': 'b'.repeat(48) },
            })
          uploads.push(req.postDataJSON())
          if (uploads.length === 1)
            return route.fulfill({ status: 413, contentType: 'text/html', body: 'Proxy error' })
          return route.fulfill({ json: { version: 1, profile: req.postDataJSON().profile } })
        })
        await page.goto(`/?lang=${lang}#you`)
        const check = page.locator('[data-check-account]')
        const status = page.locator('[data-account-status]')
        const save = page.locator('[data-upload-account]')
        const guidance =
          lang === 'en'
            ? 'Too many preferences to sync. Remove some saved stories or follows, restore hidden stories, or choose fewer options in Edit interests. Then check the account again.'
            : 'Preferensi terlalu banyak untuk disinkronkan. Kurangi cerita tersimpan atau ikutan, tampilkan lagi cerita tersembunyi, atau kurangi pilihan di Ubah minat. Lalu periksa akun lagi.'
        const attempt = async () => {
          await check.click()
          if (width < 400) await save.tap()
          else await save.press('Enter')
          await expect(check).toBeEnabled()
        }
        const unchanged = async () => {
          await expect(page.locator('[data-account-actions]')).toBeEmpty()
          expect(await page.evaluate(() => localStorage.getItem('worlens.feed.copy.1'))).toBe(raw)
          expect(await status.evaluate((node) => node.scrollWidth - node.clientWidth)).toBe(0)
        }
        const unhide = page.locator('[data-unhide]')
        await expect(unhide).toContainText('256')
        expect(log).toEqual([])
        await attempt()
        expect(log).toEqual(['GET'])
        await unchanged()
        expect.soft(await status.innerText(), 'local limit').toBe(guidance)

        await unhide.click()
        await expect(unhide).toHaveCount(0)
        expect(log).toEqual(['GET'])
        await attempt()
        expect(log).toEqual(['GET', 'GET', 'PUT'])
        expect(uploads).toEqual([{ version: 0, profile: { ...profile, hidden: [] } }])
        await unchanged()
        expect.soft(await status.innerText(), 'HTTP 413').toBe(guidance)

        await page.locator('#stream [href="#interests"]').click()
        await page.locator('[data-remove-unavailable="topics"]').click()
        await page.locator('[data-apply]').click()
        await page.locator('#stream-you').click()
        expect(log).toEqual(['GET', 'GET', 'PUT'])
        await attempt()
        await expect(status).toContainText(lang === 'en' ? 'updated' : 'diperbarui')
        expect(log).toEqual(['GET', 'GET', 'PUT', 'GET', 'PUT'])
        expect(uploads[1]).toEqual({ version: 0, profile: { ...profile, hidden: [], topics: [] } })
        expect(await page.evaluate(() => localStorage.getItem('worlens.feed.copy.1'))).toBe(raw)
      })

      test('explicit rejections differ from uncertain writes and require a fresh decision', async ({
        page,
      }) => {
        const origin = lang === 'en' ? 'rejected the origin' : 'menolak asal'
        const invalid = lang === 'en' ? 'Invalid request' : 'Permintaan tidak valid'
        const uncertain = lang === 'en' ? 'Could not confirm' : 'belum dapat dikonfirmasi'
        const local = JSON.stringify({ ...emptyProfile(), countries: ['IDN'] })
        await page.addInitScript((raw) => localStorage.setItem('worlens.feed.copy.1', raw), local)
        const log: string[] = []
        let status = 200
        await page.route('**/*', (route) => {
          const req = route.request()
          if (new URL(req.url()).pathname === '/')
            return route.fulfill({
              contentType: 'text/html',
              body: readFileSync('out/hosted/index.html'),
            })
          log.push(req.method())
          if (status !== 200)
            return route.fulfill({ status, contentType: 'text/html', body: '<p>Proxy error</p>' })
          return route.fulfill({ json: { version: 2, profile: emptyProfile() } })
        })
        await page.goto(`/?lang=${lang}#you`)
        page.on('dialog', (dialog) => dialog.accept())
        const check = page.locator('[data-check-account]')
        const expected: string[] = []
        for (const [action, method, code, message] of [
          ['restore', 'GET', 403, origin],
          ['delete', 'DELETE', 400, invalid],
          ['upload', 'PUT', 415, invalid],
          ['upload', 'PUT', 503, uncertain],
        ] as const) {
          status = 200
          if (width < 400) await check.tap()
          else await check.press('Enter')
          const button = page.locator(`[data-${action}-account]`)
          await expect(button).toBeVisible()
          expected.push('GET')
          expect(log).toEqual(expected)
          status = code
          await button.click()
          await expect(check).toBeEnabled()
          expected.push(method)
          expect(log).toEqual(expected)
          const notice = await page.locator('[data-account-status]').innerText()
          expect.soft(notice, String(code)).toContain(message)
          expect(notice).not.toContain('Proxy error')
          await expect(page.locator('[data-account-actions]')).toBeEmpty()
          await expect(page.locator('[data-preferences]')).toHaveText('Indonesia')
          expect(await page.evaluate(() => localStorage.getItem('worlens.feed.copy.1'))).toBe(local)
          expect(
            await page.locator('#stream').evaluate((node) => node.scrollWidth - node.clientWidth),
          ).toBe(0)
        }
      })
    })
  }

  test(`sign out stays available without profile storage or another check (${lang})`, async ({
    page,
  }) => {
    const log: string[] = []
    const live = { json: { version: 2, profile: emptyProfile() } }
    const replies = [live, { status: 503 }, live, { json: { version: 0, profile: null } }]
    await page.route('**/*', (route) => {
      const req = route.request(),
        path = new URL(req.url()).pathname
      if (path === '/')
        return route.fulfill({
          contentType: 'text/html',
          body: readFileSync('out/hosted/index.html'),
        })
      log.push(`${req.method()} ${path}`)
      if (path === '/account/logout') return route.fulfill({ status: 204 })
      return route.fulfill(replies.shift() ?? { status: 500 })
    })
    await page.goto(`/?lang=${lang}#you`)
    const check = page.locator('[data-check-account]')
    const signOut = page.getByRole('link', {
      name: lang === 'en' ? 'Sign out' : 'Keluar',
      exact: true,
    })
    const status = page.locator('[data-account-status]')
    await expect(check).toBeVisible()
    await expect.soft(signOut).toBeVisible({ timeout: 1500 })
    expect(log).toEqual([])
    await check.click()
    await expect(page.locator('[data-delete-account]')).toBeVisible()
    await expect(signOut).toBeVisible()
    await check.click()
    await expect(status).toContainText(lang === 'en' ? 'Could not confirm' : 'belum dapat')
    await expect.soft(signOut).toBeVisible({ timeout: 1500 })
    await check.click()
    page.once('dialog', (dialog) => dialog.accept())
    await page.locator('[data-delete-account]').click()
    await expect(status).toContainText(lang === 'en' ? 'deleted' : 'dihapus')
    await expect(page.locator('[data-upload-account], [data-delete-account]')).toHaveCount(0)
    await expect(signOut).toBeVisible({ timeout: 1500 })
    await expect(signOut).toHaveAttribute('href', '/account/logout')
    const bounds = await signOut.boundingBox()
    expect(bounds?.width).toBeGreaterThanOrEqual(44)
    expect(bounds?.height).toBeGreaterThanOrEqual(44)
    const navigation = page.waitForResponse('**/account/logout')
    if (await page.evaluate(() => navigator.maxTouchPoints)) await signOut.tap()
    else await signOut.press('Enter')
    expect((await navigation).request().isNavigationRequest()).toBe(true)
    expect(log).toEqual([
      'GET /api/account/v1/profile',
      'GET /api/account/v1/profile',
      'GET /api/account/v1/profile',
      'DELETE /api/account/v1/profile',
      'GET /account/logout',
    ])
  })

  test(`reject an oversized envelope before upload and allow exactly 64 KiB (${lang})`, async ({
    page,
  }) => {
    const ids = Array.from({ length: 256 }, (_, i) => String(i).padEnd(96, 'a'))
    const profile = { ...emptyProfile(), saved: ids, hidden: ids, following: ids.slice(0, 150) }
    const bytes = () => Buffer.byteLength(JSON.stringify({ version: 0, profile }))
    while (bytes() < 65537) profile.following.push(ids[profile.following.length])
    for (const i of [0, 1])
      profile.following[i] = ids[i].slice(0, Math.max(2, 96 - (bytes() - 65537)))
    expect(bytes()).toBe(65537)
    const uploads: number[] = []
    await page.route('**/*', (route) => {
      const req = route.request()
      if (new URL(req.url()).pathname === '/')
        return route.fulfill({
          contentType: 'text/html',
          body: readFileSync('out/hosted/index.html'),
        })
      if (req.method() === 'GET')
        return route.fulfill({
          json: { version: 0, profile: null },
          headers: { 'X-Worlens-Create': 'b'.repeat(48) },
        })
      expect(req.method()).toBe('PUT')
      expect(req.headers()['x-worlens-create']).toBe('b'.repeat(48))
      uploads.push(req.postDataBuffer()?.length ?? 0)
      return route.fulfill({ json: { version: Number.MAX_SAFE_INTEGER, profile } })
    })
    await page.goto(`/?lang=${lang}#you`)
    const attempt = async () => {
      await page.evaluate(
        (p) => localStorage.setItem('worlens.feed.copy.1', JSON.stringify(p)),
        profile,
      )
      await page.reload()
      await page.locator('[data-check-account]').click()
      await page.locator('[data-upload-account]').click()
    }
    await attempt()
    await expect(page.locator('[data-account-status]')).toContainText(
      lang === 'en' ? 'Remove' : 'Kurangi',
    )
    expect(uploads).toEqual([])
    profile.following[0] = profile.following[0].slice(0, -1)
    expect(bytes()).toBe(65536)
    await attempt()
    await expect(page.locator('[data-account-status]')).toContainText(
      lang === 'en' ? 'updated' : 'diperbarui',
    )
    expect(uploads).toEqual([65536])
  })
}
