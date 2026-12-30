import { test, expect } from '@playwright/test'
test('nickel story uses dated totals, calculates a gap and keeps the source separate', async ({
  page,
}) => {
  await page.goto('/explore/#topic=nickel&year=2025&country=IDN')
  await expect(page.locator('#takeaway')).toContainText('two out of every three', { timeout: 2400 })
  await expect(page.locator('#takeaway')).toContainText('12.6%')
  await page.click('#model')
  await expect(page.locator('#gapResult')).toContainText('520,000')
  await expect(page.locator('#gapResult')).toContainText('40%')
  await page.fill('#cover', '50')
  await expect(page.locator('#gapResult')).toContainText('260,000')
  await page.fill('#loss', '')
  await expect(page.locator('#gapResult')).toContainText('whole')
  await page.click('#close')
  await page.selectOption('#period', '2024')
  await expect(page.locator('#takeaway')).not.toContainText('12.6%')
  await page.goto('/explore/#topic=nickel&year=2025&country=PHL')
  await expect(page.locator('#takeaway')).not.toContainText('processing plants')
})
test('unchanged oil output refers back to the prior year', async ({ page }) => {
  await page.goto('/explore/#topic=oil&country=BGD&year=2025')
  await expect(page.locator('#takeaway')).toContainText('unchanged from 2024', { timeout: 2000 })
})

test('nickel estimates follow the country and year in the takeaway and exported card', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const draw = CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText = function (text, ...args) {
      if (this.canvas.id === 'cardArt')
        this.canvas.dataset.drawn = (this.canvas.dataset.drawn || '') + text + '\n'
      draw.call(this, text, ...args)
    }
  })
  for (const [country, year, estimated] of [
    ['CHN', 2024, true],
    ['IDN', 2024, false],
    ['IDN', 2025, true],
    ['PHL', 2025, true],
  ] as const) {
    await page.goto(`/explore/#topic=nickel&country=${country}&year=${year}`)
    const reading = await page.locator('#takeaway > span').innerText()
    expect.soft(reading.includes('(estimate)'), `${country} ${year} takeaway`).toBe(estimated)
    await page.click('#viewActions > summary')
    await page.click('#factCard')
    const card = page.locator('#cardArt')
    for (const attr of ['aria-label', 'data-drawn']) {
      const text = await card.getAttribute(attr)
      expect(text).toContain(`Mined nickel content · ${year}`)
      expect.soft(text?.includes('estimate'), `${country} ${year} ${attr}`).toBe(estimated)
    }
    expect(
      await card.evaluate(
        (el: HTMLCanvasElement) =>
          el.toDataURL('image/png') ===
          document.querySelector<HTMLAnchorElement>('#downloadCard')?.href,
      ),
    ).toBe(true)
    await page.click('#close')
  }
})

test('guided trip covers five real readings and two coastal alternatives', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/')
  await page.click('#utilities')
  const edition = page.getByRole('dialog').locator('.edition')
  await expect(edition).toBeVisible()
  await expect(edition).toContainText('Community Edition · Historical data', { timeout: 2100 })
  await page.keyboard.press('Escape')
  await page.click('#topics')
  await page.click('#content [data-topic=nickel]')
  await page.click('#row-IDN')
  for (const key of ['nickel', 'coal', 'oil', 'population', 'gdp']) {
    await expect(page.locator('#takeaway')).toBeVisible()
    await expect(page).toHaveURL(new RegExp('#topic=' + key + '&.*country=IDN'))
    await expect(page.locator('#takeaway')).toContainText('2025')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    if (key === 'oil') {
      await page.click('#passages')
      await expect(page.locator('#content')).toContainText('Sunda')
      await page.click('#close')
    }
    if (['population', 'gdp'].includes(key)) {
      await page.click('#perPerson')
      await page.fill('#populationChange', '10')
      await expect(page.locator('#newRatio')).toContainText('9.09%')
      await page.click('#close')
    }
    await page.click('#continueTrip')
  }
  await expect(page.locator('#neighbors')).toBeVisible()
  await page.goBack()
  await expect(page.locator('#takeaway')).toContainText('GDP')
})
test('a fact card downloads a local PNG without sharing saved views or scenarios', async ({
  page,
}) => {
  await page.goto('/explore/#topic=nickel&year=2025&country=IDN')
  await page.click('#viewActions > summary')
  await expect(page.locator('#factCard')).toBeVisible({ timeout: 2000 })
  await page.click('#factCard')
  await expect(page.locator('#cardArt')).toHaveAttribute(
    'aria-label',
    /Indonesia.*2025.*2,600,000.*USGS/,
  )
  const ratio = await page.locator('#cardArt').evaluate((el) => el.clientWidth / el.clientHeight)
  expect(ratio).toBeCloseTo(1200 / 720, 1)
  const event = page.waitForEvent('download')
  await page.click('#downloadCard')
  const download = await event
  expect(download.suggestedFilename()).toBe('worlens-nickel-IDN-2025.png')
  expect(await download.failure()).toBeNull()
  await page.goto('/explore/#topic=nickel&year=2025&country=IDN&vs=PHL')
  await expect(page.locator('#swap')).toBeVisible()
  await expect(page.locator('#factCard')).toHaveCount(0)
})
test('a country journey starts with geography, includes sourced strengths and follows local years', async ({
  page,
}) => {
  await page.goto('/explore/#country=IDN&profile=1')
  await expect(page.locator('#landscape')).toContainText('equator', { timeout: 2000 })
  await expect(page.locator('#standout')).toContainText('Nickel')
  await page.click('#standout')
  await expect(page.locator('#takeaway')).toContainText('two out of every three')
  await page.goBack()
  await page.click('#trail')
  await page.click('[data-stop="population"]')
  await expect(page).toHaveURL(/country=IDN/)
  await expect(page.locator('#takeaway')).toContainText('people')
  await page.goto('/explore/#country=ATA&profile=1')
  await expect(page.locator('#landscape')).toContainText('south')
  await expect(page.locator('#standout')).toHaveCount(0)
})
test('compact layout separates the profile citation and aligns both model inputs', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/explore/#country=IDN&profile=1')
  await page.waitForSelector('#standout')
  const stacked = await page
    .locator('#standout')
    .evaluate(
      (el) =>
        el.querySelector('small')!.getBoundingClientRect().top >=
        el.querySelector('b')!.getBoundingClientRect().bottom,
    )
  expect.soft(stacked).toBe(true)
  await page.click('#standout')
  await page.click('#model')
  const cut = await page.locator('#loss').boundingBox(),
    cover = await page.locator('#cover').boundingBox()
  expect(cut?.y).toBe(cover?.y)
})
test('explains changes in percentage points with a dated baseline and skips unavailable comparisons', async ({
  page,
}) => {
  await page.goto('/explore/#topic=gdp-growth&country=IDN&year=2025')
  await expect(page.locator('#comparisonNote')).toContainText('percentage points', {
    timeout: 2000,
  })
  await expect(page.locator('#comparisonNote')).toContainText('2024')
  await page.selectOption('#period', '2016')
  await expect(page.locator('#comparisonNote')).toHaveCount(0)
  await page.goto('/explore/#topic=net-migration&country=IDN&year=2025')
  await expect(page.locator('#comparisonNote')).toContainText('people')
  await expect(page.locator('#comparisonNote')).not.toContainText('%')
  await page.click('#language')
  await expect(page.locator('#comparisonNote')).toContainText('jiwa')
  await expect(page.locator('#comparisonNote')).not.toContainText('people')
})
test('a detour is a user assumption, never a measured shipping lane', async ({ page }) => {
  await page.goto('/explore/#topic=oil&country=IDN&year=2025')
  await page.click('#passages')
  await expect(page.locator('#detour')).toBeVisible({ timeout: 1800 })
  await page.fill('#distance', '360')
  await page.fill('#speed', '15')
  await expect(page.locator('#detour')).toContainText('24 hours')
  await page.fill('#speed', '0')
  await expect(page.locator('#detour')).toContainText('Enter')
  await page.click('#content [data-view*="route=sunda"]')
  await expect(page.locator('#passage')).toHaveValue('sunda')
  await page.goBack()
  await expect(page.locator('#takeaway')).toContainText('crude oil')
})
