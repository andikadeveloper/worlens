import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { emptyProfile } from '../packages/atlas/src/feed-profile.ts'

test.use({ hasTouch: true })

const path = '/api/live/v1/updates/brief'
const checkedAt = '2026-03-10T12:00:00.000Z'
const stories = ['JPN', 'IDN', 'AUS', 'CAN', 'FRA'].map((country, i) => ({
  country,
  event: i === 3 ? 'test-0' : `test-${i}`,
  headline: i === 2 ? 'Example'.repeat(30) : `Example bulletin ${i}`,
  source: 'Example Press',
  credit: 'Example Author',
  url: `https://example.org/${i}`,
  terms: 'https://example.org/terms',
  priority: i === 0 ? 3 : i === 4 ? 0 : 1,
  kind: 'report',
  publishedAt: `2026-03-10T0${i}:00:00.000Z`,
  expiresAt: '2026-03-11T12:00:00.000Z',
}))
async function open(page: Page, lang: string, following: string[] = []) {
  const requests: string[] = []
  const response: { status: number; body?: string | Buffer } = { status: 200 }
  const edition = { version: 1, channel: 'brief', checkedAt, items: stories.slice() }
  await page.clock.install({ time: new Date(checkedAt) })
  await page.addInitScript(
    (profile) => {
      localStorage.setItem('worlens.feed.copy.1', JSON.stringify(profile))
    },
    { ...emptyProfile(), following },
  )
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
    return url.pathname === path
      ? route.fulfill({
          status: response.status,
          contentType: 'application/json',
          body: response.body ?? JSON.stringify(edition),
        })
      : route.fulfill({ status: 503 })
  })
  await page.goto(`/?lang=${lang}#brief`)
  const panel = page.locator('.feedToday')
  const button = panel.getByRole('button', {
    name: lang === 'id' ? 'Periksa Ringkasan Dunia' : 'Check World Brief',
  })
  await expect(button).toBeVisible()
  expect(requests).toEqual([])
  const brief = panel.locator('[data-channel=brief]')
  return { requests, response, edition, button, brief, cards: brief.locator('article') }
}

// Observe the first check's parsed rows and normalized index without keeping either alive.
async function observeBrief(page: Page, event: string) {
  const probe = await page.evaluateHandle((event) => {
    const rows: WeakRef<{ event: string }>[] = []
    let index: WeakRef<Map<string, Set<string> | Map<string, number>>> | undefined
    const parse = JSON.parse
    const set = Map.prototype.set
    JSON.parse = (...args) => {
      const data = parse(...args)
      if (data?.channel === 'brief') for (const row of data.items) rows.push(new WeakRef(row))
      return data
    }
    Map.prototype.set = function (key, value) {
      if (key === event) index = new WeakRef(this)
      return set.call(this, key, value)
    }
    return () => {
      JSON.parse = parse
      Map.prototype.set = set
      return {
        rows: rows.flatMap((ref) => ref.deref()?.event ?? []),
        keys: [...(index?.deref() ?? [])].map(([event, reports]) => [event, ...reports.keys()]),
      }
    }
  }, event)
  return async () => {
    await page.requestGC()
    return probe.evaluate((inspect) => inspect())
  }
}

test('World Brief rejects ambiguous JSON, invalid UTF-8 and unconfirmed responses', async ({
  page,
}) => {
  const { requests, response, edition, button, brief, cards } = await open(page, 'en')
  const raw = JSON.stringify(edition)
  const invalid = Buffer.from(raw)
  invalid[invalid.indexOf('Example bulletin')] = 0xff
  const rejected = [
    { status: 200, body: `{"items":[null],${raw.slice(1)}` },
    { status: 200, body: raw.replace('"priority":3', '"pri\\u006frity":4,"priority":3') },
    { status: 200, body: raw.replace('"priority":3', '"priority":3.0000000000000001') },
    { status: 200, body: invalid },
    { status: 202, body: raw },
  ]
  for (const reply of rejected) {
    Object.assign(response, reply)
    await button.click()
    await expect(button).not.toHaveAttribute('aria-busy', 'true')
    expect.soft(await brief.getAttribute('data-state')).toBe('unavailable')
    expect.soft(await brief.locator('a').count()).toBe(0)
  }
  await page.clock.fastForward(60_000)
  expect(requests).toEqual(rejected.map(() => 'GET ' + path))
  response.status = 200
  response.body = raw.replace('Example bulletin 0', 'Example: \\"priority\\":3.0000000000000001')
  await button.click()
  await expect(cards.first().locator('h3 a')).toHaveText('Example: "priority":3.0000000000000001')
})

for (const lang of ['en', 'id']) {
  for (const focus of ['report', 'terms', 'country', 'button'] as const) {
    test(`${lang}: Today return point keeps only local focus after leaving ${focus}`, async ({
      page,
    }) => {
      const { edition, requests, button, cards } = await open(page, lang)
      edition.items = [{ ...stories[0], expiresAt: '2026-03-10T12:02:00.000Z' }]
      await page.locator('#stream-browse').click()
      await expect(page.locator('[data-search-stories]')).toBeVisible()
      // Observe this visit weakly. Only return classifications, never provider data.
      const probe = await page.evaluateHandle(() => {
        let point: WeakRef<{ reading?: { href?: string } }> | undefined
        const set = Map.prototype.set
        Map.prototype.set = function (key, value) {
          if (value?.hash === '#brief' && key === history.state?.streamEntry) {
            point = new WeakRef(value)
            Map.prototype.set = set
          }
          return set.call(this, key, value)
        }
        return () => {
          const visit = point?.deref()
          if (!visit?.reading) return 'missing'
          if (JSON.stringify(visit).includes('example.org')) return 'provider'
          const href = visit.reading.href
          return href === '#country=JPN&profile=1' ? 'country' : href ? 'other' : 'none'
        }
      })
      await page.evaluate(() => {
        location.hash = '#brief'
      })
      await expect(button).toBeVisible()
      const state = () =>
        page.evaluate(() => JSON.stringify([history.state, localStorage, sessionStorage]))
      const before = await state()
      await button.click()
      await expect(cards).toHaveCount(1)
      const target = {
        report: cards.locator('h3 a'),
        terms: cards.locator('a[href$="/terms"]'),
        country: cards.locator('a[href^="#country="]'),
        button,
      }[focus]
      await target.focus()
      await expect(target).toBeFocused()
      await page.goBack()
      await expect(page.locator('[data-search-stories]')).toBeVisible()
      await expect(cards).toHaveCount(0)
      const inspect = async () => {
        await page.requestGC()
        return probe.evaluate((read) => read())
      }
      const left = await inspect()
      await page.clock.fastForward(300_000)
      const expired = await inspect()
      await page.goForward()
      await expect(focus === 'button' ? button : page.locator('#stream h1')).toBeFocused()
      await expect(cards).toHaveCount(0)
      expect(requests).toEqual(['GET ' + path])
      expect(await state()).toBe(before)
      const expected = focus === 'country' ? 'country' : 'none'
      expect([left, expired]).toEqual([expected, expected])
    })
  }

  const unavailable = lang === 'id' ? 'Tidak tersedia' : 'Unavailable'
  test(`${lang}: World Brief follow labels exclude unknown codes and non-country keys`, async ({
    page,
  }) => {
    const missing = ['ZZZ', 'europe', 'map', 'advanced']
    const { requests } = await open(page, lang, ['IDN', ...missing])
    await page.locator('#stream-you').click()
    await expect(page.locator('[data-unfollow]')).toHaveText([
      'Indonesia ×',
      ...missing.map((key) => `${key} (${unavailable}) ×`),
    ])
    expect(requests).toEqual([])
  })

  test(`${lang}: World Brief follows remain unavailable in a hosted file opened offline`, async ({
    page,
    context,
  }) => {
    await context.setOffline(true)
    await page.addInitScript(
      (profile) => localStorage.setItem('worlens.feed.copy.1', JSON.stringify(profile)),
      { ...emptyProfile(), following: ['CHE'] },
    )
    await page.goto(`${pathToFileURL('out/hosted/index.html').href}?lang=${lang}#you`)
    await expect(page.locator('[data-unfollow="CHE"]')).toHaveText(`CHE (${unavailable}) ×`)
  })

  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [1440, 920],
  ]) {
    test(`${lang} ${width}: restored World Brief-only follow matches the manual check until removed`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height })
      const { requests, edition, button, cards } = await open(page, lang, ['CHE'])
      edition.items = [stories[0], { ...stories[1], country: 'CHE' }]
      const copy = () => page.evaluate(() => localStorage.getItem('worlens.feed.copy.1'))
      const original = JSON.stringify({ ...emptyProfile(), following: ['CHE'] })
      const you = page.locator('#stream-you')
      await you.click()
      const remove = page.locator('[data-unfollow="CHE"]')
      const label =
        lang === 'id' ? 'Swiss (khusus Ringkasan Dunia)' : 'Switzerland (World Brief only)'
      await expect(remove).toBeVisible()
      expect.soft(await remove.innerText()).toBe(`${label} ×`)
      expect
        .soft(await remove.getAttribute('aria-label'))
        .toBe(`${lang === 'id' ? 'Berhenti mengikuti' : 'Unfollow'} ${label}`)
      await page.goBack()
      await expect(button).toBeVisible()
      expect(requests).toEqual([])
      await button.click()
      const titles = cards.locator('h3 a')
      await expect(titles).toHaveText([stories[1].headline, stories[0].headline])
      const following = lang === 'id' ? 'Diikuti' : 'Following'
      await expect(cards.first()).toContainText(
        lang === 'id' ? 'Swiss · Diikuti' : 'Switzerland · Following',
      )
      await expect(cards.last()).not.toContainText(following)
      expect(await copy()).toBe(original)
      await you.click()
      if (width < 400) await remove.tap()
      else await remove.press('Enter')
      await expect(remove).toHaveCount(0)
      await page.goBack()
      await expect(button).toBeVisible()
      expect(requests).toEqual(['GET ' + path])
      await button.click()
      await expect(titles).toHaveText([stories[0].headline, stories[1].headline])
      await expect(cards.filter({ hasText: following })).toHaveCount(0)
      expect(requests).toEqual(['GET ' + path, 'GET ' + path])
      expect(await copy()).toBe(original)
    })

    test(`${lang} ${width}: opt-in World Brief shows distinct reviewed picks and local follows`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height })
      const { requests, button, cards } = await open(page, lang, ['IDN'])
      if (width < 400) await button.tap()
      else await button.press('Enter')
      await expect(cards.locator('h3 a')).toHaveText([1, 0, 2].map((i) => stories[i].headline))
      const lead = cards.first()
      for (const text of [
        'Indonesia',
        lang === 'id' ? 'Diikuti' : 'Following',
        'Example Press',
        'Example Author',
        '2026-03-10 01:00 UTC',
        lang === 'id' ? 'Laporan' : 'Report',
      ])
        await expect(lead).toContainText(text)
      await expect(lead.locator('h3 a')).toHaveAttribute('href', stories[1].url)
      await expect(lead.locator('h3 a')).toHaveAttribute('rel', 'noopener noreferrer')
      await expect(
        lead.getByRole('link', { name: lang === 'id' ? 'Ketentuan' : 'Terms' }),
      ).toHaveAttribute('href', stories[1].terms)
      expect(requests).toEqual(['GET ' + path])
      expect(
        await page.locator('#stream').evaluate((node) => node.scrollWidth - node.clientWidth),
      ).toBe(0)
      const places = cards.locator('a[href^="#country="]')
      const japan = lang === 'id' ? 'Jepang' : 'Japan'
      await expect(places).toHaveText(
        ['Indonesia', japan, 'Australia'].map((country) =>
          lang === 'id' ? `Jelajahi ${country} di atlas` : `Explore ${country} in the atlas`,
        ),
      )
      await expect(page.locator('.feedToday')).toContainText(
        lang === 'id' ? 'bukan lokasi persis kejadian' : 'not the exact event location',
      )
      await expect(cards.nth(1).locator('h3 a')).toHaveAttribute('target', '_blank')
      await expect(cards.nth(1).locator('h3 a')).toHaveAttribute('href', stories[0].url)
      for (const [index, code] of ['IDN', 'JPN', 'AUS'].entries()) {
        const place = places.nth(index)
        await expect(place).toHaveAttribute('href', `#country=${code}&profile=1`)
        const box = await place.boundingBox()
        expect(box?.width).toBeGreaterThanOrEqual(44)
        expect(box?.height).toBeGreaterThanOrEqual(44)
      }
      if (width < 400) await places.nth(1).tap()
      else await places.nth(1).press('Enter')
      await expect(page).toHaveURL(/#country=JPN&profile=1$/)
      await expect(page.locator('#landscape #trail')).toContainText(japan)
      await page.goBack()
      await expect(button).toBeVisible()
      await expect(cards).toHaveCount(0)
      expect(requests).toEqual(['GET ' + path])
    })
  }

  test(`${lang}: empty World Brief keeps its check across UTC midnight without a story deadline`, async ({
    page,
  }) => {
    const { requests, button, edition, brief, cards } = await open(page, lang)
    const label = brief.locator('[data-brief-day]')
    const current = lang === 'id' ? 'Pemeriksaan hari ini' : 'Checked today'
    const older = lang === 'id' ? 'Pemeriksaan sebelumnya' : 'Earlier check'
    edition.items = []
    await button.tap()
    await expect(brief).toHaveAttribute('data-state', 'empty')
    await expect(brief.getByRole('status')).toContainText(
      lang === 'id' ? 'Belum ada data terkini.' : 'No current records.',
    )
    await expect(brief.getByRole('status')).toContainText('2026-03-10 12:00 UTC', { timeout: 1800 })
    await expect(label).toHaveText(`${current} · 2026-03-10 UTC`)
    await page.clock.fastForward(12 * 60 * 60 * 1000)
    await expect(label).toHaveText(`${older} · 2026-03-10 UTC`)
    await page.clock.fastForward(7 * 24 * 60 * 60 * 1000)
    await expect(brief).toHaveAttribute('data-state', 'empty')
    await expect(label).toHaveText(`${older} · 2026-03-10 UTC`)
    await expect(cards).toHaveCount(0)
    expect(requests).toEqual(['GET ' + path])

    edition.items = [stories[0]]
    await button.tap()
    await expect(brief).toHaveAttribute('data-state', 'expired')
    await expect(label).toHaveCount(0)
    await expect(cards).toHaveCount(0)
    edition.items = []
    await button.tap()
    await expect(brief).toHaveAttribute('data-state', 'empty')
    await expect(label).toHaveText(`${older} · 2026-03-10 UTC`)
    expect(requests).toEqual(Array(3).fill('GET ' + path))
  })

  for (const event of ['pageshow', 'visibilitychange']) {
    test(`${lang}: empty World Brief fails closed on ${event} after rollback until manual retry`, async ({
      page,
    }) => {
      const { requests, button, edition, brief } = await open(page, lang)
      edition.items = []
      await button.press('Enter')
      await expect(brief).toHaveAttribute('data-state', 'empty')
      await page.clock.setSystemTime(new Date('2026-03-10T11:00:00.000Z'))
      await page.evaluate((name) => {
        const target = name === 'pageshow' ? window : document
        target.dispatchEvent(new Event(name))
      }, event)
      expect(await brief.getAttribute('data-state')).toBe('unavailable')
      await expect(brief.locator('[data-brief-day]')).toHaveCount(0)
      await expect(brief.getByRole('status')).toContainText(
        lang === 'id' ? 'Pembaruan tidak tersedia.' : 'Updates unavailable.',
      )
      await page.clock.fastForward(13 * 60 * 60 * 1000)
      await expect(brief).toHaveAttribute('data-state', 'unavailable')
      expect(requests).toEqual(['GET ' + path])
      edition.checkedAt = '2026-03-11T00:00:00.000Z'
      await button.press('Enter')
      await expect(brief).toHaveAttribute('data-state', 'empty')
      await expect(brief.getByRole('status')).toContainText('2026-03-11 00:00 UTC')
      expect(requests).toEqual(['GET ' + path, 'GET ' + path])
    })
  }

  test(`${lang}: daily edition distinguishes earlier checks without polling or renewing reports`, async ({
    page,
  }) => {
    const { requests, button, edition, brief, cards } = await open(page, lang)
    const label = brief.locator('[data-brief-day]')
    const current = lang === 'id' ? 'Pemeriksaan hari ini' : 'Checked today'
    const older = lang === 'id' ? 'Pemeriksaan sebelumnya' : 'Earlier check'
    await button.click()
    await expect(label).toHaveText(`${current} · 2026-03-10 UTC`, { timeout: 1800 })
    const link = cards.first().locator('h3 a')
    await link.focus()
    await page.clock.fastForward(12 * 60 * 60 * 1000)
    await expect(label).toHaveText(`${older} · 2026-03-10 UTC`)
    await expect(link).toBeFocused()
    await expect(cards).toHaveCount(3)
    expect(requests).toEqual(['GET ' + path])
    edition.checkedAt = '2026-03-11T00:00:00.000Z'
    await button.click()
    await expect(label).toHaveText(`${current} · 2026-03-11 UTC`)
    await expect(brief.locator('mark')).toHaveCount(0)
    await page.clock.setSystemTime(new Date('2026-03-11T12:00:00.000Z'))
    await page.evaluate(() => window.dispatchEvent(new Event('pageshow')))
    await expect(label).toHaveCount(0)
    await expect(cards).toHaveCount(0)
    await expect(brief).toHaveAttribute('data-state', 'expired')
    expect(requests).toEqual(['GET ' + path, 'GET ' + path])
  })

  test(`${lang}: expiry and resume retire only due picks without polling; invalid or missing editions fail closed`, async ({
    page,
  }) => {
    const { requests, button, response, edition, cards, brief } = await open(page, lang)
    edition.items = [
      { ...stories[0], expiresAt: '2026-03-10T12:01:00.000Z' },
      stories[1],
      stories[2],
      stories[4],
    ]
    await button.click()
    const titles = cards.locator('h3 a')
    await expect(titles).toHaveText([0, 2, 1].map((i) => stories[i].headline))
    await titles.nth(1).focus()
    await page.clock.fastForward(61_000)
    await expect(titles).toHaveText([2, 1, 4].map((i) => stories[i].headline))
    await expect(titles.first()).toBeFocused()
    await expect(brief.locator('a[href="#country=JPN&profile=1"]')).toHaveCount(0)
    await expect(cards.last().locator('a[href="#country=FRA&profile=1"]')).toBeVisible()
    await page.clock.setSystemTime(new Date(stories[1].expiresAt))
    await page.evaluate(() => window.dispatchEvent(new Event('pageshow')))
    await expect(brief).toHaveAttribute('data-state', 'expired')
    await expect(brief.locator('a')).toHaveCount(0)
    expect(requests).toEqual(['GET ' + path])
    edition.items = []
    await button.click()
    await expect(brief).toHaveAttribute('data-state', 'empty')
    edition.items = [stories[0]]
    await button.click()
    await expect(brief).toHaveAttribute('data-state', 'expired')
    edition.items = [{ ...stories[1], country: 'ZZZ' }]
    await button.click()
    await expect(brief).toHaveAttribute('data-state', 'unavailable')
    response.status = 503
    await button.click()
    await expect(button).not.toHaveAttribute('aria-busy', 'true')
    await expect(brief.getByRole('status')).toContainText(
      lang === 'id' ? 'tidak tersedia' : 'unavailable',
    )
    expect(requests).toEqual(Array(5).fill('GET ' + path))
  })

  test(`${lang}: World Brief releases hidden reports and comparison keys at exclusive expiry`, async ({
    page,
  }) => {
    const { button, edition, cards, brief, requests } = await open(page, lang)
    await page.clock.pauseAt(new Date(Date.parse(checkedAt) + 10_000))
    const start = await page.evaluate(() => Date.now())
    edition.items = [0, 1, 2, 4].map((i) => ({
      ...stories[i],
      expiresAt: new Date(start + (i === 4 ? 2000 : 6000)).toISOString(),
    }))
    const retained = await observeBrief(page, 'test-4')
    const expected = (count: number) => ({
      rows: edition.items.slice(0, count).map((row) => row.event),
      keys: edition.items
        .slice(0, count)
        .map(({ event, country, kind, headline, source, url }) => [
          event,
          JSON.stringify([country, kind, headline.toLowerCase(), source, url]),
        ]),
    })
    await button.click()
    const titles = cards.locator('h3 a')
    await expect(titles).toHaveText([0, 2, 1].map((i) => stories[i].headline))
    await page.clock.runFor(1999)
    expect(await retained()).toEqual(expected(4))
    await page.clock.runFor(1)
    expect.soft(await retained()).toEqual(expected(3))
    await expect(titles).toHaveText([0, 2, 1].map((i) => stories[i].headline))
    await page.clock.runFor(4000)
    expect(await retained()).toEqual(expected(0))
    await expect(brief).toHaveAttribute('data-state', 'expired')
    await expect(cards).toHaveCount(0)
    expect(requests).toEqual(['GET ' + path])
  })

  test(`${lang}: a corrected all-expired World Brief replaces the comparison baseline`, async ({
    page,
  }) => {
    const { button, edition, cards, brief, requests } = await open(page, lang)
    const report = { ...stories[0], expiresAt: '2026-03-10T16:00:00.000Z' }
    const { event, country, kind, headline, source, url } = report
    const retained = await observeBrief(page, event)
    edition.items = [report]
    await button.click()
    await expect(cards.locator('h3 a')).toHaveText(headline)
    expect(await retained()).toEqual({
      rows: [event],
      keys: [[event, JSON.stringify([country, kind, headline.toLowerCase(), source, url])]],
    })

    await page.clock.setSystemTime(new Date('2026-03-10T12:05:00.000Z'))
    edition.checkedAt = '2026-03-10T12:01:00.000Z'
    edition.items = [{ ...report, expiresAt: '2026-03-10T12:02:00.000Z' }]
    await button.click()
    await expect(brief).toHaveAttribute('data-state', 'expired')
    await expect(brief.locator('a, article, [data-brief-day]')).toHaveCount(0)
    expect.soft(await retained()).toEqual({ rows: [], keys: [] })

    edition.checkedAt = '2026-03-10T12:05:00.000Z'
    edition.items = [report]
    await button.click()
    await expect(cards.locator('h3 a')).toHaveText(headline)
    expect
      .soft(await cards.locator('mark').allTextContents())
      .toEqual([lang === 'id' ? 'Baru' : 'New'])
    edition.items = [{ ...report, headline: 'Revised bulletin' }]
    await button.click()
    await expect(cards.locator('mark')).toHaveText(lang === 'id' ? 'Diperbarui' : 'Updated')
    expect(requests).toEqual(Array(4).fill('GET ' + path))
  })

  test(`${lang}: invalid expired rows preserve the last check; mixed and empty checks replace it`, async ({
    page,
  }) => {
    const { button, edition, cards, brief, requests } = await open(page, lang)
    const expired = { ...stories[0], expiresAt: '2026-03-10T12:02:00.000Z' }
    const check = async (state: string) => {
      await button.click()
      await expect(brief).toHaveAttribute('data-state', state)
    }
    edition.items = [stories[0], stories[1]]
    await check('ready')
    await page.clock.setSystemTime(new Date('2026-03-10T12:05:00.000Z'))
    edition.checkedAt = '2026-03-10T12:01:00.000Z'
    edition.items = [expired, { ...expired, country: 'ZZZ' }]
    await check('unavailable')
    edition.items = [expired, { ...stories[1], headline: 'Revised bulletin' }]
    await check('ready')
    await expect(cards.locator('h3 a')).toHaveText(['Revised bulletin'])
    await expect(cards.locator('mark')).toHaveText(lang === 'id' ? 'Diperbarui' : 'Updated')
    edition.items = [stories[0], stories[1]]
    await check('ready')
    await expect(cards.locator('mark')).toHaveText(
      lang === 'id' ? ['Baru', 'Diperbarui'] : ['New', 'Updated'],
    )
    edition.items = []
    await check('empty')
    await expect(brief.locator('[data-brief-day]')).toBeVisible()
    edition.items = [stories[1]]
    await check('ready')
    await expect(cards.locator('mark')).toHaveText(lang === 'id' ? 'Baru' : 'New')
    expect(requests).toEqual(Array(6).fill('GET ' + path))
  })

  test(`${lang}: World Brief compares only surviving reports after a failed check`, async ({
    page,
  }) => {
    const { button, edition, response, brief, cards, requests } = await open(page, lang)
    // A hidden report shares an event with a surviving pick; another event expires entirely.
    const expiresAt = '2026-03-10T12:01:00.000Z'
    edition.items = [
      stories[0],
      { ...stories[1], expiresAt },
      stories[2],
      { ...stories[3], expiresAt },
      stories[4],
    ]
    await button.click()
    await expect(cards.locator('h3 a')).toHaveText([0, 2, 1].map((i) => stories[i].headline))
    response.status = 503
    await button.click()
    await expect(brief).toHaveAttribute('data-state', 'unavailable')
    await page.clock.fastForward(60_000)
    response.status = 200
    edition.items = [stories[3], stories[1], stories[4]]
    await button.click()
    await expect(cards.locator('h3 a')).toHaveText([3, 1, 4].map((i) => stories[i].headline))
    await expect(cards.last().locator('mark')).toHaveCount(0)
    expect(await brief.locator('mark').allTextContents()).toEqual(
      lang === 'id' ? ['Diperbarui', 'Baru'] : ['Updated', 'New'],
    )
    expect(requests).toEqual(Array(3).fill('GET ' + path))
  })

  test(`${lang}: compare developments only within this panel, not check or publication times`, async ({
    page,
  }) => {
    const { button, edition, response, brief, cards, requests } = await open(page, lang)
    const changes = brief.locator('mark')
    const load = async () => {
      await button.click()
      await expect(brief).toHaveAttribute('data-state', 'ready')
    }
    await load()
    await expect(changes).toHaveCount(0)
    await page.clock.fastForward(61_000)
    edition.checkedAt = '2026-03-10T12:01:00.000Z'
    edition.items = stories.map((row) => ({
      ...row,
      publishedAt: edition.checkedAt,
      expiresAt: '2026-03-12T12:00:00.000Z',
    }))
    edition.items[0].url += '#section'
    edition.items[0].headline = '  EXAMPLE  bulletin 0'
    await load()
    await expect(changes).toHaveCount(0)
    response.status = 503
    await button.click()
    await expect(brief).toHaveAttribute('data-state', 'unavailable')
    await expect(cards).toHaveCount(0)
    response.status = 200
    edition.items = [
      stories[0],
      { ...stories[2], headline: 'Revised bulletin' },
      { ...stories[1], event: 'another', headline: 'Another development' },
    ]
    await load()
    await expect(cards.nth(1).locator('mark')).toHaveText(lang === 'id' ? 'Diperbarui' : 'Updated')
    await expect(cards.nth(2).locator('mark')).toHaveText(lang === 'id' ? 'Baru' : 'New')
    await expect(changes).toHaveCount(2)
    await load()
    await expect(changes).toHaveCount(0)
    await page.locator('#streamPaths [href="#you"]').click()
    await expect(brief).toHaveCount(0)
    await page.goBack()
    edition.items = [stories[4]]
    await load()
    await expect(cards).toHaveCount(1)
    await expect(changes).toHaveCount(0)
    expect(requests).toEqual(Array(6).fill('GET ' + path))
  })
}
