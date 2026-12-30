import type { Page } from '@playwright/test'
import type { AppState } from '../src/types'

// Before the page's own scripts run, and only once: a reload keeps what the
// page saved since.
export async function seedState(page: Page, state: object) {
  await page.addInitScript((s) => {
    if (!localStorage.getItem('ht-state')) localStorage.setItem('ht-state', JSON.stringify(s))
  }, state)
}

export const storedState = (page: Page): Promise<AppState> =>
  page.evaluate(() => JSON.parse(localStorage.getItem('ht-state') ?? '{}'))

// Fills up as the page throws or logs errors.
export function collectErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  return errors
}
