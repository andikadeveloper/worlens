import { openSection } from './open-section.ts'
import { expect, test, type Page } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const ids = ['nickel', 'hormuz', 'china', 'income', 'population']
const pixels = (page: Page) =>
  page.locator('#globe').evaluate((c: HTMLCanvasElement) => c.toDataURL())

for (const lang of ['en', 'id']) {
  test(`${lang}: article links open the corresponding globe stories`, async ({ page }) => {
    // The Pages package places the built reader at the root of public-extra.
    await page.route(
      (url) => url.pathname === '/public-extra/',
      (route) => route.fulfill({ path: 'out/explore/index.html' }),
    )
    for (const id of ids) {
      await page.goto(`/public-extra/read/${id}/`)
      await page
        .getByRole('link', { name: lang === 'id' ? 'Coba di globe' : 'Try it on the globe' })
        .click()
      await expect(page).toHaveURL(new RegExp(`#story=${id}$`))
      await expect(page.locator('#storyPanel')).toHaveAttribute('lang', lang)
      await expect(page.locator('#storyPanel progress')).toHaveAttribute('value', '1')
    }
  })
}

test('open the notebook, visit a globe story, then exit to the atlas', async ({ page }) => {
  await page.goto('/explore/')
  await openSection(page, 'learn')
  await expect(page.locator('#stories')).toBeVisible({ timeout: 1200 })
  await page.click('#stories')
  await expect(page.locator('[data-story]')).toHaveCount(ids.length)
  const globe = await pixels(page)
  await page.click('[data-story="nickel"]')
  await expect(page).toHaveURL(/#story=nickel$/)
  await expect(page.locator('#modal')).not.toBeVisible()
  await expect(page.locator('#storyPanel')).toContainText('2,600,000')
  await expect(page.locator('#legend')).toContainText('2025')
  expect((await pixels(page)) === globe).toBe(false)
  await page.click('#storyExit')
  await expect(page).toHaveURL(/#home$/)
  await openSection(page, 'learn')
  await expect(page.locator('#stories')).toBeVisible()
  await expect(page.locator('#storyPanel')).toHaveCount(0)
})

test('population names the leader and gap on either side of the first observed crossover', async ({
  page,
}) => {
  const { rows } = JSON.parse(
    await (
      await import('node:fs/promises')
    ).readFile('out/public-extra/api/v1/population.json', 'utf8'),
  )
  const years = Object.keys(rows.IND).sort(),
    i = years.findIndex((y) => rows.IND[y] > rows.CHN[y])
  expect(i).toBeGreaterThan(0)
  await page.goto('/explore/?lang=en#story=population&step=2')
  for (const [index, y] of years.slice(i - 1, i + 1).entries()) {
    await page.click(`[data-story-choice="${index}"]`)
    const gap = rows.IND[y] - rows.CHN[y]
    expect(gap).not.toBe(0)
    await expect(page.locator('#storyResult')).toContainText(
      `${gap > 0 ? 'India' : 'China'} leads by ${Math.abs(gap).toLocaleString('en-US')} people`,
      { timeout: 1000 },
    )
    await expect(page.locator('#legend')).toContainText(y)
    await page.click('#language')
    await expect(page.locator('#storyResult')).toContainText(
      `${gap > 0 ? 'India' : 'Tiongkok'} lebih banyak ${Math.abs(gap).toLocaleString('id-ID')} orang`,
    )
    await page.click('#language')
  }
})
const experiments = [
  ['nickel', '270,000', '45,000', '25,000,000', 'Nikel', '45.000'],
  ['hormuz', '146.3', '131.67', '131.67', 'Hormuz', '131,67'],
  ['china', '27.5%', '24.7%', '53%', 'Tiongkok', '24,7%'],
  ['income', '1,858,464', '0 barrels', '98,814', 'Penghasilan', '0 barel'],
  ['population', '1,402,617,695', '1,414,203,896', '17.82%', 'penduduk', '1.414.203.896'],
]
for (const [id, initial, choice, final, translated, localized] of experiments) {
  test(`${id} changes the globe, explains a choice, and restores progress`, async ({ page }) => {
    await page.goto('/explore/#story=' + id)
    const panel = page.locator('#storyPanel'),
      back = page.locator('#storyBack'),
      next = page.locator('#storyNext')
    const check = async (step: number) => {
      await expect(panel.locator('progress')).toHaveAttribute('value', String(step), {
        timeout: 1400,
      })
      await expect(
        panel.locator('a[href^="https://"][rel="noopener noreferrer"]').first(),
      ).toBeVisible()
      await expect(page.locator('#legend')).toContainText(/20\d\d/)
      await expect(page.locator('#globe')).toBeVisible()
      await expect(page.locator('#years')).toBeEmpty()
    }
    await check(1)
    await expect(back).toBeDisabled()
    const start = await pixels(page)
    await next.click()
    await check(2)
    expect((await pixels(page)) === start).toBe(false)
    const before = await pixels(page)
    await expect(panel.locator('#storyResult')).toContainText(initial)
    const option = page.locator('[data-story-choice="1"]')
    await option.press('Enter')
    await expect(option).toBeFocused()
    await expect(option).toHaveAttribute('aria-pressed', 'true')
    await expect(panel.locator('#storyResult')).toContainText(choice)
    expect((await pixels(page)) === before).toBe(false)
    // Navigate before a language change can redraw the controls with the new choice.
    await next.click()
    await check(3)
    await expect(panel.locator('#storyResult')).toContainText(final)
    await back.click()
    await check(2)
    await expect(option).toHaveAttribute('aria-pressed', 'true')
    await expect(panel.locator('#storyResult')).toContainText(choice)
    await back.click()
    await check(1)
    await next.click()
    await check(2)
    await expect(option).toHaveAttribute('aria-pressed', 'true')
    await expect(panel.locator('#storyResult')).toContainText(choice)
    await page.click('#language')
    await expect(panel).toContainText(translated, { ignoreCase: true })
    await expect(panel.locator('#storyResult')).toContainText(localized)
    await expect(next).toContainText('Lanjut')
    await page.click('#language')
    await expect(next).toContainText('Next')
    await next.click()
    await check(3)
    await expect(panel).toContainText(final)
    await expect(page).toHaveURL(new RegExp('#story=' + id + '&step=3$'))
    await page.reload()
    await check(3)
    await back.click()
    await check(2)
    await expect(option).toHaveAttribute('aria-pressed', 'true')
    await next.click()
    await next.click()
    await expect(page.locator('#modal [data-story]')).toHaveCount(ids.length)
  })
}

test('Hormuz keeps the 10% reroute when Back is the first action after choosing', async ({
  page,
}) => {
  await page.goto('/explore/?lang=en#story=hormuz&step=2')
  const reroute = page.getByRole('button', { name: 'Reroute 10%' })
  await reroute.click()
  await page.click('#storyBack')
  await expect(page).toHaveURL(/#story=hormuz$/)
  await page.click('#storyNext')
  await expect(reroute).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#storyResult')).toContainText('131.67 million barrels')
})

test('China shows manufacturing and GDP sources, licence and dataset terms', async ({ page }) => {
  await page.goto('/explore/?lang=en#story=china&step=2')
  const panel = page.locator('#storyPanel')
  await panel.getByText('Data credits').click()
  for (const href of [
    'https://api.worldbank.org/v2/country/CHN/indicator/NV.IND.MANF.CD?format=json&per_page=100',
    'https://data.worldbank.org/indicator/NY.GDP.MKTP.CD',
    'https://creativecommons.org/licenses/by/4.0/',
    'https://www.worldbank.org/ext/en/legal/terms-conditions/datasets',
  ]) {
    await expect(panel.locator(`a[href="${href}"]`)).toBeVisible()
  }
})

test.describe('standalone file on a narrow phone', () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true, offline: true })
  for (const lang of ['en', 'id'])
    test(`${lang}: all five experiments keep the map visible without network or storage`, async ({
      page,
    }) => {
      const requests: string[] = []
      page.on('request', (r) => {
        if (/^https?:/.test(r.url())) requests.push(r.url())
      })
      await page.addInitScript(() =>
        Object.defineProperty(window, 'localStorage', {
          get() {
            throw Error('No storage')
          },
        }),
      )
      await page.goto(
        pathToFileURL(resolve('out/explore/index.html')).href + '?lang=' + lang + '#story=hormuz',
      )
      const check = async () => {
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
        expect(await page.locator('#when').evaluate((el) => el.clientHeight)).toBeLessThan(30)
        await expect(page.locator('#storyPanel')).toHaveAttribute('lang', lang)
        await expect(page.locator('#storyPanel')).not.toContainText('file:')
      }
      await expect(page.locator('#storyPanel')).toBeVisible()
      await check()
      await page.tap('#storyList')
      for (const id of ids) {
        await page.tap(`[data-story="${id}"]`)
        await check()
        await page.tap('#storyNext')
        await check()
        await page.tap('#storyChoice1')
        await expect(page.locator('#globe')).toBeInViewport({ ratio: 0.95, timeout: 1200 })
        await expect(page.locator('#storyChoice1')).toHaveAttribute('aria-pressed', 'true')
        await check()
        await page.tap('#storyNext')
        await check()
        await expect(page.locator('#storyPanel progress')).toHaveAttribute('value', '3')
        await page.tap('#storyNext')
      }
      await page.tap('#close')
      await page.tap('#storyExit')
      await openSection(page, 'learn')
      await expect(page.locator('#stories')).toBeVisible()
      expect(requests).toEqual([])
    })
})

test('direct links accept only the closed story and step vocabulary', async ({ page }) => {
  for (const fragment of [
    'story=',
    'story=constructor',
    'story=__proto__',
    'story=china&topic=oil',
    'story=china&story=china',
    'story=nickel&step=0',
    'story=income&step=4',
    'story=income&step=02',
    'story=hormuz&step=2&step=3',
    'story=china%3Csvg%3E',
  ]) {
    await page.goto('/explore/#' + fragment)
    await expect(page.locator('#period')).toBeVisible()
    await expect(page.locator('#period')).toHaveValue('2025')
    await expect(page.locator('#storyPanel')).toHaveCount(0)
  }
  await page.goto('/explore/#story=hormuz&step=2')
  await expect(page.locator('#storyResult')).toContainText('146.3')
  await expect(page.locator('#legend')).toContainText('Hormuz')
  const pixels1 = await pixels(page)
  await page.locator('#globe').press('ArrowRight')
  expect((await pixels(page)) === pixels1).toBe(false)
  await page.locator('#globe').press('Home')
  expect((await pixels(page)) === pixels1).toBe(true)
  await page.click('#find')
  await page.fill('#query', 'Oman')
  await page.click('#pick-OMN')
  await expect(page).toHaveURL(/country=OMN/)
  await expect(page.locator('#storyPanel')).toHaveCount(0)
  await page.goBack()
  await expect(page.locator('#storyResult')).toContainText('146.3')
})

test('share the story opening without reader state, local paths or unrelated queries', async ({
  page,
}) => {
  await page.goto('/explore/?lang=id&unrelated=secret#story=nickel&step=2')
  await page.click('#storyChoice1')
  await expect(page.locator('#storyShare')).toHaveValue(
    new URL('/explore/?lang=id#story=nickel', page.url()).href,
    { timeout: 1400 },
  )
  await page.goto(pathToFileURL(resolve('out/explore/index.html')).href + '#story=china&step=3')
  await expect(page.locator('#storyShare')).toHaveValue('#story=china')
  await page.click('#storyLink summary')
  await page.click('#storyShare')
  expect(
    await page.locator('#storyShare').evaluate((el: HTMLInputElement) => el.selectionEnd),
  ).toBe('#story=china'.length)
})

test('story content stays out of non-sample builds', async () => {
  const path = '../scripts/build-atlas.mjs'
  const { buildAtlas } = await import(path)
  const { gzipSync } = await import('node:zlib')
  const html = buildAtlas(gzipSync('[]'))
  expect(html).not.toContain('NV.IND.MANF.CD')
  expect(html).not.toContain('function showStories()')
  expect(html).not.toContain('#storyPanel')
})
