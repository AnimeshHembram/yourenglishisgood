import type { ReactNode } from 'react'
import type { CourseCode } from '../core/types'
import { Icon, type IconName } from './Icon'

/* Pictures for the dashboard, in the app's blues. Each is drawn around a 108 by 108 square,
   and the ground and sky go on past its sides, so a wide card on a phone shows more of the same scene. */
const [WHITE, PALE, MID, DEEP, INK] = ['#fff', '#a8c1f8', '#7ea4f4', '#1d4ed8', '#111827']
const range = (a: number, b: number) => Array.from({ length: b - a }, (_, i) => a + i)

const SCENES: Record<CourseCode, ReactNode> = {
  // Steps up to a flag: from the first letter to the top.
  pro: <>
    <circle cx="27" cy="29" r="13" fill={WHITE} />
    {range(-10, 16).map((i) => { const n = Math.max(0, Math.min(5, i)); return <rect key={i} x={i * 18} y={86 - n * 9} width="18.3" height="100" fill={i > 4 ? PALE : [DEEP, MID, PALE][((i % 3) + 3) % 3]} /> })}
    <path d="M99 41V13" stroke={INK} strokeWidth="2.6" strokeLinecap="round" /><path d="M97.8 13.500H78l5 6.5-5 6.500h19.800z" fill={WHITE} />
  </>,
  // A globe with a plane going round it: a test for the whole world.
  ielts: <>
    {[[-70, 20], [-48, 62], [-24, 34], [8, 14], [12, 70], [99, 66], [128, 24], [150, 58], [176, 30]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.5" fill={PALE} />)}
    <circle cx="54" cy="43" r="27" fill={PALE} />
    <path d="M54 16a27 27 0 0 1 0 54z" fill={MID} />
    <path d="M27 43h54M31 29.500h46M31 56.500h46M54 16v54M54 16c-17 14-17 40 0 54M54 16c17 14 17 40 0 54" fill="none" stroke={DEEP} strokeWidth="1.8" />
    <g transform="rotate(-20 54 43)"><path d="M18 40c-6 5-2 12 36 12s44-8 36-13" fill="none" stroke={WHITE} strokeWidth="2.6" strokeLinecap="round" /><path d="M96 34l-13 1.5 3.5 3.5-1 6.500z" fill={WHITE} /></g>
  </>,
  // A university hall.
  toefl: <>
    <circle cx="54" cy="38" r="31" fill={DEEP} />
    <path d="M-100 70h310v60h-310z" fill={INK} />
    {[-72, -46, -20, 4, 104, 128, 154, 180].map((x, i) => <g key={x}><path d={`M${x} 72V56`} stroke={INK} strokeWidth="2.6" /><circle cx={x} cy={i % 2 ? 53 : 50} r={i % 2 ? 9 : 11} fill={MID} /></g>)}
    <path d="M54 12 90 31H18z" fill={WHITE} /><circle cx="54" cy="24" r="3.4" fill={DEEP} />
    <path d="M21 33h66v5H21zM18 63h72v4H18zM14 67h80v5H14z" fill={PALE} />
    {range(0, 5).map((i) => <path key={i} d={`M${25 + i * 13} 39h6v23h-6z`} fill={WHITE} />)}
  </>,
  // An open road to the sun.
  us: <>
    <circle cx="54" cy="38" r="24" fill={WHITE} />
    <path d="M-100 50h16l6-16h26l6 16h20l5-24h26l5 24h12l4-11h14l5 11h28l4-18h20l5 18h24l6-14h24l6 14h50v12h-312z" fill={INK} />
    <path d="M-100 52h312v80h-312z" fill={MID} /><path d="M50 52h8l46 80H4z" fill={INK} />
    <path d="M53.4 55h1.200l.6 5h-2.400zM52.4 63h3.200l1 8h-5.200zM51 75h6l1.5 12h-9z" fill={WHITE} />
  </>,
  // A row of brick houses after the rain.
  uk: <>
    <path d="M-100 78h312v60h-312z" fill={INK} />
    {range(-5, 9).map((i) => { const x = i * 27, body = [DEEP, PALE, MID][((i % 3) + 3) % 3]; return <g key={i}>
      <path d={`M${x + 18} 26h6v16h-6z`} fill={INK} /><path d={`M${x} 44 13.5 28 27 44z`.replace('13.5 28 27 44', `${x + 13.5} 28 ${x + 27} 44`)} fill={INK} />
      <path d={`M${x} 44h27v35h-27z`} fill={body} /><path d={`M${x + 4} 49h7v8h-7zM${x + 16} 49h7v8h-7zM${x + 15} 63h8v8h-8z`} fill={WHITE} /><path d={`M${x + 4} 62h8v17h-8z`} fill={INK} /></g> })}
    <path d="M30 24a8 8 0 0 1 2-15.5 11 11 0 0 1 21-1A8.5 8.5 0 0 1 54 24z" fill={WHITE} />
  </>,
  // A city of offices.
  work: <>
    <circle cx="80" cy="22" r="10" fill={WHITE} />
    {[[-92, 44], [-68, 30], [-40, 50], [-16, 36], [10, 52], [92, 40], [120, 54], [146, 32], [172, 46]].map(([x, y]) => <path key={x} d={`M${x} ${y}h26v90h-26z`} fill={DEEP} />)}
    <path d="M14 34h22v90H14z" fill={PALE} /><path d="M38 18h26v110H38zM51 18V8" fill={WHITE} stroke={WHITE} strokeWidth="2" /><path d="M66 42h26v90H66z" fill={INK} />
    {range(0, 5).map((r) => <g key={r}><path d={`M18.5 ${39 + r * 8}h4v4h-4zM27.5 ${39 + r * 8}h4v4h-4z`} fill={DEEP} /><path d={`M42 ${24 + r * 9}h4v5h-4zM49 ${24 + r * 9}h4v5h-4zM56 ${24 + r * 9}h4v5h-4z`} fill={MID} /><path d={`M71 ${47 + r * 8}h5v4h-5zM82 ${47 + r * 8}h5v4h-5z`} fill={r % 2 ? MID : WHITE} /></g>)}
  </>,
}
export const CourseArt = ({ code }: { code: CourseCode }) => <svg className="art" viewBox="0 0 108 108" aria-hidden="true">{SCENES[code]}</svg>

/** A record with a picture of what is playing on its label. */
export function RecordArt({ icon }: { icon: IconName }) {
  return (
    <span className="art record" aria-hidden="true">
      <svg viewBox="0 0 108 108">
        <circle cx="54" cy="54" r="47" fill={INK} />
        {[41, 36, 31].map((r) => <circle key={r} cx="54" cy="54" r={r} fill="none" stroke="#374151" strokeWidth="1.2" />)}
        <path d="M54 54 27 17a46 46 0 0 1 14-7zM54 54l27 37a46 46 0 0 1-14 7z" fill={WHITE} opacity="0.16" />
        <circle cx="54" cy="54" r="25" fill={PALE} />
      </svg>
      <Icon name={icon} />
    </span>
  )
}
