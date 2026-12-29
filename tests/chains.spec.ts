import { test, expect, type Page } from '@playwright/test'
import { pathToFileURL } from 'node:url'
async function trade(page: Page, lang = 'en') {
  await page.goto('/explore/?lang=' + lang)
  await page.click('#connectionsGroup > summary')
  await page.click('#connections')
  await page.selectOption('#tradeProduct', 'ferronickel')
  await page.selectOption('#tradePeer', 'CHN')
}
test('ranks actual alternatives for the importer; a lone supplier does not mean zero', async ({
  page,
}) => {
  await trade(page)
  const rows = page.locator('#suppliers button')
  await expect(rows).toHaveCount(19, { timeout: 1000 })
  await expect(rows.first()).toContainText('339,639,768')
  await expect(rows.nth(1)).toContainText('Colombia')
  await expect(rows.nth(1)).toContainText('289,879,194')
  await expect(page.locator('#suppliers')).not.toContainText('Indonesia')
  await expect(page.locator('#alternatives')).toContainText('not spare capacity')
  await page.selectOption('#tradeSide', 'in')
  await page.selectOption('#tradePlace', 'HKG')
  await expect(page.locator('#alternatives')).toContainText('not zero')
  await expect(rows).toHaveCount(0)
})
test('selecting another supplier redraws a second link; follow it without changing importer', async ({
  page,
}) => {
  await trade(page)
  const canvas = page.locator('#tradeGlobe')
  const pixels = () => canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL())
  const before = await pixels()
  await page.click('[data-supplier=COL]')
  await expect(canvas).toHaveAttribute('aria-label', /Indonesia.*China.*Colombia/, {
    timeout: 1000,
  })
  expect((await pixels()) === before).toBe(false)
  await expect(page.locator('[data-supplier=COL]')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#tradeKey')).toContainText('Colombia')
  await page.click('#studySupplier')
  await expect(page.locator('#tradePlace')).toHaveValue('CHN')
  await expect(page.locator('#tradeSide')).toHaveValue('in')
  await expect(page.locator('#tradePeer')).toHaveValue('COL')
  await expect(page.locator('.tradeHead')).toContainText('289,879,194')
  await expect(page.locator('#suppliers button').first()).toContainText('Indonesia')
})
async function linkInk(page: Page) {
  return page.locator('#tradeGlobe').evaluate((canvas: HTMLCanvasElement) => {
    const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height)
    // With geography and endpoints fixed, changes in these colors isolate the links.
    let amber = 0,
      teal = 0
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] > 230 && data[i + 2] < 120) amber++
      if (data[i] < 120 && data[i + 1] > 215 && data[i + 2] > 200) teal++
    }
    return { amber, teal }
  })
}

test('cut thins the solid link without rewriting the recorded sale', async ({ page }) => {
  await trade(page)
  const key = page.locator('#tradeKey')
  await page.fill('#tradeCut', '0')
  const full = await linkInk(page)
  await page.fill('#tradeCut', '60')
  const partial = await linkInk(page)
  expect(partial.amber).toBeLessThan(full.amber)
  await expect(key).toContainText('Indonesia: 40% left')
  await expect(key).toContainText('Line width')
  await expect(key).toContainText('original sale')
  await expect(page.locator('#tradeGlobe')).toHaveAccessibleDescription(/40% left/)
  await page.fill('#tradeCut', '100')
  expect((await linkInk(page)).amber).toBeLessThan(partial.amber)
  await expect(key).toContainText('Indonesia: 0% left')
  await expect(page.locator('.tradeHead')).toContainText('13,004,986,641')
  await expect(page.locator('#exposure')).toContainText('91.82%')
  await expect(page.locator('#exposure')).toContainText('14,164,072,782')
  await expect(key).toContainText('Trade partners, not shipping routes', { timeout: 1000 })
})
test('replacement thickens the dashed link only for the share added by the chosen supplier', async ({
  page,
}) => {
  await trade(page, 'id')
  const key = page.locator('#tradeKey')
  await page.click('[data-supplier=COL]')
  await page.fill('#tradeCut', '75')
  const none = await linkInk(page)
  await page.fill('#tradeReplace', '50')
  const half = await linkInk(page)
  expect(half.teal).toBeGreaterThan(none.teal)
  expect(half.amber).toBe(none.amber)
  await expect(key).toContainText('Ketebalan garis')
  await expect(key).toContainText('Indonesia: tersisa 25%')
  await expect(key).toContainText('Kolombia: tambahan 37,5%')
  await expect(key).toContainText('Mitra dagang, bukan jalur kapal', { timeout: 1000 })
  await page.fill('#tradeReplace', '100')
  expect((await linkInk(page)).teal).toBeGreaterThan(half.teal)
  await page.click('[data-supplier=KOR]')
  await expect(key).toContainText('Korea Selatan: tambahan 75%')
  await page.fill('#tradeCut', '0')
  await expect(key).toContainText('Korea Selatan: tambahan 0%')
  await page.fill('#tradeReplace', '')
  await expect(key).not.toContainText('%')
})
test('phone readers can jump from the scenario fields to the map and its key', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await trade(page)
  await page.click('[data-supplier=COL]')
  await page.fill('#tradeReplace', '25')
  await page.keyboard.press('Tab')
  await expect(page.locator('#seeLinks')).toBeFocused({ timeout: 1000 })
  await page.keyboard.press('Enter')
  await expect(page.locator('#tradeGlobe')).toBeFocused()
  await expect(page.locator('#tradeGlobe')).toBeInViewport({ ratio: 1 })
  await expect(page.locator('#tradeKey')).toBeInViewport({ ratio: 1 })
  await expect(page.locator('#tradeKey')).toContainText('Colombia: 5% added')
  await page.selectOption('#tradeSide', 'in')
  await page.selectOption('#tradePlace', 'HKG')
  await page.fill('#tradeCut', '50')
  await page.keyboard.press('Tab')
  await expect(page.locator('#seeLinks')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#tradeKey')).toContainText('Colombia: 50% left')
  await expect(page.locator('#tradeKey')).not.toContainText('added')

  await trade(page, 'id')
  await page.click('#seeLinks')
  const topHit = await page.locator('#tradeGlobe').evaluate((el) => {
    const rect = el.getBoundingClientRect()
    return document.elementFromPoint(rect.x + rect.width / 2, rect.top + 1)?.id
  })
  expect(topHit).toBe('tradeGlobe')
})
test('scenario ripples distinguish gross loss, additional exports and net gap', async ({
  page,
}) => {
  await trade(page)
  await page.click('[data-supplier=COL]')
  const replacement = page.locator('#tradeReplace'),
    result = page.locator('#ripple')
  await expect(replacement).toHaveValue('0', { timeout: 1000 })
  await expect(result).toContainText('2,600,997,328.2')
  await replacement.fill('25')
  await expect(page.locator('#atRisk')).toContainText('18.36%')
  for (const text of [
    '18.87%',
    'Colombia',
    '650,249,332.05',
    '224.32%',
    '115.87%',
    '1,950,747,996.15',
    '13.77%',
  ])
    await expect(result).toContainText(text)
  await replacement.fill('100')
  await expect(result).toContainText('Gap · China: USD 0')
  for (const val of ['', '-1', '1.5', '101']) {
    await replacement.fill(val)
    await expect(page.locator('#atRisk')).toContainText('whole number')
    await expect(result).toBeEmpty()
  }
  await replacement.fill('50')
  await page.fill('#tradeCut', '0')
  await expect(result).toContainText('Gap · China: USD 0')
  await page.selectOption('#tradeSide', 'in')
  await page.selectOption('#tradePlace', 'HKG')
  await expect(replacement).toHaveCount(0)
  await expect(result).toContainText('Gap')
})
test('explicit share emits only scenario fields, no local state or query, and invalid edits retire links', async ({
  page,
}) => {
  await page.goto('/explore/?lang=id&unrelated=private')
  await page.click('#connectionsGroup > summary')
  await page.click('#connections')
  await page.selectOption('#tradeSide', 'in')
  await page.selectOption('#tradePlace', 'CHN')
  await page.selectOption('#tradePeer', 'IDN')
  await page.click('[data-supplier=COL]')
  await page.fill('#tradeCut', '34')
  await page.fill('#tradeReplace', '67')
  const before = page.url(),
    link = page.locator('#tradeUrl'),
    share = page.locator('#shareTrade')
  await expect(share).toHaveText('Bagikan skenario', { timeout: 1000 })
  await expect(link).toBeHidden()
  await share.click()
  await expect(link).toHaveValue(
    new URL('/explore/?lang=id#trade=2024.ferronickel.in.IDN.CHN.COL.34.67', before).href,
  )
  expect(page.url()).toBe(before)
  await page.fill('#tradeReplace', '101')
  await expect(share).toBeDisabled()
  await expect(link).toBeHidden()
  await page.fill('#tradeReplace', '0')
  await share.click()
  await page.click('[data-supplier=KOR]')
  await expect(link).toBeHidden()
  await page.fill('#tradeCut', '')
  await expect(share).toBeDisabled()
})
test('offline share exposes a portable fragment and never a local path', async ({ page }) => {
  await page.goto(pathToFileURL('out/explore/index.html').href)
  await page.click('#connectionsGroup > summary')
  await page.click('#connections')
  await page.selectOption('#tradeProduct', 'ferronickel')
  await page.click('#shareTrade')
  await expect(page.locator('#tradeUrl')).toHaveValue(
    '#trade=2024.ferronickel.out.IDN.CHN.NCL.20.0',
    { timeout: 1000 },
  )
  await expect(page.locator('#tradeLink')).toContainText('address')
})
test('a fresh browser restores the exact scenario and Back leaves no phantom steps', async ({
  page,
  browser,
}) => {
  await trade(page, 'id')
  await page.selectOption('#tradeSide', 'in')
  await page.selectOption('#tradePlace', 'CHN')
  await page.selectOption('#tradePeer', 'KOR')
  await page.click('[data-supplier=COL]')
  await page.fill('#tradeCut', '30')
  await page.fill('#tradeReplace', '15')
  await page.click('#shareTrade')
  const url = await page.inputValue('#tradeUrl'),
    expected = await page.locator('#ripple').innerText()
  const fresh = await browser.newPage()
  await fresh.goto(new URL('/explore/?lang=id#topic=oil&country=IDN', url).href)
  await expect(fresh.locator('#trade')).toBeVisible()
  await fresh.goto(url)
  await expect(fresh.locator('dialog')).toBeVisible({ timeout: 1500 })
  await expect(fresh.locator('#tradeProduct')).toHaveValue('ferronickel')
  await expect(fresh.locator('#tradeSide')).toHaveValue('in')
  await expect(fresh.locator('#tradePlace')).toHaveValue('CHN')
  await expect(fresh.locator('#tradePeer')).toHaveValue('KOR')
  await expect(fresh.locator('[data-supplier=COL]')).toHaveAttribute('aria-pressed', 'true')
  await expect(fresh.locator('#tradeCut')).toHaveValue('30')
  await expect(fresh.locator('#tradeReplace')).toHaveValue('15')
  await expect(fresh.locator('#ripple')).toHaveText(expected, { useInnerText: true })
  await fresh.goBack()
  await expect(fresh.locator('dialog')).not.toBeVisible()
  await expect(fresh).toHaveURL(/country=IDN/)
  await fresh.goForward()
  await expect(fresh.locator('#ripple')).toHaveText(expected, { useInnerText: true })
  await fresh.reload()
  await expect(fresh.locator('#ripple')).toHaveText(expected, { useInnerText: true })
  await fresh.close()
})
test('rejects malformed, duplicate and incompatible scenarios rather than picking a fallback', async ({
  page,
}) => {
  const good = '2024.ferronickel.out.IDN.CHN.COL.20.50'
  await page.goto('/explore/#trade=' + good)
  await expect(page.locator('#tradePeer')).toHaveValue('CHN')
  for (const bad of [
    good.replace('COL', 'IDN'),
    good.replace('COL', 'ATA'),
    good.replace('out', 'any'),
    good.replace('20.50', '20.'),
    good.replace('20.50', '101.0'),
    good.replace('20.50', '-1.0'),
    good + '.junk',
    good + '&trade=' + good,
    good + '&topic=oil',
    good.replace('COL', '-'),
    '2024.ferronickel.in.COL.HKG.-.20.10',
    good.replace('IDN', 'ATA'),
  ]) {
    await page.goto('/explore/#trade=' + bad)
    await expect(page.locator('dialog'), bad).not.toBeVisible({ timeout: 1000 })
  }
  await page.goto('/explore/#trade=2024.ferronickel.in.COL.HKG.-.20.0')
  await expect(page.locator('#tradePeer')).toHaveValue('COL')
  await expect(page.locator('#tradeReplace')).toHaveCount(0)
})
test('sourced context separates steel and EV cathode chemistry and changes with product', async ({
  page,
}) => {
  await trade(page)
  const uses = page.locator('#tradeUses')
  await expect(uses).toContainText(/stainless steel.*NMC.*LFP.*no nickel/, { timeout: 1000 })
  await expect(uses.locator('a[href^="https://pubs.usgs.gov/"]')).toHaveCount(1)
  await expect(uses.locator('a[href*="iea.org/"]')).toHaveCount(1)
  for (const [product, word] of [
    ['crude', 'refineries'],
    ['coal', 'coke'],
    ['lng', 'heating'],
    ['iron-ore', 'steel'],
  ]) {
    await page.selectOption('#tradeProduct', product)
    await expect(uses).toContainText(word)
    await expect(uses.locator('a[href^="https://www.eia.gov/"]')).toHaveCount(1)
    await expect(uses).not.toContainText('NMC')
  }
  await trade(page, 'id')
  await expect(uses).toContainText(/baja tahan karat.*NMC.*LFP.*tanpa nikel/)
  await expect(page.locator('.tradeScenario')).toContainText('bukan prediksi')
  await expect(page.locator('#alternatives')).toContainText('bukan kapasitas')
})
for (const width of [320, 390, 1440])
  test(`scenario fits at ${width}px including long labels`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 880 })
    await trade(page, width === 390 ? 'id' : 'en')
    await page.click('[data-supplier=COL]')
    await page.locator('#tradeGlobe').scrollIntoViewIfNeeded()
    await page.screenshot({ path: info.outputPath('globe.png') })
    await page.fill('#tradeReplace', '25')
    await page.click('#shareTrade')
    await page.screenshot({ path: info.outputPath('scenario.png') })
    for (const el of ['dialog', '.tradeScenario', '#suppliers', '#tradeLink'])
      expect(
        await page.locator(el).evaluate((el) => el.scrollWidth - el.clientWidth),
      ).toBeLessThanOrEqual(1)
    await page.selectOption('#tradeProduct', 'unwrought-gold')
    await expect(page.locator('.tradeHead')).toContainText(width === 390 ? 'emas' : 'gold', {
      ignoreCase: true,
    })
    await expect(page.locator('#tradeUses')).toHaveCount(0)
    await page.selectOption('#tradePlace', 'ATA')
    await expect(page.locator('#tradeLink')).toHaveCount(0)
    await expect(page.locator('#noRoute')).toBeVisible()
  })
test('following a partner from a direct scenario keeps the link on Back, and Close clears it', async ({
  page,
}) => {
  const code = '#trade=2024.ferronickel.out.IDN.CHN.FRA.70.30'
  await page.goto('/explore/' + code)
  await page.click('#followPartner')
  await expect(page.locator('#neighbors')).toBeVisible()
  await page.goBack()
  await expect(page.locator('dialog')).toBeVisible({ timeout: 1500 })
  await expect(page.locator('#tradeReplace')).toHaveValue('30')
  await page.locator('#suppliers').scrollIntoViewIfNeeded()
  await expect(page.locator('[data-supplier=FRA]')).toBeInViewport()
  await page.click('#close')
  await expect(page).not.toHaveURL(/#trade=/)
  await page.reload()
  await expect(page.locator('#reader')).toBeVisible()
  await expect(page.locator('dialog')).not.toBeVisible()
})
test('phone users can inspect both links after choosing a distant supplier', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await trade(page)
  await page.click('[data-supplier=FRA]')
  await expect(page.locator('#seeLinks')).toBeVisible({ timeout: 1000 })
  await page.click('#seeLinks')
  await expect(page.locator('#tradeGlobe')).toBeInViewport({ ratio: 1 })
  expect(await page.locator('#tradeGlobe').evaluate((el) => el.clientWidth)).toBeGreaterThanOrEqual(
    150,
  )
  await expect(page.locator('#tradeKey')).toContainText('France')
})
test('context does not imply lignite is coking coal or nickel ore is ferronickel', async ({
  page,
}) => {
  await trade(page)
  const uses = page.locator('#tradeUses')
  await page.selectOption('#tradeProduct', 'lignite')
  await expect(uses).toContainText('electricity')
  await expect(uses).not.toContainText('coke', { timeout: 1000 })
  await page.selectOption('#tradeProduct', 'nickel-ore')
  await expect(uses).toContainText('different nickel products')
  await expect(uses).toContainText('LFP')
})
