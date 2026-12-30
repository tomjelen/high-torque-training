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

  for (const { path, title } of [
    { path: '/', title: 'High Torque Training — Free Training Plan for Zwift' },
    { path: '/library', title: 'High Torque Training — Workout Library and Log' },
  ])
    test(`the title of ${path} says it is an export, and when, until OK`, async ({ page }) => {
      await page.clock.setFixedTime(new Date(2026, 11, 30, 14, 2))
      await open(page, path, saved({ buildProgress: 6 }))
      await expect(page).toHaveTitle(title)
      await exportButton(page).click()
      await expect(page).toHaveTitle('High Torque Training — Export — 30 Dec 2026, 14:02')
      await exportDialog(page).getByRole('button', { name: 'OK' }).click()
      await expect(page).toHaveTitle(title)
    })

  test('Back while the pop-up is open: the page you land on has its own title', async ({ page, baseURL }) => {
    await open(page, '/', saved({ buildProgress: 6 }))
    await page.getByRole('banner').getByRole('link', { name: 'Library' }).click()
    await exportButton(page).click()
    await expect(page).toHaveTitle(/Export/)
    await page.goBack()
    await expect(page).toHaveURL(baseURL + '/')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.getByRole('region', { name: 'Next session' })).toBeVisible()
    await expect(page).toHaveTitle('High Torque Training — Free Training Plan for Zwift')
  })

  test('Copy link copies the address', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await open(page, '/', saved({ buildProgress: 6, log: RIDES }))
    await exportButton(page).click()
    await exportDialog(page).getByRole('button', { name: 'Copy link' }).click()
    await expect(exportDialog(page).getByRole('button', { name: 'Copied ✓' })).toBeVisible()
    await expect(exportDialog(page).getByRole('status')).toHaveText('Link copied')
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

test.describe('Import', () => {
  const importDialog = (page: Page) => page.getByRole('dialog', { name: 'Import to this device?' })
  const nothingDialog = (page: Page) => page.getByRole('dialog', { name: 'Nothing to import' })
  // Here: build week 1, one ride. In the link: build week 3, that ride and two more.
  const HERE = saved({ buildProgress: 4, log: [{ id: 'a', workoutId: 'te-3x8', timestamp: '2026-12-23' }] })
  const MORE = '#import=v1&p=6&log=torquemax~g27.te-4x8~g25.te-3x8~g22&end=1'

  test('import adds rides and moves the plan forward', async ({ page, baseURL }) => {
    await open(page, '/' + MORE, HERE)
    const dialog = importDialog(page)
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('checkbox', { name: 'Plan: build week 1 → build week 3' })).toBeChecked()
    await expect(dialog.getByText('2 rides to add:')).toBeVisible()
    await expect(dialog.getByRole('listitem')).toHaveText([/Dec 28.*TorqueMax/, /Dec 26.*Torque Endurance 4×8/])

    // Nothing has changed yet, and the address still has the link.
    expect(await stored(page)).toEqual(HERE)
    expect(page.url()).toBe(baseURL + '/' + MORE)

    await dialog.getByRole('button', { name: 'Import' }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page).toHaveURL(baseURL + '/')
    await expect(page.getByRole('banner')).toContainText('Build week 3')
    const after = await stored(page)
    expect(after.buildProgress).toBe(6)
    expect(after.log.map((e) => `${e.workoutId} ${e.timestamp}`)).toEqual([
      'te-3x8 2026-12-23',
      'te-4x8 2026-12-26',
      'torquemax 2026-12-28',
    ])
    expect(after.workoutsDownloadedDate).toBe(HERE.workoutsDownloadedDate)
  })

  test('unticking the plan imports only the rides', async ({ page }) => {
    await open(page, '/' + MORE, HERE)
    await importDialog(page).getByRole('checkbox').uncheck()
    await importDialog(page).getByRole('button', { name: 'Import' }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    const after = await stored(page)
    expect(after.buildProgress).toBe(4)
    expect(after.log).toHaveLength(3)
  })

  test('no plan line when this device is ahead', async ({ page }) => {
    await open(page, '/' + MORE, { ...HERE, buildProgress: 7 })
    await expect(importDialog(page).getByText('2 rides to add:')).toBeVisible()
    await expect(importDialog(page).getByRole('checkbox')).toHaveCount(0)
    await expect(importDialog(page).getByText(/Plan:/)).toHaveCount(0)
  })

  for (const how of ['Cancel', 'Escape'])
    test(`${how} changes nothing and cleans the address`, async ({ page, baseURL }) => {
      await open(page, '/' + MORE, HERE)
      await expect(importDialog(page)).toBeVisible()
      if (how === 'Escape') await page.keyboard.press('Escape')
      else await importDialog(page).getByRole('button', { name: 'Cancel' }).click()
      await expect(page.getByRole('dialog')).toHaveCount(0)
      await expect(page).toHaveURL(baseURL + '/')
      expect(await stored(page)).toEqual(HERE)
    })

  test('Import is disabled when the plan is unticked and there are no rides', async ({ page }) => {
    await open(page, '/#import=v1&p=6&end=1', HERE)
    const button = importDialog(page).getByRole('button', { name: 'Import' })
    await expect(button).toBeEnabled()
    await importDialog(page).getByRole('checkbox').uncheck()
    await expect(button).toBeDisabled()
    await expect(importDialog(page).getByText(/to add:/)).toHaveCount(0)
  })

  test('reload after export: nothing to import, address kept until OK', async ({ page, baseURL }) => {
    const before = saved({ buildProgress: 6, log: RIDES })
    await open(page, '/library', before)
    await exportButton(page).click()
    await expect(exportDialog(page)).toBeVisible()
    await page.reload()
    await expect(nothingDialog(page).getByText('Everything in this link is already on this device.')).toBeVisible()
    expect(page.url()).toBe(baseURL + '/library' + LINK)
    await nothingDialog(page).getByRole('button', { name: 'OK' }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page).toHaveURL(baseURL + '/library')
    expect(await stored(page)).toEqual(before)
  })

  test('the link this page exported still imports later, after a ride was deleted here', async ({ page }) => {
    await open(page, '/library', saved({ buildProgress: 6, log: RIDES }))
    await exportButton(page).click()
    await exportDialog(page).getByRole('button', { name: 'OK' }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await page.getByRole('button', { name: 'Delete entry' }).first().click()
    await page.getByRole('button', { name: 'Confirm delete' }).click()
    await page.evaluate((hash) => { location.hash = hash }, LINK)
    await expect(importDialog(page).getByText('1 ride to add:')).toBeVisible()
  })

  test('broken link: message, nothing changes', async ({ page, baseURL }) => {
    await open(page, '/#import=v1&p=6&log=te-3x8~g2', HERE)
    const dialog = page.getByRole('dialog', { name: "This link doesn't work" })
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: 'OK' }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page).toHaveURL(baseURL + '/')
    expect(await stored(page)).toEqual(HERE)
  })

  test('unknown workouts: says how many rides were skipped', async ({ page }) => {
    await open(page, '/#import=v1&p=6&log=nope~g27.te-4x8~g25&end=1', HERE)
    await expect(importDialog(page).getByText('1 ride was skipped: its workout is no longer on this site.')).toBeVisible()
    await expect(importDialog(page).getByRole('listitem')).toHaveCount(1)
    await page.evaluate(() => { location.hash = '#import=v1&p=0&log=nope~g27.gone~g25&end=1' })
    await expect(
      nothingDialog(page).getByText('2 rides were skipped: their workouts are no longer on this site.'),
    ).toBeVisible()
  })

  test('a second link pasted while the pop-up is open replaces it', async ({ page }) => {
    await open(page, '/' + MORE, HERE)
    await importDialog(page).getByRole('checkbox').uncheck()
    await page.evaluate(() => { location.hash = '#import=v1&p=8&log=sit-2~g27&end=1' })
    await expect(importDialog(page).getByRole('checkbox', { name: 'Plan: build week 1 → build week 5' })).toBeChecked()
    await expect(importDialog(page).getByRole('listitem')).toHaveCount(1)
    await expect(page.getByRole('dialog')).toHaveCount(1)
  })

  test('works on /library', async ({ page, baseURL }) => {
    await open(page, '/library' + MORE, HERE)
    await importDialog(page).getByRole('button', { name: 'Import' }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page).toHaveURL(baseURL + '/library')
    await expect(page.getByRole('region', { name: 'Session tracker log' }).getByRole('listitem')).toHaveCount(3)
  })

  test('40 rides on a phone: the list scrolls, the buttons stay on screen', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 700 })
    const day = (i: number) => (20451 + i * 2).toString(36)
    const log = Array.from({ length: 40 }, (_, i) => `threshold-5x5~${day(i)}`).join('.')
    await open(page, `/library#import=v1&p=6&log=${log}&end=1`, HERE)
    await expect(importDialog(page).getByRole('listitem')).toHaveCount(40)
    await expect(importDialog(page).getByRole('button', { name: 'Import' })).toBeInViewport({ ratio: 1 })
    await expect(importDialog(page).getByRole('button', { name: 'Cancel' })).toBeInViewport({ ratio: 1 })
  })
})

for (const width of [390, 1280])
  test(`the "?" note points to Import / export and fits the screen at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 })
    await open(page, '/library', saved({}))
    await page.getByRole('button', { name: 'Privacy info' }).click()
    const note = page.getByText('Click Import / export to carry your progress across')
    await expect(note).toBeVisible()
    const box = (await note.boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(width)
  })

test.describe('Another tab of the site', () => {
  const HERE = saved({ buildProgress: 4, log: [{ id: 'a', workoutId: 'te-3x8', timestamp: '2026-12-23' }] })

  test('one that was already open does not undo an import', async ({ page, context }) => {
    await open(page, '/library', HERE)
    const other = await context.newPage()
    await other.goto('/library#import=v1&p=6&log=torquemax~g27&end=1')
    await other.getByRole('button', { name: 'Import', exact: true }).click()
    await expect(other.getByRole('dialog')).toHaveCount(0)
    await other.close()

    await expect(page.getByRole('banner')).toContainText('Build week 3')
    await page.getByRole('button', { name: '✓ Log ride' }).first().click()
    await page.getByRole('button', { name: 'Log', exact: true }).click()
    await expect.poll(async () => (await stored(page)).log.length).toBe(3)
    expect((await stored(page)).buildProgress).toBe(6)
  })

  test('one in the background only reads what another tab saved, never writes it back', async ({ page, context }) => {
    await open(page, '/library', HERE)
    await expect(page.getByRole('banner')).toContainText('Build week 1')
    await page.evaluate(() => {
      const w = window as unknown as { writes: number }
      w.writes = 0
      const setItem = Storage.prototype.setItem
      Storage.prototype.setItem = function (...args) {
        w.writes++
        return setItem.apply(this, args)
      }
    })
    const other = await context.newPage()
    await other.goto('/library#import=v1&p=6&end=1')
    await other.getByRole('button', { name: 'Import', exact: true }).click()
    await expect(page.getByRole('banner')).toContainText('Build week 3')
    expect(await page.evaluate(() => (window as unknown as { writes: number }).writes)).toBe(0)
  })

  test('going Back to a page the browser kept in memory shows the saved progress', async ({ page }) => {
    await open(page, '/library', HERE)
    await expect(page.getByRole('banner')).toContainText('Build week 1')
    // Chromium has no back/forward cache under test, so this plays its part:
    // the saved state changed while the page was away, then it is shown again.
    await page.evaluate((s) => {
      localStorage.setItem('ht-state', JSON.stringify(s))
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))
    }, { ...HERE, buildProgress: 6 })
    await expect(page.getByRole('banner')).toContainText('Build week 3')
    expect((await stored(page)).buildProgress).toBe(6)
  })
})
