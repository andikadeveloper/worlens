import { openSection } from './open-section.ts'
import { expect, test, type Page } from '@playwright/test'
import { pathToFileURL } from 'node:url'

const nickel = '#topic=nickel&year=2025&country=IDN'
const more = '#viewActions > summary'

async function checkLayout(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  const ids = await page.locator('[id]').evaluateAll((els) => els.map((el) => el.id))
  expect(ids).toEqual([...new Set(ids)])
}

test('watch, compare and evidence stay in front of secondary actions', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/?lang=en' + nickel)
  const watch = page.locator('#watch')
  await expect(watch).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('.toolkit #compare')).toBeVisible()
  await expect(page.locator('.toolkit #library, .toolkit a')).toHaveCount(0)
  await expect(page.locator('#reader .split #notes')).toBeVisible()
  await expect(page.locator('#takeaway summary')).toHaveText('How we know')
  await expect(page.locator('.lede [data-why=value]')).toBeVisible()
  await expect(page.locator(more)).toHaveText('More actions')
  const actions = page.locator('#viewActions button')
  await expect(actions).toHaveCount(6)
  await expect(page.locator('#viewActions button:visible')).toHaveCount(0)
  await watch.focus()
  await page.keyboard.press('Tab')
  await expect(page.locator('#compare')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.locator(more)).toBeFocused()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.locator('#shareview')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#shareurl')).toHaveValue(/lang=en#topic=nickel.*country=IDN/)
  await page.keyboard.press('Escape')
  await watch.press('Space')
  await expect(watch).toBeFocused()
  await expect(watch).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#viewActions[open]')).toHaveCount(1)
  await page.click('#language')
  await expect(page.locator(more)).toHaveText('Tindakan lainnya')
  await expect(watch).toHaveText('★ Tersimpan')
  await expect(actions).toHaveText([
    'Bagikan',
    'Simpan kode tampilan',
    'Buka tampilan tersimpan',
    'Bandingkan tahun',
    'Buat kartu fakta',
    'PNG fakta persegi →',
  ])
  await checkLayout(page)
  await page.click('#interval')
  await expect(page.locator('#end')).toHaveValue('2025')
  await expect(page.locator('#interval-result')).toContainText('2.600.000 ton')
  await page.click('#close')
  await page.click('#language')
  await expect(page.locator('#save')).toHaveText('Save view code')
  await page.locator(more).press('Space')
  await page.click('#compare')
  await page.click('#pick-PHL')
  await expect(page.locator('.pair')).toContainText('Philippines')
  await expect(watch).toHaveAttribute('aria-pressed', 'false')
  await page.goBack()
  await expect(watch).toHaveAttribute('aria-pressed', 'true')
  await checkLayout(page)
})

test('country shortcuts follow the reading, trend and evidence in both languages', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  for (const [topic, lead, shortcuts] of [
    ['nickel', '.trend', '#model, #trade, #continueTrip'],
    ['oil', '.trend', '#model, #passages, #trade, #continueTrip'],
    ['population', '.trend', '#perPerson, #trade, #continueTrip'],
    ['gdp-growth', '.trend', '#trade'],
    ['routes&route=hormuz', '#reader .story', '#hormuz'],
  ]) {
    const country = topic.startsWith('routes') ? '' : '&country=IDN&year=2025'
    await page.goto('/explore/?lang=en#topic=' + topic + country)
    for (const lang of ['en', 'id']) {
      if (lang === 'id') await page.click('#language')
      const links = page.locator(shortcuts)
      await expect(links).toHaveCount(shortcuts.split(',').length)
      const bottom = await page.locator(lead).evaluate((el) => el.getBoundingClientRect().bottom)
      for (const link of await links.all()) {
        await expect(link).toBeVisible()
        const top = await link.evaluate((el) => el.getBoundingClientRect().top)
        expect(top, `${topic} · ${lang} · ${await link.innerText()}`).toBeGreaterThanOrEqual(bottom)
      }
      await checkLayout(page)
    }
  }
  await page.click('#hormuz')
  await expect(page.locator('#days')).toBeVisible()
})

test('a comparable topic can start a pair, cancel, and return to the same year', async ({
  page,
}) => {
  await page.goto('/explore/?lang=id#topic=oil&year=2024')
  await expect(page.locator('.toolkit #compare')).toHaveText('Bandingkan +')
  await page.click('#compare')
  await expect(page.locator('#dialogTitle')).toHaveText('Pilih negara pertama')
  await page.keyboard.press('Escape')
  await page.click('#compare')
  await page.fill('#query', 'IDN')
  await page.keyboard.press('Enter')
  await expect(page.locator('#dialogTitle')).toHaveText('Bandingkan dengan')
  await expect(page.locator('#pick-IDN')).toHaveCount(0)
  await page.click('#pick-MYS')
  await expect(page).toHaveURL(/topic=oil&year=2024&measure=output&country=IDN&vs=MYS/)
  await expect(page.locator('.pair')).toContainText('Malaysia')
  await page.goBack()
  await expect(page.locator('#takeaway')).toContainText('Indonesia')
  await page.goBack()
  await expect(page.locator('#compare')).toBeFocused()
  await expect(page.locator('#period')).toHaveValue('2024')
  await page.goto('/explore/?lang=en#topic=nickel&year=2025&country=MYS')
  await expect(page.locator('#reader')).toContainText('No Nickel')
  await expect(page.locator('#compare, #factCard, #classFact')).toHaveCount(0)
})

test('standalone view codes and both PNGs work offline without moving the toolbar', async ({
  page,
  context,
}) => {
  await context.setOffline(true)
  await page.setViewportSize({ width: 320, height: 568 })
  const file = pathToFileURL('out/explore/index.html').href
  await page.goto(file + '?lang=id' + nickel)
  await page.click(more)
  const toolbar = page.locator('#reader .toolkit')
  const height = () => toolbar.evaluate((el) => el.getBoundingClientRect().height)
  const before = await height()
  await page.click('#watch')
  await expect(page.locator('#watch')).toHaveText('★ Tersimpan')
  expect(await height()).toBe(before)
  await checkLayout(page)
  const code = 'Atlas#topic=nickel&year=2025&measure=output&country=IDN'
  for (const id of ['#shareview', '#save']) {
    await page.click(id)
    await expect(page.locator('#viewcode')).toHaveValue(code)
    await page.click('#close')
  }
  for (const [action, image, download] of [
    ['#factCard', '#cardArt', '#downloadCard'],
    ['#classFact', '#classArt', '#classDownload'],
  ]) {
    await page.click(action)
    await expect(page.locator(image)).toHaveAttribute(
      'aria-label',
      /Indonesia.*2025|2025.*Indonesia/,
    )
    await expect(page.locator(download)).toHaveAttribute('href', /^data:image\/png;base64,/)
    await page.click('#close')
    await expect(page.locator(action)).toBeFocused()
  }
  await page.goto(file + '?lang=en#topic=oil')
  await expect(page.locator('#reader .split #notes')).toBeVisible()
  await page.click(more)
  await page.click('#restore')
  await page.fill('#viewcode', code)
  await page.click('#apply')
  await expect(page.locator('#takeaway')).toContainText('two out of every three')
  await expect(page.locator('#watch')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#viewActions[open]')).toHaveCount(0)
})

test('Wars leads with dated world facts and keeps the coverage explanation interactive', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/explore/?lang=en#topic=wars&year=2025')
  await expect(page.locator('#watch')).toBeVisible()
  await expect(page.locator('.left #stats, .left .note')).toHaveCount(0, { timeout: 1000 })
  await expect(page.locator('.readerTitle h2')).toHaveText('Worldwide')
  await expect(page.locator('.readerTitle small')).toHaveText('2025 records')
  const stats = page.locator('#reader #stats')
  await expect(stats.locator('[data-why=value]')).toHaveText('13 wars')
  await expect(stats.locator('[data-why=change]')).toHaveText('+160% since 2021')
  await expect(stats.locator('[data-why=coverage]')).toHaveText('14 linked places')
  await expect(page.locator('#reader .note')).toContainText(
    'UCDP/PRIO Armed Conflict Dataset v26.1',
  )
  await expect(page.locator('#reader')).toContainText('Each conflict counts once worldwide.')
  await beforeTools(page, '#stats')
  await expect(page.locator('.toolkit #notes')).toHaveText('Sources & notes')
  await stats.locator('[data-why=coverage]').click()
  await expect(page.locator('#content')).toContainText('This is not a ranking.')
  await page.keyboard.press('Escape')
  await openSection(page, 'learn')
  await expect(page.locator('.left #stats, .left .note')).toHaveCount(2)
  await page.click('#stream-home')
  await page.click('#language')
  await expect(stats.locator('[data-why=coverage]')).toHaveText('14 wilayah terkait')
  await expect(page.locator('.toolkit #notes')).toHaveText('Sumber dan catatan')
})

test('Nickel puts the local estimate and three calculations ahead of actions, without losing the world totals', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/explore/?lang=en' + nickel)
  const lead = page.locator('#reader .lede')
  await expect(lead).toBeVisible()
  await expect(page.locator('.readerTitle small')).toHaveText('2025 estimate', { timeout: 1000 })
  await expect(lead.locator('[data-why=value] .linktext')).toHaveText('2.6 million tonnes')
  await expect(lead.locator('.note')).toContainText('USGS')
  const figures = lead.locator('.linktext b')
  await expect(figures).toHaveText(['66.67%', '+12.55%', '1 of 9'])
  const tops = await figures.evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect().top))
  expect(new Set(tops).size).toBe(1)
  await beforeTools(page, '.lede')
  await expect(page.locator('.readerPath #notes')).toHaveText('Sources & notes')
  await expect(page.locator('#reader #stats button')).toHaveCount(3)
  await lead.locator('[data-why=share]').click()
  await expect(page.locator('#content .math')).toContainText('2,600,000 ÷ 3,900,000')
  await page.keyboard.press('Escape')
  await page.click('#language')
  await expect(lead.locator('[data-why=value] .linktext')).toHaveText('2,6 juta ton')
  await expect(figures).toHaveText(['66,67%', '+12,55%', '1 dari 9'])
  await page.setViewportSize({ width: 320, height: 640 })
  const narrow = await figures.evaluateAll((nodes) =>
    nodes.map((n) => n.getBoundingClientRect().top),
  )
  expect(new Set(narrow).size).toBe(1)
  await expect(page.locator('.readerTitle small')).toHaveText('Estimasi 2025')
  await page.goto('/explore/?lang=en#topic=nickel&year=2024&country=IDN')
  await expect(page.locator('.readerTitle small')).toHaveText('2024')
  await expect(lead.locator('[data-why=change]')).toHaveCount(0)
})

test('Reader touch targets and reference evidence survive oil, missing and reference views', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 })
  for (const lang of ['en', 'id']) {
    const base = `/explore/?lang=${lang}#topic=`
    for (const route of [
      'oil',
      'oil&country=IDN',
      'nickel&country=MYS',
      'battle-deaths&year=2025',
      'battle-deaths&year=2025&country=IDN',
      'population&country=IDN&profile=1',
    ]) {
      await page.goto(base + route)
      await expect(page.locator('#watch')).toBeVisible()
      await expect(page.locator('#reader .note')).toBeVisible({ timeout: 1500 })
      await expect(page.locator('.left #stats, .left .note')).toHaveCount(0)
      if (route.startsWith('battle')) {
        await expect(page.locator('#reader > .measure .amount')).toBeVisible()
        await expect(page.locator('.readerTitle .kicker')).toHaveCount(0, { timeout: 1000 })
        await expect(page.locator('.readerTitle h2')).toHaveText(
          lang === 'en' ? 'World reference' : 'Acuan dunia',
        )
        await expect(page.locator('#reader')).toContainText(
          lang === 'en' ? '141,388–237,196' : '141.388–237.196',
        )
      }
      await page.click(more)
      const small = await page
        .locator('#reader button, #reader summary, #reader select')
        .evaluateAll((nodes) =>
          nodes
            .filter((node) => {
              const box = node.getBoundingClientRect()
              return node.checkVisibility() && (box.width < 44 || box.height < 44)
            })
            .map((node) => node.id || node.textContent),
        )
      expect(small, lang + ' ' + route).toEqual([])
      await checkLayout(page)
    }
  }
})

test('The oil measure stays with the dated reading and source, not below the actions', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/explore/?lang=id#topic=oil&country=IDN&year=2025')
  await beforeTools(page, '#measure')
  await page.selectOption('#measure', 'share')
  await expect(page.locator('.lede .amount')).toHaveText('0,69%')
  await expect(page.locator('.lede .note')).toContainText('EIA')
  await page.click('#stats [data-explain=count]')
  await expect(page.locator('#content')).toContainText('97')
  await page.keyboard.press('Escape')
  await checkLayout(page)
})

test('Country conflict links lead with their count, and absence is never a zero', async ({
  page,
}) => {
  await page.goto('/explore/?lang=en#topic=wars&year=2025&country=UKR')
  await expect(page.locator('#watch')).toBeVisible()
  await expect(page.locator('.lede')).toContainText('1 government-side link', { timeout: 1000 })
  await beforeTools(page, '.lede')
  await expect(page.locator('.entry')).toHaveCount(1)
  await page.goto('/explore/?lang=id#topic=wars&year=2025&country=IDN')
  await expect(page.locator('.lede')).toContainText('bukan berarti nol')
  await beforeTools(page, '.lede')
})

test('A missing comparison is aligned with the other country and has a dated trend', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/explore/?lang=en#topic=coal&country=IDN&vs=COL&year=2025')
  await expect(page.locator('.pair')).toContainText('not a zero')
  await expect(page.locator('.pair h3')).toHaveText(['Indonesia', 'Colombia'], { timeout: 1000 })
  await expect(page.locator('[data-why=gap]')).toHaveCount(0)
  await expect(page.locator('.trend .kicker')).toContainText('2025')
  await page.click('.pair [data-period-point]')
  await expect(page.locator('.pair .amount')).toHaveCount(2)
  await expect(page.locator('.trend .kicker')).toContainText('2024')
  await checkLayout(page)
})

const sizes = [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 1440, height: 920 },
]

async function beforeTools(page: Page, selector: string) {
  const item = page.locator('#reader ' + selector).first()
  await expect(item).toBeVisible()
  const tools = page.locator('#reader .toolkit')
  const bottom = await item.evaluate((el) => el.getBoundingClientRect().bottom)
  expect(bottom, selector).toBeLessThanOrEqual(
    await tools.evaluate((el) => el.getBoundingClientRect().top),
  )
  expect(
    await item.evaluate(
      (el) =>
        !!(
          el.compareDocumentPosition(document.querySelector('#watch')!) &
          Node.DOCUMENT_POSITION_FOLLOWING
        ),
    ),
  ).toBe(true)
}

for (const viewport of sizes) {
  test(`country first at ${viewport.width}: profile, oil and absent readings`, async ({ page }) => {
    await page.setViewportSize(viewport)
    for (const lang of ['en', 'id']) {
      const base = `/explore/?lang=${lang}#topic=`
      await page.goto(base + 'population&country=IDN&profile=1')
      await expect(page.locator('#reader h2').first()).toHaveText('Indonesia')
      await beforeTools(page, 'h2')
      await expect(page.locator('#background')).toBeVisible()
      await page.goto(base + 'oil&country=IDN&year=2025')
      await expect(page.locator('#back')).toContainText(
        lang === 'en' ? 'Oil production' : 'Produksi minyak',
      )
      await expect(page.locator('.lede .amount')).toHaveText(lang === 'en' ? '581,668' : '581.668')
      await beforeTools(page, '.lede .amount')
      await beforeTools(page, '#back')
      await page.goto(base + 'nickel&year=2025&country=MYS')
      await expect(page.locator('.lede')).toContainText(
        lang === 'en' ? 'not a zero' : 'bukan berarti nol',
      )
      await beforeTools(page, '.lede')
      await page.click('#profile')
      await expect(page.locator('#reader h2').first()).toHaveText('Malaysia')
      await page.goBack()
      await expect(page.locator('#profile')).toBeFocused()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width)
    }
  })
}

for (const viewport of sizes) {
  test(`compare both readings before actions at ${viewport.width}`, async ({ page }) => {
    await page.setViewportSize(viewport)
    for (const lang of ['en', 'id']) {
      const base = `/explore/?lang=${lang}#topic=`
      await page.goto(base + 'oil&country=USA&vs=IDN&year=2025')
      await expect(page.locator('.pair .amount')).toHaveText(
        lang === 'en' ? ['13,661,934', '581,668'] : ['13.661.934', '581.668'],
      )
      await beforeTools(page, '.pair')
      await beforeTools(page, '[data-explain=gap]')
      await page.selectOption('#measure', 'share')
      await expect(page.locator('[data-explain=gap]')).toContainText(
        lang === 'en' ? 'percentage points' : 'poin persentase',
      )
      await page.click('#swap')
      await expect(page.locator('.pair .name').first()).toHaveText('Indonesia')
      await page.click('.chartKey button:first-child')
      await expect(page.locator('#context')).toContainText('Indonesia')
      await page.click('#close')
      await page.goto(base + 'nickel&year=2025&country=IDN&vs=PHL')
      await beforeTools(page, '.pair')
      await beforeTools(page, '[data-why=gap]')
      await page.click('.trend summary')
      await expect(page.locator('.trend table th').last()).toHaveText(
        lang === 'en' ? 'Philippines' : 'Filipina',
      )
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width)
    }
  })
}

for (const viewport of sizes) {
  test(`dated rankings and return focus at ${viewport.width}`, async ({ page }) => {
    await page.setViewportSize(viewport)
    for (const lang of ['en', 'id']) {
      await page.goto(`/explore/?lang=${lang}#topic=population&year=2025`)
      await beforeTools(page, 'h2')
      await expect(page.locator('#reader h2').first()).toHaveText(
        lang === 'en' ? 'World population' : 'Penduduk dunia',
      )
      const top = page.locator('#row-IND')
      await expect(top.locator('small')).toHaveText('1')
      await expect(top.locator('strong')).toContainText(lang === 'en' ? '1.46B' : '1,46')
      await expect(page.locator('#rows .row')).toHaveCount(8)
      await page.click('#expand')
      await page.click('#row-IDN')
      await expect(page.locator('#reader h2').first()).toHaveText('Indonesia')
      await beforeTools(page, '.lede .amount')
      await page.click('#back')
      await expect(page.locator('#row-IDN')).toBeFocused()
      await expect(page.locator('#expand')).toHaveAttribute('aria-expanded', 'true')
      await page.selectOption('#filter', 'missing')
      await expect(page.locator('#rows .row').first()).toBeVisible()
      await expect(page.locator('#rows .bar')).toHaveCount(0)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width)
    }
  })
}

test('rank bars align beside names and long country names do not offset pair values', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 920 })
  await page.goto('/explore/?lang=en#topic=population&year=2025')
  const row = page.locator('#row-IND')
  const bar = await row.locator('.bar').boundingBox()
  const value = await row.locator('strong').boundingBox()
  expect.soft(Math.abs(bar!.y + bar!.height / 2 - value!.y - value!.height / 2)).toBeLessThan(2)
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/?lang=id#topic=oil&country=COD&vs=IDN&year=2025')
  await expect(page.locator('.pair .amount')).toHaveCount(2)
  const values = await page
    .locator('.pair .amount')
    .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top))
  expect.soft(values[0]).toBe(values[1])
  await page.goto('/explore/?lang=en' + nickel)
  await expect(page.locator('.lede .amount')).toBeVisible()
  const fontSize = await page
    .locator('.lede .amount')
    .evaluate((el) => parseFloat(getComputedStyle(el).fontSize))
  expect(fontSize).toBeGreaterThanOrEqual(32)
  await checkLayout(page)
})

test('oil shortcut names the comparison and the result follows the higher reading', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/?lang=id#topic=oil&country=IDN&year=2025')
  await expect(page.locator('#suggest')).toBeVisible()
  expect(await page.locator('#suggest').innerText()).toBe('Bandingkan dengan Malaysia →')
  await page.click('#suggest')
  const gap = page.locator('[data-explain=gap]')
  await expect(gap).toContainText(
    'Indonesia menghasilkan 68.998 barel per hari lebih banyak daripada Malaysia',
  )
  await page.click('#swap')
  await expect(gap).toContainText(
    'Indonesia menghasilkan 68.998 barel per hari lebih banyak daripada Malaysia',
  )
  await page.click('#language')
  await expect(gap).toContainText('Indonesia produced 68,998 more barrels per day than Malaysia')
  await page.click('#unpair')
  await expect(page.locator('#suggest')).toHaveText('Compare with Indonesia →')
  await checkLayout(page)
})

test('comparison trend identifies both endpoints and the selected year before opening the table', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/?lang=en#topic=nickel&year=2024&country=IDN&vs=PHL')
  const trend = page.locator('#reader .trend')
  await expect(trend).toBeVisible()
  expect(await trend.innerText()).toContain('270K')
  await expect(trend).toContainText('Philippines')
  await trend.locator('summary').click()
  await expect(trend.locator('[aria-current=true]')).toHaveText('2024')
  await page.click('#language')
  await expect(trend.locator('table')).toBeVisible()
  await expect(trend).toContainText('Filipina')
  await expect(trend).toContainText('270 rb')
  await checkLayout(page)
})

test('country globe fills the desktop stage beside the reading', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 920 })
  await page.goto('/explore/?lang=en' + nickel)
  await expect(page.locator('#watch')).toBeVisible()
  await expect(page.locator('#sheetHandle')).toBeHidden()
  const stage = (await page.locator('.main .left').boundingBox())!
  const reader = (await page.locator('#reader').boundingBox())!
  const rail = (await page.locator('#streamPaths').boundingBox())!
  expect(rail.x).toBe(0)
  expect(rail.width).toBe(210)
  expect(stage.x).toBe(rail.width)
  expect(stage.x + stage.width).toBe(reader.x)
  expect(reader.x + reader.width).toBe(1440)
  expect((await page.locator('#globe').boundingBox())!.width).toBeGreaterThan(570)
  await expect(page.locator('#timeOpen')).toBeInViewport({ ratio: 1 })
})

test.describe('country sheet', () => {
  test.use({ hasTouch: true })
  for (const [width, height, lang] of [
    [320, 568, 'id'],
    [390, 844, 'en'],
  ] as const) {
    test(`drag, tap and keyboard keep the reading in flow at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.goto(`/explore/?lang=${lang}` + nickel)
      await expect(page.locator('#watch')).toBeVisible()
      const handle = page.getByRole('button', {
        name: lang === 'id' ? 'Area baca lebih luas' : 'Larger reading area',
      })
      await expect(handle).toBeInViewport({ ratio: 1, timeout: 2000 })
      const box = (await handle.boundingBox())!
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
      const reader = page.locator('#reader')
      const top = () => reader.evaluate((el) => el.getBoundingClientRect().top + scrollY)
      const initial = await top()
      const touch = await page.context().newCDPSession(page)
      const x = box.x + box.width / 2
      const y = box.y + box.height / 2
      await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
      await touch.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x, y: y - 64 }],
      })
      await expect.poll(top).toBeLessThan(initial - 30)
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      await expect(handle).toHaveAttribute('aria-pressed', 'true')
      expect(
        await handle.evaluate(
          (el) =>
            getComputedStyle(el, '::before').backgroundColor !==
            getComputedStyle(el).backgroundColor,
        ),
      ).toBe(true)
      await expect.poll(top).toBeLessThan(initial - 30)
      expect(await page.evaluate(() => scrollY)).toBe(0)
      await handle.tap()
      await expect.poll(top).toBe(initial)
      await handle.press('Enter')
      await expect(handle).toBeFocused()
      await expect.poll(top).toBeLessThan(initial - 30)
      await page.keyboard.press('Space')
      await expect.poll(top).toBe(initial)
      await expect(page.locator('#period')).toHaveValue('2025')
      await page.locator('#compare').tap()
      const position = await page.evaluate(() => scrollY)
      await page.locator('#pick-PHL').tap()
      await expect(page.locator('.pair')).toContainText(lang === 'id' ? 'Filipina' : 'Philippines')
      await page.goBack()
      await expect(reader).toBeFocused()
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(position)
      await expect(page.locator('#compare')).toBeInViewport({ ratio: 1 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    })
  }
})

test.describe('country sheet gestures', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  test('a rejected pen click cannot undo the owning mouse tap', async ({ page }) => {
    await page.goto('/explore/?lang=en' + nickel)
    const handle = page.locator('#sheetHandle')
    const pen = { pointerType: 'pen', pointerId: 9001, isPrimary: true, button: 0 }
    await handle.hover()
    await page.mouse.down()
    await handle.dispatchEvent('pointerdown', { ...pen, buttons: 1 })
    await page.mouse.up()
    await expect(handle).toHaveAttribute('aria-pressed', 'true')
    await handle.dispatchEvent('pointerup', pen)
    await handle.evaluate((el, init) => {
      el.dispatchEvent(new PointerEvent('click', { ...init, detail: 1 }))
    }, pen)
    expect(await handle.getAttribute('aria-pressed')).toBe('true')
    await handle.tap()
    await expect(handle).toHaveAttribute('aria-pressed', 'false')
  })

  test('release-only movement distinguishes taps, short drags and snaps', async ({ page }) => {
    await page.goto('/explore/?lang=en' + nickel)
    const handle = page.locator('#sheetHandle')
    const session = await page.context().newCDPSession(page)
    async function release(delta: number, dx = 0) {
      const box = (await handle.boundingBox())!
      const x = box.x + box.width / 2
      const y = box.y + box.height / 2
      const mouse = { x, y, button: 'left', clickCount: 1 } as const
      await session.send('Input.dispatchMouseEvent', { ...mouse, type: 'mousePressed', buttons: 1 })
      // Supply the final coordinate on release without sending a pointermove.
      await session.send('Input.dispatchMouseEvent', {
        ...mouse,
        type: 'mouseReleased',
        x: x + dx,
        y: y + delta,
      })
      return handle.getAttribute('aria-pressed')
    }
    expect(await release(-6)).toBe('false')
    expect(await release(-17)).toBe('false')
    expect(await release(-18)).toBe('true')
    expect(await release(6)).toBe('true')
    expect(await release(17)).toBe('true')
    expect(await release(18)).toBe('false')
    expect(await release(5)).toBe('true')
    expect(await release(0, -6)).toBe('true')
    expect(await release(4, 5)).toBe('true')
    expect(await release(0, 5)).toBe('false')
  })

  test('a sideways drag is not a tap even if it returns to the start', async ({ page }) => {
    await page.goto('/explore/?lang=en' + nickel)
    const handle = page.locator('#sheetHandle')
    const box = (await handle.boundingBox())!
    const x = box.x + box.width / 2
    const y = box.y + box.height / 2
    for (const returnToStart of [true, false]) {
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(x + box.width, y)
      if (returnToStart) await page.mouse.move(x, y)
      await page.mouse.up()
      expect(await handle.getAttribute('aria-pressed')).toBe('false')
    }
    await handle.tap()
    await expect(handle).toHaveAttribute('aria-pressed', 'true')
  })

  test('cancelled or disabled presses leave the next activation available', async ({ page }) => {
    await page.goto('/explore/?lang=id' + nickel)
    const handle = page.locator('#sheetHandle')
    await handle.hover()
    for (const type of ['pointercancel', 'lostpointercapture']) {
      await page.mouse.down()
      await handle.dispatchEvent(type, { pointerId: 1, pointerType: 'mouse' })
      await page.mouse.up()
      expect(await handle.getAttribute('aria-pressed'), type).toBe('false')
    }
    await page.mouse.down()
    await handle.evaluate((el) => el.setAttribute('disabled', ''))
    await page.mouse.up()
    await handle.evaluate((el) => el.removeAttribute('disabled'))
    expect(await handle.getAttribute('aria-pressed')).toBe('false')
    await handle.dispatchEvent('click', { detail: 0 })
    await expect(handle).toHaveAttribute('aria-pressed', 'true')
    await handle.click()
    await expect(handle).toHaveAttribute('aria-pressed', 'false')
  })
})
