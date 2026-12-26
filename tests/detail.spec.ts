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
  await expect(page.locator('#year2024')).toHaveAttribute('aria-pressed', 'true')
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
