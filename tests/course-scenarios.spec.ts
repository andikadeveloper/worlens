import { expect, test, type Page } from '@playwright/test'

async function open(page: Page, lang: string, lesson: string) {
  await page.goto(`/feed/?lang=${lang}#lesson=${lesson}`)
  await expect(page.locator('.courseRead .courseBack')).toHaveAttribute(
    'href',
    `#course=${lesson.split('.')[0]}`,
  )
  const lab = page.locator('[data-scenario]')
  await expect(lab).toHaveCount(1, { timeout: 1500 })
  return lab
}

for (const [width, height] of [
  [320, 568],
  [390, 844],
  [1440, 920],
]) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height }, hasTouch: true })
    for (const lang of ['en', 'id'])
      test(`each exercise fits and accepts taps (${lang})`, async ({ page }) => {
        for (const lesson of [
          'oil.stocks',
          'china.coal',
          'eu.votes',
          'ww1.armistice',
          'cold-war.airlift',
          'decolonization.proclamation',
        ]) {
          const lab = await open(page, lang, lesson)
          const last = lab.getByRole('button').last()
          await last.tap()
          await expect(last).toHaveAttribute('aria-pressed', 'true')
          await expect(lab.getByRole('status')).not.toBeEmpty()
          expect(
            await lab.evaluate((node) => {
              const box = node.getBoundingClientRect()
              return (
                box.left >= 0 &&
                box.right <= innerWidth &&
                node.scrollWidth <= node.clientWidth &&
                [...node.querySelectorAll('button')].every(
                  (b) => b.offsetHeight >= 44 && b.offsetWidth >= 44,
                )
              )
            }),
            lesson,
          ).toBe(true)
          for (const row of await lab.locator('[role=group]').all()) {
            const tops = await row
              .getByRole('button')
              .evaluateAll((bs) => bs.map((b) => b.getBoundingClientRect().top))
            expect.soft(new Set(tops).size, lesson).toBe(1)
          }
        }
      })
  })
}

const privateState = (page: Page) =>
  page.evaluate(() => [location.href, history.state, { ...localStorage }, { ...sessionStorage }])

for (const lang of ['en', 'id']) {
  const en = lang === 'en'
  test(`choices survive Back and translation but not course reset (${lang})`, async ({ page }) => {
    const lab = await open(page, lang, 'oil.stocks')
    const state = await privateState(page)
    const selected = lab.getByRole('button', { pressed: true })
    const result = lab.getByRole('status')
    await lab.getByRole('button', { name: '9' }).click()
    await lab.getByRole('button', { name: '5' }).click()
    expect(await privateState(page)).toEqual(state)
    await open(page, lang, 'ww1.armistice')
    const choice = lab.getByRole('button').first()
    await choice.press('Space')
    await expect(result).toContainText(en ? 'northern Russia' : 'Rusia utara')
    await page.locator('[data-activity]').click()
    await expect(page.locator('[data-card]')).toBeVisible()
    await page.goBack()
    await expect(page.locator('[data-activity]')).toBeFocused()
    await expect(selected).toHaveCount(1, { timeout: 1500 })
    await page.locator('#stream [data-lang]').click()
    await expect(result).toContainText(en ? 'Rusia utara' : 'northern Russia')
    await page.goBack()
    await expect(selected).toHaveText(['9', '5'])
    await expect(result).toContainText(en ? 'Kekurangan: 45 barel' : 'Shortfall: 45 barrels')
    await page.locator('#stream-you').click()
    page.once('dialog', (dialog) => dialog.accept())
    await page.locator('[data-reset-courses]').click()
    await page.goBack()
    await expect(selected).toHaveText(['3', '10'])
    await page.evaluate(() => {
      location.hash = '#lesson=ww1.armistice'
    })
    await expect(lab.locator('fieldset')).toBeVisible()
    await expect(selected).toHaveCount(0)
    await expect(result).toBeEmpty()
  })

  for (const [lesson, source, choices] of [
    [
      'ww1.armistice',
      'National WWI Museum',
      [
        [
          'All fronts fell silent',
          'Semua medan perang senyap',
          'northern Russia',
          'Rusia utara',
          false,
        ],
        [
          'Fighting stopped on the Western Front',
          'Pertempuran berhenti di Front Barat',
          '11 November 1918',
          '11 November 1918',
          true,
        ],
        [
          'Peace terms signed at Versailles',
          'Syarat perdamaian ditandatangani di Versailles',
          '28 June 1919',
          '28 Juni 1919',
          false,
        ],
      ],
    ],
    [
      'cold-war.airlift',
      'US Office of the Historian',
      [
        [
          'Mark the air corridors as open',
          'Tandai koridor udara tetap terbuka',
          'agreements',
          'kesepakatan',
          true,
        ],
        [
          'Mark the rail line as open',
          'Tandai jalur kereta tetap terbuka',
          'June 1948',
          'Juni 1948',
          false,
        ],
        [
          'Mark every route as closed',
          'Tandai semua jalur ditutup',
          'food and fuel',
          'makanan dan bahan bakar',
          false,
        ],
      ],
    ],
    [
      'decolonization.proclamation',
      'Rijksmuseum',
      [
        ['17 August 1945', '17 Agustus 1945', 'Jakarta', 'Jakarta', false],
        ['27 December 1949', '27 Desember 1949', 'sovereignty', 'kedaulatan', false],
        ['Look for local testimony', 'Cari kesaksian warga setempat', 'weeks', 'minggu', true],
      ],
    ],
  ] as const) {
    test(`weigh the evidence in ${lesson} (${lang})`, async ({ page }) => {
      const lab = await open(page, lang, lesson)
      await expect(page.locator('.courseSources')).toContainText(source)
      const result = lab.getByRole('status')
      await expect(result).toBeEmpty()
      for (const [english, indonesian, whyEn, whyId, supported] of choices) {
        const choice = lab.getByRole('button', { name: en ? english : indonesian })
        await choice.click()
        await expect(choice).toHaveAttribute('aria-pressed', 'true')
        await expect(lab.getByRole('button', { pressed: true })).toHaveCount(1)
        await expect(result).toContainText(
          supported ? (en ? 'Supported' : 'Sesuai bukti') : en ? 'Reconsider' : 'Tinjau lagi',
        )
        await expect(result).toContainText(en ? whyEn : whyId)
      }
      await expect(page.locator('[data-score], [data-feedback-lesson]')).toHaveCount(0)
    })
  }

  test(`coal share changes with the other suppliers’ sales (${lang})`, async ({ page }) => {
    const lab = await open(page, lang, 'china.coal')
    const result = lab.getByRole('status')
    await expect(result).toContainText('40 / 100 = 40%')
    await lab.getByRole('button', { name: '50', exact: true }).click()
    await expect(result).toContainText(en ? '50 / 110 = 45.5%' : '50 / 110 = 45,5%')
    await lab.getByRole('button', { name: '75', exact: true }).click()
    await expect(result).toContainText('50 / 125 = 40%')
    await lab.getByRole('button', { name: '100', exact: true }).click()
    await expect(result).toContainText(en ? '50 / 150 = 33.3%' : '50 / 150 = 33,3%')
    await expect(result).toContainText(en ? 'fell' : 'turun')
    await expect(page.locator('.courseRead > p').filter({ hasText: '46%' })).toHaveCount(1)
  })

  test(`Council coalition must meet both thresholds (${lang})`, async ({ page }) => {
    const lab = await open(page, lang, 'eu.votes')
    const result = lab.getByRole('status')
    const pass = en ? 'Both thresholds met' : 'Kedua syarat terpenuhi'
    await expect(result).toContainText(en ? 'Both short' : 'Keduanya kurang')
    await lab.getByRole('button', { name: '65', exact: true }).click()
    await expect(result).toContainText(en ? 'Too few countries' : 'Jumlah negara kurang')
    await lab.getByRole('button', { name: '15', exact: true }).click()
    await expect(result).toContainText(en ? '15 / 27 = 55.6%' : '15 / 27 = 55,6%')
    await expect(result).toContainText(pass)
    await lab.getByRole('button', { name: '64', exact: true }).click()
    await expect(result).toContainText(en ? 'Population share too low' : 'Pangsa penduduk kurang')
    await lab.getByRole('button', { name: '68', exact: true }).click()
    await expect(result).toContainText(pass)
  })

  test(`emergency release cannot exceed stocks or the daily limit (${lang})`, async ({ page }) => {
    const lab = await open(page, lang, 'oil.stocks')
    await expect(lab).toContainText(en ? 'Hypothetical' : 'Hipotetis')
    const delay = lab.getByRole('group', { name: en ? 'Delay (days)' : 'Keterlambatan (hari)' })
    const cap = lab.getByRole('group', {
      name: en ? 'Daily limit (barrels)' : 'Batas harian (barel)',
    })
    const result = lab.getByRole('status')
    await expect(result).toContainText(en ? '30 barrels left' : 'Sisa 30 barel')
    await delay.getByRole('button', { name: '6' }).click()
    await expect(result).toContainText(en ? 'Shortfall: 0 barrels' : 'Kekurangan: 0 barel')
    await expect(result).toContainText(en ? 'No buffer' : 'Tidak ada stok tersisa')
    const nine = delay.getByRole('button', { name: '9' })
    await nine.press('Enter')
    await expect(nine).toBeFocused()
    await expect(result).toContainText(en ? 'Shortfall: 30 barrels' : 'Kekurangan: 30 barel')
    await cap.getByRole('button', { name: '5' }).click()
    await expect(result).toContainText(en ? '15 barrels left' : 'Sisa 15 barel')
    await expect(result).toContainText(en ? 'Shortfall: 45 barrels' : 'Kekurangan: 45 barel')
    await expect(page.locator('[data-score], [data-feedback-lesson]')).toHaveCount(0)
  })
}
