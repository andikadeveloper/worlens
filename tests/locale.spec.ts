import { openSection } from './open-section.ts'
import { test, expect } from '@playwright/test'
import extension from '../atlas/indicators.json' with { type: 'json' }
import wdi from '../atlas/wdi.json' with { type: 'json' }
import resources from '../atlas/resources.json' with { type: 'json' }
import conflicts from '../atlas/conflict.json' with { type: 'json' }
import deaths from '../atlas/battle-deaths.json' with { type: 'json' }
import flows from '../atlas/flows.json' with { type: 'json' }

test('My World continues the same topic in the selected language', async ({ page }) => {
  await page.goto('/explore/?lang=en#topic=wars&year=2024')
  await openSection(page, 'my-world')
  await expect(page.locator('#resumeView')).toContainText('Wars 2024')
  await page.click('#language')
  await expect(page.locator('#resumeView')).toContainText('Perang 2024', { timeout: 1200 })
  await page.click('#resumeView')
  await expect(page.locator('#period')).toHaveValue('2024')
  await expect(page.locator('#topics')).toContainText('Perang')
})

test('net migration keeps the unit in trends, arithmetic and comparisons across language changes', async ({
  page,
}) => {
  await page.goto('/explore/?lang=en#topic=net-migration&country=IDN&year=2025')
  const change = page.locator('#reader .lede [data-why=change] .linktext')
  await expect(change).toHaveText('-10,518 people since 2016')
  await page.click('#language')
  expect(await change.innerText()).toBe('-10.518 jiwa sejak 2016')
  await change.click()
  expect(await page.locator('#content .math').innerText()).toContain('= -10.518 jiwa.')
  expect(await page.locator('#content .math').innerText()).not.toContain('people')
  await page.click('#close')
  await page.click('#language')
  await expect(change).toHaveText('-10,518 people since 2016')
  await page.goto('/explore/?lang=id#topic=net-migration&country=IDN&vs=MYS&year=2025')
  const gap = page.locator('[data-why=gap]')
  await expect(gap).toContainText('jiwa')
  await gap.click()
  expect(await page.locator('#content .math').innerText()).toContain('jiwa. Ukuran')
})

test('threshold readings preserve the bound and translate the unit and qualifier', async ({
  page,
}) => {
  await page.goto('/explore/?lang=id#topic=nickel&country=IDN&year=2025')
  await page.click('#reader [data-why=value]')
  const reading = page.locator('#content .math')
  // Exercise the reader's translation observer even without a tiny value in the snapshot.
  await reading.evaluate((node) => {
    node.textContent = '<0,01 tonnes. Country observation.'
  })
  await expect(reading).toHaveText('<0,01 ton. Data negara.')
})

test('all published indicator maps translate definitions, scope and legend; composite titles stay together', async ({
  page,
}) => {
  await page.goto('/explore/?lang=id#topic=oil')
  await page.waitForSelector('#language')
  const leaks = await page.evaluate(
    async (topics) => {
      const leaks: string[] = []
      for (const { id, title, definition, scope } of topics) {
        history.replaceState(null, '', '#topic=' + id)
        window.dispatchEvent(new PopStateEvent('popstate'))
        const text = (selector: string) => document.querySelector(selector)?.textContent || ''
        // Confirm the requested map rendered before the observer translates its heading.
        if (text('h1') !== title) throw new Error(`Unexpected heading for ${id}: ${text('h1')}`)
        await Promise.resolve()
        const heading = text('h1')
        const body = text('#reader') + ' ' + text('.left .note') + ' ' + text('#legend')
        if (
          !heading ||
          heading === title ||
          body.includes(definition) ||
          (scope && body.includes(scope)) ||
          /\b(?:points|people|million|No mapped observations)\b/.test(body)
        )
          leaks.push(id)
      }
      return leaks
    },
    Object.values({ ...wdi, ...resources, ...conflicts, ...deaths, ...extension }).map(
      ({ id, title, definition, scope }) => ({ id, title, definition, scope }),
    ),
  )
  expect(leaks).toEqual([])
  await page.goto('/explore/?lang=id#topic=education-score&country=SGP')
  await expect(page.locator('#reader')).toContainText('Skor pendidikan · HCI+')
  await expect(page.locator('#reader')).not.toContainText('Education score')
  await expect(page.locator('#legend')).toContainText('poin')
  await page.goto('/explore/?lang=id#topic=electricity')
  await page.click('#stats [data-why=value]')
  expect(await page.locator('#content .math').textContent()).toContain('Desember 2026')
  expect(await page.locator('#equivalent').textContent()).toContain('rumah tangga')
  expect(await page.locator('#content').textContent()).not.toContain('Terms ↗')
  await page.fill('#assumption', '0')
  await expect(page.locator('#equivalent')).toContainText('Masukkan')
})

test('country profiles mark archival text locally and retain original titles', async ({ page }) => {
  await page.goto('/explore/?lang=id#topic=population&country=USA&profile=1')
  await page.waitForSelector('#background')
  expect(await page.locator('#legend').textContent()).toContain('Dipilih')
  await expect(page.locator('#background .source-language')).toContainText('bahasa Inggris')
  await expect(page.locator('#background')).toContainText(
    'A new constitution took effect on 4 March.',
  )
  await page.click('#language')
  await expect(page.locator('#legend')).toContainText('Selected')
  await expect(page.locator('#background .source-language')).toHaveCount(0)
  await page.goto('/explore/?lang=id#topic=state-conflicts&country=ISR&year=2025')
  await expect(page.locator('.entry h3').filter({ hasText: 'Government' }).first()).toHaveAttribute(
    'lang',
    'en',
  )
  await expect(page.locator('#reader')).toContainText('Government of Israel')
})

test('all trade definitions keep exact HS codes and credit, even without partners', async ({
  page,
}) => {
  await page.goto('/explore/?lang=id')
  await page.click('#connectionsGroup > summary')
  await page.click('#connections')
  await page.selectOption('#tradePlace', 'ATA')
  for (const product of flows) {
    await page.selectOption('#tradeProduct', product.id)
    const details = page.locator('#tradeBody details').last()
    const text = await details.textContent()
    expect(text).toContain(product.titleId + ' ' + product.definition.match(/\(HS [^)]+\)/)?.[0])
    expect(text).toContain('nilai FOB')
    expect(text).toContain(product.credit)
    expect(text).not.toContain('Provisional')
  }
  await page.selectOption('#tradeProduct', 'coal')
  await page.selectOption('#tradePlace', 'IDN')
  await expect(page.locator('#tradeBody')).toContainText('tidak termasuk lignit')
  await page.fill('#tradeCut', '101')
  await expect(page.locator('#atRisk')).toContainText('bilangan bulat')
  await page.click('#close')
  await page.click('#language')
  await page.click('#connections')
  await page.selectOption('#tradeProduct', flows[0].id)
  await expect(page.locator('#tradeBody')).toContainText(flows[0].definition)
})

test('oil comparison, chart labels, scale ranges and zero output are fully localized', async ({
  page,
}) => {
  await page.goto('/explore/?lang=id#topic=oil&country=IDN&vs=MYS&measure=share')
  await page.waitForSelector('#reader .pair')
  expect(await page.locator('#reader svg.trend').getAttribute('aria-label')).toContain(
    'Barel per hari',
  )
  const gap = page.locator('[data-explain=gap]')
  await expect(gap).toContainText('Selisih pangsa dunia')
  await gap.click()
  await expect(page.locator('.proof .math')).toContainText('sebelum pembulatan')
  await page.click('#close')
  await page.click('#notes')
  await expect(page.locator('#content')).toContainText('Jelajahi data internasional EIA')
  await page.click('#close')
  await page.goto('/explore/?lang=id#topic=oil')
  await page.click('#stats [data-explain=volume]')
  await page.click('#drive')
  expect(await page.locator('#scenario').textContent()).not.toMatch(
    /\b(million|billion|litres|vehicles)\b/,
  )
  await page.click('#close')
  await page.selectOption('#filter', 'zero')
  await page.locator('#rows button').first().click()
  await page.click('#reader [data-explain=share]')
  expect(await page.locator('#content').textContent()).not.toMatch(
    /\b(none|since|unchanged|worldwide|barrels)\b/,
  )
})

test('quiz measurements, country observations and profile geography use reader language', async ({
  page,
}) => {
  await page.goto('/explore/?lang=id')
  await openSection(page, 'play')
  await page.click('#quiz')
  const feedback = page.locator('#feedback')
  const rounds = []
  for (let i = 0; i < 7; i++) {
    await page.locator('[data-answer]').first().click()
    rounds.push(await feedback.innerText())
    await page.click('#nextquiz')
  }
  const combined = rounds.join(' ')
  expect(combined).not.toMatch(/\b(people|tonnes|barrels|thousand|correct out of)\b/)
  for (const unit of ['jiwa', 'ton', 'barel/hari', 'ribu ton metrik'])
    expect(combined).toContain(unit)
  await page.click('#close')
  await page.goto('/explore/?lang=id#topic=population&country=USA')
  await page.click('#reader [data-why=value]')
  expect(await page.locator('#content .math').textContent()).toContain('jiwa. Data negara.')
  await page.click('#close')
  await page.click('#profile')
  expect(await page.locator('#neighbors').textContent()).toContain('Amerika Serikat · USA.')
  await page.click('#language')
  await expect(page.locator('#neighbors')).toContainText('United States · USA.')
})

test('daily discovery keeps compact units localized before and after toggling', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date('2026-02-04T00:00:00Z'))
  await page.goto('/explore/?lang=id')
  await openSection(page, 'learn')
  await page.waitForSelector('#daily')
  expect(await page.locator('#daily').innerText()).toMatch(/M\s+jiwa/)
  await page.click('#language')
  await expect(page.locator('#daily')).toContainText('people')
  await page.click('#language')
  await page.click('#daily')
  await page.click('#viewActions > summary')
  await page.click('#interval')
  await expect(page.locator('#interval-result')).toContainText('jiwa')
  await page.selectOption('#end', '2017')
  await page.selectOption('#begin', '2018')
  await expect(page.locator('#interval-result')).toHaveText(
    'Pilih periode akhir setelah periode awal.',
  )
})
