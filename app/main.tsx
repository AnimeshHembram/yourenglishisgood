import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { boot } from './core/store'
import { startVoices } from './core/voice'
import './styles/index.css'

startVoices()
// The website keeps a copy of itself, so it opens without a connection. The single file and the Android app need none.
if (import.meta.env.MODE === 'production' && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js').catch(() => {})
void boot().then(() => createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>))
