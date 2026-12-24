import type { Motion } from '../kit/svg'
import { EVER, IN_STEPS, lap, moments, move } from '../kit/svg'
import { partsOf } from '../kit/time'
import type { Asked, Hours } from './asked'
import { hoursOf } from './asked'
import type { Place, Section } from './contract'

// What the stage is being drawn for: the song, its show and its place, and what
// moves on it, and stands still when the show asks.

type Tuned = Asked & Hours & {
  place: Place
  // How long the bassist takes to walk in, 0 when he is there from the start.
  walk: number
  // When the drummer opens his eyes, 0 when they are open from the start.
  wake: number
}
let TUNED: Tuned | null = null

// A piece drawn outside tune() fails at once, instead of drawing whatever song
// was drawn last.
export function tuned(): Tuned {
  if (!TUNED) throw new Error('the stage is drawn by perform() only')
  return TUNED
}

// Draws with everything set for one show in one place, and clears it after.
export function tune<T>(asked: Asked, place: Place, draw: () => T): T {
  const hours = hoursOf(asked)
  const { bassAt, drumsAt } = hours
  const walks = bassAt >= 2 && !asked.isAllThere
  TUNED = { ...asked, ...hours, place, walk: walks ? Math.min(3.2, bassAt - 0.5) : 0, wake: drumsAt >= 2 ? drumsAt - 0.7 : 0 }
  try {
    return draw()
  } finally {
    TUNED = null
  }
}

// ---------- what goes round, and stands still when the show asks ----------

export type Mover = 'singer' | 'bodies' | 'hands' | 'place'
const STILL = { all: ['singer', 'bodies', 'hands', 'place'], singer: ['singer'], bodies: ['singer', 'bodies'] } as const

type Stretch = readonly [from: number, to: number]

// What is left of some stretches of the song when the rests that hold a mover
// are taken out. What goes round every `period` seconds ends the round it is in
// before it rests, so nothing jumps, and goes again as the rest is over.
export function awake(stretches: readonly Stretch[], mover: Mover, period = 0.01): Stretch[] {
  const rests = tuned().rests.filter(({ who }) => (STILL[who] as readonly Mover[]).includes(mover))
  const spans: Stretch[] = []
  for (const [from, to] of stretches) {
    let start = from
    for (const rest of rests) {
      if (rest.to <= start || rest.from >= to) continue
      const stop = start + Math.max(0, Math.ceil((rest.from - start) / period - 0.01)) * period
      if (stop >= rest.to) continue
      if (stop > start) spans.push([start, Math.min(stop, to)])
      start = rest.to
    }
    if (start < to) spans.push([start, to])
  }
  return spans
}

// The same as begin and end lists of what goes round.
export function going(stretches: readonly Stretch[], period: number, mover: Mover) {
  const spans = awake(stretches, mover, period)
  return { begin: moments(...spans.map(([from]) => from)), end: moments(...spans.map(([, to]) => to)), isEver: spans.length > 0 }
}

// A movement that goes round through some stretches of the song; `attrs` says how.
export function round(type: Motion, values: string, period: number, stretches: readonly Stretch[], mover: Mover, attrs = '') {
  const { begin, end, isEver } = going(stretches, period, mover)
  return isEver ? move(type, values, begin, period, ` end="${end}"${attrs}${EVER}`) : ''
}

// The same for one attribute of a drawing, from each of its values to the next all at once.
export function cycle(attribute: string, values: string, period: number, stretches: readonly Stretch[], mover: Mover) {
  const { begin, end, isEver } = going(stretches, period, mover)
  return isEver ? `<animate attributeName="${attribute}" values="${values}" dur="${lap(period)}" begin="${begin}" end="${end}"${IN_STEPS}${EVER}/>` : ''
}

// ---------- the stretches of the song ----------

// Some of them in order, those that run into one another as one.
export function joined(stretches: readonly Stretch[]): Stretch[] {
  const spans: [number, number][] = []
  for (const [from, to] of stretches) {
    const last = spans.at(-1)
    if (last && from <= last[1] + 0.01) last[1] = Math.max(last[1], to)
    else spans.push([from, to])
  }
  return spans
}
// The song from one second to another, without some of them.
export function apartFrom(stretches: readonly Stretch[], from: number, to: number): Stretch[] {
  const spans: Stretch[] = []
  let start = from
  for (const [a, b] of [...stretches, [to, to] as const]) {
    if (a > start) spans.push([start, a])
    start = Math.max(start, b)
  }
  return spans
}
const spansOf = (sections: readonly Section[]) => joined(sections.map(({ start, end }) => [start, end]))
// The refrains; and the verses, but a solo.
export const refrains = () => spansOf(partsOf(tuned().song, 'drop'))
export const verses = () => spansOf(partsOf(tuned().song, 'verse').filter(verse => verse !== tuned().solo))
