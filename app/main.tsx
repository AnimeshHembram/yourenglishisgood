import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { startPwa } from './core/pwa'
import { boot } from './core/store'
import { startVoices } from './core/voice'
import './styles/index.css'

startVoices()
startPwa()
boot()
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
