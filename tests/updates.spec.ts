import { test, expect, type Locator, type Page, type Route } from '@playwright/test'
import { createHash } from 'node:crypto'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { updateApi } from '../apps/server/src/updates.ts'
import { readFileSync } from 'node:fs'

const checkedAt = '2026-03-10T12:00:00.000Z'
const citation = {
  country: 'IDN',
  source: 'Example Press',
  url: 'https://example.org/source',
  terms: 'https://example.org/terms',
  credit: 'Example Author',
  expiresAt: '2026-03-11T12:00:00.000Z',
}
const stories = ['IDN', 'IDN', 'JPN', 'AUS', 'CAN'].map((country, i) => ({
  ...citation,
  country,
  url: `https://example.org/${i}`,
  event: `Example ${i}`,
  priority: i === 1 ? 3 : 1,
  kind: 'report',
  headline: `Example ${i} & co.`,
  publishedAt: `2026-03-10T0${i}:00:00.000Z`,
}))
async function open(
  page: Page,
  lang: string,
  hash = 'home',
  respond?: (route: Route, channel: string) => Promise<void>,
) {
  const requests: string[] = []
  await page.clock.install({ time: new Date(checkedAt) })
  await page.route('**/*', (route) => {
    const request = route.request(),
      url = new URL(request.url())
    if (request.isNavigationRequest() && url.pathname === '/')
      return route.fulfill({
        contentType: 'text/html',
        body: readFileSync('out/hosted/index.html'),
      })
    requests.push(request.method() + ' ' + url.pathname + url.search)
    if (url.origin !== new URL(page.url()).origin || request.headers().referer) return route.abort()
    const channel = url.pathname.split('/').at(-1)!
    if (respond) return respond(route, channel)
    return route.fulfill({ json: { version: 1, channel, checkedAt, items: stories } })
  })
  await page.goto(`/?lang=${lang}#${hash}`)
  await page.locator('#utilities').click()
  await page.locator('#updates summary').click()
  await expect(page.locator('#updates summary')).toHaveText(
    lang === 'id' ? 'Pembaruan server' : 'Server updates',
  )
  expect(requests).toEqual([])
  return requests
}

async function checkLayout(page: Page) {
  const panel = page.locator('#updates')
  await page.evaluate(() => document.fonts.ready)
  const anchor = (await panel.locator('img').count()) ? 'article' : 'summary'
  await panel
    .locator(anchor)
    .first()
    .evaluate((node) => node.scrollIntoView({ block: 'start' }))
  await page.screenshot({ path: test.info().outputPath('updates.png') })
  const bad = await panel.locator('button,summary,select,a').evaluateAll((nodes) =>
    nodes
      .filter((node) => {
        const { width, height } = node.getBoundingClientRect()
        return width > 0 && (width < 44 || height < 44)
      })
      .map((node) => node.textContent?.slice(0, 30)),
  )
  expect(bad).toEqual([])
  expect(await page.locator('#modal').evaluate((node) => node.scrollWidth - node.clientWidth)).toBe(
    0,
  )
}

for (const lang of ['en', 'id'])
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [1440, 920],
  ]) {
    test(`${lang} ${width}: on-demand world brief from home`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      const requests = await open(page, lang)
      const panel = page.locator('#updates'),
        headlines = panel.locator('article h3 a')
      await panel.getByRole('button', { name: lang === 'id' ? 'Muat' : 'Load' }).press('Enter')
      await expect(headlines).toHaveText(['Example 1 & co.', 'Example 4 & co.', 'Example 3 & co.'])
      await checkLayout(page)
      await expect(headlines.first()).toHaveAttribute('href', 'https://example.org/1')
      await expect(panel.locator('article').first()).toContainText('Example Author')
      await expect(
        panel
          .locator('article')
          .first()
          .getByRole('link', { name: lang === 'id' ? 'Ketentuan' : 'Terms' }),
      ).toHaveAttribute('href', citation.terms)
      await panel.locator('#updateOrder').selectOption('priority')
      await expect(headlines).toHaveCount(5)
      await expect(headlines.first()).toHaveText('Example 1 & co.')
      await panel.locator('#updateOrder').selectOption('latest')
      await expect(headlines.first()).toHaveText('Example 4 & co.')
      await panel.locator('#updatePlace').selectOption('IDN')
      await expect(headlines).toHaveText(['Example 1 & co.', 'Example 0 & co.'])
      await panel.locator('#updatePlace').selectOption('AFG')
      await expect(panel.getByRole('status')).toContainText(
        lang === 'id' ? 'Belum ada' : 'No current',
      )
      expect(requests).toEqual(['GET /api/live/v1/updates/brief'])
    })
  }
const notFound = {
  en: 'This channel may not be enabled, or the content may be missing or withdrawn.',
  id: 'Kanal ini mungkin belum diaktifkan, atau kontennya tidak ditemukan atau sudah ditarik.',
}
for (const lang of ['en', 'id'] as const)
  test(`${lang}: distinguish missing and unavailable editions; retry and abort on close`, async ({
    page,
  }) => {
    let n = 0
    const requests = await open(page, lang, 'home', async (route, channel) => {
      n++
      if (n === 4) return
      if (n < 3) return route.fulfill({ status: n === 1 ? 404 : 503, body: '' })
      return route.fulfill({
        json: {
          version: 1,
          channel,
          checkedAt,
          items: [{ ...stories[0], url: 'javascript:void(0)' }],
        },
      })
    })
    const action = page.locator('#updates button').first(),
      status = page.locator('#updates [role=status]')
    const unavailable = lang === 'id' ? 'Pembaruan tidak tersedia.' : 'Updates unavailable.'
    for (const text of [notFound[lang], unavailable, unavailable]) {
      await action.click()
      await expect(status).toHaveText(text)
      await expect(action).toHaveText(lang === 'id' ? 'Coba lagi' : 'Retry')
      await expect(page.locator('#updates article')).toHaveCount(0)
    }
    await action.click()
    await expect(status).toContainText(lang === 'id' ? 'Memuat' : 'Loading')
    await action.press('Enter')
    const failed = page.waitForEvent('requestfailed', {
      predicate: (r) => r.url().endsWith('/brief'),
      timeout: 3000,
    })
    await page.keyboard.press('Escape')
    await failed
    await expect(page.locator('#utilities')).toBeFocused()
    expect(requests).toHaveLength(4)
  })

test('expire picks while open and on resume without a request', async ({ page }) => {
  const requests = await open(page, 'en', 'home', (route, channel) =>
    route.fulfill({
      json: {
        version: 1,
        channel,
        checkedAt,
        items: stories.map((row, i) =>
          i === 1 ? { ...row, expiresAt: '2026-03-10T12:01:00.000Z' } : row,
        ),
      },
    }),
  )
  await page.locator('#updates button').first().click()
  const first = page.locator('#updates h3').first()
  await expect(first).toHaveText('Example 1 & co.')
  await page.clock.fastForward('01:01')
  await expect(first).toHaveText('Example 4 & co.')
  await page.clock.setSystemTime(new Date(citation.expiresAt))
  await page.evaluate(() => window.dispatchEvent(new Event('pageshow')))
  await expect(page.locator('#updates article')).toHaveCount(0)
  await expect(page.locator('#updates [role=status]')).toContainText('No current')
  expect(requests).toHaveLength(1)
})
const leader = {
  ...citation,
  verifiedAt: checkedAt,
  verified: true,
  name: 'Example Person',
  role: 'Example Office',
  person: 'example',
}
const editions: Record<string, unknown[]> = {
  brief: stories,
  leadership: [
    leader,
    { ...leader, verified: false, name: 'Example Unverified' },
    { ...leader, country: 'JPN' },
  ],
  conditions: [{ ...citation, assessedAt: checkedAt, crisis: 'Example Crisis', severity: null }],
  rates: [
    {
      ...citation,
      instrument: 'Example Rate',
      history: [
        ['2026-03-09', 42500],
        ['2026-03-10', 41250],
      ],
    },
    {
      ...citation,
      instrument: 'Example Gap',
      history: [
        ['2026-03-07', 42500],
        ['2026-03-10', 0],
      ],
    },
  ],
  indicators: [
    {
      ...citation,
      indicator: 'NY.GDP.MKTP.KD.ZG',
      sourceAt: checkedAt,
      status: 'E',
      year: 2024,
      value: -0.75,
    },
    {
      ...citation,
      indicator: 'SP.DYN.LE00.IN',
      sourceAt: checkedAt,
      status: null,
      year: 2023,
      value: 71.5,
    },
  ],
}
async function loadChannel(page: Page, key: string) {
  const panel = page.locator('#updates')
  await panel.locator('#updateChannel').selectOption(key)
  await panel.locator('button').first().click()
  await expect(panel.locator('article').first()).toBeVisible()
}
for (const lang of ['en', 'id'])
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [1440, 920],
  ]) {
    test(`${lang} ${width}: country channels, evidence and qualifiers`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      const id = lang === 'id'
      const requests = await open(page, lang, 'topic=oil&country=IDN&year=2025', (route, channel) =>
        route.fulfill({ json: { version: 1, channel, checkedAt, items: editions[channel] } }),
      )
      await expect(page.locator('#checkEdition')).toBeVisible()
      const panel = page.locator('#updates'),
        rows = panel.locator('article')
      await loadChannel(page, 'brief')
      await expect(rows).toHaveCount(3)
      await loadChannel(page, 'leadership')
      await expect(panel.locator('#updatePlace')).toHaveValue('IDN')
      await expect(rows).toHaveCount(1)
      for (const text of [
        'Example Person',
        'Example Office',
        'Example Author',
        id ? 'Diverifikasi' : 'Verified',
        '2026-03-10',
      ])
        await expect(rows.first()).toContainText(text)
      await expect(rows.getByRole('link', { name: 'Example Press' })).toHaveAttribute(
        'href',
        citation.url,
      )
      await loadChannel(page, 'conditions')
      await expect(rows).toContainText(id ? 'bukan berarti aman' : 'does not mean safe')
      await loadChannel(page, 'rates')
      await expect(rows.first()).toContainText(id ? '4,125%' : '4.125%')
      await expect(rows.first()).toContainText(id ? '-12,5 poin basis' : '-12.5 basis points')
      await expect(rows.last()).toContainText('0%')
      await expect(rows.last()).toContainText(id ? 'tidak diketahui' : 'unknown')
      await loadChannel(page, 'indicators')
      for (const text of [
        id ? 'Pertumbuhan PDB riil tahunan' : 'Annual real GDP growth',
        id ? '-0,75%' : '-0.75%',
        '2024',
        'Status: E',
      ])
        await expect(rows.first()).toContainText(text)
      await expect(rows.last()).toContainText(id ? '71,5 tahun' : '71.5 years')
      await expect(rows.last()).toContainText('2023')
      await checkLayout(page)
      expect(requests).toEqual(
        ['brief', 'leadership', 'conditions', 'rates', 'indicators'].map(
          (key) => 'GET /api/live/v1/updates/' + key,
        ),
      )
    })
  }

test('paginate without a selected country', async ({ page }) => {
  await open(page, 'en', 'home', (route, channel) =>
    route.fulfill({
      json: {
        version: 1,
        channel,
        checkedAt,
        items: Array.from({ length: 11 }, (_, i) => ({ ...leader, name: 'Example Leader ' + i })),
      },
    }),
  )
  await loadChannel(page, 'leadership')
  const panel = page.locator('#updates')
  await expect(panel.locator('#updatePlace')).toHaveValue('')
  await expect(panel.locator('article')).toHaveCount(10)
  await panel.getByRole('button', { name: 'Next' }).click()
  await expect(panel.locator('article')).toHaveCount(1)
  await expect(panel.locator('article')).toContainText('Example Leader 10')
  await panel.getByRole('button', { name: 'Previous' }).click()
  await expect(panel.locator('article').first()).toContainText('Example Leader 0')
})
const portrait = {
  ...citation,
  verifiedAt: checkedAt,
  caption: 'Example Portrait',
  approved: true,
  person: leader.person,
  sha256: 'f'.repeat(64),
}
const media = { ...portrait, grant: 'b'.repeat(64) }
const revised = '2026-03-10T12:01:00.000Z'
function makeJpeg(page: Page) {
  return page.evaluate(() => document.createElement('canvas').toDataURL('image/jpeg').split(',')[1])
}
for (const lang of ['en', 'id'] as const)
  test(`${lang}: images require a separate action, successful recheck and unexpired approval`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    const jpeg = await makeJpeg(page)
    const invalid = [
      { jpeg },
      { jpeg, expiresAt: '2026-03-10T12:01:00Z' },
      { jpeg, expiresAt: '2026-04-31T12:00:00.000Z' },
      { jpeg, expiresAt: null },
      { jpeg, expiresAt: revised, extra: true },
      { jpeg: 'https://example.org/rejected', expiresAt: revised },
    ]
    let attempts = 0
    const requests = await open(page, lang, 'home', (route, channel) => {
      if (channel === 'media')
        return route.fulfill({
          json: { version: 1, channel, checkedAt, items: [media, { ...media, approved: false }] },
        })
      attempts++
      if (attempts === 1) return route.fulfill({ status: 404, body: '' })
      if (attempts === 2) return route.fulfill({ status: 503, body: '' })
      return route.fulfill({
        json: invalid[attempts - 3] ?? { jpeg, expiresAt: revised },
      })
    })
    await loadChannel(page, 'media')
    const row = page.locator('#updates article'),
      image = row.locator('img'),
      show = row.locator('button')
    await expect(row).toHaveCount(1)
    await expect(row).toContainText('Example Author')
    await expect(image).toHaveCount(0)
    const path = 'GET /api/live/v1/updates/media'
    expect(requests).toEqual([path])
    const unavailable = lang === 'id' ? 'Gambar tidak tersedia.' : 'Image unavailable.'
    for (let i = 0; i < invalid.length + 2; i++) {
      await show.click()
      await expect(show).not.toHaveAttribute('aria-busy')
      await expect(show).toHaveText(lang === 'id' ? 'Coba lagi' : 'Retry')
      await expect(row.getByRole('status')).toHaveText(i === 0 ? notFound[lang] : unavailable)
      await expect(image).toHaveCount(0)
    }
    await show.click()
    await expect(image).toHaveAttribute('src', 'data:image/jpeg;base64,' + jpeg)
    await expect(image).toHaveAttribute('alt', media.caption)
    await expect
      .poll(() => image.evaluate((node) => (node as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(0)
    await checkLayout(page)
    await show.focus()
    if (lang === 'en') await page.clock.fastForward('01:01')
    else {
      await page.clock.setSystemTime(new Date(revised))
      await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
    }
    await expect(row).toHaveCount(0)
    await expect(page.locator('#updates [role=status]')).toBeFocused()
    await page.locator('#updatePlace').selectOption('IDN')
    await expect(row).toHaveCount(0)
    await expect(page.locator('#updates')).not.toContainText(media.credit)
    expect(requests).toEqual([path, ...Array(invalid.length + 3).fill(path + '/' + media.grant)])
  })

test('reject media responses without a valid grant before offering an image request', async ({
  page,
}) => {
  const invalid = [
    portrait,
    { ...portrait, grant: '../image' },
    { ...media, grant: ['a'.repeat(64)] },
  ]
  let attempt = 0
  const requests = await open(page, 'en', 'home', (route, channel) =>
    route.fulfill({ json: { version: 1, channel, checkedAt, items: [invalid[attempt++]] } }),
  )
  const panel = page.locator('#updates')
  await panel.locator('#updateChannel').selectOption('media')
  for (let i = 0; i < invalid.length; i++) {
    await panel.locator('button').first().click()
    await expect(panel.locator('button').first()).not.toHaveAttribute('aria-busy')
    await expect(panel.locator('article')).toHaveCount(0)
    await expect(panel.getByRole('status')).toHaveText('Updates unavailable.')
  }
  expect(requests).toEqual(Array(invalid.length).fill('GET /api/live/v1/updates/media'))
})

for (const lang of ['en', 'id'] as const)
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [1440, 920],
  ]) {
    test.describe(`${lang} ${width}: shared JPEG`, () => {
      test.use({ hasTouch: width < 1000, viewport: { width, height } })
      test('withdrawn country cannot borrow the remaining portrait grant', async ({ page }) => {
        const bytes = Buffer.from(await makeJpeg(page), 'base64')
        const sha256 = createHash('sha256').update(bytes).digest('hex')
        const root = await mkdtemp(join(tmpdir(), 'worlens-portraits-'))
        const save = (channel: string, items: unknown[]) =>
          writeFile(
            join(root, channel + '.json'),
            JSON.stringify({ version: 1, channel, checkedAt, items }),
          )
        const read = updateApi(
          new Set(['IDN', 'JPN']),
          { WL_ENABLE_UPDATES: '1' },
          root,
          root,
          () => Date.parse(checkedAt),
        )
        try {
          await writeFile(join(root, sha256 + '.jpg'), bytes)
          const other = { ...leader, country: 'JPN' }
          await save('leadership', [leader, other])
          await save(
            'media',
            [leader, other].map(({ country }) => ({ ...portrait, country, sha256 })),
          )
          const requests = await open(page, lang, 'home', async (route) => {
            const { pathname, search } = new URL(route.request().url())
            const { status, body } = await read(pathname + search)
            await route.fulfill({ status, json: body })
          })
          await loadChannel(page, 'media')
          const rows = page.locator('#updates article')
          await expect(rows).toHaveCount(2)
          expect(requests).toEqual(['GET /api/live/v1/updates/media'])
          await save('leadership', [{ ...other, expiresAt: revised }])
          const stale = rows.filter({ hasText: 'Indonesia' })
          const show = (button: Locator) => (width < 1000 ? button.tap() : button.press('Enter'))
          await show(stale.locator('button'))
          await expect(stale.locator('button')).not.toHaveAttribute('aria-busy')
          await expect(stale.locator('img')).toHaveCount(0)
          await expect(stale.getByRole('status')).toHaveText(notFound[lang])
          const current = rows.filter({ hasText: lang === 'id' ? 'Jepang' : 'Japan' })
          await show(current.locator('button'))
          await expect(current.locator('img')).toBeVisible()
          await checkLayout(page)
          await page.clock.fastForward('01:01')
          await expect(current).toHaveCount(0)
          await expect(stale.getByRole('status')).toHaveText(notFound[lang])
          expect(requests).toHaveLength(3)
          expect(requests[1]).not.toBe(requests[2])
        } finally {
          await rm(root, { recursive: true, force: true })
        }
      })
    })
  }

for (const stage of ['fetch', 'decode', 'display'])
  test(`portrait grants cannot outlive the earlier deadline at ${stage}`, async ({ page }) => {
    const jpeg = await makeJpeg(page)
    const earlyManifest = stage === 'display'
    await open(page, 'en', 'home', (route, channel) => {
      if (channel === 'media')
        return route.fulfill({
          json: {
            version: 1,
            channel,
            checkedAt,
            items: [earlyManifest ? { ...media, expiresAt: revised } : media],
          },
        })
      return route.fulfill({
        json: { jpeg, expiresAt: earlyManifest ? media.expiresAt : revised },
      })
    })
    await loadChannel(page, 'media')
    const panel = page.locator('#updates')
    if (stage === 'fetch') await page.clock.setSystemTime(new Date(revised))
    if (stage === 'decode') {
      await page.evaluate(() => {
        const decode = HTMLImageElement.prototype.decode
        HTMLImageElement.prototype.decode = async function () {
          await decode.call(this)
          await new Promise((resolve) => {
            document.addEventListener('finish-decode', resolve, { once: true })
            document.body.dataset.decoded = 'true'
          })
        }
      })
    }
    await panel.locator('article button').press('Enter')
    if (stage === 'decode') {
      await expect(page.locator('body')).toHaveAttribute('data-decoded', 'true')
      await page.clock.setSystemTime(new Date(revised))
      await page.evaluate(() => document.dispatchEvent(new Event('finish-decode')))
    }
    if (earlyManifest) {
      await expect(panel.locator('img')).toBeVisible()
      await page.clock.fastForward('01:01')
    }
    await expect(panel.locator('article')).toHaveCount(0)
    await expect(panel.getByRole('status')).toBeFocused()
    await expect(panel).not.toContainText(media.credit)
  })

test('a revised grant leaves other images and focus intact and releases the timer on close', async ({
  page,
}) => {
  const jpeg = await makeJpeg(page)
  const second = {
    ...media,
    grant: 'c'.repeat(64),
    sha256: 'a'.repeat(64),
    caption: 'Example Cover',
    person: null,
  }
  await open(page, 'en', 'home', (route, channel) => {
    if (channel === 'media')
      return route.fulfill({ json: { version: 1, channel, checkedAt, items: [media, second] } })
    return route.fulfill({
      json: { jpeg, expiresAt: channel === media.grant ? revised : second.expiresAt },
    })
  })
  const pending = await page.evaluateHandle(() => {
    const timers = new Set<number>()
    const browser: Window = window
    const start = browser.setTimeout,
      stop = browser.clearTimeout
    browser.setTimeout = (handler, delay, ...args) => {
      const timer = start(handler, delay, ...args)
      if (delay && delay > 30000) timers.add(timer)
      return timer
    }
    browser.clearTimeout = (id) => {
      if (id !== undefined) timers.delete(id)
      stop(id)
    }
    return timers
  })
  await loadChannel(page, 'media')
  const panel = page.locator('#updates')
  for (const button of await panel.locator('article button').all()) {
    await button.press('Enter')
    await expect(button).toHaveText('Hide image')
  }
  await expect(panel.locator('img')).toHaveCount(2)
  expect(await pending.evaluate((timers) => timers.size)).toBe(1)
  await page.clock.fastForward('01:01')
  await expect(panel.locator('article')).toHaveCount(1)
  await expect(panel.getByRole('img', { name: second.caption })).toBeVisible()
  await expect(panel.getByRole('button', { name: 'Hide image' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  await expect(page.locator('#utilities')).toBeFocused()
  expect(await pending.evaluate((timers) => timers.size)).toBe(0)
})

test('portable reader excludes update controls and endpoints', async ({ page }) => {
  const portable = readFileSync('out/explore/index.html', 'utf8')
  for (const token of [
    '/api/live/v1/',
    '2.5_day.geojson',
    'Earthquakes · USGS',
    'Population · IDN',
  ])
    expect(portable.includes(token), token).toBe(false)
  await page.goto('/explore/#home')
  await page.locator('#utilities').click()
  await expect(page.locator('#modal #about')).toBeVisible()
  await expect(page.locator('#updates')).toHaveCount(0)
})

// Synthetic feed using the ISO offset form returned by PostgreSQL's to_jsonb(timestamptz).
const quake = {
  id: 'example1',
  magnitude: 3.25,
  magnitudeType: 'ml',
  occurredAt: '2026-03-10T10:12:34.5+00:00',
  updatedAt: '2026-03-10T11:25:00+00:00',
  latitude: -8.125,
  longitude: 112.5,
  depthKm: 12.75,
  review: 'automatic',
  url: 'https://earthquake.usgs.gov/earthquakes/eventpage/example1',
}
const catalog = {
  version: 1,
  status: 'fresh',
  expiresAt: '2026-03-10T12:10:00.000Z',
  provenance: {
    provider: 'usgs',
    url: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson',
    attribution: 'U.S. Geological Survey',
    sourceAt: '2026-03-10T11:55:00.000Z',
    fetchedAt: '2026-03-10T11:56:00.000Z',
    sha256: 'a'.repeat(64),
  },
  items: [quake],
}
for (const lang of ['en', 'id'])
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [1440, 920],
  ]) {
    test.describe(`${lang} ${width}: USGS catalog`, () => {
      test.use({ hasTouch: width < 1000, viewport: { width, height } })
      test('read a separate rolling day, not the selected country or a safety alert', async ({
        page,
      }) => {
        const id = lang === 'id'
        const requests = await open(page, lang, 'topic=oil&country=JPN&year=2025', (route) =>
          route.fulfill({ json: catalog }),
        )
        const panel = page.locator('#updates'),
          channel = panel.locator('#updateChannel')
        await expect(channel.locator('option[value=earthquakes]')).toHaveText(
          id ? 'Gempa · USGS' : 'Earthquakes · USGS',
        )
        await channel.selectOption('earthquakes')
        await expect(panel).toContainText(id ? 'Bukan peringatan' : 'Not an alert')
        expect(requests).toEqual([])
        const load = panel.getByRole('button', { name: id ? 'Muat' : 'Load' })
        if (width < 1000) await load.tap()
        else await load.press('Enter')
        const card = panel.locator('article')
        await expect(card).toBeVisible()
        await expect(panel.locator('#updatePlace')).toBeHidden()
        await expect(panel.locator('#updateOrder')).toBeHidden()
        expect(await panel.innerText()).not.toContain(id ? 'Jepang' : 'Japan')
        for (const text of [
          id ? '24 jam' : '24 hours',
          id ? 'M ≥ 2,5' : 'M ≥ 2.5',
          'U.S. Geological Survey',
          '2026-03-10 11:55:00 UTC',
          '11:56:00 UTC',
          '12:10:00 UTC',
        ])
          await expect(panel).toContainText(text)
        for (const text of [
          id ? 'M 3,25' : 'M 3.25',
          'ml',
          '2026-03-10 10:12:34 UTC',
          '11:25:00 UTC',
          id ? 'Otomatis' : 'Automatic',
          id ? 'Lintang −8,125°' : 'Latitude −8.125°',
          id ? 'Bujur 112,5°' : 'Longitude 112.5°',
          id ? 'Kedalaman 12,75 km' : 'Depth 12.75 km',
        ])
          await expect(card).toContainText(text)
        const source = card.getByRole('link')
        await expect(source).toHaveAttribute('href', quake.url)
        await expect(source).toHaveAttribute('rel', 'noopener noreferrer')
        await checkLayout(page)
        expect(requests).toEqual(['GET /api/live/v1/earthquakes'])
      })
    })
  }

for (const lang of ['en', 'id'])
  test(`${lang}: catalog expiry removes even an empty edition without polling`, async ({
    page,
  }) => {
    const id = lang === 'id'
    let attempt = 0
    const requests = await open(page, lang, 'home', (route) => {
      attempt++
      if (attempt === 1) return route.fulfill({ status: 503, body: '' })
      return route.fulfill({ json: id ? { ...catalog, items: [] } : catalog })
    })
    const panel = page.locator('#updates'),
      status = panel.getByRole('status'),
      action = panel.locator('button').first()
    await panel.locator('#updateChannel').selectOption('earthquakes')
    await action.click()
    await expect(action).toHaveText(id ? 'Coba lagi' : 'Retry')
    await expect(status).toHaveText(id ? 'Pembaruan tidak tersedia.' : 'Updates unavailable.')
    await action.press('Enter')
    await expect(panel).toContainText('U.S. Geological Survey')
    if (id) {
      await expect(status).toContainText('bukan berarti aman')
      await page.clock.setSystemTime(new Date(catalog.expiresAt))
      await page.evaluate(() => window.dispatchEvent(new Event('pageshow')))
    } else {
      await panel.locator('article a').focus()
      await page.clock.fastForward('10:01')
      await expect(status).toBeFocused()
    }
    expect(await status.innerText()).toContain(id ? 'kedaluwarsa' : 'expired')
    await expect(panel.locator('article')).toHaveCount(0)
    await expect(panel).not.toContainText('U.S. Geological Survey')
    await expect(action).toHaveText(id ? 'Coba lagi' : 'Retry')
    await action.click()
    await expect(status).toHaveText(id ? 'Pembaruan tidak tersedia.' : 'Updates unavailable.')
    expect(requests).toEqual(Array(3).fill('GET /api/live/v1/earthquakes'))
  })

const population = {
  version: 1,
  status: 'fresh',
  expiresAt: '2026-07-08T00:00:00.000Z',
  provenance: {
    provider: 'world-bank',
    url: 'https://api.worldbank.org/v2/country/IDN/indicator/SP.POP.TOTL?format=json&per_page=100&source=2',
    attribution:
      'The World Bank: World Development Indicators: UN DESA Population Division, World Population Prospects; national statistical offices; Eurostat, Demographic Statistics; UN Statistics Division, Population and Vital Statistics Report.',
    sourceAt: '2026-03-10T00:00:00.000Z',
    fetchedAt: checkedAt,
    sha256: 'b'.repeat(64),
  },
  items: Array.from({ length: 11 }, (_, i) => ({
    indicator: 'SP.POP.TOTL',
    country: 'IDN',
    unit: 'people',
    year: 2025 - i * 2,
    value: i ? 0 : 1234567,
    observationStatus: i ? null : 'E',
  })),
}
for (const lang of ['en', 'id'])
  test(`${lang}: Indonesia population is not the selected country's GDP or a live count`, async ({
    page,
  }) => {
    const id = lang === 'id'
    await page.setViewportSize({ width: 320, height: 568 })
    const requests = await open(page, lang, 'topic=oil&country=JPN&year=2025', (route) =>
      route.fulfill({
        json: route.request().url().includes('/updates/')
          ? { version: 1, channel: 'indicators', checkedAt, items: editions.indicators }
          : population,
      }),
    )
    const panel = page.locator('#updates'),
      rows = panel.locator('article')
    expect(
      await panel
        .locator('#updateChannel option')
        .evaluateAll((options) => options.map((o) => (o as HTMLOptionElement).value)),
    ).toContain('population')
    await loadChannel(page, 'population')
    await expect(panel.locator('#updatePlace')).toBeHidden()
    await expect(rows).toHaveCount(10)
    for (const text of [
      'Indonesia',
      '2025',
      id ? '1.234.567 orang' : '1,234,567 people',
      'Status: E',
      id ? 'Estimasi' : 'Estimate',
    ])
      await expect(rows.first()).toContainText(text)
    await expect(rows.nth(1)).toContainText(id ? '0 orang' : '0 people')
    await expect(rows.nth(1)).toContainText('2023')
    await expect(panel).toContainText(population.provenance.attribution)
    await expect(panel).toContainText(id ? 'dipilih, diurutkan ulang' : 'selected, reordered')
    await expect(panel.getByRole('link', { name: 'CC BY 4.0' })).toHaveAttribute(
      'href',
      'https://creativecommons.org/licenses/by/4.0/',
    )
    await expect(panel.getByRole('link', { name: id ? 'Ketentuan' : 'Terms' })).toHaveAttribute(
      'href',
      'https://www.worldbank.org/ext/en/legal/terms-conditions/datasets',
    )
    await checkLayout(page)
    const amount = rows.first().locator('h3')
    const box = await amount.boundingBox()
    expect(box!.y + box!.height).toBeLessThan(548)
    await panel.getByRole('button', { name: id ? 'Berikutnya' : 'Next' }).press('Enter')
    await expect(rows).toHaveCount(1)
    await expect(rows).toContainText('2005')
    await expect(panel.getByRole('status')).toBeFocused()
    await panel.locator('#updateChannel').selectOption('indicators')
    expect(await panel.innerText()).toContain(
      id ? 'Pertumbuhan PDB riil tahunan' : 'Annual real GDP growth',
    )
    await expect(panel).not.toContainText(population.provenance.attribution)
    await panel.locator('button').first().click()
    await expect(panel.locator('#updatePlace')).toHaveValue('JPN')
    await expect(panel.getByRole('status')).toContainText(id ? 'bukan nol' : 'not zero')
    await panel.locator('#updatePlace').selectOption('IDN')
    await expect(rows.first()).toContainText(id ? '-0,75%' : '-0.75%')
    await expect(rows.first()).toContainText(
      id ? 'Kedaluwarsa · 2026-03-11' : 'Expires · 2026-03-11',
    )
    expect(requests).toEqual(['GET /api/live/v1/indicators', 'GET /api/live/v1/updates/indicators'])
  })

test('reject partial or mismatched feed responses, retry only the chosen channel', async ({
  page,
}) => {
  const invalid = [
    { status: 206, json: catalog },
    { status: 404, json: catalog },
    { status: 429, json: catalog },
    { json: population },
    { json: { ...catalog, status: 'stale' } },
    { json: { ...catalog, expiresAt: citation.expiresAt } },
    { json: { ...catalog, provenance: { ...catalog.provenance, fetchedAt: revised } } },
    { json: { ...catalog, provenance: { ...catalog.provenance, url: 'https://example.org' } } },
    ...[
      { id: '../reporting' },
      { url: 'https://example.org' },
      { magnitude: 2.49 },
      { depthKm: 1001 },
      { review: 'alert' },
      { latitude: 91 },
      { longitude: -181 },
      { place: 'Japan' },
      { occurredAt: '2026-03-09T11:54:59+00:00' },
      { updatedAt: checkedAt },
    ].map((bad) => ({ json: { ...catalog, items: [{ ...quake, ...bad }] } })),
    { json: { ...catalog, items: [quake, quake] } },
  ]
  let attempt = 0
  const requests = await open(page, 'en', 'home', (route) =>
    route.fulfill(invalid[attempt++] ?? { json: catalog }),
  )
  const panel = page.locator('#updates'),
    action = panel.locator('button').first()
  await panel.locator('#updateChannel').selectOption('earthquakes')
  for (const response of invalid) {
    await action.press('Enter')
    await expect(action).not.toHaveAttribute('aria-busy')
    expect(await action.innerText()).toBe('Retry')
    await expect(panel.getByRole('status')).toHaveText(
      'status' in response && response.status === 404 ? notFound.en : 'Updates unavailable.',
    )
    await expect(panel.locator('article')).toHaveCount(0)
  }
  await action.press('Enter')
  await expect(panel.locator('article')).toHaveCount(1)
  expect(requests).toEqual(Array(invalid.length + 1).fill('GET /api/live/v1/earthquakes'))
})

test('population requires a consistent series, including rows beyond page one', async ({
  page,
}) => {
  const invalid = [
    { ...population, items: [] },
    { ...population, provenance: { ...population.provenance, attribution: 'Unknown' } },
    ...[
      { year: 2026 },
      { country: 'JPN' },
      { indicator: 'NY.GDP.MKTP.KD.ZG' },
      { unit: 'years' },
      { value: null },
      { value: -1 },
      { value: 0.1 },
      { observationStatus: 'estimate' },
    ].map((bad) => ({
      ...population,
      items: [...population.items.slice(0, 10), { ...population.items[10], ...bad }],
    })),
  ]
  let attempt = 0
  const requests = await open(page, 'en', 'home', (route) =>
    route.fulfill({ json: invalid[attempt++] ?? population }),
  )
  const panel = page.locator('#updates'),
    action = panel.locator('button').first()
  await panel.locator('#updateChannel').selectOption('population')
  for (let i = 0; i < invalid.length; i++) {
    await action.press('Enter')
    await expect(action).not.toHaveAttribute('aria-busy')
    await expect(panel.getByRole('status')).toHaveText('Updates unavailable.')
    await expect(panel.locator('article')).toHaveCount(0)
  }
  await action.press('Enter')
  await expect(panel.locator('article')).toHaveCount(10)
  await page.clock.setSystemTime(new Date(population.expiresAt))
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await expect(panel.getByRole('status')).toContainText('expired')
  await expect(panel.locator('article')).toHaveCount(0)
  await expect(panel.getByRole('link')).toHaveCount(0)
  expect(requests).toEqual(Array(invalid.length + 1).fill('GET /api/live/v1/indicators'))
})

test('changing channels cancels the catalog, without redirecting or requesting reporting', async ({
  page,
}) => {
  let attempt = 0
  const requests = await open(page, 'en', 'home', async (route) => {
    attempt++
    if (attempt === 1)
      return route.fulfill({ status: 302, headers: { location: '/api/live/v1/reporting' } })
  })
  const panel = page.locator('#updates'),
    action = panel.locator('button').first()
  await panel.locator('#updateChannel').selectOption('earthquakes')
  await action.press('Enter')
  await expect(action).toHaveText('Retry')
  const started = page.waitForRequest('**/api/live/v1/earthquakes')
  await action.press('Enter')
  const pending = await started
  const failed = page.waitForEvent('requestfailed', { predicate: (r) => r === pending })
  await panel.locator('#updateChannel').selectOption('conditions')
  await failed
  await expect(panel.getByRole('status')).toHaveText('')
  await expect(panel.locator('article')).toHaveCount(0)
  await expect(panel).not.toContainText('USGS catalog')
  await expect(action).toHaveText('Load')
  expect(requests).toEqual(Array(2).fill('GET /api/live/v1/earthquakes'))
})

test.describe('touch filters', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 568 } })
  test('keep a local place filter on reload and explain missing assessments', async ({ page }) => {
    const requests = await open(page, 'id', 'home', (route, channel) =>
      route.fulfill({ json: { version: 1, channel, checkedAt, items: editions[channel] } }),
    )
    const panel = page.locator('#updates')
    await panel.locator('#updateChannel').selectOption('conditions')
    await panel.getByRole('button', { name: 'Muat' }).tap()
    await expect(panel.locator('article')).toHaveCount(1)
    await panel.locator('#updatePlace').selectOption('JPN')
    await panel.getByRole('button', { name: 'Muat ulang' }).tap()
    await expect(panel.getByRole('status')).toContainText('bukan berarti aman')
    await expect(panel.locator('#updatePlace')).toHaveValue('JPN')
    expect(requests).toEqual(Array(2).fill('GET /api/live/v1/updates/conditions'))
  })
})
