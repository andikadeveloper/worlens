import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { cards } from '../packages/atlas/src/feed-catalog.ts'
import { emptyProfile } from '../packages/atlas/src/feed-profile.ts'

for (const lang of ['en', 'id']) {
  const followed = lang === 'en' ? 'Place you follow' : 'Wilayah yang kamu ikuti'
  for (const follow of ['IDN', 'region-southeast-asia']) {
    test(`Today shows the followed place before reading (${lang}, ${follow})`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 920 })
      await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
      const id = 'indonesia-nickel'
      const saved = follow === 'IDN' ? [] : [id]
      const suffix = saved.length ? (lang === 'en' ? ' · Saved' : ' · Tersimpan') : ''
      await page.addInitScript(
        (p) => localStorage.setItem('worlens.feed.copy.1', JSON.stringify(p)),
        {
          ...emptyProfile(),
          following: [follow],
          saved,
          hidden: cards.map((c) => c.id).filter((key) => key !== id),
        },
      )
      await page.goto(`/feed/?lang=${lang}#brief`)
      const pick = page.locator(`[data-brief] a[href="#read=${id}"]`)
      const note = page.locator(`#pick-${id}`)
      await expect(note).toBeVisible()
      expect.soft(await note.innerText()).toBe(followed + suffix)
      await expect(pick).toHaveAccessibleDescription(followed + suffix, { timeout: 500 })
      await pick.press('Enter')
      await page.locator('[data-pick="0"]').click()
      await page.goBack()
      await expect(pick).toHaveAccessibleDescription(
        (lang === 'en' ? 'Place you follow' : 'Wilayah yang kamu ikuti') + suffix,
      )
    })
  }

  test(`Today reflects tab-only follows and saves on return (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
    const ids = ['hormuz-week', 'indonesia-nickel', 'india-china-population']
    const profile = {
      ...emptyProfile(),
      following: ['trade'],
      countries: ['IND'],
      hidden: cards.map((c) => c.id).filter((id) => !ids.includes(id)),
    }
    await page.addInitScript(
      (p) => localStorage.setItem('worlens.feed.copy.1', JSON.stringify(p)),
      profile,
    )
    await page.goto(`/feed/?lang=${lang}#brief`)
    const ui = page.locator('#stream')
    const pick = (id: string) => ui.locator(`[data-brief] a[href="#read=${id}"]`)
    const global = lang === 'en' ? 'Global mix' : 'Seluruh dunia'
    await expect(pick('hormuz-week')).toHaveAccessibleDescription(
      lang === 'en' ? 'Topic you follow' : 'Topik yang kamu ikuti',
    )
    await expect(pick('india-china-population')).toHaveAccessibleDescription(global)
    const nickel = pick('indonesia-nickel')
    await expect(nickel).toHaveAccessibleDescription(global)
    await nickel.press('Enter')
    await ui.locator('[data-reveal]').click()
    await ui.locator('[data-save]').click()
    await ui.locator('[data-feedback]').click()
    await ui.locator('[data-follow="IDN"]').click()
    await ui.locator('[data-dismiss]').click()
    await expect(ui.locator('dialog')).toHaveCount(0)
    await page.goBack()
    await expect(nickel).toBeFocused()
    await expect(nickel).toHaveAccessibleDescription(
      lang === 'en' ? 'Place you follow · Saved' : 'Wilayah yang kamu ikuti · Tersimpan',
    )
    await expect(nickel).toContainText('Indonesia')
    expect(await page.evaluate(() => localStorage.getItem('worlens.feed.copy.1'))).toBe(
      JSON.stringify(profile),
    )
  })
  test(`Today invites a different topic without adding a ranked story (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
    await page.goto(`/feed/?lang=${lang}#brief`)
    const ui = page.locator('#stream')
    const picks = ui.locator('[data-brief] a')
    await expect(picks).toHaveCount(3)
    const list = () => picks.evaluateAll((links) => links.map((a) => a.getAttribute('href')))
    const before = await list()
    const discover = ui.locator('a[href="#browse"]')
    await expect(discover).toHaveAccessibleName(
      lang === 'en' ? 'Try another topic or region →' : 'Coba topik atau kawasan lain →',
    )
    await discover.press('Enter')
    await ui.locator('[data-browse-filter]').selectOption('topics:resources')
    await expect(ui.locator('[data-results] a[href="#read=indonesia-nickel"]')).toBeVisible()
    await page.goBack()
    await expect(discover).toBeFocused()
    expect(await list()).toEqual(before)
  })
  test(`Saturday story names the country in Today, Related, Saved and Discover (${lang})`, async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date('2027-01-02T18:00:00Z'))
    const pair = ['egypt-ukraine-grain', 'kazakhstan-land']
    // Keep both lesson cards in Today and make the related suggestion deterministic.
    await page.addInitScript(
      (p) => localStorage.setItem('worlens.feed.copy.1', JSON.stringify(p)),
      { ...emptyProfile(), hidden: cards.map((c) => c.id).filter((id) => !pair.includes(id)) },
    )
    await page.goto(`/feed/?lang=${lang}#brief`)
    const stream = page.locator('#stream')
    const clue = cards.find((c) => c.id === 'kazakhstan-land')!.title[lang === 'en' ? 0 : 1]
    const check = async (list: string) => {
      const link = stream.locator(`${list} a[href="#read=kazakhstan-land"]`)
      await expect(link).toBeVisible()
      const text = await link.innerText()
      expect.soft(text).toContain(clue)
      expect.soft(text).toMatch(/Kazakhstan|\bKAZ\b/i)
      const suffix = list === '[data-related]' ? '→' : '2024'
      await expect.soft(link).toHaveAccessibleName(`${clue} ${suffix}`, { timeout: 500 })
      return link
    }
    await check('[data-brief]')
    await check('[data-lesson]')
    await stream.locator('[data-lesson] [href="#read=egypt-ukraine-grain"]').press('Enter')
    await stream.locator('[data-reveal]').click()
    if (!(await stream.locator('[data-related]').evaluate((el) => el.hasAttribute('open'))))
      await stream.locator('[data-related] summary').click()
    const related = await check('[data-related]')
    await related.press('Enter')
    await expect(stream.locator('[data-card] h1')).toHaveText(clue)
    await stream.locator('[data-save]').click()
    await page.locator('#streamPaths [href="#you"]').click()
    const saved = await check('[data-bookmarks]')
    await saved.click()
    await expect(stream.locator('[data-save]')).toHaveAttribute('aria-pressed', 'true')
    await expect(stream.locator('.feedPlaces')).toContainText('Kazakhstan')
    await page.locator('#streamPaths [href="#browse"]').click()
    const search = stream.locator('[data-search-stories]')
    await search.fill(lang === 'en' ? 'Do crops cover' : 'Apakah tanaman pertanian')
    const result = await check('[data-results]')
    await search.fill('#read=kazakhstan-land')
    await result.click()
    await expect(stream.locator('[data-story-lede]')).toContainText('Kazakhstan')
  })

  for (const section of ['lesson', 'brief']) {
    for (const hide of [true, false]) {
      test(`Today returns to visible focus after ${hide ? 'hiding' : 'keeping'} a ${section} story (${lang})`, async ({
        page,
      }) => {
        await page.setViewportSize({ width: 320, height: 220 })
        await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
        // Force duplicate destinations in both sections for the surviving-link control.
        const pair = ['hormuz-week', 'us-saudi-oil']
        if (!hide)
          await page.addInitScript(
            (p) => localStorage.setItem('worlens.feed.copy.1', JSON.stringify(p)),
            {
              ...emptyProfile(),
              hidden: cards.map((c) => c.id).filter((id) => !pair.includes(id)),
            },
          )
        await page.goto(`/feed/?lang=${lang}#brief`)
        const ui = page.locator('#stream')
        const lesson = ui.locator('[data-lesson] details')
        const ranked = section === 'brief'
        if (ranked) await lesson.locator('summary').press('Enter')
        const link = ui.locator(`[data-${section}] a`).last()
        const href = await link.getAttribute('href')
        if (!href?.startsWith('#read=')) throw Error('Missing Today link')
        if (!ranked) await expect(link).toHaveAttribute('href', '#read=us-saudi-oil')
        const matches = ui.locator(`a[href="${href}"]`)
        if (!hide) await expect(matches).toHaveCount(2)
        await page.evaluate(() => document.fonts.ready)
        await link.evaluate((el) => {
          el.scrollIntoView({ block: 'center' })
          el.focus({ preventScroll: true })
        })
        const position = () =>
          ui.evaluate((panel) => {
            const el = document.activeElement!
            const box = el.getBoundingClientRect()
            const bounds = panel.getBoundingClientRect()
            return {
              y: panel.scrollTop,
              top: box.top - bounds.top,
              bottom: bounds.bottom - box.bottom,
              hit: el.contains(
                document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2),
              ),
            }
          })
        const before = await position()
        expect(before.y).toBeGreaterThan(0)
        expect(before.top).toBeGreaterThanOrEqual(0)
        expect(before.bottom).toBeGreaterThanOrEqual(0)
        expect(before.hit).toBe(true)
        await page.keyboard.press('Enter')
        await expect(ui.locator('[data-card]')).toHaveAttribute('data-card', href.slice(6))
        if (hide) {
          await ui.locator('[data-feedback]').press('Enter')
          await ui.locator('[data-response="hide"]').press('Enter')
          await page.waitForURL(/#feed$/)
          await page.goBack()
        }
        let y = before.y
        for (const repeat of [false, true]) {
          if (repeat) await page.goForward()
          await page.waitForURL((url) => url.hash === href)
          await page.goBack()
          await expect(ui.locator('h1')).toHaveText(lang === 'en' ? 'Today' : 'Hari ini')
          await expect(matches).toHaveCount(hide ? 0 : 2)
          if (hide && !ranked) await expect(lesson).toHaveCount(0)
          else await expect(lesson).toHaveJSProperty('open', !ranked)
          await expect(hide ? ui.locator('h1') : link).toBeFocused()
          const after = await position()
          expect(after.top).toBeGreaterThanOrEqual(0)
          expect(after.bottom).toBeGreaterThanOrEqual(0)
          expect(after.hit).toBe(true)
          if (hide && !repeat) y = after.y
          else expect(after.y).toBe(y)
        }
      })
    }
  }

  for (const edition of ['portable', 'hosted']) {
    test(`Today restores unactivated controls and scroll on Forward (${edition}, ${lang})`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 320, height: 568 })
      await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
      const hosted = edition === 'hosted'
      if (hosted)
        await page.route('**/feed/**', (route) =>
          route.fulfill({ path: 'out/hosted/index.html', contentType: 'text/html' }),
        )
      const downloads: string[] = []
      page.on('download', (file) => downloads.push(file.suggestedFilename()))
      await page.goto(`/feed/?lang=${lang}#read=hormuz-week`)
      const stream = page.locator('#stream')
      const today = stream.locator('[href="#brief"]')
      await today.press('Enter')
      const controls = hosted
        ? [
            stream.getByRole('button', {
              name: lang === 'en' ? 'Check for updates' : 'Periksa pembaruan',
            }),
            stream.getByRole('button', {
              name: lang === 'en' ? 'Check World Brief' : 'Periksa Ringkasan Dunia',
            }),
          ]
        : [
            stream.locator('[href="#play"]'),
            stream.locator('[href="#learn"]'),
            stream.locator('[data-calendar]'),
          ]
      await stream
        .locator(hosted ? '[data-brief] a' : '[data-lesson] a')
        .last()
        .focus()
      for (const control of controls) {
        await page.keyboard.press('Tab')
        await expect(control).toBeFocused()
        await control.evaluate((el) => el.scrollIntoView({ block: 'center' }))
        const y = await stream.evaluate((el) => el.scrollTop)
        expect(y).toBeGreaterThan(0)
        await page.goBack()
        await expect(today).toBeFocused()
        await page.goForward()
        await expect(control).toBeFocused({ timeout: 1500 })
        expect(await stream.evaluate((el) => el.scrollTop)).toBe(y)
      }
      expect(downloads).toEqual([])
    })
  }
  test(`Geopolitics lesson: dated pairs, focus, privacy and practice (${lang})`, async ({
    page,
  }) => {
    const requests: string[] = []
    page.on('request', (r) => {
      if (!r.isNavigationRequest()) requests.push(r.url())
    })
    await page.setViewportSize({ width: 320, height: 568 })
    await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
    await page.goto(`/feed/?lang=${lang}#brief`)
    const path = page.locator('[data-lesson]'),
      heading = path.locator('h2'),
      links = path.locator('a')
    await expect(heading).toHaveText(
      lang === 'en' ? 'Oil and shipping lanes' : 'Minyak dan jalur pelayaran',
      { timeout: 1800 },
    )
    const days = new Set<string>()
    for (let i = 0; i < 7; i++) {
      await page.clock.setFixedTime(new Date(Date.UTC(2026, 11, 27 + i, 6)))
      await page.reload()
      await expect(links).toHaveCount(2)
      days.add(await heading.innerText())
      const hrefs = await links.evaluateAll((xs) => xs.map((el) => el.getAttribute('href')))
      expect(new Set(hrefs).size).toBe(2)
      if (!i) expect(hrefs).toEqual(['#read=hormuz-week', '#read=us-saudi-oil'])
      for (const [index, href] of hrefs.entries()) {
        await links.nth(index).click()
        await expect(page.locator('[data-card]')).toHaveAttribute(
          'data-card',
          String(href).slice(6),
        )
        await page.locator('[data-reveal]').click()
        await expect(page.locator('[data-insight]')).toBeVisible()
        await page.goBack()
        await expect(links.nth(index)).toBeFocused()
      }
    }
    expect(days.size).toBe(7)
    await page.locator('#stream [href="#play"]').click()
    await expect(page.locator('#playStats')).toBeVisible()
    await page.goBack()
    await expect(page.locator('#stream [href="#play"]')).toBeFocused()
    await page.locator('#stream [href="#learn"]').click()
    await expect(page.locator('#learnFeed')).toBeVisible()
    await page.goBack()
    await expect(page.locator('#stream [href="#learn"]')).toBeFocused()
    expect(requests).toEqual([])
    expect(await page.evaluate(() => localStorage.getItem('worlens.feed.copy.1'))).toBeNull()
  })
  test(`Optional calendar file is local, one-off and rolls over at activation (${lang})`, async ({
    browser,
    baseURL,
  }) => {
    const page = await browser.newPage({
      timezoneId: 'Asia/Jakarta',
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    })
    const requests: string[] = []
    page.on('request', (req) => {
      if (/^https?:/.test(req.url()) && !req.isNavigationRequest()) requests.push(req.url())
    })
    await page.clock.setFixedTime(new Date('2026-12-30T16:59:00Z'))
    await page.goto(`${baseURL}/feed/?lang=${lang}&secret=private#brief`)
    const button = page.getByRole('button', {
      name: lang === 'en' ? 'Download reminder (.ics)' : 'Unduh pengingat (.ics)',
    })
    await expect(button).toBeVisible({ timeout: 1800 })
    const before = await page.evaluate(() => [
      JSON.stringify(localStorage),
      JSON.stringify(sessionStorage),
      history.length,
    ])
    await page.clock.setFixedTime(new Date('2026-12-31T17:01:00Z'))
    const [download] = await Promise.all([page.waitForEvent('download'), button.tap()])
    expect(download.suggestedFilename()).toBe('worlens-20270102.ics')
    const data = await readFile(await download.path(), 'utf8')
    expect(data).toContain('DTSTART:20270102T090000\r\n')
    expect(data).toContain('DTEND:20270102T091000\r\n')
    expect(data).toContain('DTSTAMP:20261231T170100Z\r\n')
    expect(data).toContain(lang === 'en' ? 'SUMMARY:Explore Worlens' : 'SUMMARY:Jelajahi Worlens')
    expect(data).toContain('CLASS:PRIVATE\r\n')
    expect(data).toContain('TRIGGER:PT0S\r\nACTION:DISPLAY')
    expect(data.match(/BEGIN:VEVENT/g)).toHaveLength(1)
    expect(data).not.toMatch(/RRULE|https?:|file:|private|#brief|ATTENDEE|ORGANIZER|TRIGGER:.*-P/)
    expect(data.endsWith('END:VCALENDAR\r\n')).toBe(true)
    expect(
      await page.evaluate(() => [
        JSON.stringify(localStorage),
        JSON.stringify(sessionStorage),
        history.length,
      ]),
    ).toEqual(before)
    expect(requests).toEqual([])
    await page.close()
  })
  test(`A hidden reading removes the paired lesson, not practice (${lang})`, async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-27T06:00:00Z'))
    await page.addInitScript(
      (p) => localStorage.setItem('worlens.feed.copy.1', JSON.stringify(p)),
      { ...emptyProfile(), hidden: ['hormuz-week'] },
    )
    await page.goto(`/feed/?lang=${lang}#brief`)
    await expect(page.locator('#stream [href="#play"]')).toHaveCount(1, { timeout: 1800 })
    await expect(page.locator('[data-lesson], #stream [href="#read=hormuz-week"]')).toHaveCount(0)
    await expect(page.locator('[data-brief] a')).toHaveCount(3)
  })
}

for (const lang of ['en', 'id'])
  test(
    'hosted news shows dated external reporting and retains it offline in ' + lang,
    async ({ page }) => {
      const html = (await readFile('out/hosted/index.html', 'utf8')).replace(
        '<body>',
        '<body data-news>',
      )
      await page.route('**/feed/**', (r) => r.fulfill({ body: html, contentType: 'text/html' }))
      let calls = 0
      await page.route('**/api/live/v1/news', (route) => {
        calls++
        const fetchedAt = new Date(Date.now() - 21 * 60000).toISOString()
        return calls === 1
          ? route.fulfill({
              json: {
                fetchedAt,
                items: [
                  {
                    source: 'example.org',
                    title: 'Example <b>report</b>',
                    url: 'https://example.org/story',
                    seenAt: fetchedAt,
                  },
                ],
              },
            })
          : route.fulfill({ status: 503 })
      })
      await page.goto('/feed/?lang=' + lang + '#read=hormuz-week')
      await page.locator('[href="#brief"]').click()
      await expect(page.locator('#stream h1')).toHaveText(lang === 'en' ? 'News' : 'Berita', {
        timeout: 1200,
      })
      const news = page.locator('[data-headlines]')
      await expect(news.locator('a')).toContainText('Example <b>report</b>', { timeout: 1300 })
      await expect(news.locator('a')).toHaveAttribute('rel', 'noopener noreferrer')
      await expect(news).toContainText(/Delayed|Tertunda/)
      await news.getByRole('button').click()
      await expect(news).toContainText(/Unavailable|Tidak tersedia/)
      await expect(news.locator('a')).toBeVisible()
      await expect(news.locator('time').first()).toBeVisible()
      await page.goBack()
      await expect(page.locator('[data-card]')).toBeVisible()
      expect(calls).toBe(2)
    },
  )

test('a new news edition preserves the focused report and stops polling on exit', async ({
  page,
}) => {
  const html = (await readFile('out/hosted/index.html', 'utf8')).replace(
    '<body>',
    '<body data-news>',
  )
  await page.route('**/feed/**', (r) => r.fulfill({ body: html, contentType: 'text/html' }))
  await page.clock.install()
  let calls = 0
  await page.route('**/api/live/v1/news', (route) => {
    const fetchedAt = new Date().toISOString()
    return route.fulfill({
      json: {
        fetchedAt,
        items: [
          {
            source: 'example.org',
            title: 'Report ' + ++calls,
            url: 'https://example.org/story',
            seenAt: fetchedAt,
          },
        ],
      },
    })
  })
  await page.goto('/feed/?lang=en#brief')
  const report = page.locator('[data-headlines] a')
  await report.focus()
  await page.clock.fastForward(31000)
  await expect(report).toHaveText(/Report 2/)
  await expect(report).toBeFocused({ timeout: 1000 })
  await page.locator('#stream-you').click()
  await expect(page.locator('[data-bookmarks]')).toBeVisible()
  await page.clock.fastForward(121000)
  expect(calls).toBe(2)
})
