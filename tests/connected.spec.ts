import { test, expect } from '@playwright/test'
test('new indicators are searchable in Indonesian and sparse series stay unranked', async ({
  page,
}) => {
  await page.goto('/explore/?lang=id#topic=internet-use&country=IDN&year=2024')
  await expect(page.locator('h1')).toContainText('Penggunaan internet', { timeout: 2400 })
  await page.click('#topics')
  await page.fill('#query', 'Hasil panen')
  await page.click('#content [data-topic=cereal-yield]')
  await expect(page.locator('#reader')).toContainText('kg/ha')
  await page.goto('/explore/?lang=en#topic=gini&country=IDN&year=2025')
  await expect(page.locator('h1')).toContainText('inequality')
  await expect(page.locator('[data-why=rank],#compare')).toHaveCount(0)
})
test('historical office dates, sources and territory gaps are explicit', async ({ page }) => {
  await page.goto('/explore/#country=IDN&profile=1')
  await expect(page.locator('#background')).toContainText('Historical snapshot', { timeout: 2400 })
  await expect(page.locator('#milestones li')).toHaveCount(8)
  await expect(page.locator('#appointments')).toContainText('not a current officeholder list')
  await expect(page.locator('#appointments')).toContainText('2024-10-20')
  await page.click('#language')
  await expect(page.locator('#milestones')).toContainText('kemerdekaan')
  await page.goto('/explore/?lang=en#country=ATA&profile=1')
  await expect(page.locator('#milestones')).toContainText('Antarctic Treaty')
  await expect(page.locator('#appointments')).toHaveCount(0)
})
