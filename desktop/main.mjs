import { app, BrowserWindow, dialog, ipcMain, Menu, net, protocol, screen, session, shell } from 'electron'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join, normalize, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { startUpdates } from './updates.mjs'

// The app is the same page as the browser version, read from this folder and shown in its own window.
const PAGES = join(import.meta.dirname, '../dist')
const HOME = 'app://english/'
const REPO = 'https://github.com/AnimeshHembram/yourenglishisgood'
const inData = (name) => join(app.getPath('userData'), name)

// A fixed address of its own keeps the saved progress in one place, whatever version is installed.
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }])
if (process.platform === 'linux') app.commandLine.appendSwitch('enable-speech-dispatcher')
// The app updates as a whole, so Chromium has no reason to fetch parts of itself.
app.commandLine.appendSwitch('disable-component-update')
app.setAppUserModelId('dev.animeshhembram.yourenglishisgood')

/** Replace a file in one step, so losing power halfway cannot leave half a file. */
function writeSafely(path, text) {
  try { writeFileSync(`${path}.new`, text); renameSync(`${path}.new`, path) } catch (e) { console.error('Could not write', path, e.message) }
}
const read = (path) => { try { return readFileSync(path, 'utf8') } catch { return null } }

function servePages() {
  // Only this app's own code may run, and the weather service is the only place on the internet it may ask.
  // Files made on Windows end their lines differently, and Chromium evens that out before it checks a script.
  const inline = [...readFileSync(join(PAGES, 'index.html'), 'utf8').replace(/\r\n?/g, '\n').matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`)
  const rules = `default-src 'self'; script-src 'self' ${inline.join(' ')}; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; media-src blob:; connect-src 'self' https://api.open-meteo.com https://geocoding-api.open-meteo.com; object-src 'none'; base-uri 'none'; form-action 'none'`
  protocol.handle('app', async (request) => {
    const url = new URL(request.url)
    const path = normalize(join(PAGES, url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname)))
    if (url.host !== 'english' || !path.startsWith(PAGES + sep) || !existsSync(path)) return new Response('Not found', { status: 404 })
    const file = await net.fetch(pathToFileURL(path).href)
    const headers = new Headers(file.headers)
    headers.set('Content-Security-Policy', rules)
    return new Response(file.body, { headers })
  })
}

let win
function openWindow() {
  let last = {}
  try { last = JSON.parse(read(inData('window.json')) ?? '{}') } catch { /* start with the usual size */ }
  // A position from a screen that is no longer connected would open the window out of sight.
  const seen = Number.isInteger(last.x) && screen.getAllDisplays().some(({ workArea: a }) => last.x < a.x + a.width - 100 && last.x + last.width > a.x + 100 && last.y >= a.y - 10 && last.y < a.y + a.height - 100)
  win = new BrowserWindow({
    width: last.width ?? 1200, height: last.height ?? 800, ...(seen && { x: last.x, y: last.y }),
    minWidth: 420, minHeight: 560, show: false, backgroundColor: '#dcdcd6', autoHideMenuBar: true,
    webPreferences: { preload: join(import.meta.dirname, 'preload.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false },
  })
  if (last.maximized) win.maximize()
  win.once('ready-to-show', () => win.show())
  win.on('close', () => writeSafely(inData('window.json'), JSON.stringify({ ...win.getNormalBounds(), maximized: win.isMaximized() })))
  // A practice test asks before it is closed. A browser shows that question itself, but here the window would just stay open.
  let shuttingDown = false
  win.on('query-session-end', () => { shuttingDown = true })
  win.webContents.on('will-prevent-unload', (e) => {
    const close = shuttingDown || dialog.showMessageBoxSync(win, {
      type: 'question', title: 'Your English Is Good', message: 'Close the app and leave the test?',
      detail: 'Your answers so far will not be marked. Anything you wrote is kept for next time.',
      buttons: ['Keep going', 'Close'], defaultId: 0, cancelId: 0, noLink: true,
    }) === 1
    // Here, preventDefault means: do not let the page stop the window from closing.
    if (close) e.preventDefault()
  })
  // Links to other sites open in the person's own browser, never inside the app.
  win.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://')) void shell.openExternal(url); return { action: 'deny' } })
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(HOME)) e.preventDefault() })
  void win.loadURL(HOME)
}

// A second click on the icon brings the open window forward.
if (!app.requestSingleInstanceLock()) app.quit()
else {
  app.on('second-instance', () => { if (!win) return; if (win.isMinimized()) win.restore(); win.focus() })
  app.on('window-all-closed', () => app.quit())
  void app.whenReady().then(() => {
    servePages()
    // Otherwise Chromium downloads dictionaries that nothing here uses.
    session.defaultSession.setSpellCheckerEnabled(false)
    // The microphone, for recording yourself, lasting storage, and copying text out. Nothing else is ever allowed, reading the clipboard included.
    const allowed = (wc, name, details) => wc?.getURL().startsWith(HOME) && (name === 'persistent-storage' || name === 'clipboard-sanitized-write' || (name === 'media' && !(details.mediaTypes ?? [details.mediaType]).includes('video')))
    session.defaultSession.setPermissionRequestHandler((wc, name, done, details) => done(!!allowed(wc, name, details)))
    session.defaultSession.setPermissionCheckHandler((wc, name, _, details) => !!allowed(wc, name, details))

    const ours = (e) => e.senderFrame?.url.startsWith(HOME)
    // Answered at once, so the last answer before closing the window is written too.
    ipcMain.on('keep', (e, text) => { if (ours(e) && typeof text === 'string') writeSafely(inData('progress.json'), text); e.returnValue = null })
    ipcMain.on('kept', (e) => { e.returnValue = ours(e) ? read(inData('progress.json')) : null })
    ipcMain.on('version', (e) => { e.returnValue = app.getVersion() })
    ipcMain.on('add-voice', (e) => { if (ours(e) && process.platform === 'win32') void shell.openExternal('ms-settings:speech') })

    const updates = startUpdates((state) => win?.webContents.send('update', state))
    ipcMain.on('update-watch', (e) => { if (ours(e)) e.sender.send('update', updates.state()) })
    ipcMain.on('update-check', (e) => { if (ours(e)) updates.check() })
    ipcMain.on('update-install', (e) => { if (ours(e)) updates.install() })

    // Hidden until Alt is pressed. It also gives the usual zoom and copy keys.
    Menu.setApplicationMenu(Menu.buildFromTemplate([
      { role: 'editMenu' },
      { label: 'View', submenu: [{ role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' }, { type: 'separator' }, { role: 'togglefullscreen' }] },
      { label: 'Help', submenu: [{ label: 'Check for updates', click: () => { updates.check(); void win.webContents.executeJavaScript("location.hash = '/settings'") } }, { label: 'All versions', click: () => void shell.openExternal(`${REPO}/releases`) }] },
    ]))
    openWindow()
  })
}
