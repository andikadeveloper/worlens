import { test, expect } from '@playwright/test'
test('opening coal exports never silently replaces absent exports with imports', async ({
  page,
}) => {
  await page.goto('/explore/#topic=coal-exports&country=FJI&year=2024')
  await page.click('#trade', { timeout: 3500 })
  await expect(page.locator('#tradeProduct')).toHaveValue('coal')
  await expect(page.locator('#tradePlace')).toHaveValue('FJI')
  await expect(page.locator('#tradeSide')).toHaveValue('out', { timeout: 1000 })
  await expect(page.locator('#noRoute')).toContainText('not zero')
  await page.selectOption('#tradeSide', 'in')
  await expect(page.locator('#tradeGlobe')).toBeVisible()
})
test('Indonesian trade direction fits without clipping at phone width', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/?lang=id')
  await page.click('#connectionsGroup > summary')
  await page.click('#connections')
  await page.selectOption('#tradePlace', 'ATA')
  await expect(page.locator('#noRoute')).toContainText('bukan berarti nol')
  const fits = await page.locator('#tradeSide').evaluate((select: HTMLSelectElement) => {
    const ctx = document.createElement('canvas').getContext('2d')!
    const css = getComputedStyle(select)
    ctx.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`
    const available =
      select.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight) - 20
    return Array.from(select.options).every((o) => ctx.measureText(o.text).width <= available)
  })
  expect(fits).toBe(true)
})
test('connected globe uses complete import totals, keeps products separate and follows a partner', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/#topic=nickel&country=IDN&year=2025')
  await expect(page.locator('#trade')).toBeVisible({ timeout: 2000 })
  await page.click('#trade')
  await expect(page.locator('#tradeProduct option')).toHaveCount(18)
  await expect(page.locator('#tradeProduct')).toHaveValue('ferronickel')
  await page.selectOption('#tradePeer', 'CHN')
  await expect(page.locator('#exposure')).toContainText('91.82%')
  await expect(page.locator('#exposure')).toContainText('14,164,072,782')
  await expect(page.locator('#tradeGlobe')).toHaveAttribute('aria-label', /Indonesia.*China.*2024/)
  await page.fill('#tradeCut', '20')
  await expect(page.locator('#atRisk')).toContainText('18.36%')
  await page.fill('#tradeCut', '-1')
  await expect(page.locator('#atRisk')).toHaveText('Enter a whole number from 0 to 100.')
  await page.selectOption('#tradeProduct', 'coal')
  await page.selectOption('#tradePeer', 'CHN')
  await expect(page.locator('#exposure')).toContainText('16.58%')
  expect(
    await page.locator('dialog').evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1)
  await page.click('#followPartner')
  await expect(page.locator('#neighbors')).toBeVisible()
  await expect(page).toHaveURL(/country=CHN/)
  await page.goBack()
  await expect(page.locator('#takeaway')).toContainText('Indonesia')
})
test('selecting an importer reverses the search, not the trade; missing coverage is explicit', async ({
  page,
}) => {
  await page.goto('/explore/')
  await page.click('#connectionsGroup > summary')
  await expect(page.locator('#connections')).toBeVisible({ timeout: 2000 })
  await page.click('#connections')
  await page.selectOption('#tradeSide', 'in')
  await page.selectOption('#tradePlace', 'CHN')
  await page.selectOption('#tradePeer', 'IDN')
  await expect(page.locator('#exposure')).toContainText('91.82%')
  await page.selectOption('#tradePlace', 'ATA')
  await expect(page.locator('#noRoute')).toContainText('not zero')
  await expect(page.locator('#atRisk')).toHaveCount(0)
  await page.selectOption('#tradePlace', 'CHN')
  await expect(page.locator('#tradeGlobe')).toBeVisible()
})
