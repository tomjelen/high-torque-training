import { test, expect, type Page } from '@playwright/test'
import type { AppState } from '../src/types'

// The plan page: one running count of weeks (adaptation 1–4, build 1–8).
// Done opens a dialog with the checks; only "Yes" moves on. The plan never
// writes to the session log.

function next(page: Page) {
  return page.getByRole('region', { name: 'Next session' })
}

async function done(page: Page, times = 1) {
  for (let i = 0; i < times; i++) {
    await next(page).getByRole('button', { name: /^Done ✓/ }).click()
    await page.getByRole('dialog').getByRole('button', { name: /^Yes, / }).click()
  }
}

async function expectWeek(page: Page, text: string) {
  await expect(next(page).getByRole('heading', { level: 2, name: text })).toBeVisible()
}

async function restart(page: Page, which: 'adaptation' | 'build') {
  await page.getByRole('button', { name: 'Options ▾' }).click()
  await page.getByRole('button', { name: which === 'adaptation' ? 'Restart adaptation' : 'Restart build', exact: true }).click()
  await page.getByRole('button', { name: 'Yes, restart', exact: true }).click()
}

async function storedState(page: Page): Promise<AppState> {
  return page.evaluate(() => JSON.parse(localStorage.getItem('ht-state') ?? '{}'))
}

test.describe('The plan', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => localStorage.clear())
    await page.reload()
  })

  test('a first visit shows the intro and adaptation week 1', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'A free high-torque plan for Zwift' })).toBeVisible()
    await expectWeek(page, 'Adaptation · week 1 of 4')
    await expect(next(page).getByText('4×4 @ 60–65 rpm', { exact: true })).toBeVisible()
  })

  test('the header shows the next week only once the plan has started', async ({ page }) => {
    const status = page.getByRole('banner').getByRole('link', { name: /^Next:/ })
    await expect(status).toHaveCount(0)
    await done(page)
    await expect(status).toHaveText('Next: Adaptation week 2')
  })

  test('the table marks the cadence drop between adaptation weeks 2 and 3', async ({ page }) => {
    await expect(page.getByText('Same session, lower cadence: 50–60 rpm (was 60–65)')).toBeVisible()
  })

  test('the first ride asks one check, the second asks three', async ({ page }) => {
    await next(page).getByRole('button', { name: /^Done ✓/ }).click()
    await expect(page.getByRole('dialog')).toContainText('Were your knees fine, during and after?')
    await page.getByRole('dialog').getByRole('button', { name: 'Yes, fine — mark it done' }).click()
    await next(page).getByRole('button', { name: /^Done ✓/ }).click()
    await expect(page.getByRole('dialog')).toContainText('Before you move on — were all three fine?')
  })

  test('"Not quite" keeps the week', async ({ page }) => {
    await next(page).getByRole('button', { name: /^Done ✓/ }).click()
    await page.getByRole('button', { name: 'Not quite — ride it again next week' }).click()
    await expectWeek(page, 'Adaptation · week 1 of 4')
  })

  test('four weeks done → build week 1, Torque Endurance 3×8; the log stays empty', async ({ page }) => {
    await done(page, 4)
    await expectWeek(page, 'Build · week 1 of 8')
    await expect(next(page).getByText('Torque Endurance 3×8', { exact: true })).toBeVisible()
    expect((await storedState(page)).log).toEqual([])
  })

  test('back one week', async ({ page }) => {
    await done(page, 5)
    await expectWeek(page, 'Build · week 2 of 8')
    await next(page).getByRole('button', { name: /Back one week/ }).click()
    await expectWeek(page, 'Build · week 1 of 8')
  })

  test('restart the build and the adaptation', async ({ page }) => {
    await done(page, 6)
    await restart(page, 'build')
    await expectWeek(page, 'Build · week 1 of 8')
    await restart(page, 'adaptation')
    await expectWeek(page, 'Adaptation · week 1 of 4')
  })

  test('riders used to torque work can start at the build', async ({ page }) => {
    await page.getByRole('button', { name: 'Options ▾' }).click()
    await page.getByRole('button', { name: 'Start at the build', exact: true }).click()
    await page.getByRole('button', { name: 'Yes, start the build', exact: true }).click()
    await expectWeek(page, 'Build · week 1 of 8')
    expect(await storedState(page)).toMatchObject({ buildProgress: 4, skippedAdaptation: true })
    // The adaptation weeks read "skipped", not done, and there is no week to go back to.
    await expect(page.getByRole('heading', { name: 'The plan: the 8-week build' })).toBeVisible()
    await expect(page.getByRole('listitem').filter({ hasText: 'skipped' }).filter({ visible: true })).toHaveCount(4)
    await expect(next(page).getByRole('button', { name: /Back one week/ })).toHaveCount(0)
    await done(page, 8)
    await expect(page.getByText('Build ridden', { exact: true })).toBeVisible()
    await expect(page.getByText(/^8 weeks · /)).toBeVisible()
    await page.getByRole('button', { name: /Back one week/ }).click()
    await restart(page, 'adaptation')
    await expectWeek(page, 'Adaptation · week 1 of 4')
    expect((await storedState(page)).skippedAdaptation).toBe(false)
  })

  test('twelve weeks done → "Plan done" in view, no next session', async ({ page }) => {
    await done(page, 12)
    const finish = page.getByRole('heading', { name: 'Plan done ✓' })
    await expect(finish).toBeInViewport()
    await expect(next(page)).toHaveCount(0)
    expect((await storedState(page)).buildProgress).toBe(12)
    await page.getByRole('link', { name: 'Go to the library →' }).click()
    await expect(page).toHaveURL(/\/library$/)
  })
})
