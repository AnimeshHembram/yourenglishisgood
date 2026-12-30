import { useEffect, useState } from 'react'
import { dayKey, useStore } from './store'

/* The weather comes from Open-Meteo, which is free for apps without adverts and needs no account.
   Nothing is asked until the person chooses a city, and only that place is sent. */
export interface City { name: string; area: string; lat: number; lon: number; /** Shown in Fahrenheit. */ f: boolean }
export type SkyKind = 'sun' | 'part' | 'cloud' | 'fog' | 'rain' | 'snow' | 'storm' | 'moon' | 'moon-part'
interface Weather { place: string; at: number; temp?: number; code?: number; day: boolean; days: Record<string, number> }

const KEY = 'your-english-is-good:weather'
const HOUR = 3_600_000
const num = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x)

/** A city from a backup or an older version, or nothing when it does not look right. */
export function cityOf(x: unknown): City | undefined {
  const c = x as City | null | undefined
  return c && typeof c.name === 'string' && c.name && num(c.lat) && num(c.lon) && Math.abs(c.lat) <= 90 && Math.abs(c.lon) <= 180
    ? { name: c.name.slice(0, 60), area: typeof c.area === 'string' ? c.area.slice(0, 90) : '', lat: c.lat, lon: c.lon, f: !!c.f } : undefined
}

/** The code is the world's usual one for weather (WMO). */
export function skyOf(code: number, day = true): { kind: SkyKind; name: string } {
  if (code === 0) return day ? { kind: 'sun', name: 'Sunny' } : { kind: 'moon', name: 'Clear' }
  if (code <= 2) return { kind: day ? 'part' : 'moon-part', name: 'Partly cloudy' }
  if (code === 3) return { kind: 'cloud', name: 'Cloudy' }
  if (code <= 48) return { kind: 'fog', name: 'Foggy' }
  if (code >= 95) return { kind: 'storm', name: 'Thunderstorm' }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { kind: 'snow', name: 'Snow' }
  return { kind: 'rain', name: code <= 57 ? 'Light rain' : 'Rain' }
}
export const degrees = (celsius: number, f: boolean) => `${Math.round(f ? celsius * 1.8 + 32 : celsius) + 0}°`

/** The search only knows today's names, but many people still type the old ones. */
const RENAMED: Record<string, string> = {
  bangalore: 'Bengaluru', bombay: 'Mumbai', calcutta: 'Kolkata', madras: 'Chennai', mysore: 'Mysuru', mangalore: 'Mangaluru', hubli: 'Hubballi', belgaum: 'Belagavi',
  gurgaon: 'Gurugram', allahabad: 'Prayagraj', trivandrum: 'Thiruvananthapuram', cochin: 'Kochi', calicut: 'Kozhikode', trichur: 'Thrissur', baroda: 'Vadodara', poona: 'Pune',
  pondicherry: 'Puducherry', vizag: 'Visakhapatnam', benares: 'Varanasi', banaras: 'Varanasi', trichy: 'Tiruchirappalli', cawnpore: 'Kanpur', simla: 'Shimla', gauhati: 'Guwahati',
}
export const namesFor = (typed: string) => { const now = RENAMED[typed.trim().toLowerCase()]; return now ? [now, typed.trim()] : [typed.trim()] }

async function ask(url: string, signal: AbortSignal) {
  const r = await fetch(url, { signal, credentials: 'omit', referrerPolicy: 'no-referrer' })
  if (!r.ok) throw new Error(String(r.status))
  return r.json() as Promise<any>
}
export async function findCities(typed: string, signal: AbortSignal): Promise<City[]> {
  const found = await Promise.all(namesFor(typed).map((n) => ask(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(n)}&count=6&language=en&format=json`, signal)))
  const out: City[] = []
  for (const r of found.flatMap((f) => f.results ?? [])) {
    // Two decimals is about a kilometre: enough for the weather.
    const c = cityOf({ name: r.name, area: [r.admin1, r.country].filter((a) => a && a !== r.name).join(', '), lat: Math.round(r.latitude * 100) / 100, lon: Math.round(r.longitude * 100) / 100, f: r.country_code === 'US' })
    if (c && !out.some((o) => o.name === c.name && o.area === c.area)) out.push(c)
  }
  return out.slice(0, 6)
}

const placeOf = (c: City) => `${c.lat},${c.lon}`
function kept(place: string): Weather | undefined {
  try { const w = JSON.parse(localStorage.getItem(KEY) ?? 'null'); return w?.place === place && num(w.at) && w.days && typeof w.days === 'object' ? w : undefined } catch { return undefined }
}
export function readWeather(place: string, j: any, now: number): Weather {
  const times: unknown[] = Array.isArray(j?.daily?.time) ? j.daily.time : [], codes: unknown[] = j?.daily?.weather_code ?? []
  const days = Object.fromEntries(times.map((t, i) => [t, codes[i]]).filter((d): d is [string, number] => typeof d[0] === 'string' && num(d[1])))
  const c = j?.current ?? {}
  return { place, at: now, day: c.is_day !== 0, days, ...(num(c.temperature_2m) && num(c.weather_code) && { temp: c.temperature_2m, code: c.weather_code }) }
}

/** The weather in the chosen city. Without the internet, the last answer stays. */
export function useWeather(on = true) {
  const chosen = cityOf(useStore().settings.city), city = on ? chosen : undefined
  const place = city && placeOf(city)
  const [w, setW] = useState(() => (place ? kept(place) : undefined))
  useEffect(() => {
    if (!place) return setW(undefined)
    const stop = new AbortController()
    let busy = false
    const load = async () => {
      const last = kept(place)
      setW(last)
      const age = Date.now() - (last?.at ?? 0)
      if (busy || document.hidden || (last && age >= 0 && age < HOUR && last.days[dayKey()] !== undefined)) return
      busy = true
      const [lat, lon] = place.split(',')
      try {
        const next = readWeather(place, await ask(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day&daily=weather_code&past_days=7&forecast_days=2&timezone=auto`, stop.signal), Date.now())
        if (stop.signal.aborted) return
        setW(next)
        try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* it is asked for again next time */ }
      } catch { /* no connection: the last weather stays */ } finally { busy = false }
    }
    void load()
    const again = () => void load()
    const t = setInterval(again, HOUR / 4)
    addEventListener('online', again)
    document.addEventListener('visibilitychange', again)
    return () => { stop.abort(); clearInterval(t); removeEventListener('online', again); document.removeEventListener('visibilitychange', again) }
  }, [place])
  const mine = w?.place === place ? w : undefined
  // A temperature from this morning is not the temperature now.
  const now = mine?.temp !== undefined && mine.code !== undefined && Date.now() - mine.at < 3 * HOUR ? { temp: mine.temp, ...skyOf(mine.code, mine.day) } : undefined
  return { city, now, days: mine?.days ?? {} }
}
