import { openSection } from './open-section.ts'
import { test, expect, type Page } from '@playwright/test'
const key = 'worlens.study.1'
async function openStudy(page: Page, lang = 'en') {
  await page.goto('/explore/?lang=' + lang)
  await openSection(page, 'learn')
  await expect(page.locator('#study')).toBeVisible({ timeout: 1500 })
  await page.click('#study')
}
async function fit(page: Page) {
  expect(
    await page.evaluate(() =>
      [document.documentElement, ...document.querySelectorAll('dialog[open],.study')].every(
        (el) => el.scrollWidth <= el.clientWidth + 1,
      ),
    ),
  ).toBe(true)
}
test('interest sets an evidence-backed three stop path without persistence', async ({ page }) => {
  await openStudy(page)
  await page.click('[data-interest=oil]')
  await expect(page.locator('#studyPath')).toContainText('Oil production')
  await page.click('[data-try=IDN]')
  await expect(page.locator('#studyResult')).toContainText('581,668')
  await expect(page.locator('#studyResult')).toContainText('EIA')
  await expect(page.locator('[data-try]').first()).toBeDisabled()
  await page.click('#studyNext')
  await expect(page.locator('#studyPath')).toContainText('2 / 3')
  await page.click('[data-interest=population]')
  await expect(page.locator('#studyPath')).toContainText('Population')
  await expect(page.locator('#studyPath')).toContainText('1 / 3')
  await page.click('[data-interest=oil]')
  await expect(page.locator('#studyPath')).toContainText('2 / 3')
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBeNull()
  await page.reload()
  await page.click('#study')
  await expect(page.locator('#studyPath')).not.toContainText('2 / 3')
})
test('opt-in saves only learning; reset leaves watchlist and session counters intact', async ({
  page,
}) => {
  await openStudy(page)
  await expect(page.locator('#saveStudy')).toBeVisible({ timeout: 1000 })
  await page.click('#saveStudy')
  await page.click('[data-interest=gdp]')
  for (const id of ['JPN', 'USA', 'AUS']) {
    await page.click(`[data-try=${id}]`)
    if (id !== 'AUS') await page.click('#studyNext')
  }
  await expect(page.locator('#studyBadges')).toContainText('✓ Path finisher')
  await expect
    .poll(() => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}').steps?.gdp, key))
    .toBe(3)
  await page.reload()
  await page.click('#study')
  await expect(page.locator('#studyBadges')).toContainText('✓ Path finisher')
  await expect(page.locator('[data-interest=gdp]')).toHaveAttribute('aria-pressed', 'true')
  await page.click('[data-try=JPN]')
  await page.click('#close')
  await openSection(page, 'my-world')
  await expect(page.locator('#hub')).toContainText('1 correct out of 1')
  await page.click('#forget')
  await openSection(page, 'learn')
  await page.click('#study')
  await expect(page.locator('#studyBadges')).toContainText('✓ Path finisher')
  await expect(page.locator('#studyPath')).toContainText('2 / 3', { timeout: 1000 })
  await page.click('[data-try=USA]')
  await page.click('#resetStudy')
  await expect(page.locator('#studyBadges')).not.toContainText('✓ Path finisher')
  await expect.poll(() => page.evaluate((k) => localStorage.getItem(k), key)).toBeNull()
  await page.click('#close')
  await openSection(page, 'my-world')
  await expect(page.locator('#hub')).toContainText('1 correct out of 1')
})
test('replay keeps the next question across path switches and saved reloads', async ({ page }) => {
  await openStudy(page)
  await page.click('[data-interest=oil]')
  for (const id of ['BRA', 'SAU', 'NGA', 'BRA']) {
    await page.click(`[data-try=${id}]`)
    await page.click('#studyNext')
  }
  await page.click('[data-interest=gdp]')
  await page.click('[data-interest=oil]')
  await expect(page.locator('#studyPath')).toContainText('2 / 3', { timeout: 1000 })
  await expect(page.locator('#studyBadges')).toContainText('✓ Path finisher')
  await page.click('[data-try=SAU]')
  await page.click('#saveStudy')
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await page.click('#study')
  await expect(page.locator('#studyPath')).toContainText('3 / 3')
  await expect(page.locator('#studyBadges')).toContainText('✓ Path finisher')
})
for (const failure of ['unsupported', 'denied']) {
  test(`locks ${failure}: saving falls back to this tab only`, async ({ page }) => {
    await page.addInitScript((mode) => {
      Object.defineProperty(navigator, 'locks', {
        value:
          mode === 'unsupported' ? undefined : { request: () => Promise.reject(Error('denied')) },
      })
    }, failure)
    await openStudy(page)
    await page.click('#saveStudy')
    await page.click('[data-interest=oil]')
    await page.click('[data-try=BRA]')
    await page.click('#close')
    await page.click('#study')
    await expect(page.locator('#studyPath')).toContainText('2 / 3')
    expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBeNull()
    await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'false')
    await expect(page.locator('#studyProgress')).toContainText('Storage unavailable')
  })
}
test('blocked storage keeps progress in memory and shows a warning', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw Error('blocked')
      },
    })
  })
  await openStudy(page, 'id')
  await expect(page.locator('#saveStudy')).toBeVisible({ timeout: 1000 })
  await page.click('#saveStudy')
  await page.click('[data-interest=oil]')
  await page.click('[data-try=BRA]')
  await expect(page.locator('#studyProgress')).toContainText('tab ini')
  await page.click('#close')
  await page.click('#study')
  await expect(page.locator('#studyPath')).toContainText('2 / 3')
})
for (const width of [320, 390, 1440])
  for (const lang of ['en', 'id']) {
    test.describe(`study ${width} ${lang}`, () => {
      test.use({
        viewport: { width, height: width === 320 ? 568 : width === 390 ? 844 : 900 },
        hasTouch: width < 600,
      })
      test('guided quiz explains unit, gap and ratio with keyboard progression', async ({
        page,
      }) => {
        await openStudy(page, lang)
        await page.click('[data-interest=oil]')
        await page.click('[data-try=BRA]')
        const result = page.locator('#studyResult')
        await expect(result).toContainText(
          lang === 'en' ? 'lease condensate' : 'kondensat lapangan',
          { timeout: 1000 },
        )
        await fit(page)
        expect(
          await result.evaluate(
            (el) =>
              el.getBoundingClientRect().top >=
              document.querySelector('#modal .cap')!.getBoundingClientRect().bottom - 1,
          ),
        ).toBe(true)
        await page.locator('#studyNext').press('Enter')
        await expect(page.locator('[data-try]').first()).toBeFocused()
        await page.keyboard.press('Enter')
        await expect(result).toContainText(lang === 'en' ? 'Gap' : 'Selisih')
        await expect(result).toContainText(lang === 'en' ? '4,584,816' : '4.584.816')
        await page.click('#studyNext')
        await page.click('[data-try=NGA]')
        await expect(result).toContainText(lang === 'en' ? '1.4 times' : '1,4 kali')
        await fit(page)
        await result.locator('[data-view]').click()
        await expect(page).toHaveURL(/country=DZA.*vs=NGA/)
        await expect(page.locator('#reader .pair')).toBeVisible()
      })
      test('map challenge accepts an actual globe hit and releases the globe', async ({ page }) => {
        await page.goto('/explore/?lang=' + lang + '#play')
        await expect(page.locator('#mapChallenge')).toBeVisible({ timeout: 1000 })
        await page.click('#mapChallenge')
        const round = page.locator('#studyRound')
        await expect(round).toContainText('New Delhi')
        expect(
          await page.locator('#stopMap').evaluate((el) => {
            const range = document.createRange()
            range.selectNodeContents(el)
            return range.getClientRects().length
          }),
        ).toBe(1)
        await round.locator('summary').click()
        await page.click('[data-pin=CHN]')
        await expect(round).toContainText(lang === 'en' ? 'Try again' : 'Coba lagi')
        const globe = page.locator('#globe')
        if (width < 600) await globe.tap()
        else await globe.click()
        await expect(round).toContainText('✓ India')
        await expect(page).toHaveURL(/#home$/)
        await fit(page)
        await page.click('#nextMap')
        await expect(round).toContainText('Brasília')
        await page.click('#stopMap')
        await expect(round).toHaveCount(0)
        await openSection(page, 'my-world')
        await expect(page.locator('#studyBadges')).toContainText('✓ Navigator')
        await page.goBack()
        await expect(page).toHaveURL(/#you$/)
        await page.goBack()
        await expect(page).toHaveURL(/#play$/)
        await page.goBack()
        await expect(page).toHaveURL(/#home$/)
        await globe.click()
        await expect(page).toHaveURL(/country=BRA/)
      })
      test('guess a country by outline or city and earn a badge', async ({ page }) => {
        await page.goto('/explore/?lang=' + lang + '#play')
        await expect(page.locator('#guessCountry')).toBeVisible({ timeout: 1000 })
        await page.click('#guessCountry')
        await expect(page.locator('#studyShape path')).toHaveAttribute('d', /^M/)
        await expect(page.locator('#studyClue')).toContainText('Canberra')
        await page.click('[data-guess=AUS]')
        await expect(page.locator('#studyReveal')).toContainText('✓ Australia')
        await expect(page.locator('[data-guess=AUS]')).toBeDisabled()
        await fit(page)
        await page.click('#nextGuess')
        await page.click('[data-guess=IND]')
        await expect(page.locator('#studyReveal')).toContainText(
          lang === 'en' ? 'Brazil' : 'Brasil',
        )
        await page.click('#backStudy')
        await openSection(page, 'my-world')
        await expect(page.locator('#studyBadges')).toContainText(
          lang === 'en' ? '✓ Detective' : '✓ Detektif',
        )
      })
      test('weekly digest uses dated comparisons and exports a bilingual story offline', async ({
        page,
      }) => {
        const external: string[] = []
        page.on('request', (req) => {
          if (/^https?:/.test(req.url()) && new URL(req.url()).hostname !== '127.0.0.1')
            external.push(req.url())
        })
        await page.clock.setFixedTime(new Date('2026-07-12T23:59:00Z'))
        await page.goto('/explore/?lang=' + lang + '#learn')
        await expect(page.locator('#studyWeek')).toBeVisible({ timeout: 1000 })
        await page.click('#studyWeek')
        await expect(page.locator('#content')).toContainText(
          lang === 'en' ? 'not current news' : 'bukan berita terkini',
        )
        await expect(page.locator('#studyDate')).toHaveAttribute('datetime', '2026-07-06')
        const stories = page.locator('.studyStory')
        await expect(stories).toHaveCount(3)
        const first = await stories.first().textContent()
        for (const row of await stories.all()) {
          await expect(row).toContainText('2025')
          await expect(row.locator('a')).toHaveAttribute('href', /^https:/)
          const hit = page.waitForEvent('download')
          await row.locator('[data-story-file]').click()
          const file = await hit
          expect(file.suggestedFilename()).toMatch(/^worlens-.*-2025.svg$/)
          const stream = await file.createReadStream()
          let svg = ''
          for await (const chunk of stream) svg += chunk
          expect(svg).toContain('Historical data')
          expect(svg).toContain('Data historis')
          expect(svg).toMatch(/World Bank|Energy Information Administration/)
          expect(svg).not.toMatch(/<script|href=|study\.1|file:\/\//)
          expect(
            await page.evaluate((text) => {
              const xml = new DOMParser().parseFromString(text, 'image/svg+xml')
              const image = xml.documentElement
              if (xml.querySelector('parsererror') || image.querySelectorAll('rect').length < 3)
                return false
              document.body.append(image)
              const ok = Array.from(image.querySelectorAll('text')).every((t) => {
                const b = t.getBBox()
                return b.x + b.width <= 900 && b.y + b.height <= 1100
              })
              image.remove()
              return ok
            }, svg),
          ).toBe(true)
        }
        await fit(page)
        await page.clock.setFixedTime(new Date('2026-07-13T00:01:00Z'))
        await page.reload()

        await page.click('#studyWeek')
        await expect(page.locator('#studyDate')).toHaveAttribute('datetime', '2026-07-13')
        expect(await stories.first().textContent()).not.toBe(first)
        expect(external).toEqual([])
      })
    })
  }
for (const lang of ['en', 'id']) {
  const conflict =
    lang === 'en'
      ? 'Another tab changed the saved copy. Changes here stay in this tab. Reload to use the saved copy.'
      : 'Tab lain mengubah salinan tersimpan. Perubahan di sini hanya berlaku di tab ini. Muat ulang untuk menggunakan salinan tersimpan.'
  const absent =
    lang === 'en'
      ? 'This tab only. Reloading clears your progress.'
      : 'Hanya di tab ini. Memuat ulang akan menghapus kemajuanmu.'
  for (const detection of ['storage event', 'locked update']) {
    test(`conflicting study copy via ${detection}, then deletion (${lang})`, async ({
      page,
      context,
    }) => {
      await openStudy(page, lang)
      await page.click('#saveStudy')
      await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'true')
      const other = await context.newPage()
      if (detection === 'locked update') {
        // Miss the changed copy, but still receive the subsequent deletion.
        await other.addInitScript((k) => {
          window.addEventListener('storage', (event) => {
            if (event.key === k && event.newValue !== null) event.stopImmediatePropagation()
          })
        }, key)
      }
      await openStudy(other, lang)
      const save = other.locator('#saveStudy')
      const status = other.locator('#studyStorage')
      await expect(save).toHaveAttribute('aria-pressed', 'true')
      await page.click('[data-interest=oil]')
      const saved = () => page.evaluate((k) => localStorage.getItem(k), key)
      await expect.poll(saved).toContain('"interest":"oil"')
      const copy = await saved()
      if (detection === 'storage event') await expect(save).toHaveAttribute('aria-pressed', 'false')
      else await expect(save).toHaveAttribute('aria-pressed', 'true')
      await other.click('[data-interest=gdp]')
      await expect(save).toHaveAttribute('aria-pressed', 'false')
      await expect(status).toHaveText(conflict, { timeout: 1500 })
      await other.click('[data-try=JPN]')
      expect(await saved()).toBe(copy)
      await page.click('#resetStudy')
      await expect(status).toHaveText(absent)
      await other.click('[data-interest=population]')
      expect(await saved()).toBeNull()
    })
  }
}
// Hold the reader's actual callback, not the other tab's storage operation.
async function delayStudyEvents(page: Page) {
  await page.addInitScript((k) => {
    const add = window.addEventListener.bind(window)
    window.addEventListener = ((
      type: string,
      listener: EventListener,
      options?: AddEventListenerOptions | boolean,
    ) => {
      if (type !== 'storage') return add(type, listener, options)
      add(
        'storage',
        (event) => {
          if (event.key !== k && event.key !== null) return listener.call(window, event)
          if (document.documentElement.dataset.held) return
          document.documentElement.dataset.held =
            event.key === null ? 'clear' : event.newValue === null ? 'removal' : 'update'
          add('releaseStudy', () => listener.call(window, event), { once: true })
        },
        options,
      )
    }) as typeof window.addEventListener
  }, key)
}
async function lockedCopy(page: Page) {
  return page.evaluate((k) => navigator.locks.request(k, () => localStorage.getItem(k)), key)
}
for (const action of ['stop saving', 'reset']) {
  for (const blocked of [false, true]) {
    test(`${action} cancels queued study writes when deletion ${blocked ? 'fails' : 'succeeds'}`, async ({
      page,
      context,
    }) => {
      await openStudy(page)
      const save = page.locator('#saveStudy')
      const reset = page.locator('#resetStudy')
      const withdraw = action === 'reset' ? reset : save
      await save.click()
      await expect(save).toHaveAttribute('aria-pressed', 'true')
      const original = await lockedCopy(page)
      expect(original).not.toBeNull()
      const other = await context.newPage()
      await other.goto('/explore/')
      const held = await other.evaluateHandle(async (k) => {
        const changes: [string | null, string | null][] = []
        const events = new Promise<typeof changes>((done) => {
          window.addEventListener('storage', (event) => {
            if (event.key === k || event.key === null)
              changes.push([event.oldValue, event.newValue])
            if (event.key === 'end-study-check') done(changes)
          })
        })
        const release = await new Promise<() => void>((ready) => {
          void navigator.locks.request(k, () => new Promise<void>((unlock) => ready(unlock)))
        })
        return { release, events }
      }, key)
      if (blocked) {
        await page.evaluate((k) => {
          const remove = Storage.prototype.removeItem
          Storage.prototype.removeItem = function (name) {
            if (name === k) throw Error('Deletion blocked')
            remove.call(this, name)
          }
        }, key)
      }
      await page.click('[data-interest=gdp]')
      await expect
        .poll(() =>
          page.evaluate(
            async (k) => (await navigator.locks.query()).pending?.some((lock) => lock.name === k),
            key,
          ),
        )
        .toBe(true)
      await withdraw.click()
      await expect(save).toBeDisabled()
      await expect(reset).toBeDisabled()
      if (action === 'reset') {
        await expect(page.locator('[data-interest=gdp]')).toHaveAttribute('aria-pressed', 'false')
        await page.click('[data-interest=gdp]')
      }
      await page.click('[data-try=JPN]')
      await expect(page.locator('#studyResult')).toBeFocused()
      expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBe(original)
      await held.evaluate(({ release }) => release())
      await expect(withdraw).toBeFocused()
      await expect(save).toHaveAttribute('aria-pressed', 'false')
      await expect(page.locator('#studyStorage')).toContainText(
        blocked ? 'Storage unavailable' : 'This tab only',
      )
      await page.click('[data-interest=gdp]')
      await expect(page.locator('#studyPath')).toContainText('2 / 3')
      const final = await lockedCopy(page)
      // A later storage event drains the stream even when deletion produced no event.
      await page.evaluate(() => localStorage.setItem('end-study-check', 'done'))
      expect
        .soft(await held.evaluate(({ events }) => events))
        .toEqual(blocked ? [] : [[original, null]])
      expect(final).toBe(blocked ? original : null)
    })
  }
}
for (const change of ['removal', 'update', 'clear']) {
  test(`delayed ${change} cannot revoke a fresh explicit grant`, async ({ page, context }) => {
    await delayStudyEvents(page)
    await openStudy(page)
    const save = page.locator('#saveStudy')
    await save.click()
    await expect(save).toHaveAttribute('aria-pressed', 'true')
    const first = JSON.parse((await lockedCopy(page))!)
    const other = await context.newPage()
    await openStudy(other)
    if (change === 'clear') await other.evaluate(() => localStorage.clear())
    else await other.click(change === 'removal' ? '#resetStudy' : '[data-interest=oil]')
    await expect(page.locator('html')).toHaveAttribute('data-held', change)
    if (change !== 'update') expect(await lockedCopy(page)).toBeNull()

    await save.click()
    await expect(save).toHaveAttribute('aria-pressed', 'false')
    await save.click()
    await expect(save).toHaveAttribute('aria-pressed', 'true')
    const fresh = await lockedCopy(page)
    const { generation } = JSON.parse(fresh!)
    expect(generation).not.toBe(first.generation)
    const writes = await page.evaluate(async (k) => {
      const set = Storage.prototype.setItem
      let count = 0
      Storage.prototype.setItem = function (name, value) {
        if (name === k) count++
        set.call(this, name, value)
      }
      window.dispatchEvent(new Event('releaseStudy'))
      await navigator.locks.request(k, () => {})
      Storage.prototype.setItem = set
      return count
    }, key)
    expect(writes).toBe(0)
    expect(await lockedCopy(page)).toBe(fresh)
    expect
      .soft(await page.locator('#studyStorage').innerText())
      .toBe('Saved in this browser profile.')
    expect.soft(await save.getAttribute('aria-pressed')).toBe('true')
    await page.click('[data-interest=gdp]')
    expect(JSON.parse((await lockedCopy(page))!)).toMatchObject({ generation, interest: 'gdp' })
    await page.reload()
    await page.click('#study')
    await expect(page.locator('[data-interest=gdp]')).toHaveAttribute('aria-pressed', 'true')
    await expect(save).toHaveAttribute('aria-pressed', 'true')
  })
}
async function holdStudyLockFailure(page: Page) {
  await page.evaluate(() => {
    const request = navigator.locks.request
    navigator.locks.request = () => {
      navigator.locks.request = request
      return new Promise<never>((_, reject) => {
        window.addEventListener('denyStudy', () => reject(Error('denied')), { once: true })
        document.documentElement.dataset.pending = 'yes'
      })
    }
  })
}
for (const superseded of [false, true]) {
  test(`delayed automatic save failure ${superseded ? 'after' : 'without'} a newer same-grant save`, async ({
    page,
  }) => {
    await openStudy(page)
    const save = page.locator('#saveStudy')
    await save.click()
    await expect(save).toHaveAttribute('aria-pressed', 'true')
    const first = JSON.parse((await lockedCopy(page))!)
    await holdStudyLockFailure(page)
    await page.click('[data-interest=oil]')
    await expect(page.locator('html')).toHaveAttribute('data-pending', 'yes')
    if (superseded) await page.click('[data-interest=gdp]')
    const before = JSON.parse((await lockedCopy(page))!)
    expect(before.generation).toBe(first.generation)
    expect(before.interest).toBe(superseded ? 'gdp' : first.interest)
    await page.evaluate(() => window.dispatchEvent(new Event('denyStudy')))
    await lockedCopy(page)
    expect(await save.getAttribute('aria-pressed')).toBe(String(superseded))
    expect(await page.locator('#studyStorage').innerText()).toContain(
      superseded ? 'Saved in this browser profile.' : 'Storage unavailable',
    )
    await page.click('[data-interest=oil]')
    expect(JSON.parse((await lockedCopy(page))!).interest).toBe(superseded ? 'oil' : first.interest)
    if (superseded) {
      await page.reload()
      await page.click('#study')
      await expect(page.locator('[data-interest=oil]')).toHaveAttribute('aria-pressed', 'true')
    }
  })
}
for (const transition of ['withdrawal', 'conflict']) {
  test(`stale study lock failure cannot override a completed ${transition}`, async ({
    page,
    context,
  }) => {
    await openStudy(page)
    const save = page.locator('#saveStudy')
    const status = page.locator('#studyStorage')
    await expect(save).toHaveAttribute('aria-pressed', 'false')
    const other = await context.newPage()
    await openStudy(other)
    await holdStudyLockFailure(page)
    await other.click('#saveStudy')
    await expect(page.locator('html')).toHaveAttribute('data-pending', 'yes')
    if (transition === 'withdrawal') {
      await save.click()
      await expect(save).toHaveAttribute('aria-pressed', 'true')
      await save.click()
      await expect(save).toHaveAttribute('aria-pressed', 'false')
      await expect(status).toHaveText('This tab only. Reloading clears your progress.')
      expect(await lockedCopy(page)).toBeNull()
    } else {
      await other.click('[data-interest=oil]')
      await expect(status).toContainText('Another tab changed the saved copy.')
    }
    const message = await status.innerText()
    const saved = await lockedCopy(page)
    await page.evaluate(() => window.dispatchEvent(new Event('denyStudy')))
    expect(await lockedCopy(page)).toBe(saved)
    expect(await status.innerText()).toBe(message)
    await expect(save).toHaveAttribute('aria-pressed', 'false')
  })
}
for (const renewed of [false, true]) {
  test(`study event lock failure ${renewed ? 'after' : 'without'} a new grant`, async ({
    page,
    context,
  }) => {
    await openStudy(page, 'id')
    const save = page.locator('#saveStudy')
    await save.click()
    await expect(save).toHaveAttribute('aria-pressed', 'true')
    const other = await context.newPage()
    await openStudy(other, 'id')
    await holdStudyLockFailure(page)
    await other.click('[data-interest=oil]')
    await expect(page.locator('html')).toHaveAttribute('data-pending', 'yes')
    if (renewed) {
      await save.click()
      await expect(save).toHaveAttribute('aria-pressed', 'false')
      await save.click()
      await expect(save).toHaveAttribute('aria-pressed', 'true')
    }
    const saved = await lockedCopy(page)
    await page.evaluate(() => window.dispatchEvent(new Event('denyStudy')))
    expect(await lockedCopy(page)).toBe(saved)
    expect(await page.locator('#studyStorage').innerText()).toContain(
      renewed ? 'Tersimpan di profil peramban ini.' : 'Penyimpanan tidak tersedia.',
    )
    await page.click('[data-interest=gdp]')
    if (renewed) expect(await lockedCopy(page)).toContain('"interest":"gdp"')
    else expect(await lockedCopy(page)).toBe(saved)
  })
}
test('a queued answer cannot dismiss a failed study event read or write the other copy', async ({
  page,
  context,
}) => {
  await delayStudyEvents(page)
  await openStudy(page)
  await page.click('#saveStudy')
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'true')
  const other = await context.newPage()
  await openStudy(other)
  await other.click('[data-interest=oil]')
  await expect(page.locator('html')).toHaveAttribute('data-held', 'update')
  const saved = await lockedCopy(page)
  await page.evaluate((k) => {
    const read = Storage.prototype.getItem
    Storage.prototype.getItem = function (name) {
      if (name !== k) return read.call(this, name)
      Storage.prototype.getItem = read
      throw Error('unavailable')
    }
    window.dispatchEvent(new Event('releaseStudy'))
    document.querySelector<HTMLElement>('[data-interest=gdp]')!.click()
  }, key)
  expect(await lockedCopy(page)).toBe(saved)
  expect(await page.locator('#studyStorage').innerText()).toContain('Storage unavailable')
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'false')
  await page.click('[data-try=JPN]')
  expect(await lockedCopy(page)).toBe(saved)
  await page.reload()
  await page.click('#study')
  await expect(page.locator('[data-interest=oil]')).toHaveAttribute('aria-pressed', 'true')
})
test('a delayed removal sees a different grant but never adopts it', async ({ page, context }) => {
  await delayStudyEvents(page)
  await openStudy(page)
  await page.click('#saveStudy')
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'true')
  const first = await lockedCopy(page)
  const other = await context.newPage()
  await openStudy(other)
  await other.click('#resetStudy')
  await expect(page.locator('html')).toHaveAttribute('data-held', 'removal')
  await other.click('#saveStudy')
  await expect(other.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'true')
  const fresh = await lockedCopy(other)
  expect(JSON.parse(fresh!).generation).not.toBe(JSON.parse(first!).generation)
  // Only release the removal. The newer grant's notification was missed.
  await page.evaluate(() => window.dispatchEvent(new Event('releaseStudy')))
  expect(await lockedCopy(page)).toBe(fresh)
  expect(await page.locator('#studyStorage').innerText()).toContain('Another tab changed')
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'false')
  await page.click('[data-interest=gdp]')
  expect(await lockedCopy(page)).toBe(fresh)
})
test('a second tab cannot silently opt back in after reset', async ({ page, context }) => {
  await openStudy(page)
  await page.click('#saveStudy')
  const second = await context.newPage()
  await openStudy(second)
  await expect(second.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'true')
  await page.click('#resetStudy')
  await second.click('[data-interest=gdp]')
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBeNull()
  await expect(second.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'false')
})
test('withdrawal during another tab’s update stays revoked on reload', async ({ page }) => {
  await openStudy(page)
  await page.click('#saveStudy')
  await expect.poll(() => page.evaluate((k) => localStorage.getItem(k), key)).not.toBeNull()
  const popup = page.waitForEvent('popup')
  await page.evaluate(() => {
    window.open(location.href)
  })
  const second = await popup
  await second.click('#study')
  await expect(second.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'true')
  // Revoke in the opener just after the stale tab reads consent, before it writes.
  await second.evaluate((k) => {
    const read = Storage.prototype.getItem
    Storage.prototype.getItem = function (name) {
      const value = read.call(this, name)
      if (name === k) {
        Storage.prototype.getItem = read
        window.opener.document.querySelector('#saveStudy').click()
      }
      return value
    }
  }, key)
  await second.click('[data-interest=gdp]')
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'false')
  await page.reload()
  await page.click('#study')
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBeNull()
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'false')
  await expect(second.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'false')
})
test('invalid saved input cannot preselect an interest or authorize writes', async ({ page }) => {
  await page.goto('/explore/')
  const invalid = JSON.stringify({
    enabled: true,
    interest: '__proto__',
    steps: { population: 3, gdp: 3, oil: 3 },
  })
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, invalid])
  await page.reload()
  await openSection(page, 'learn')
  await page.click('#study')
  await expect(page.locator('#saveStudy')).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('#studyBadges')).not.toContainText('✓ Path finisher')
  await page.click('[data-interest=gdp]')
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBe(invalid)
})
test('removing the saved copy keeps the tab usable; reset does not clear unrelated views', async ({
  page,
}) => {
  await page.goto('/explore/#topic=oil&country=IDN&year=2025')
  await page.click('#watch')
  await page.click('#brand')
  await openSection(page, 'learn')
  await page.click('#study')
  await page.click('#saveStudy')
  await page.click('[data-interest=oil]')
  await page.click('[data-try=BRA]')
  await page.click('#saveStudy')
  await page.click('#close')
  await page.click('#study')
  await expect(page.locator('#studyPath')).toContainText('2 / 3')
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBeNull()
  await page.click('#resetStudy')
  await page.click('#close')
  await openSection(page, 'my-world')
  await expect(page.locator('#hub')).toContainText('Indonesia')
})
