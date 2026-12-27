import { NAME_LENGTH, setName, useStore } from '../core/store'

/** The learner's name, saved while they type. It stays on this device. */
export function NameField() {
  const { name } = useStore()
  return <input type="text" className="name" value={name} maxLength={NAME_LENGTH} placeholder="Write your name" aria-label="Your name" autoComplete="given-name" autoCapitalize="words" spellCheck={false} enterKeyHint="done"
    onChange={(e) => setName(e.target.value)} onBlur={(e) => setName(e.target.value.trim())} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }} />
}
