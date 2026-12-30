import { test, expect } from '@playwright/test'

// Runs against the production build: the pop-up is not in the prerendered
// HTML, so opening a link must not disturb hydration or the saved progress.

test('import link on the built site: no console errors, saved progress kept until Import', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const here = {
    buildProgress: 4,
    skippedAdaptation: false,
    log: [{ id: 'a', workoutId: 'te-3x8', timestamp: '2026-12-23' }],
    workoutsDownloadedDate: '2026-12-15',
  }
  await page.addInitScript((s) => {
    if (!localStorage.getItem('ht-state')) localStorage.setItem('ht-state', JSON.stringify(s))
  }, here)
  const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('ht-state') ?? '{}'))

  await page.goto('/library#import=v1&p=6&log=torquemax~g27.te-3x8~g22&end=1')
  const dialog = page.getByRole('dialog', { name: 'Import to this device?' })
  await expect(dialog).toBeVisible()
  expect(await stored()).toEqual(here)

  await dialog.getByRole('button', { name: 'Import' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(await stored()).toMatchObject({ buildProgress: 6, log: [{ id: 'a' }, { workoutId: 'torquemax', timestamp: '2026-12-28' }] })

  await page.getByRole('button', { name: 'Import / export' }).click()
  await expect(page.getByRole('img', { name: 'QR code of the link' })).toBeVisible()
  expect(errors).toEqual([])
})
