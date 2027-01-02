import { expect, type Page } from '@playwright/test'

// Exercise the real paths, including keyboard activation.
export async function openSection(
  page: Page,
  destination: 'learn' | 'play' | 'my-world',
  keyboard = false,
) {
  const tab = destination === 'my-world' ? 'you' : 'browse'
  const steps = [`#stream-${tab}`]
  if (destination === 'play') steps.push('#stream a[href="#practice"]')
  steps.push(`#stream a[href="#${destination}"]`)
  for (const selector of steps) {
    const link = page.locator(selector)
    if (keyboard) await link.press('Enter')
    else await link.click()
  }
  await expect(page.locator('#hub')).toBeVisible()
  await expect(page.locator(`#stream-${tab}`)).toHaveAttribute('aria-current', 'page')
}
