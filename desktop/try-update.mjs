// Checks the thing that is hardest to repair later: that an installed copy can update itself.
// It builds this version and a pretend newer one, installs the first, serves the second from this computer,
// presses Restart now and looks at what is running afterwards. GitHub runs this before every release.
import assert from 'node:assert/strict'
import { execFileSync, execSync } from 'node:child_process'
import { chmodSync, cpSync, createReadStream, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { _electron } from 'playwright-core'

const windows = process.platform === 'win32'
const work = join(process.cwd(), 'out/update')
const info = JSON.parse(readFileSync('package.json', 'utf8'))
const file = windows ? 'Your-English-Is-Good-Setup.exe' : 'Your-English-Is-Good.AppImage'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const NEW = '99.0.0'
rmSync(work, { recursive: true, force: true })
mkdirSync(join(work, 'feed'), { recursive: true })

const server = createServer((q, a) => {
  const path = join(work, 'feed', new URL(q.url, 'http://x').pathname)
  if (!existsSync(path) || !statSync(path).isFile()) { a.writeHead(404).end(); return }
  a.writeHead(200, { 'Content-Length': statSync(path).size })
  createReadStream(path).pipe(a)
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const url = `http://127.0.0.1:${server.address().port}`
function build(version, to) {
  const config = { ...info.build, directories: { ...info.build.directories, output: join(work, to) }, publish: { provider: 'generic', url }, extraMetadata: { version } }
  writeFileSync(join(work, 'config.json'), JSON.stringify(config))
  execSync(`npx electron-builder ${windows ? '--win' : '--linux'} --publish never --config "${join(work, 'config.json')}"`, { stdio: 'inherit' })
}
build(info.version, 'old')
build(NEW, 'new')
for (const f of [file, `${file}.blockmap`, windows ? 'latest.yml' : 'latest-linux.yml']) if (existsSync(join(work, 'new', f))) cpSync(join(work, 'new', f), join(work, 'feed', f))

let app = join(work, file)
if (windows) {
  execFileSync(join(work, 'old', file), ['/S'])
  const places = [info.name, info.build.productName].map((d) => join(process.env.LOCALAPPDATA, 'Programs', d, `${info.build.productName}.exe`))
  for (let i = 0; i < 60 && !places.some(existsSync); i++) await wait(1000)
  app = places.find(existsSync)
  assert.ok(app, 'the installer did not install the app')
  await wait(3000)
} else { cpSync(join(work, 'old', file), app); chmodSync(app, 0o755) }

const data = mkdtempSync(join(tmpdir(), 'english-'))
const close = () => { try { execSync(windows ? `taskkill /F /T /IM "${info.build.productName}.exe"` : 'pkill -x your-english-is', { stdio: 'ignore' }) } catch { /* nothing was open */ } }
async function open() {
  const run = await _electron.launch({ executablePath: app, args: [`--user-data-dir=${data}`, ...(windows ? [] : ['--no-sandbox'])], env: { ...process.env, APPIMAGE_EXTRACT_AND_RUN: '1', ELECTRON_DISABLE_SANDBOX: '1' }, timeout: 120_000 })
  run.process().stderr.on('data', (d) => { if (String(d).includes('Update')) console.log(String(d).trim()) })
  const page = await run.firstWindow()
  page.setDefaultTimeout(30_000)
  return { run, page, version: await page.evaluate(() => window.desktop.version) }
}
close()
let now = await open()
assert.equal(now.version, info.version)
await now.page.getByText('IELTS').first().click()
await now.page.locator('.update').waitFor({ timeout: 180_000 })
console.log('The app says:', await now.page.locator('.update p').innerText())
mkdirSync('out/pictures', { recursive: true })
await now.page.screenshot({ path: 'out/pictures/4-update.png' })
await wait(500)
// The new copy can hold on to the old one's output, so wait for the program itself to end.
const closed = new Promise((r) => now.run.process().on('exit', r))
await now.page.locator('.update .primary').click().catch(() => {})
await Promise.race([closed, wait(60_000)])
// The new version is put in place and opens by itself.
let seen = false
for (let i = 0; i < 60 && !seen; i++) {
  await wait(2000)
  try { seen = execSync(windows ? `tasklist /FI "IMAGENAME eq ${info.build.productName}.exe"` : 'pgrep -x your-english-is').toString().includes(windows ? '.exe' : '\n') } catch { /* not yet */ }
}
assert.ok(seen, 'the app did not open again')
await wait(4000)
close()
await wait(3000)
now = await open()
assert.equal(now.version, NEW)
assert.equal(await now.page.evaluate(() => JSON.parse(localStorage.getItem('your-english-is-good')).course), 'ielts')
await now.run.close()
close()
server.close()
console.log(`Updated from ${info.version} to ${NEW} by itself, and the progress is still there.`)
process.exit(0)
