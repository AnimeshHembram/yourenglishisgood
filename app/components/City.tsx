import { useEffect, useState } from 'react'
import { sfx } from '../core/effects'
import { setSettings, useStore } from '../core/store'
import { cityOf, findCities, type City } from '../core/weather'
import { Sheet } from './Sheet'

export function CitySheet({ onClose }: { onClose: () => void }) {
  const city = cityOf(useStore().settings.city)
  const [text, setText] = useState('')
  const [found, setFound] = useState<City[]>()
  const [trouble, setTrouble] = useState(false)
  const typed = text.trim()
  useEffect(() => {
    setFound(undefined); setTrouble(false)
    if (typed.length < 2) return
    const stop = new AbortController()
    const t = setTimeout(() => findCities(typed, stop.signal).then(setFound, () => { if (!stop.signal.aborted) setTrouble(true) }), 400)
    return () => { clearTimeout(t); stop.abort() }
  }, [typed])
  const pick = (c: City | null) => { sfx.tap(); setSettings({ city: c }); onClose() }
  return (
    <Sheet title="Your city" onClose={onClose}>
      <p>{city ? `The dashboard shows the weather in ${city.name}.` : 'See the real weather on your dashboard.'}</p>
      <input type="text" className="city-box" autoFocus value={text} maxLength={60} placeholder="Type your city" aria-label="City" autoComplete="off" autoCapitalize="words" spellCheck={false} enterKeyHint="search" onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && found?.[0]) pick(found[0]) }} />
      <p role="status" className="city-note">{trouble ? 'Could not search. Check your internet connection and try again.' : typed.length < 2 ? '' : !found ? 'Searching...' : found.length ? <span className="sr">{found.length} found</span> : `No city called "${typed}". Check the spelling, or try a bigger city nearby.`}</p>
      {!!found?.length && <ul className="cities">{found.map((c) => <li key={`${c.lat},${c.lon}`}><button onClick={() => pick(c)}><b>{c.name}</b><small>{c.area}</small></button></li>)}</ul>}
      {city && <button onClick={() => pick(null)}>Stop showing the weather</button>}
      <button onClick={onClose}>Close</button>
      <p className="city-note">Only the city is sent, to get its weather. Weather by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>.</p>
    </Sheet>
  )
}
