import type { Cast, Span } from '../../engine/contract'
import type { Point } from '../../kit/time'

// When things happen in «Opus 5.6», how long they take, and where they are by then: what
// the stage and the terminal both go by.

// «Da capo!», from the top, is said three times; and four work behind the scenes, each on
// a word.
export const AGAINS = ['again1', 'again2', 'again3'] as const
export const CREW = ['sews', 'builds', 'tries', 'sings'] as const
export type Mark =
  | (typeof AGAINS)[number] | (typeof CREW)[number]
  | 'hush' | 'sneaks' | 'hauls' | 'throws' | 'lands' | 'turns' | 'seeks' | 'dims' | 'leaves' | 'looksBack' | 'comesDown' | 'finale' | 'ties' | 'sei' | 'tu'
export type Now = Cast<Mark>

// ---------- how long things take ----------

// For the conductor to hush the house, a finger at his mouth.
export const HUSHES = 2.2
// For a flat to be on its edge, halfway round.
export const HALF_TURN = 0.4
// For the light that leaves the singer to be near the playbill, and to be on it.
export const NEARS = 0.6
const ARRIVES = 1.4
// For the strip to unroll over the name.
export const UNROLLS = 0.5
// For the wood to fly up in the finale, and for the lights to be up again.
export const [FLIES, LIGHTS_UP] = [1.4, 1.2]
// For a knot in the rope, and for the stagehand to walk to the edge of the stage.
export const [KNOTS, WALKS] = [0.9, 2.1]
// And how long before its word the board comes down, to be in sight on it.
export const AHEAD = 0.2

// ---------- where things are by then ----------

// How the elephant comes: a slow step at a time, four of them; it waits there, and goes
// back without a stop, to be gone before the curtain is up. `way` is how far along it is,
// out of 1.
export function comesOf({ at, marks: { hush, sneaks } }: Now) {
  const [step, gone] = [(hush - at.from) / 4, at.to - 0.25]
  const way: Point[] = [...[0, 1, 2, 3].map((i): Point => [at.from + i * step, i / 4]), [hush, 1], [sneaks, 1], [gone, 0]]
  return { step, gone, way }
}

// The stagehand's pulls at the rope: from when, how long each is, and how many; and how
// much of one he goes down for, before he is up again.
export type Pull = readonly [from: number, long: number, times: number]
export const DOWN = 0.6
export const pullsOf = ({ marks: { hauls, turns, finale }, tempo }: Now): Pull[] => [[hauls, tempo.beat, 4], [turns, 1, 1], [finale - 0.1, 1, 1]]

// His trip up the ladder and back, while everybody looks at somebody else: he goes to it
// in the dark, climbs it, is up there, reaches for the playbill; is down, and back.
export const tripOf = ({ heart, marks: { dims, comesDown } }: Now) =>
  ({ goes: dims + 0.2, climbs: dims + 1.2, isUp: dims + 2.4, reaches: heart.from - 0.4, isDown: comesDown + 0.9, isBack: comesDown + 1.9 })

// One sheet of the score in the air, until it is back on its stand: how far aside of it
// that is, how high, and how much it leans.
export const flightOf = ({ marks: { throws, lands } }: Now) =>
  [[throws, 0, 0, 0], [throws + 0.8, 11, 130, -24], [throws + 1.6, 59, 100, 26], [throws + 2.4, 1, 74, -26], [throws + 3.2, 45, 40, 22], [lands, 0, 0, 0]] as const

// In the finale the conductor goes wide and slow, a movement a bar, until the band stops.
export const largoOf = ({ marks: { finale }, tempo }: Now): Span => ({ from: finale, to: tempo.outroAt + 2 * tempo.bar })

// Who is in the light: each of the four on a word, the singer, the playbill; and how long
// it takes from the last of the four to the singer.
export type Lit = 'away' | (typeof CREW)[number] | 'singer' | 'playbill'
export const PASSES = 0.9
export const lightOf = ({ marks }: Now): (readonly [at: number, who: Lit])[] => [
  [marks.seeks - 0.5, 'away'], [marks.sews + 0.1, 'sews'],
  [marks.builds - 0.5, 'sews'], [marks.builds, 'builds'],
  [marks.tries - 0.6, 'builds'], [marks.tries, 'tries'],
  [marks.sings - 0.6, 'tries'], [marks.sings, 'sings'],
  [marks.dims, 'sings'], [marks.dims + PASSES, 'singer'],
  [marks.leaves, 'singer'], [marks.leaves + ARRIVES, 'playbill'],
]
// How dark it is around that: by half behind the scenes, then almost altogether, until
// the house lights are up again.
export const darkOf = ({ marks: { turns, dims, finale } }: Now): Point[] =>
  [[turns, 0], [turns + 2.4, 0.6], [dims, 0.6], [dims + 1.4, 0.84], [finale, 0.84], [finale + LIGHTS_UP, 0]]
// The playbill hangs in a half-light of its own, until that light is on it.
export const shadeOf = ({ marks: { leaves } }: Now): Point[] => [[leaves + NEARS, 0.4], [leaves + ARRIVES, 0]]
