import { expect, type Page } from '@playwright/test'

// Exercise the real two-step paths, including keyboard activation.
export async function openSection(
  page: Page,
  destination: 'learn' | 'play' | 'my-world',
  keyboard = false,
) {
  const tab = destination === 'my-world' ? 'you' : 'browse'
  for (const selector of [`#stream-${tab}`, `#stream a[href="#${destination}"]`]) {
    const link = page.locator(selector)
    if (keyboard) await link.press('Enter')
    else await link.click()
  }
  await expect(page.locator('#hub')).toBeVisible()
  await expect(page.locator(`#stream-${tab}`)).toHaveAttribute('aria-current', 'page')
}
