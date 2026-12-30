import type { Exercise } from '../core/types'
import { Dictation } from './Dictation'
import { Write } from './Write'
import { Flash, Intro, NoteStep } from './Cards'
import { Choice } from './Choice'
import { Match } from './Match'
import { Passage } from './Passage'
import { Speak } from './Speak'
import { Tiles } from './Tiles'
import { Trace } from './Trace'
import type { StepProps } from './types'
import { Typing } from './Typing'

type Any = Omit<StepProps<Exercise['kind']>, 'step'> & { step: Exercise }

export function StepView(p: Any) {
  switch (p.step.kind) {
    case 'intro': return <Intro {...p} step={p.step} />
    case 'note': return <NoteStep {...p} step={p.step} />
    case 'choice': return <Choice {...p} step={p.step} />
    case 'match': return <Match {...p} step={p.step} />
    case 'build': case 'scramble': return <Tiles {...p} step={p.step} />
    case 'type': return <Typing {...p} step={p.step} />
    case 'dictation': return <Dictation {...p} step={p.step} />
    case 'passage': return <Passage {...p} step={p.step} />
    case 'write': return <Write {...p} step={p.step} />
    case 'trace': return <Trace {...p} step={p.step} />
    case 'speak': return <Speak {...p} step={p.step} />
    case 'flash': return <Flash {...p} step={p.step} />
  }
}
