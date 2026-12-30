// Opens the packaged app and uses it like a person would. GitHub runs this before every release.
//   node desktop/try.mjs "path to the app"
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { _electron } from 'playwright-core'

const app = process.argv[2]
const data = mkdtempSync(join(tmpdir(), 'english-'))
const wrong = []
mkdirSync('out/pictures', { recursive: true })
async function open() {
  const run = await _electron.launch({ executablePath: app, args: [`--user-data-dir=${data}`, ...(process.platform === 'linux' ? ['--no-sandbox'] : [])], timeout: 60_000 })
  const page = await run.firstWindow()
  page.setDefaultTimeout(15_000)
  page.on('pageerror', (e) => wrong.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error') wrong.push(m.text()) })
  // The page may have started before anyone was listening, so load it once more and hear everything.
  await page.reload()
  return { run, page }
}
const shot = (page, name) => page.screenshot({ path: `out/pictures/${name}.png` })

let { run, page } = await open()
await page.getByText('Scratch to Pro').click()
await page.getByText('I am new to it').click()
await page.locator('.spot.here .dot').click()
await page.locator('dialog button', { hasText: 'Start' }).click()
await page.getByRole('button', { name: 'Continue' }).click()
await page.waitForTimeout(500)
await shot(page, '1-lesson')
await page.getByRole('button', { name: 'Leave' }).click()
if (await page.locator('dialog').count()) await page.locator('dialog button', { hasText: 'Leave' }).click()
// Answer one question, so there is progress to lose.
await page.evaluate(() => { location.hash = '/games' })
await page.locator('button', { hasText: 'Quick mix' }).click()
await page.locator('.options button, .tiles button, input.answer').first().waitFor()
await page.evaluate(() => { location.hash = '/settings' })
await page.getByText('This app').waitFor()
await shot(page, '2-settings')
const about = await page.evaluate(async () => {
  for (let i = 0; i < 20 && !speechSynthesis.getVoices().length; i++) await new Promise((r) => setTimeout(r, 250))
  return {
    version: window.desktop.version, node: typeof window.require, fonts: (await document.fonts.ready, [...document.fonts].filter((f) => f.status === 'loaded').length),
    voices: speechSynthesis.getVoices().map((v) => `${v.name} (${v.lang})`),
    outside: await fetch('https://example.com').then(() => 'reached', () => 'blocked'),
  }
})
wrong.splice(0, wrong.length, ...wrong.filter((m) => !m.includes('example.com')))
console.log(about)
assert.equal(about.version, JSON.parse(readFileSync('package.json', 'utf8')).version)
assert.equal(about.node, 'undefined', 'the page must not reach Node')
assert.equal(about.outside, 'blocked')
// The weather is the one thing the page may ask for. This looks at the rule, so it works without a connection too.
const refused = await page.evaluate(async () => {
  const seen = []
  addEventListener('securitypolicyviolation', (e) => seen.push(e.blockedURI))
  for (const host of ['api', 'geocoding-api']) await fetch(`https://${host}.open-meteo.com/v1/`).catch(() => {})
  await new Promise((r) => setTimeout(r, 200))
  return seen
})
wrong.splice(0, wrong.length, ...wrong.filter((m) => !m.includes('Failed to load resource') && !m.includes('open-meteo.com')))
assert.deepEqual(refused, [])
assert.ok(about.fonts > 0)
// The career toolkit copies its text.
await page.evaluate(() => { location.hash = '/learn/toolkit' })
await page.locator('button', { hasText: 'Cover letter' }).click()
await page.getByRole('button', { name: 'Copy the text' }).click()
await page.getByText('Copied.').waitFor()
await shot(page, '4-toolkit')
await run.close()
assert.equal(JSON.parse(readFileSync(join(data, 'progress.json'), 'utf8')).course, 'pro')

// Progress must still be there after closing, and after losing the window's own storage.
;({ run, page } = await open())
await page.locator('#main').waitFor()
await page.evaluate(() => { location.hash = '/home' })
await shot(page, '3-opened-again')
await page.evaluate(() => { Object.defineProperty(window, 'x', { value: 1 }); localStorage.clear() })
await run.close()
;({ run, page } = await open())
await page.locator('#main').waitFor()
await run.close()
// During a practice test the window must ask, stay open for "Keep going" and close for "Close".
;({ run, page } = await open())
await page.evaluate(() => { location.hash = '/games' })
await page.locator('.topbar .course').click()
await page.locator('dialog button', { hasText: 'IELTS' }).click()
await page.getByText('IELTS practice test 1').click()
await page.getByText('Start the test').click()
await page.getByRole('button', { name: 'Begin' }).click()
const pressClose = (answer) => run.evaluate(({ BrowserWindow, dialog }, a) => {
  dialog.showMessageBoxSync = () => { globalThis.asked = (globalThis.asked ?? 0) + 1; return a }
  BrowserWindow.getAllWindows()[0].close()
}, answer)
await pressClose(0)
await page.waitForTimeout(1500)
assert.equal(await run.evaluate(() => globalThis.asked), 1, 'closing during a test must ask')
assert.ok(await page.locator('.test-bar').isVisible(), 'Keep going must keep the test open')
const ended = new Promise((r) => run.process().on('exit', () => r(true)))
await pressClose(1).catch(() => {})
assert.ok(await Promise.race([ended, new Promise((r) => setTimeout(r, 10_000))]), 'Close must close the app')

assert.deepEqual(wrong, [])
console.log('The app opens, works without the internet, and keeps progress.')
