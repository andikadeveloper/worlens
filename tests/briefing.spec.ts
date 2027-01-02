import { test, expect, type Page } from '@playwright/test'
import { featureFor } from '../packages/atlas/src/editorial.ts'
import { emptyProfile } from '../packages/atlas/src/feed-profile.ts'
import { originals } from '../packages/atlas/src/feed-catalog.ts'

const canRefresh = (page: Page) =>
  page.evaluate(() => dispatchEvent(new Event('worlens:before-update', { cancelable: true })))

test('a course search protects the query after focus moves to a result', async ({ page }) => {
  await page.goto('/feed/?lang=en#courses')
  const search = page.locator('[data-course-search]')
  await search.fill('nickel')
  await search.press('Tab')
  await expect(page.locator('[data-course-tile]:focus')).toBeVisible()
  expect(await canRefresh(page)).toBe(false)
  await search.clear()
  await search.press('Tab')
  expect(await canRefresh(page)).toBe(true)
})

test('automatic refresh waits for a selected archive case or expanded answer', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 920 })
  await page.goto('/feed/?lang=en#news')
  const index = page.locator('.briefIndex')
  const daily = index.locator('button:has(small)')
  await index.locator('button[aria-pressed=false]').first().click()
  expect(await canRefresh(page)).toBe(false)
  await daily.click()
  const answer = page.locator('.briefing summary').last()
  await answer.press('Enter')
  expect(await canRefresh(page)).toBe(false)
  await answer.press('Enter')
  expect(await canRefresh(page)).toBe(true)
})

for (const lang of ['en', 'id']) {
  test(`News rotates historical cases by UTC day and keeps the selected region (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.clock.setFixedTime(new Date('2026-12-21T23:59:59Z'))
    await page.goto(`/feed/?lang=${lang}#news`)
    const ui = page.locator('.briefing')
    const story = ui.locator('article')
    await expect(ui).toContainText(lang === 'en' ? 'Not live' : 'Bukan berita terkini')
    await expect(ui).toContainText('2026-12-21 UTC')
    expect(
      await ui
        .locator('a[href="#brief"]')
        .evaluate(
          (a) =>
            a.getBoundingClientRect().bottom <= a.parentElement!.getBoundingClientRect().bottom,
        ),
    ).toBe(true)
    await expect(story.locator('h2')).toContainText(lang === 'en' ? 'coal' : 'batu bara')
    await expect(story).toContainText(lang === 'en' ? 'January 2022' : 'Januari 2022')
    await expect(story.locator('[href="#read=indonesia-coal-exports"]')).toBeVisible()
    await page.clock.setFixedTime(new Date('2026-12-22T00:00:00Z'))
    await page.reload()
    await expect(story.locator('[href="#read=chad-ethiopia-asylum"]')).toBeVisible()
    const browse = ui.getByRole('button', {
      name: lang === 'en' ? 'Browse by region' : 'Pilih kawasan',
    })
    await browse.press('Enter')
    const list = ui.locator('.briefIndex')
    await expect(list.locator('h3')).toHaveCount(6)
    const ids = await list
      .locator('button')
      .evaluateAll((rows) => rows.map((row) => row.dataset.case))
    expect(new Set(ids).size).toBe(12)
    for (const id of ids) {
      expect(originals.some((o) => o.id === id)).toBe(true)
      await list.locator(`[data-case="${id}"]`).click()
      await expect(story.locator('h2')).toBeFocused()
      await expect(story.locator(`a[href="#read=${id}"]`)).toBeVisible()
      await expect(story.locator('a[href^="https:"]')).toHaveAttribute('href', featureFor(id!)!.url)
      await expect(story.locator('a[href^="#lesson="]')).toHaveAttribute(
        'href',
        /^#lesson=foundations\.[a-z]+$/,
      )
      await expect(story.locator('details')).toHaveCount(2)
      await browse.click()
    }
    await list.locator('[data-case="finland-sweden-forest"]').click()
    await story.locator('summary').first().press('Enter')
    await expect(story.locator('details[open] p')).toBeVisible()
    await story.locator('[href="#read=finland-sweden-forest"]').press('Enter')
    await expect(page).toHaveURL(/#read=finland-sweden-forest$/)
    await page.goBack()
    await expect(story.locator('[href="#read=finland-sweden-forest"]')).toBeVisible()
    await expect(ui.locator('a[href="#brief"]')).toBeVisible()
  })
}

test('News excludes a hidden lead from both the library and the daily pick', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-21T09:00:00Z'))
  await page.addInitScript((p) => localStorage.setItem('worlens.feed.copy.1', JSON.stringify(p)), {
    ...emptyProfile(),
    hidden: ['indonesia-coal-exports'],
  })
  await page.goto('/feed/?lang=en#news')
  const ui = page.locator('.briefing')
  await expect(ui.locator('article [href="#read=chad-ethiopia-asylum"]')).toBeVisible()
  await expect(ui.locator('[data-case="indonesia-coal-exports"]')).toHaveCount(0)
  await expect(ui.locator('[href="#read=indonesia-coal-exports"]')).toHaveCount(0)
})
test('A blocked speech API leaves the whole article readable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', {
      get() {
        throw new DOMException('Denied', 'SecurityError')
      },
    })
  })
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto('/feed/?lang=en#news')
  await expect(page.locator('.narration')).toContainText('No on-device English voice')
  await expect(page.locator('.briefing article footer a').first()).toBeVisible()
  expect(errors).toEqual([])
})

function luminance(rgb: string) {
  expect(rgb).toMatch(/^rgb\(\d+, \d+, \d+\)$/)
  const [r, g, b] = rgb.match(/\d+/g)!.map((value) => {
    const c = Number(value) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

// Exercise the real reader lifecycle without depending on installed OS voices.
for (const lang of ['en', 'id']) {
  const mockSpeech = (page: Page) =>
    page.addInitScript((lang) => {
      const voices = [
        { lang: lang + '-ZZ', localService: false },
        { lang: lang === 'en' ? 'id-ID' : 'en-GB', localService: true },
        { lang: lang + 'lish', localService: true },
      ]
      const local = { lang: lang === 'en' ? 'en-GB' : 'id-ID', localService: true }
      let current: SpeechSynthesisUtterance | undefined
      const calls: { text: string; rate: number; local: boolean }[] = []
      const api = Object.assign(new EventTarget(), {
        getVoices: () => voices,
        speak(u: SpeechSynthesisUtterance) {
          current = u
          calls.push({
            text: u.text,
            rate: u.rate,
            local: u.voice === local && u.lang === local.lang,
          })
        },
        cancel() {
          current?.onend?.(new Event('end') as SpeechSynthesisEvent)
          current = undefined
        },
      })
      Object.defineProperty(window, 'speechSynthesis', { value: api })
      Object.defineProperty(window, 'SpeechSynthesisUtterance', {
        value: class {
          constructor(public text: string) {}
        },
      })
      Object.assign(window, { calls, playing: () => !!current })
      addEventListener('install-voice', () => {
        voices.push(local)
        api.dispatchEvent(new Event('voiceschanged'))
      })
      addEventListener('lose-voice', () => {
        voices.pop()
        api.dispatchEvent(new Event('voiceschanged'))
      })
      addEventListener('finish-part', () =>
        current?.onend?.(new Event('end') as SpeechSynthesisEvent),
      )
      addEventListener('fail-part', () =>
        current?.onerror?.(new Event('error') as SpeechSynthesisErrorEvent),
      )
    }, lang)

  for (const route of ['lesson=china.coal', 'news']) {
    test(`Listen remains readable on keyboard focus and hover in ${route} (${lang})`, async ({
      page,
    }) => {
      await mockSpeech(page)
      await page.goto(`/feed/?lang=${lang}#${route}`)
      const play = page.locator('[data-listen]')
      await expect(play).toBeAttached()
      await page.evaluate(() => dispatchEvent(new Event('install-voice')))
      await expect(play).toHaveText(lang === 'en' ? 'Listen' : 'Dengarkan')
      await page.locator('.narration [data-next]').press('Shift+Tab')
      for (const state of [':focus-visible', ':hover']) {
        if (state === ':hover') {
          await page.keyboard.press('Tab')
          await play.hover()
        }
        const [text, fill] = await play.evaluate((node, state) => {
          if (!node.matches(state)) throw new Error(`Listen missing ${state}`)
          const { color, backgroundColor } = getComputedStyle(node)
          return [color, backgroundColor]
        }, state)
        const colors = [luminance(text), luminance(fill)]
        const ratio = (Math.max(...colors) + 0.05) / (Math.min(...colors) + 0.05)
        expect.soft(ratio, `${state}: ${text} on ${fill}`).toBeGreaterThanOrEqual(4.5)
      }
    })
  }

  async function startWithBrokenCancel(page: Page, route: string) {
    await mockSpeech(page)
    await page.goto(`/feed/?lang=${lang}#${route}`)
    const play = page.locator('[data-listen]')
    await expect(play).toBeAttached()
    await page.evaluate(() => {
      dispatchEvent(new Event('install-voice'))
      speechSynthesis.cancel = () => {
        Object.assign(window, { cancelAttempted: true })
        throw new Error('Speech cancellation denied')
      }
    })
    await play.press('Enter')
    await expect(play).toHaveText(lang === 'en' ? 'Pause' : 'Jeda')
  }

  test(`Learn opens even if lesson narration cannot be cancelled (${lang})`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))
    await startWithBrokenCancel(page, 'lesson=china.coal')
    await page.locator('#stream-browse').click()
    await expect(page).toHaveURL(/#browse$/)
    expect(await page.evaluate(() => Reflect.get(window, 'cancelAttempted'))).toBe(true)
    expect.soft(errors).toEqual([])
    await expect(page.locator('.learningShelf')).toBeVisible()
    await page.goBack()
    await expect(page.locator('[data-listen]')).toHaveText(lang === 'en' ? 'Resume' : 'Lanjutkan')
  })

  test(`News does not queue more speech after cancellation fails (${lang})`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))
    await startWithBrokenCancel(page, 'news')
    await page.locator('.narration [data-next]').click()
    await page.evaluate(() => dispatchEvent(new Event('finish-part')))
    expect(await page.evaluate(() => Reflect.get(window, 'calls'))).toHaveLength(1)
    expect(errors).toEqual([])
    await expect(page.locator('.narration [role=status]')).toContainText(
      lang === 'en' ? 'Playback failed' : 'Pemutaran gagal',
    )
    await expect(page.locator('[data-listen]')).toHaveText(lang === 'en' ? 'Resume' : 'Lanjutkan')
  })

  test(`Narration only plays matching on-device voices on request (${lang})`, async ({ page }) => {
    await mockSpeech(page)
    await page.goto(`/feed/?lang=${lang}#news`)
    const audio = page.locator('.narration')
    const calls = () =>
      page.evaluate(
        () => Reflect.get(window, 'calls') as { text: string; rate: number; local: boolean }[],
      )
    const signal = (event: string) =>
      page.evaluate((name) => {
        dispatchEvent(new Event(name))
      }, event)
    const playing = () => page.evaluate(() => Reflect.get(window, 'playing')())
    const fallback =
      lang === 'en'
        ? 'No on-device English voice'
        : 'Suara bahasa Indonesia di perangkat tidak tersedia'
    await expect(audio).toContainText(fallback)
    await expect(audio.locator('[role=status]')).toHaveCSS('color', 'rgb(197, 209, 223)')
    const play = audio.locator('[data-listen]')
    await expect(play).not.toBeVisible()
    await signal('install-voice')
    await expect(play).toBeVisible()
    expect(await calls()).toEqual([])
    await play.press('Enter')
    expect((await calls())[0].text).toContain(
      await page.locator('.briefing article h2').innerText(),
    )
    await signal('finish-part')
    expect(await canRefresh(page)).toBe(false)
    const second = (await calls())[1].text
    await play.click()
    expect(await playing()).toBe(false)
    expect(await canRefresh(page)).toBe(false)
    await audio.locator('select').selectOption('1.25')
    expect(await calls()).toHaveLength(2)
    await play.click()
    expect((await calls()).at(-1)).toEqual({ text: second, rate: 1.25, local: true })
    await audio.locator('[data-next]').click()
    const third = (await calls()).at(-1)!.text
    expect(third).not.toBe(second)
    await audio.locator('[data-previous]').click()
    expect((await calls()).at(-1)!.text).toBe(second)
    await page.locator('.briefing a[href="#brief"]').click()
    await expect(audio).toHaveCount(0)
    expect(await playing()).toBe(false)
    await page.goBack()
    await expect(play).toBeVisible()
    expect(await playing()).toBe(false)
    await play.click()
    expect((await calls()).at(-1)!.text).toBe(second)
    await signal('lose-voice')
    await expect(audio).toContainText(fallback)
    expect(await playing()).toBe(false)
    await signal('install-voice')
    await play.click()
    await signal('fail-part')
    await expect(audio).toContainText(lang === 'en' ? 'Playback failed' : 'Pemutaran gagal')
    expect((await calls()).every((u) => u.local && u.text.length <= 180)).toBe(true)
    await play.click()
    await page.evaluate(() => {
      for (let i = 0; i < 100 && Reflect.get(window, 'playing')(); i++)
        dispatchEvent(new Event('finish-part'))
    })
    await expect(audio).toContainText(lang === 'en' ? 'Finished' : 'Selesai')
    expect(await canRefresh(page)).toBe(true)
  })
}

test('Back restores the second News answer and reading position after a lesson', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.clock.setFixedTime(new Date('2026-12-21T09:00:00Z'))
  await page.goto('/feed/?lang=id#news')
  const article = page.locator('.briefing article')
  await article.locator('summary').nth(1).press('Enter')
  const lesson = article.locator('a[href^="#lesson="]')
  await lesson.focus()
  const offset = () => page.locator('#stream').evaluate((panel) => panel.scrollTop)
  const before = await offset()
  expect(before).toBeGreaterThan(0)
  await page.keyboard.press('Enter')
  await expect(page.locator('[data-mark-lesson]')).toBeVisible()
  await page.goBack()
  await expect(lesson).toBeFocused()
  await expect(article.locator('details').first()).toHaveJSProperty('open', false)
  await expect(article.locator('details').nth(1)).toHaveJSProperty('open', true)
  expect(await offset()).toBe(before)
})

test('Back does not copy News answers or scroll to a different daily case', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.clock.setFixedTime(new Date('2026-12-21T23:59:59Z'))
  await page.goto('/feed/?lang=en#news')
  const article = page.locator('.briefing article')
  for (const index of [0, 1]) await article.locator('summary').nth(index).press('Enter')
  await expect(article.locator('details[open]')).toHaveCount(2)
  await article.locator('[href="#read=indonesia-coal-exports"]').press('Enter')
  await expect(page.locator('[data-card]')).toBeVisible()
  await page.clock.setFixedTime(new Date('2026-12-22T00:00:00Z'))
  await page.goBack()
  await expect(article.locator('[href="#read=chad-ethiopia-asylum"]')).toBeVisible()
  await expect(article.locator('details[open]')).toHaveCount(0)
  await expect(page.locator('#stream')).toHaveJSProperty('scrollTop', 0)
})

test('Forward restores focus to the News question that was open', async ({ page }) => {
  await page.goto('/feed/?lang=en#start')
  await page.locator('[data-dashboard] a[href="#news"]').press('Enter')
  const questions = page.locator('.briefing article summary')
  const second = questions.nth(1)
  await questions.first().press('Enter')
  await second.press('Enter')
  await page.goBack()
  await expect(page.locator('[data-dashboard]')).toBeVisible()
  await page.goForward()
  await expect(second).toBeFocused()
  await expect(page.locator('.briefing article details[open]')).toHaveCount(2)
})
