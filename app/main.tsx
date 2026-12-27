import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { desktop } from './core/device'
import { boot } from './core/store'
import { startVoices } from './core/voice'
import './styles/index.css'

startVoices()
// In a browser the site keeps a copy of itself, so it opens without a connection. The desktop app and the single file need none.
if (import.meta.env.MODE === 'production' && !desktop && window.location.protocol.startsWith('http')) void navigator.serviceWorker?.register('./sw.js').catch(() => {})
boot()
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
