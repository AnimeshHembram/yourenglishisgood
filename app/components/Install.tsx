import { useState } from 'react'
import { install, useInstall, type InstallWay } from '../core/pwa'
import { useStore } from '../core/store'
import { Icon } from './Icon'
import { Sheet } from './Sheet'

const LATER = 'your-english-is-good:install-later'
const DAYS = 14 * 86_400_000
const waiting = () => { try { return Date.now() - Number(localStorage.getItem(LATER) ?? 0) < DAYS } catch { return false } }

/** Offers to put the app on the phone's home screen. Gone once it is there. */
export function InstallCard({ dismiss }: { dismiss?: boolean }) {
  const way = useInstall()
  const [steps, setSteps] = useState(false)
  const [later, setLater] = useState(() => !!dismiss && waiting())
  if (!way || later) return null
  return (
    <section className="install">
      <Icon name="phone" />
      <div><h2>Put this app on your phone</h2><p>It opens from your home screen and works without the internet.</p></div>
      <div className="row start">
        <button className="primary" onClick={() => (way === 'prompt' ? void install() : setSteps(true))}>{way === 'prompt' ? 'Install' : 'Show me how'}</button>
        {dismiss && <button onClick={() => { setLater(true); try { localStorage.setItem(LATER, String(Date.now())) } catch { /* it asks again next time */ } }}>Not now</button>}
      </div>
      {steps && <Steps way={way} onClose={() => setSteps(false)} />}
    </section>
  )
}
function Steps({ way, onClose }: { way: InstallWay; onClose: () => void }) {
  const begun = useStore().points > 0
  return (
    <Sheet title={way === 'elsewhere' ? 'Open it in your browser first' : 'Add it to your home screen'} onClose={onClose}>
      <ol className="steps">
        {way === 'iphone' ? <>
          <li>Tap the <b>Share</b> button <Icon name="share" /> in your browser. If you don't see it, tap <b>•••</b> first.</li>
          <li>Scroll down and tap <b>Add to Home Screen</b>.</li>
          <li>Tap <b>Add</b>, then open the app from its new icon.</li>
        </> : way === 'menu' ? <>
          <li>Open the browser menu. In Chrome it is <b>⋮</b> at the top right.</li>
          <li>Tap <b>Install app</b> or <b>Add to home screen</b>.</li>
          <li>Open the app from its new icon.</li>
        </> : <>
          <li>Tap the menu, <b>⋮</b> or <b>•••</b>, at the top of this page.</li>
          <li>Tap <b>Open in browser</b>, <b>Open in Chrome</b> or <b>Open in Safari</b>.</li>
          <li>There, press <b>Show me how</b> again.</li>
        </>}
      </ol>
      {way === 'iphone' && begun && <p>The app on your home screen starts empty. To bring your progress, save a backup in Settings here and restore it in the app.</p>}
      <button className="primary" autoFocus onClick={onClose}>OK</button>
    </Sheet>
  )
}
