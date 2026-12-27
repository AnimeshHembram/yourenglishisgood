import { useStore } from '../core/store'

/** A meaning in Hindi under the English one, for learners who asked for it. */
export function Hindi({ children }: { children?: string }) {
  const on = useStore().settings.hindi
  return on && children ? <p className="hindi" lang="hi">{children}</p> : null
}
