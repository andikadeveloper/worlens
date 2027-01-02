import { expect, test } from '@playwright/test'

test('World layers are optional on Globe; a strait opens its matching atlas and returns', async ({
  page,
}) => {
  await page.goto('/explore/?lang=en#home')
  await expect(page.locator('.worldSource')).toBeVisible()
  const layers = page.getByRole('button', { name: 'World layers', exact: true })
  await expect(layers).toHaveAttribute('aria-expanded', 'false', { timeout: 1500 })
  const map = page.locator('#globe')
  const pixels = () => map.evaluate((c: HTMLCanvasElement) => c.toDataURL())
  const base = await pixels()
  await layers.press('Enter')
  const straits = page.getByRole('button', { name: 'Chokepoints', exact: true })
  await expect(straits).toBeFocused()
  await expect(straits).toHaveAttribute('aria-pressed', 'true')
  const overlay = await pixels()
  expect(overlay === base).toBe(false)
  await straits.press('Space')
  await expect(straits).toHaveAttribute('aria-pressed', 'false')
  expect((await pixels()) === overlay).toBe(false)
  await straits.press('Space')
  await page.getByRole('button', { name: 'Strait of Malacca' }).press('Enter')
  const card = page.locator('#worldDossier')
  await expect(card).toContainText('Strait of Malacca')
  await expect(card.locator('a[href^="https://www.eia.gov/"]')).toBeVisible()
  await expect(card.locator('a[href^="#lesson="]')).toHaveAttribute(
    'href',
    '#lesson=foundations.straits',
  )
  const detail = card.locator('a[href^="#topic="]')
  await detail.click()
  await expect(page.locator('#passage')).toHaveValue('malacca')
  await expect(layers).toHaveCount(0)
  await page.goBack()
  await expect(detail).toBeFocused()
  await expect(card).toContainText('Strait of Malacca')
  await page.getByRole('button', { name: 'Close layers' }).press('Enter')
  await expect(layers).toBeFocused()
  await expect(page.locator('.worldSource')).toBeVisible()
  await page.goto('/explore/#daily')
  await expect(page.locator('#askPopulation')).toBeVisible()
  await expect(layers).toHaveCount(0)
})

test('Trade and pipeline strokes move with the globe, and layer choices survive translation', async ({
  page,
}) => {
  await page.goto('/feed/?lang=en#home')
  await page.locator('#worldLayers').click()
  const map = page.locator('#globe')
  const trade = page.getByRole('button', { name: 'Trade corridors' })
  await expect(trade).toBeVisible({ timeout: 1500 })
  await trade.click()
  await expect(page.locator('#worldKey')).toContainText('not exact routes')
  await expect(page.locator('#worldName')).toContainText('Suez')
  // The corridor reaches away from its marker, not just into the list.
  const stroke = () =>
    map.evaluate((c: HTMLCanvasElement) => {
      const n = c.width,
        px = c.getContext('2d')!.getImageData(0, 0, n, n).data
      let total = 0
      for (let y = Math.round(n * 0.6); y < Math.round(n * 0.8); y++)
        for (let x = Math.round(n * 0.6); x < n; x++) {
          const i = 4 * (y * n + x)
          if (px[i] < 140 && px[i + 1] > 225 && px[i + 2] > 215) total++
        }
      return total
    })
  expect(await stroke()).toBeGreaterThan(20)
  await map.press('ArrowRight')
  const pixels = () => map.evaluate((c: HTMLCanvasElement) => c.toDataURL())
  const moved = await pixels()
  await map.press('Home')
  expect((await pixels()) === moved).toBe(false)
  // Both ends of the African detour fit without manually spinning the globe.
  const box = (await map.boundingBox())!
  await page.mouse.click(box.x + box.width * 0.45, box.y + box.height * 0.76)
  await expect(page.locator('#worldName')).toContainText('Cape of Good Hope', { timeout: 1500 })
  await page.getByRole('button', { name: 'Energy pipelines' }).click()
  await expect(page.locator('#worldName')).toContainText('Baku')
  await expect(page.locator('#worldKey')).toContainText('Baku', { timeout: 1500 })
  await expect(page.locator('#worldLesson')).toContainText('Borders')
  // The peach pipe must extend west from the marker across the projected land.
  const pipeline = await map.evaluate((c: HTMLCanvasElement) => {
    const n = c.width,
      px = c.getContext('2d')!.getImageData(0, 0, n, n).data
    let count = 0
    for (let y = Math.round(n * 0.5); y < Math.round(n * 0.7); y++)
      for (let x = Math.round(n * 0.25); x < Math.round(n * 0.4); x++) {
        const i = 4 * (y * n + x)
        if (px[i] === 255 && px[i + 1] === 193 && px[i + 2] === 154) count++
      }
    return count
  })
  expect(pipeline).toBeGreaterThan(20)
  await expect(trade).toHaveAttribute('aria-pressed', 'true')
  await page.locator('#language').click()
  await expect(page.locator('#worldKey')).toContainText('Bukan data terkini')
  await expect(page.getByRole('button', { name: 'Pipa energi' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.getByRole('button', { name: /SUMED/ }).click()
  await expect(page.locator('#worldDossier')).toContainText('Mesir')
  await expect(page.locator('#worldLesson')).toHaveAttribute('href', '#lesson=foundations.leverage')
  await page.getByRole('button', { name: 'Koridor dagang' }).click()
  await expect(page.locator('#site-suez')).toHaveCount(0)
  await expect(page.locator('#worldName')).toContainText('SUMED')
  await page.locator('#worldDetail').click()
  await expect(page).toHaveURL(/topic=oil.*country=EGY/)
  await expect(page.locator('#worldLayers')).toHaveCount(0)
})

test.describe('Historical context on a touch screen', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 568 } })
  test('Select a second numbered marker, then explore historical cases and resource topics', async ({
    page,
  }) => {
    await page.goto('/explore/?lang=id#home')
    await page.getByRole('button', { name: 'Lapisan dunia', exact: true }).tap()
    const map = page.locator('#globe')
    const rect = (await map.boundingBox())!
    // The Malacca marker sits east and south of Hormuz on the opening orthographic view.
    await page.touchscreen.tap(rect.x + rect.width * 0.84, rect.y + rect.height * 0.63)
    await expect(page.locator('#worldName')).toContainText('Selat Malaka', { timeout: 1500 })
    const flash = page.getByRole('button', { name: 'Titik konflik' })
    await expect(flash).toBeVisible({ timeout: 1500 })
    await flash.tap()
    const card = page.locator('#worldDossier')
    await expect(card).toContainText('Berlin')
    await expect(card).toContainText('1948')
    await page.getByRole('button', { name: /Kuba/ }).tap()
    await expect(card).toContainText('1962')
    await expect(page.locator('#worldLesson')).toHaveAttribute(
      'href',
      '#lesson=foundations.deterrence',
    )
    await page.getByRole('button', { name: 'Aliansi' }).tap()
    await expect(card).toContainText('Pasal 5')
    await expect(page.locator('#worldLesson')).toHaveAttribute(
      'href',
      '#lesson=foundations.alliances',
    )
    await page.getByRole('button', { name: 'Mineral dan energi' }).tap()
    await expect(card).toContainText('nikel')
    await expect(page.locator('#worldDetail')).toHaveAttribute(
      'href',
      '#topic=nickel&country=IDN&year=2025',
    )
    await page.getByRole('button', { name: /Minyak Arab Saudi/ }).tap()
    await expect(page.locator('#worldDetail')).toHaveAttribute(
      'href',
      '#topic=oil&country=SAU&year=2024',
    )
    await page.locator('#worldDetail').tap()
    await expect(page.locator('#period')).toHaveValue('2024')
    await page.goBack()
    await expect(page.locator('#worldName')).toContainText('Minyak Arab Saudi')
    await page.locator('#language').tap()
    await expect(page.locator('#worldName')).toContainText('Saudi oil')
    await expect(page.locator('#worldPanel')).toContainText('Flashpoints')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    for (const target of await page.locator('#worldLayers,#worldPanel :is(a,button)').all()) {
      const box = (await target.boundingBox())!
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
    }
    await page.getByRole('button', { name: /Indonesian nickel/ }).tap()
    await page.locator('#worldDetail').tap()
    await expect(page).toHaveURL(/topic=nickel.*country=IDN/)
    await expect(page.locator('#period')).toHaveValue('2025')
  })
})

test('Land outside a marker still opens a country; closing layers also clears the return view', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 920 })
  await page.goto('/explore/?lang=en#home')
  await page.locator('#worldLayers').click()
  const box = (await page.locator('#globe').boundingBox())!
  // Central Saudi Arabia, west of the selected Strait of Hormuz.
  await page.mouse.click(box.x + box.width * 0.4, box.y + box.height * 0.52)
  await expect(page).toHaveURL(/topic=population.*country=SAU/, { timeout: 1800 })
  await page.goBack()
  await expect(page.locator('#worldName')).toContainText('Hormuz')
  await page.locator('#worldLayers').click()
  await page.reload()
  await expect(page.locator('#worldLayers')).toHaveAttribute('aria-expanded', 'false', {
    timeout: 2000,
  })
})
