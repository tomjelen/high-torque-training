import { appendFileSync, mkdirSync } from 'node:fs'
import { stripVTControlCharacters } from 'node:util'
import type { Reporter, TestCase, TestResult } from '@playwright/test/reporter'

// Appends every failed (or timed-out) test to playwright-report/failures.log,
// so an intermittent failure leaves a record that survives the next run.
// Passing runs write nothing. The trace and screenshot of the failure are in
// test-results/ until the next run (see playwright.config.ts).
const LOG_DIR = 'playwright-report'
const LOG = `${LOG_DIR}/failures.log`

export default class FailureLogReporter implements Reporter {
  onTestEnd(test: TestCase, result: TestResult) {
    if (result.status === 'passed' || result.status === 'skipped') return
    const error = stripVTControlCharacters(result.error?.message ?? '').split('\n').slice(0, 12).join('\n')
    mkdirSync(LOG_DIR, { recursive: true })
    appendFileSync(
      LOG,
      `${new Date().toISOString()} ${result.status.toUpperCase()} ${test.titlePath().filter(Boolean).join(' › ')}` +
        ` (${test.location.file.split('/').pop()}:${test.location.line}, retry ${result.retry})\n${error}\n\n`,
    )
  }
}
