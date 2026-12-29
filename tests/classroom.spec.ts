import { openSection } from './open-section.ts'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { expect, test, type Page } from '@playwright/test'

const openBuilder = async (page: Page) => {
  await page.goto('/explore/')
  await openSection(page, 'learn')
  await expect(page.locator('#classroom')).toBeVisible({ timeout: 3000 })
  await page.click('#classroom')
  await expect(page).toHaveURL(/#classroom$/)
  await expect(page.locator('#reader')).toContainText('Build a lesson')
}

test('adding the eighth question moves keyboard focus to Present lesson', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await openBuilder(page)
  const add = page.locator('#classAdd')
  const start = page.locator('#classStart')
  await add.focus()
  for (let count = 3; count < 8; count++) {
    await expect(add).toBeFocused()
    await page.keyboard.press('Enter')
  }
  await expect(page.locator('#classList li')).toHaveCount(8)
  await expect(add).toBeDisabled()
  await expect(start).toBeEnabled()
  await expect(start).toBeFocused({ timeout: 1500 })
  await expect(start).toBeInViewport()
  await page.keyboard.press('Enter')
  await expect(page.locator('#classQuestion')).toBeVisible()
})

test('removing the only question returns keyboard focus to Add question', async ({ page }) => {
  await page.goto('/explore/?lang=id#classroom')
  await page.locator('#classClear').press('Enter')
  const add = page.locator('#classAdd')
  await add.press('Enter')
  await page.locator('#classList [data-drop]').press('Enter')
  await expect(page.locator('#classList li')).toHaveCount(0)
  await expect(page.locator('#classStart')).toBeDisabled()
  await expect(add).toBeEnabled()
  await expect(add).toBeFocused({ timeout: 1500 })
  await expect(add).toBeInViewport()
  await page.keyboard.press('Enter')
  await expect(page.locator('#classList li')).toHaveCount(1)
})

test('build, order, present and explore; Back restores the revealed pair', async ({ page }) => {
  await openBuilder(page)
  await page.click('#classClear')
  await expect(page.locator('#classStart')).toBeDisabled()
  await page.selectOption('#classTopic', 'population')
  await page.selectOption('#classPlace', 'IND')
  await page.selectOption('#classPeer', 'CHN')
  await page.click('#classAdd')
  await page.selectOption('#classTopic', 'nickel')
  await page.selectOption('#classPlace', 'IDN')
  await page.selectOption('#classPeer', '')
  await page.click('#classAdd')
  await page.locator('[data-up]').last().click()
  await page.click('#classStart')
  await expect(page).toHaveURL(/#lesson=v1.nickel-2025-IDN.population-2025-IND-CHN$/)
  await expect(page.locator('#globe')).toBeVisible()
  await expect(page.locator('#classQuestion')).toContainText('Indonesia')
  await expect(page.locator('#classAnswer')).toHaveCount(0)
  await page.click('#classReveal')
  const answer = page.locator('#classAnswer')
  await expect(answer).toContainText('ore grade', { timeout: 1500 })
  for (const text of ['2,600,000 tonnes', 'USGS', '2025', 'estimate'])
    await expect(answer).toContainText(text)
  await page.click('#classNext')
  await expect(answer).toHaveCount(0)
  await expect(page.locator('#classQuestion')).toContainText('India')
  await page.click('#classReveal')
  for (const text of ['1,463,865,525 people', '1,406,585,000 people', 'SP.POP.TOTL'])
    await expect(answer).toContainText(text)
  await page.click('#classExplore')
  await expect(page.locator('#reader .pair')).toContainText('China')
  await expect(page).toHaveURL(/topic=population.*year=2025.*country=IND&vs=CHN/)
  await page.goBack()
  await expect(answer).toContainText('India')
  await page.click('#classPrev')
  await expect(answer).toHaveCount(0)
  await page.click('#classEdit')
  await expect(page.locator('#classList li')).toHaveCount(2)
  await page.locator('[data-drop]').first().click()
  await expect(page.locator('#classList li')).toHaveCount(1)
  await page.click('#brand')
  await expect(page.locator('.worldHeading')).toBeVisible()
  await expect(page.locator('#topics')).toBeVisible()
})

test('Back to a shared lesson and Forward preserve reordered and cleared drafts', async ({
  page,
}) => {
  const lesson = '/explore/#lesson=v1.oil-2025-BEL.population-2025-IND-CHN.coal-2025-IDN'
  const rows = page.locator('#classList li')
  await page.goto(lesson)
  await page.click('#classEdit')
  await expect(rows).toHaveText([/Belgium/, /India.*China/, /Coal production/])
  await page.click('[data-up="1"]')
  await page.click('[data-drop="2"]')
  await page.click('#classAdd')
  const edited = [/India.*China/, /Belgium/, /Nickel mine production/]
  await expect(rows).toHaveText(edited)

  const revisit = async () => {
    await page.goBack()
    await expect(page).toHaveURL(lesson)
    await expect(page.locator('#classQuestion')).toContainText('Belgium')
    await page.goForward()
    await expect(page).toHaveURL('/explore/#classroom')
    await expect(page.locator('#classStart')).toBeVisible()
  }
  await revisit()
  await expect.soft(rows).toHaveText(edited)
  await page.click('#classClear')
  await revisit()
  await expect(rows).toHaveCount(0)
  await expect(page.locator('#classStart')).toBeDisabled()
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0])
})

test('Back from a presentation and malformed lesson links keep the original builder draft', async ({
  page,
}) => {
  await openBuilder(page)
  await page.click('#classClear')
  await page.click('#classAdd')
  const rows = page.locator('#classList li')
  await expect(rows).toHaveText([/Nickel mine production/])
  await page.click('#classStart')
  await expect(page).toHaveURL(/#lesson=v1.nickel-2025-IDN$/)
  await page.goBack()
  await expect(rows).toHaveText([/Nickel mine production/])
  await page.fill('#classInput', 'Lesson#lesson=v1.oil-2025-BEL')
  await page.click('#classOpen')
  await expect(page.locator('#classQuestion')).toContainText('Belgium')
  await page.click('#classShare')
  await expect(page.locator('#classCode')).toHaveValue('Lesson#lesson=v1.oil-2025-BEL')
  await page.click('#close')
  await page.goBack()
  await expect.soft(rows).toHaveText([/Nickel mine production/])
  await page.goForward()
  await expect(page.locator('#classQuestion')).toContainText('Belgium')
  await page.goto('/explore/#lesson=v1.oil-2025-XYZ')
  await expect(page.locator('#classError')).toContainText('Invalid lesson')
  await expect(page).toHaveURL(/#classroom$/)
  await expect(rows).toHaveText([/Nickel mine production/])
  await page.goBack()
  await page.getByRole('button', { name: 'Finish' }).click()
  await expect(rows).toHaveText([/Belgium/])
})

async function fit(page: Page) {
  expect(
    await page.evaluate(() =>
      [document.documentElement, ...document.querySelectorAll('#classDesk,dialog[open]')].every(
        (e) => e.scrollWidth <= e.clientWidth + 1,
      ),
    ),
  ).toBe(true)
}

test('share only validated references; open on phone and in a fresh offline copy without storage', async ({
  page,
  browser,
}) => {
  await page.goto('/explore/?lang=id&unrelated=secret#classroom')
  await expect(page.locator('#classShare')).toBeVisible({ timeout: 2000 })
  await page.click('#classShare')
  const url = await page.inputValue('#classUrl')
  const code = await page.inputValue('#classCode')
  expect(code).toBe('Lesson#lesson=v1.nickel-2025-IDN.population-2025-IND-CHN.oil-2025-IDN-MYS')
  expect(url).toBe(new URL(page.url()).origin + '/explore/?lang=id' + code.slice(6))
  await page.click('#classCopyCode')
  await expect(page.locator('#classCopyStatus')).not.toBeEmpty()
  const phone = await browser.newPage({ viewport: { width: 320, height: 568 }, hasTouch: true })
  await phone.goto(url)
  await expect(phone.locator('#classQuestion')).toContainText('Produksi tambang nikel')
  await phone.tap('#classReveal')
  await expect(phone.locator('#classAnswer')).toContainText('2.600.000 ton · estimasi')
  await expect(phone.locator('#classAnswer')).toContainText('kadar nikel')
  await fit(phone)
  await phone.tap('#language')
  await expect(phone.locator('#classAnswer')).toContainText('2,600,000 tonnes · estimate')
  await phone.tap('#classNext')
  await phone.tap('#classNext')
  await phone.tap('#classReveal')
  await expect(phone.locator('#classAnswer')).toContainText('581,668.49 barrels/day')
  await fit(phone)
  await phone.close()
  const file = await browser.newPage({ viewport: { width: 320, height: 568 } })
  const requests: string[] = []
  file.on('request', (r) => {
    if (!r.url().startsWith('file:')) requests.push(r.url())
  })
  await file.context().setOffline(true)
  await file.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw Error('disabled')
      },
    })
  })
  await file.goto(pathToFileURL('out/explore/index.html').href + '#classroom')
  await file.click('#classClear')
  await file.fill('#classInput', code)
  await file.click('#classOpen')
  await expect(file.locator('#classQuestion')).toContainText('Indonesia')
  await file.click('#classEdit')
  await file.click('#classShare')
  await expect(file.locator('#classUrl')).toHaveCount(0)
  await expect(file.locator('#classCode')).toHaveValue(code)
  await fit(file)
  expect(requests).toEqual([])
  await file.close()
  expect(
    await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie]),
  ).toEqual([0, 0, ''])
})

test('reject malformed or unavailable lessons as a whole; never echo input or change the draft', async ({
  page,
}) => {
  const bad = [
    '',
    'v2.oil-2025-IDN',
    'v1.oil-2026-IDN',
    'v1.oil-2025-IDN-IDN',
    'v1.oil-2025-XYZ',
    'v1.coal-2021-MYS',
    'v1.nickel-2025-IDN-MYS',
    'v1.wars-2025-IND',
    'v1.__proto__-2025-IND',
    'v1.oil-2025-IND&lesson=v1.oil-2025-IDN',
    'v1.oil-2025-IND&lab=trade',
    'v1.oil-2025-IND%20',
    'v1' + '.oil-2025-IND'.repeat(9),
    'v1.oil-2025-IDN.<img>',
  ]
  for (const key of bad) {
    await page.goto('/explore/#lesson=' + key)
    await expect(page.locator('#classError')).toContainText('Invalid lesson', { timeout: 2000 })
    await expect(page).toHaveURL(/#classroom$/)
    await expect(page.locator('#classQuestion, #reader img,dialog[open]')).toHaveCount(0)
  }
  await page.fill('#classInput', 'Lesson#lesson=v1.oil-2025-IDN&name=ignored')
  await page.click('#classOpen')
  await expect(page.locator('#classInputError')).toContainText('Invalid lesson')
  await expect(page.locator('#classList li')).toHaveCount(3)
})

test('fact downloads contain the visible localized source, units, scope and row-specific estimates', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.addInitScript(() => {
    const draw = CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText = function (text, ...args) {
      if (this.canvas.id === 'classArt')
        this.canvas.dataset.ink = (this.canvas.dataset.ink || '') + text + '\n'
      draw.call(this, text, ...args)
    }
  })
  const requests: string[] = []
  page.on('request', (r) => {
    if (r.url().startsWith('http')) requests.push(r.url())
  })
  await page.context().setOffline(true)
  await page.goto(
    pathToFileURL('out/explore/index.html').href +
      '#lesson=v1.nickel-2024-IDN-CHN.oil-2025-BEL.coal-2025-IDN.gdp-2025-IDN.population-2025-IDN',
  )
  async function download(terms: string[], lang: string) {
    await expect(page.locator('#classFact')).toBeVisible({ timeout: 2000 })
    await page.click('#classFact')
    const art = page.locator('#classArt')
    await expect(art).toHaveCSS('border-radius', '0px', { timeout: 1000 })
    const ink = (await art.getAttribute('data-ink')) || ''
    for (const term of terms) {
      expect(ink).toContain(term)
      await expect(art).toHaveAttribute('aria-label', new RegExp(term))
    }
    if (terms.includes('Belgium')) {
      expect(ink).toContain('Belgium\n0\nbarrels/day\n')
      await expect(art).toHaveAttribute('aria-label', /Belgium · 0 barrels\/day ·/)
      await expect(page.locator('.classSharing small')).toContainText('Belgium · 0 barrels/day ·')
    }
    expect(ink).not.toMatch(/file:|#lesson|localhost|hermess/)
    await fit(page)
    const pending = page.waitForEvent('download')
    await page.click('#classDownload')
    const download = await pending
    expect(download.suggestedFilename()).toMatch(new RegExp('-' + lang + '\\.png$'))
    const png = await readFile(await download.path())
    expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a')
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 1200])
    expect(png.length).toBeGreaterThan(30000)
    expect(png.toString('base64')).toBe(
      (await page.locator('#classDownload').getAttribute('href'))?.split(',')[1],
    )
    await page.click('#close')
    return ink
  }
  await page.click('#classReveal')
  const en = await download(
    [
      'Nickel mine production',
      '2024',
      '2,310,000',
      '115,000',
      'tonnes',
      'USGS',
      'not the weight',
      'estimate',
    ],
    'en',
  )
  expect(en.match(/estimate/g)).toHaveLength(1)
  expect(en.indexOf('estimate')).toBeGreaterThan(en.indexOf('China'))
  await page.click('#language')
  const id = await download(
    [
      'Produksi tambang nikel',
      '2024',
      '2.310.000',
      '115.000',
      'ton',
      'USGS',
      'bukan berat',
      'estimasi',
    ],
    'id',
  )
  expect(id.match(/estimasi/g)).toHaveLength(1)
  await page.click('#language')
  for (const terms of [
    ['Belgium', '0', 'barrels/day', 'EIA', 'not reserves'],
    ['790,386,117', 'tonnes', 'estimate', 'EIA', 'not coal consumed'],
    ['GDP', 'USD', 'inflation', 'NY.GDP.MKTP.CD'],
    ['285,721,236', 'people', 'estimate', 'SP.POP.TOTL', 'CC BY 4.0'],
  ]) {
    await page.click('#classNext')
    await page.click('#classReveal')
    await download(terms, 'en')
  }
  expect(requests).toEqual([])
})

test('print student prompts separately from a sourced teacher key; full-screen projection', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 920 })
  await openBuilder(page)
  await expect(page.locator('#classPrint')).toBeVisible({ timeout: 2000 })
  await page.evaluate(() => {
    window.print = () => (document.body.dataset.printed = 'yes')
  })
  await page.click('#classPrint')
  await expect(page.locator('body')).toHaveAttribute('data-printed', 'yes')
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('#streamPaths')).toBeHidden()
  await expect(page.locator('body')).toHaveCSS('padding-left', '0px', { timeout: 1200 })
  await expect(page.locator('#classSheet li')).toHaveCount(3)
  await expect(page.locator('#classSheet')).not.toContainText('2,600,000')
  await expect(page.locator('#classDesk')).toBeHidden()
  await page.emulateMedia({ media: 'screen' })
  await page.click('#classKey')
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('#classSheet')).toContainText('2,600,000 tonnes · estimate')
  await expect(page.locator('#classSheet')).toContainText('USGS')
  await expect(page.locator('#classSheet')).toContainText('SP.POP.TOTL')
  expect((await page.pdf({ format: 'A4' })).length).toBeGreaterThan(10000)
  await page.emulateMedia({ media: 'screen' })
  await page.click('#classStart')
  await expect(page.locator('#classSheet')).toHaveCount(0)
  await page.click('#classProject')
  await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(true)
  await page.click('#classNext')
  await expect(page.locator('#classQuestion')).toContainText('China')
  await page.click('#classProject')
  await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(false)
})

test('narrow editor preserves long labels, year coverage, eight questions and a tied zero', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/?lang=id#classroom')
  await page.click('#classClear')
  await page.selectOption('#classTopic', 'coal')
  await page.selectOption('#classYear', '2021')
  await expect(page.locator('#classPlace option[value=MYS]')).toHaveCount(0)
  await page.selectOption('#classTopic', 'population')
  const longest = await page
    .locator('#classPlace')
    .evaluate(
      (s: HTMLSelectElement) =>
        [...s.options].sort((a, b) => b.text.length - a.text.length)[0].value,
    )
  await page.selectOption('#classPlace', longest)
  await expect(page.locator('#classChoiceText')).toContainText(
    await page.locator('#classPlace option:checked').innerText(),
    { timeout: 1000 },
  )
  await fit(page)
  await page.click('#language')
  await expect(page.locator('#classPlace')).toHaveValue(longest)
  await page.selectOption('#classTopic', 'oil')
  await page.selectOption('#classYear', '2025')
  await page.selectOption('#classPlace', 'BEL')
  await page.selectOption('#classPeer', 'ARM')
  await page.click('#classAdd')
  await page.selectOption('#classTopic', 'population')
  for (let i = 1; i < 8; i++) await page.click('#classAdd')
  await expect(page.locator('#classAdd')).toBeDisabled()
  await page.click('#classStart')
  await expect(page.locator('#classQuestion')).toContainText('equal')
  await page.click('#classReveal')
  await expect(page.locator('#classAnswer')).toContainText('Both figures are equal')
  await expect(page.locator('.classFigure strong')).toHaveText(['0 barrels/day', '0 barrels/day'])
  await fit(page)
})

test('the regular reader also exports dated square facts without replacing the original card', async ({
  page,
}) => {
  await page.goto('/explore/#topic=population&year=2025&country=IND&vs=CHN')
  await page.click('#viewActions > summary')
  await expect(page.locator('#classFact')).toBeVisible({ timeout: 2000 })
  await page.click('#classFact')
  await expect(page.locator('#classArt')).toHaveAttribute('aria-label', /India.*China.*SP.POP.TOTL/)
  await page.click('#close')
  await page.click('#swap')
  await page.click('#viewActions > summary')
  await page.click('#classFact')
  await expect(page.locator('#classArt')).toHaveAttribute('aria-label', /China.*India/)
  await page.click('#close')
  await page.goto('/explore/#topic=nickel&year=2025&country=IDN')
  await page.click('#viewActions > summary')
  await expect(page.locator('#factCard')).toBeVisible()
  await page.click('#classFact')
  await expect(page.locator('#classArt')).toHaveAttribute('aria-label', /Indonesia.*estimate/)
  await page.click('#close')
  await page.goto('/explore/#topic=nickel&year=2025&country=MYS')
  await expect(page.locator('#reader')).toContainText('No Nickel')
  await expect(page.locator('#classFact')).toHaveCount(0)
})
