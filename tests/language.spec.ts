import { openSection } from './open-section.ts'
import { test, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'

test('keyboard switch keeps the selected view and remembers an explicit choice', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/#topic=oil&country=IDN&vs=MYS&year=2024')
  await expect(page.locator('#reader .pair')).toBeVisible()
  const toggle = page.locator('#language')
  await expect(toggle).toHaveAccessibleName(/^ID .*Bahasa Indonesia/, { timeout: 2000 })
  const hash = new URL(page.url()).hash
  await toggle.press('Enter')
  await expect(toggle).toBeFocused()
  await expect(toggle).toHaveAccessibleName(/^EN .*English/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'id')
  await expect(page.locator('#find')).toContainText('Cari negara')
  await expect(page.locator('#reader')).toContainText('Malaysia')
  await expect(page.locator('#period')).toHaveValue('2024')
  expect(new URL(page.url()).hash).toBe(hash)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.goto('/explore/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'id')
  await page.goto('/explore/?lang=en')
  await expect(toggle).toHaveAccessibleName(/Bahasa Indonesia/)
  await expect(page.locator('#find')).toContainText('Find a country')
})

test('Indonesian topics, search, labels and numbers work on a phone without storage', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw Error('disabled')
      },
    }),
  )
  await page.goto('/explore/?lang=id')
  await expect(page.locator('.worldHeading')).toContainText('Penduduk dunia', {
    timeout: 2000,
  })
  await expect(page.locator('#topics')).toHaveAccessibleName(/Topik.*Populasi/)
  await page.click('#showSeries')
  await expect(page.getByRole('dialog')).toContainText('pertengahan tahun')
  await page.keyboard.press('Escape')
  await page.click('#topics')
  await expect(page.locator('#query')).toHaveAccessibleName(/Cari/)
  await page.fill('#query', 'minyak')
  await expect(page.locator('#content [data-topic=oil]')).toHaveText(/Produksi minyak/)
  await page.click('#content [data-topic=oil]')
  await page.click('#find')
  await page.fill('#query', 'Amerika Serikat')
  await expect(page.locator('#pick-USA')).toContainText('Amerika Serikat')
  await page.fill('#query', 'IDN')
  await page.press('#query', 'Enter')
  await expect(page.locator('#reader')).toContainText('581.668')
  await page.click('#profile')
  await expect(page.locator('#reader')).toContainText('Sekilas')
  await expect(page.locator('#reader')).toContainText('bahasa Inggris')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.click('#language')
  await expect(page.locator('#reader')).toContainText('At a glance')
  await expect(page.locator('#topics')).toContainText('Topics')
  await page.reload()
  await expect(page.locator('#find')).toContainText('Find a country')
})

test('tiny oil shares and thresholds use the selected decimal separator', async ({ page }) => {
  await page.goto('/explore/?lang=id#topic=oil&country=BGD&year=2025')
  const headline = page.locator('#takeaway h3')
  const share = page.locator('#reader [data-explain=share] b')
  await expect.soft(headline).toContainText('0,00354%', { timeout: 2000 })
  await expect.soft(share).toHaveText('<0,01%', { timeout: 2000 })
  await page.click('#language')
  await expect(headline).toContainText('0.00354%')
  await expect(share).toHaveText('<0.01%')
})

test('Indonesian oil rankings and leading producers retain their full wording', async ({
  page,
}) => {
  await page.goto('/explore/?lang=id#topic=oil&country=USA&year=2025')
  await expect
    .soft(page.locator('#reader [data-explain=rank]'))
    .toContainText('Peringkat 1 dari 97 produsen', { timeout: 2000 })
  await page.click('#stats [data-explain=leaders]')
  await expect
    .soft(page.locator('#content .big'))
    .toContainText('dari tiga produsen', { timeout: 2000 })
  await page.click('#close')
  await page.click('#stats [data-explain=count]')
  await expect(page.locator('#content .big')).toHaveText('97 produsen')
})

test('localized quiz feedback, validation and calculator preserve entered values', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/explore/?lang=id')
  await openSection(page, 'play')
  await page.click('#quiz')
  await expect(page.locator('#content')).toContainText('Mana yang nilainya lebih tinggi?', {
    timeout: 1500,
  })
  await page.locator('[data-answer]').first().click()
  await expect(page.locator('#feedback')).toContainText('Sumber:')
  await expect(page.locator('#nextquiz')).toContainText('Pertanyaan berikutnya')
  await page.click('#close')
  await openSection(page, 'learn')
  await page.click('#hormuz')
  await page.fill('#days', '2')
  await page.fill('#divert', '25')
  await expect(page.locator('#outcome')).toContainText('31,35 juta barel')
  await page.fill('#divert', '-1')
  await expect(page.locator('#outcome')).toContainText('Masukkan')
  await expect(page.locator('#divert')).toHaveValue('-1')
  await page.click('#close')
  await page.click('#fuelTrip')
  await expect(page.locator('#dialogTitle')).toContainText('Seberapa banyak?')
  await page.fill('#tank', '0')
  await expect(page.locator('#result')).toContainText('Masukkan')
  await page.fill('#tank', '60')
  await expect(page.locator('#result')).toContainText('bensin')
  await expect(page.locator('#tank')).toBeFocused()
  await page.click('#close')
  await page.click('#viewActions > summary')
  await page.click('#restore')
  const unsafe = '<b>Find a country</b>'
  await page.fill('#viewcode', unsafe)
  await page.click('#apply')
  await expect(page.locator('#status')).toContainText('Kode tampilan tidak valid')
  await expect(page.locator('#viewcode')).toHaveValue(unsafe)
  await expect(page.locator('#content b')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('country explanations preserve history, disclosures, and watchlist across language changes', async ({
  page,
}) => {
  await page.goto('/explore/?lang=id#topic=oil&country=IDN&year=2025')
  await page.click('#reader [data-explain=change]')
  await expect(page.locator('#content')).toContainText('Mengapa produksi turun?', { timeout: 1500 })
  await page.click('#close')
  await page.click('#watch')
  await page.click('#reader details summary')
  await page.click('#language')
  await expect(page.locator('#reader details[open]')).toHaveCount(1)
  await expect(page.locator('#watch')).toHaveAttribute('aria-pressed', 'true')
  await page.click('#language')
  await page.click('#brand')
  await page.click('#topics')
  await page.click('#content [data-topic=population]')
  await page.click('#row-IDN')
  await page.click('#reader [data-why=value]')
  await expect(page.locator('#content')).toContainText('penduduk dunia')
  await page.click('#close')
  await page.goBack()
  await expect(page.locator('#row-IDN')).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'id')
  await openSection(page, 'my-world')
  await expect(page.locator('#hub')).toContainText('Produksi minyak mentah')
})

test('offline language updates settle without altering original licenses or inputs', async ({
  page,
  context,
}) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await context.setOffline(true)
  const url = pathToFileURL('out/explore/index.html')
  url.search = 'lang=id'
  url.hash = 'topic=population&country=IDN'
  await page.goto(url.href)
  await page.click('#notes')
  const original = await page
    .locator('#licenses')
    .evaluate((el) => (el as HTMLTemplateElement).content.textContent)
  expect(await page.locator('#content pre').textContent()).toBe(original)
  await page.click('#close')
  await page.click('#reader [data-why=rank]')
  await expect(page.locator('#content .math')).toContainText('negara dan wilayah', {
    timeout: 1500,
  })
  await page.click('#close')
  await page.click('#find')
  await page.fill('#query', '<img src=x>')
  await expect(page.locator('#content')).toContainText('Tidak ada hasil')
  await expect(page.locator('#query')).toHaveValue('<img src=x>')
  await page.fill('#query', '')
  const count = await page.evaluate(async () => {
    const changes: MutationRecord[] = []
    const observer = new MutationObserver((records) => changes.push(...records))
    observer.observe(document.body, { childList: true, characterData: true, subtree: true })
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    observer.disconnect()
    return changes.length
  })
  expect(count).toBe(0)
  expect(errors).toEqual([])
})

test('narrow touch header switches the active oil map without masking the finder', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    hasTouch: true,
    viewport: { width: 320, height: 640 },
  })
  try {
    const page = await context.newPage()
    await page.goto('/explore/#topic=oil')
    const button = page.locator('#language')
    await button.tap()
    await expect(page.locator('#reader')).toContainText('Gambaran dunia', { timeout: 1500 })
    await expect(page.locator('#legend')).toContainText('0,1')
    await page.tap('#find')
    await expect(page.locator('#query')).toBeFocused()
    await page.tap('#close')
    await button.tap()
    await expect(page.locator('#reader')).toContainText('The global picture')
    await expect(page.locator('#legend')).toContainText('0.1')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  } finally {
    await context.close()
  }
})

test('original event titles remain intact while observation dates and magnitudes use Indonesian conventions', async ({
  page,
}) => {
  await page.goto('/explore/?lang=id#topic=earthquakes&country=CHL')
  const entry = page.locator('#reader .entry').filter({ hasText: 'East of San Pedro de Atacama' })
  await expect(entry).toContainText('19 Juli 2024', { timeout: 2000 })
  await expect(entry).toContainText('magnitudo 7,4')
  await expect(page.locator('#reader')).toContainText('bahasa Inggris')
})
