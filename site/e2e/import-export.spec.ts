import { test, expect, type Page } from '@playwright/test'
import type { AppState } from '../src/types'

// Export puts a link with the progress in the page's address and leaves it
// there until OK; opening such a link asks before it changes anything.

const RIDES: AppState['log'] = [
  { id: 'a', workoutId: 'te-3x8', timestamp: '2026-12-23' },
  { id: 'b', workoutId: 'torquemax', timestamp: '2026-12-28' },
]
const LINK = '#import=v1&p=6&log=torquemax~g27.te-3x8~g22&end=1'

function saved(over: Partial<AppState>): AppState {
  return { buildProgress: 0, skippedAdaptation: false, log: [], workoutsDownloadedDate: '2026-12-15', ...over }
}

// Seeds once, so a reload keeps what the page saved since.
async function open(page: Page, path: string, state: AppState) {
  await page.addInitScript((s) => {
    if (!localStorage.getItem('ht-state')) localStorage.setItem('ht-state', JSON.stringify(s))
  }, state)
  await page.goto(path)
}

const stored = (page: Page): Promise<AppState> => page.evaluate(() => JSON.parse(localStorage.getItem('ht-state') ?? '{}'))
const exportButton = (page: Page) => page.getByRole('button', { name: 'Import / export' })
const exportDialog = (page: Page) => page.getByRole('dialog', { name: 'Export to another device' })

const rides = (count: number): AppState['log'] =>
  Array.from({ length: count }, (_, i) => ({
    id: `r${i}`,
    workoutId: 'threshold-5x5',
    timestamp: new Date(Date.UTC(2026, 0, 1 + i * 2)).toISOString().slice(0, 10),
  }))

test.describe('Export', () => {
  for (const path of ['/', '/library'])
    test(`export from ${path}`, async ({ page, baseURL }) => {
      const before = saved({ buildProgress: 6, log: RIDES })
      await open(page, path, before)
      await exportButton(page).click()

      const dialog = exportDialog(page)
      await expect(dialog).toBeVisible()
      expect(page.url()).toBe(baseURL + path + LINK)
      await expect(dialog.getByRole('textbox')).toHaveValue(page.url())
      await expect(dialog.getByRole('img', { name: 'QR code of the link' })).toBeVisible()

      await dialog.getByRole('button', { name: 'OK' }).click()
      await expect(page.getByRole('dialog')).toHaveCount(0)
      await expect(page).toHaveURL(baseURL + path)
      await expect(exportButton(page)).toBeFocused()
      expect(await stored(page)).toEqual(before)
    })

  test('Escape closes it and restores the address', async ({ page, baseURL }) => {
    await open(page, '/', saved({ buildProgress: 6 }))
    await exportButton(page).click()
    await expect(exportDialog(page)).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page).toHaveURL(baseURL + '/')
  })

  test('a second export after a new ride has the new progress', async ({ page, baseURL }) => {
    await open(page, '/library', saved({ buildProgress: 6 }))
    await exportButton(page).click()
    await exportDialog(page).getByRole('button', { name: 'OK' }).click()
    await page.getByRole('button', { name: '✓ Log ride' }).first().click()
    await page.getByLabel('Date ridden').fill('2026-04-28')
    await page.getByRole('button', { name: 'Log', exact: true }).click()
    await exportButton(page).click()
    await expect(exportDialog(page)).toBeVisible()
    expect(page.url()).toMatch(new RegExp(`^${baseURL}/library#import=v1&p=6&log=[a-z0-9-]+~[0-9a-z]+&end=1$`))
  })

  test('Copy link copies the address', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await open(page, '/', saved({ buildProgress: 6, log: RIDES }))
    await exportButton(page).click()
    await exportDialog(page).getByRole('button', { name: 'Copy link' }).click()
    await expect(exportDialog(page).getByRole('button', { name: 'Copied ✓' })).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(page.url())
  })

  test('Copy link selects the link when the clipboard refuses', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', { value: undefined })
    })
    await open(page, '/', saved({ buildProgress: 6 }))
    await exportButton(page).click()
    await exportDialog(page).getByRole('button', { name: 'Copy link' }).click()
    await expect
      .poll(() =>
        page.evaluate(() => {
          const box = document.querySelector<HTMLInputElement>('dialog input')!
          return box.value.slice(box.selectionStart!, box.selectionEnd!)
        }),
      )
      .toBe(page.url())
    await expect(exportDialog(page).getByRole('button', { name: 'Copied ✓' })).toHaveCount(0)
  })

  for (const { count, note } of [{ count: 41, note: 1 }, { count: 40, note: 0 }])
    test(`${count} rides: ${note ? 'says' : 'does not say'} that only the latest 40 are included`, async ({ page }) => {
      await open(page, '/library', saved({ log: rides(count) }))
      await exportButton(page).click()
      await expect(exportDialog(page)).toBeVisible()
      await expect(exportDialog(page).getByText('Only your latest 40 rides are included.')).toHaveCount(note)
    })

  test('fits a phone: no sideways scrolling, OK reachable', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 700 })
    await open(page, '/library', saved({ buildProgress: 6, log: rides(41) }))
    const sideways = () =>
      page.evaluate(() =>
        [document.documentElement, document.querySelector('dialog')]
          .filter((e) => e !== null)
          .some((e) => e.scrollWidth > e.clientWidth),
      )
    expect(await sideways()).toBe(false)
    await exportButton(page).click()
    await expect(exportDialog(page).getByRole('img')).toBeVisible()
    expect(await sideways()).toBe(false)
    const ok = exportDialog(page).getByRole('button', { name: 'OK' })
    await ok.scrollIntoViewIfNeeded()
    await expect(ok).toBeInViewport({ ratio: 1 })
  })
})
