import { expect, test } from '@playwright/test'
import { emptyProfile } from '../packages/atlas/src/feed-profile.ts'

const tiles = '[data-dashboard] [data-course-tile]'

for (const lang of ['en', 'id']) {
  test(`Hormuz models all oil shipments during a full closure, not one late tanker (${lang})`, async ({
    page,
  }) => {
    await page.goto(`/feed/?lang=${lang}#lesson=foundations.straits`)
    const lab = page.locator('[data-strait]')
    const english = lang === 'en'
    await expect(lab.getByRole('heading')).toContainText(
      english ? 'Strait of Hormuz closed completely' : 'Selat Hormuz ditutup total',
    )
    const scope = english
      ? /total volume of oil shipments affected/
      : /total volume pengiriman minyak yang terdampak/
    await expect(lab.getByText(scope)).toBeVisible()
    await expect(lab.getByRole('group')).toHaveAccessibleDescription(scope)
    const result = lab.locator('output')
    await expect(result).toContainText(english ? 'three days' : 'tiga hari')
    await lab.getByRole('button', { name: english ? '3 days' : '3 hari' }).press('Enter')
    await expect(result).toContainText(
      english
        ? '62.7 million barrels of oil to reroute or delay, not lost production'
        : '62,7 juta barel minyak perlu dialihkan atau ditunda, bukan produksi yang hilang',
    )
    await expect(result).toContainText(
      english ? 'Jan–Jun 2025 average flows' : 'rata-rata arus Jan–Jun 2025',
    )
    await expect(result).toContainText(
      english ? 'uses up a refinery’s three-day stock' : 'stok untuk tiga hari habis',
    )
  })

  test(`choosing Southeast Asia in the survey recommends ASEAN on Home (${lang})`, async ({
    page,
  }) => {
    await page.goto(`/feed/?lang=${lang}#start`)
    await expect(page.locator(tiles)).toHaveCount(3)
    await expect(page.locator(`${tiles}[href="#course=asean"]`)).toHaveCount(0)
    await page.locator('[data-open-stories]').click()
    await page
      .locator('[data-search-place]')
      .fill(lang === 'en' ? 'Southeast Asia' : 'Asia Tenggara')
    await page.locator('[data-choice="southeast-asia"]').press('Enter')
    await page.locator('[data-apply]').click()
    await expect(page.locator('[data-card]')).toBeVisible()
    await page.locator('#stream-start').click()
    const first = page.locator(tiles).first()
    await expect(first).toHaveAttribute('href', '#course=asean')
    await first.press('Enter')
    await expect(page.locator('#stream h1')).toHaveText(
      lang === 'en'
        ? 'ASEAN and Indonesia’s regional influence'
        : 'ASEAN dan pengaruh regional Indonesia',
    )
  })
}

test('a region follow recommends ASEAN without a survey choice', async ({ page }) => {
  await page.addInitScript(
    (profile) => localStorage.setItem('worlens.feed.copy.1', JSON.stringify(profile)),
    { ...emptyProfile(), following: ['region-southeast-asia'] },
  )
  await page.goto('/feed/?lang=en#start')
  await expect(page.locator(tiles).first()).toHaveAttribute('href', '#course=asean')
})

test('restored region, topic and follow keys are not interchangeable', async ({ page }) => {
  await page.addInitScript(
    (profile) => localStorage.setItem('worlens.feed.copy.1', JSON.stringify(profile)),
    {
      ...emptyProfile(),
      regions: ['trade'],
      topics: ['region-southeast-asia'],
      following: ['southeast-asia', 'CHN'],
    },
  )
  await page.goto('/feed/?lang=en#start')
  await expect(page.locator(tiles).first()).toHaveAttribute('href', '#course=china')
  await expect(
    page.locator(`${tiles}:is([href="#course=asean"], [href="#course=supply-chains"])`),
  ).toHaveCount(0)
})
