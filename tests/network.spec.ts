import { test, expect, type Page } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import flows from '../atlas/flows.json' with { type: 'json' }

async function openNetwork(page: Page, lang = 'en') {
  await page.goto('/explore/?lang=' + lang)
  await page.click('#connectionsGroup > summary')
  await expect(page.locator('#network')).toBeVisible({ timeout: 1500 })
  await page.click('#network')
}

test('illustrated examples are separate from the observed product and source', async ({ page }) => {
  await openNetwork(page)
  for (const [id, use, source] of [
    ['crude', 'Gasoline', 'eia.gov'],
    ['wheat', 'Bread', 'uswheat.org'],
    ['iron-ore', 'Steel', 'rsc.org'],
    ['ferronickel', 'Cookware', 'usgs.gov'],
  ]) {
    await page.click(`[data-pathway="${id}"]`)
    const example = page.locator('#netUse')
    await expect(example).toContainText('Example')
    await expect(example).toContainText(use)
    await expect(example.locator(`a[href*="${source}"]`).first()).toBeVisible()
    await expect(page.locator('#netSource')).toContainText(
      flows.find((f) => f.id === id)!.definition,
    )
    await expect(page.locator('#netSource')).toContainText('CEPII BACI')
  }
})

const money = (x: number) => x.toLocaleString('en-US', { maximumFractionDigits: 2 })
test('two cuts count each buyer once and retain each original denominator', async ({ page }) => {
  await openNetwork(page)
  const f = flows.find((f) => f.id === 'ferronickel')!
  await expect(page.locator('#netSeller0')).toHaveValue('IDN', { timeout: 800 })
  await expect(page.locator('#netSeller1')).toHaveValue('COL')
  await expect(page.locator('#netSeller1 option[value=IDN]')).toBeDisabled()
  await page.fill('#netCut0', '37')
  await page.fill('#netCut1', '65')
  const gaps = new Map<string, number>()
  for (const [x, y, v] of f.edges) {
    if (x !== 'COL' && x !== 'IDN') continue
    gaps.set(String(y), (gaps.get(String(y)) || 0) + +v * (x === 'COL' ? 65 : 37))
  }
  const rows = page.locator('#netList button')
  await expect(rows).toHaveCount(gaps.size)
  const actual = await rows.evaluateAll((rows) =>
    rows.map((r) => [r.getAttribute('data-buyer'), r.textContent]),
  )
  expect(new Set(actual.map(([id]) => id)).size).toBe(gaps.size)
  for (const [buyer, loss] of gaps) {
    const text = actual.find(([id]) => id === buyer)![1]
    expect(text).toContain('USD ' + money(loss / 100))
    const share = loss / (f.imports as Partial<Record<string, number>>)[buyer]!
    if (share >= 0.01) expect(text).toContain(money(share) + '%')
  }
  await expect(page.locator('#netSum')).toContainText(
    money([...gaps.values()].reduce((a, b) => a + b) / 100),
  )
  const detail = page.locator('#netDetail')
  for (const val of [13004986641, 289879194, 14164072782, 13786952641, 561176787])
    await expect(detail).toContainText(money(val))
  await expect(page.locator('#netGraph svg path').first()).toBeVisible()
  await page.click('#netList [data-buyer=HKG]')
  await expect(page.locator('#netBuyer')).toHaveValue('HKG')
  await expect(detail).toContainText('No other mapped supplier')
  await expect(detail.locator('.netGap p:not(.kicker)').first()).toHaveText(
    /^USD 1,675,408 × 65% = /,
    { timeout: 600 },
  )
  await expect(detail).toContainText('Missing is not zero')
  await page.selectOption('#netBuyer', 'ATA')
  await expect(detail).toContainText('Missing is not zero')
  await expect(detail).not.toContainText('USD 0')
})

test('cuts can be zero or as small as a cent; invalid edits never show stale results', async ({
  page,
}) => {
  await openNetwork(page)
  await page.click('[data-pathway=crude]')
  await page.selectOption('#netSeller0', 'AUT')
  await page.fill('#netCut1', '0')
  await page.fill('#netCut0', '1')
  await page.selectOption('#netBuyer', 'NLD')
  await expect(page.locator('#netDetail .netGap')).toContainText('USD 0.01')
  await expect(page.locator('#netDetail .netGap')).not.toContainText('≈ 0%')
  await expect(page.locator('#netList [data-buyer=NLD]')).toContainText('USD 0.01')
  for (const value of ['', '-1', '1.1', '101']) {
    await page.fill('#netCut0', value)
    await expect(page.locator('#netResults')).toBeHidden()
    await expect(page.locator('#netSum')).toContainText('whole percentages')
  }
  await page.fill('#netCut0', '0')
  await expect(page.locator('#netSum')).toContainText('USD 0 · gap across 0 mapped buyers')
  await expect(page.locator('#netDetail .netGap')).toContainText('≈ 0%')
  await page.fill('#netCut0', '100')
  await expect(page.locator('#netDetail .netGap')).toContainText('= USD 1')
})

test('start from a real pair, explore other mapped partners and open a separate shareable pair', async ({
  page,
}) => {
  await page.goto('/explore/')
  await page.click('#connectionsGroup > summary')
  await page.click('#connections')
  await page.selectOption('#tradeProduct', 'ferronickel')
  await page.click('[data-supplier=COL]')
  await expect(page.locator('#tradeNetwork')).toBeVisible({ timeout: 800 })
  await page.click('#tradeNetwork')
  await expect(page.locator('#netSeller0')).toHaveValue('IDN')
  await expect(page.locator('#netSeller1')).toHaveValue('COL')
  await expect(page.locator('#netBuyer')).toHaveValue('CHN')
  await expect(page.locator('#netOthers button')).toHaveCount(18)
  await expect(page.locator('#netOthers')).not.toContainText('Colombia')
  await page.click('[data-net-alt=NCL]')
  await expect(page.locator('#tradePlace')).toHaveValue('CHN')
  await expect(page.locator('#tradePeer')).toHaveValue('IDN')
  await expect(page.locator('[data-supplier=NCL]')).toHaveAttribute('aria-pressed', 'true')
  await page.click('#shareTrade')
  await expect(page.locator('#tradeUrl')).toHaveValue(
    /#trade=2024.ferronickel.in.IDN.CHN.NCL.20.0$/,
  )
})

for (const [width, lang] of [
  [320, 'id'],
  [320, 'en'],
  [1280, 'en'],
] as const)
  test(`offline ${width} ${lang}: keyboard, four products and wrapping`, async ({ page }, info) => {
    const requests: string[] = []
    page.on('request', (req) => {
      if (req.url().startsWith('http')) requests.push(req.url())
    })
    await page.setViewportSize({ width, height: width === 320 ? 568 : 850 })
    await page.goto(pathToFileURL('out/explore/index.html').href + '?lang=' + lang)
    await page.click('#connectionsGroup > summary')
    await page.press('#network', 'Enter')
    await expect(page.locator('#dialogTitle')).toHaveText(
      lang === 'id' ? 'Dunia terhubung' : 'Connected world',
    )
    await expect(page.locator('#netSource p[lang]')).toHaveAttribute('lang', lang)
    await expect(page.locator('#netUse')).toContainText(lang === 'id' ? 'Alat masak' : 'Cookware')
    await page.screenshot({ path: info.outputPath('opening.png') })
    if (width > 800)
      await expect(page.locator('.netWeb')).toBeInViewport({ ratio: 0.99, timeout: 600 })
    else {
      await expect(page.locator('#netCut1')).toBeInViewport({ ratio: 0.99, timeout: 600 })
      const words = await page.locator('.netSteps b').evaluateAll((nodes) =>
        nodes.map((el) => {
          const range = document.createRange()
          range.selectNodeContents(el)
          return range.getClientRects().length <= (el.textContent || '').split(' ').length
        }),
      )
      expect(words).not.toContain(false)
    }
    for (const id of ['crude', 'wheat', 'iron-ore', 'ferronickel']) {
      await page.click(`[data-pathway="${id}"]`)
      await expect(page.locator('#netGraph')).toContainText(lang === 'id' ? 'tercatat' : 'Recorded')
      const graph = page.locator('#netGraph')
      await graph.scrollIntoViewIfNeeded()
      await expect(graph.locator('svg')).toBeInViewport({ ratio: 0.98, timeout: 1000 })
      await page.press('#netGraph button:nth-child(2)', 'Enter')
      await expect(page.locator('#netBuyer')).toBeFocused()
      for (const selector of ['dialog', '.netPanel', '#netGraph', '#netDetail', '#netList'])
        expect(
          await page.locator(selector).evaluate((el) => el.scrollWidth - el.clientWidth),
        ).toBeLessThanOrEqual(1)
    }
    await page.locator('#netGraph').scrollIntoViewIfNeeded()
    await page.screenshot({ path: info.outputPath('graph.png') })
    await page.selectOption('#netBuyer', 'ATA')
    await expect(page.locator('#netDetail')).toContainText(
      lang === 'id' ? 'bukan berarti nol' : 'Missing is not zero',
    )
    expect(requests).toEqual([])
  })

test('all bundled products use unique whole-dollar links and separate all-partner totals', async ({
  page,
}) => {
  await openNetwork(page, 'id')
  await expect(page.locator('#netProduct option')).toHaveCount(flows.length, { timeout: 800 })
  for (const f of flows) {
    const pairs = new Set(f.edges.map(([x, y]) => `${x}:${y}`))
    expect(pairs.size).toBe(f.edges.length)
    expect(f.edges.every(([x, y, v]) => x !== y && Number.isSafeInteger(v) && +v > 0)).toBe(true)
    await page.selectOption('#netProduct', f.id)
    await expect(page.locator('.netInputs')).toContainText(f.titleId)
    await expect(page.locator('#netSource p[lang]')).toHaveAttribute('lang', 'id')
    await expect(page.locator('#netGraph button').first()).toBeVisible()
  }
  await page.selectOption('#netProduct', 'ferronickel')
  await page.selectOption('#netBuyer', 'FRA')
  await expect(page.locator('#netDetail')).toContainText('59.607.935')
  await page.selectOption('#netSeller0', 'NCL')
  await expect(page.locator('#netBuyer')).toHaveValue('FRA')
  await page.click('#netOrder')
  await expect(page.locator('#netOrder')).toHaveAttribute('aria-pressed', 'true')
  const shares = await page.locator('#netList b').allTextContents()
  const numbers = shares.map((s) => Number.parseFloat(s.replace(',', '.').replace('>', '')))
  expect(numbers).toEqual([...numbers].sort((a, b) => b - a))
})
