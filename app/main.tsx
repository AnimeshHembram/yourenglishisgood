import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { boot } from './core/store'
import { startVoices } from './core/voice'
import './styles/index.css'

startVoices()
void boot().then(() => createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>))
