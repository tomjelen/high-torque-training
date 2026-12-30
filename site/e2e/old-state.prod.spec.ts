import { test, expect } from '@playwright/test'
import { collectErrors, seedState } from './helpers'

// Runs against the production build (prerendered HTML + hydration), not dev.
// Old saved state with retired ids must load without errors.

test('old saved state loads on the production build', async ({ page }) => {
  const errors = collectErrors(page)
  await seedState(page, {
    adaptation: { w1: '2026-01-01T00:00:00Z' },
    adaptationCheckInConfirmed: true,
    panels: {},
    log: [{ id: 'x', workoutId: 't2-staple', timestamp: '2026-01-02T00:00:00Z' }],
  })

  await page.goto('/')
  await expect(page.getByRole('region', { name: 'Next session' }).getByRole('heading', { level: 2, name: 'Adaptation · week 1 of 4' })).toBeVisible()

  await page.goto('/library')
  await expect(page.getByRole('region', { name: 'Session tracker log' })).toContainText('t2-staple')
  expect(errors).toEqual([])
})
