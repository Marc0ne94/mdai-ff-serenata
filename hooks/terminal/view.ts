import type { Asked, Hours } from '../engine/asked'
import { hoursOf } from '../engine/asked'
import type { Gaze, Light, Rests, Song } from '../engine/contract'
import { partsOf, ramp, toward } from '../kit/time'
import { HEIGHT, WIDTH } from '../kit/where'
import { standing } from './claudes'

// What a frame shows: the room the stage has, what the song and the show are
// doing at its second, where each one stands; and how what moves goes from one
// second to the next.

// ---------- how big ----------

export type Level = 'big' | 'middle' | 'small'

// The room the show takes, in cells: the stage's rows (none: only what is under it),
// whether the words, the song's bar and the next line show, and all its rows.
export type Fit = { columns: number; stage: number; hasWords: boolean; hasBar: boolean; hasNext: boolean; rows: number }

// The rows that show a small Claude from hat to feet: four cut it.
const WHOLE = 5
// Each size of the stage: the columns it needs, the fewest rows, the rows it
// grows to before the next line gets one, and the most.
const LEVELS: readonly { level: Level; columns: number; least: number; good: number; most: number }[] = [
  { level: 'big', columns: 104, least: 11, good: 11, most: 13 },
  { level: 'middle', columns: 70, least: 8, good: 8, most: 10 },
  { level: 'small', columns: 50, least: WHOLE, good: 6, most: 7 },
  { level: 'small', columns: 50, least: 4, good: 4, most: 4 },
]
const WIDEST = 140

// What fits in `columns` by `maxRows`: the words first (if it `hasWords`), then the biggest
// stage there is room for (if it `hasStage`), the bar, the next line; or nothing. Without the
// words the bar has their row, that something may tell how far the song is, but for a stage
// that would be cut for it.
export function fit(columns: number, maxRows: number, { hasStage = true, hasWords = true } = {}): Fit | null {
  const width = Math.min(WIDEST, Math.floor(columns))
  const most = Math.floor(maxRows)
  let room = most
  if (width < 24 || room < 1) return null
  const take = (rows: number) => {
    const taken = Math.min(rows, room)
    room -= taken
    return taken
  }
  const isBarFirst = !hasWords && room > WHOLE
  if (hasWords || isBarFirst) take(1)
  const size = hasStage ? LEVELS.find(l => width >= l.columns && room >= l.least) : undefined
  let stage = size ? take(size.least) : 0
  const hasBar = isBarFirst || take(1) > 0
  if (size) stage += take(size.good - size.least)
  const hasNext = hasWords && take(1) > 0
  if (size) stage += take(size.most - size.good)

  return { columns: width, stage, hasWords, hasBar, hasNext, rows: most - room }
}

// How many rows pieces this wide take one after the other, `gap` apart, wrapped
// in `columns`.
export function rowsOf(widths: readonly number[], columns: number, gap = 0) {
  let rows = 1
  let used = 0
  for (const width of widths) {
    if (used && used + gap + width > columns) {
      rows++
      used = 0
    }
    used += (used ? gap : 0) + width
  }
  return rows
}

const levelOf = ({ columns, stage }: Fit) => LEVELS.find(l => columns >= l.columns && stage >= l.least)?.level ?? 'small'

// ---------- the view ----------

export type View = Hours & {
  asked: Asked
  // The song, for whoever sings it: a drawing of a show is told its moments.
  song: Song
  t: number
  level: Level
  W: number
  H: number
  // Where the wall ends and the floor begins.
  floor: number
  // The time as it goes for what the place moves: it stops while everything rests.
  now: number
  // The beats played so far, the running one's fraction included; and the moves of
  // the hands, one a beat, two in the refrains. They stop too.
  beats: number
  moves: number
  // In a refrain, and as it comes in, when the cymbals ring; one that comes in while
  // everything rests waits for the end of that.
  isDrop: boolean
  isCrash: boolean
  // How much of a refrain's own light is on, from 0 to 1; and how much light the
  // show leaves, to the place, to the singer and to the sign.
  heat: number
  light: number
  spot: number
  glow: number
  // Whether somebody stands still: the singer, or the bodies of all the four.
  isStill: Readonly<Record<'singer' | 'bodies', boolean>>
  // Where the show has the singer and the others look.
  gaze: Readonly<Record<'singer' | 'others', Gaze>>
  // Where each one stands, from the left, and the piece beside the singer, if
  // there is room for it.
  at: Spots
  hasPiece: boolean
  // The glass of the window, on the wall over whoever plays the keys: there is none
  // on a small stage.
  glass: { x: number; y: number; w: number; h: number } | undefined
}
type Spots = { bassist: number; singer: number; drums: number; keys: number; piece: number }

function spotsOf(W: number, level: Level): Spots {
  const at = (bassist: number, singer: number, drums: number, keys: number, piece: number) => {
    const [a, b, d, k, p] = along(W, [bassist, singer, drums, keys, piece])
    // What the singer holds needs thirteen columns between him and the drummer; the widest
    // keys, an organ's, eight to the edge.
    return { bassist: a ?? 0, singer: b ?? 0, drums: Math.max(d ?? 0, (b ?? 0) + 13), keys: Math.min(k ?? 0, W - 8), piece: p ?? 0 }
  }
  if (level === 'big') return at(0.215, 0.5, 0.7, 0.89, 0.365)
  return level === 'middle' ? at(0.165, 0.5, 0.71, 0.895, 0.33) : at(0.13, 0.4, 0.64, 0.87, 0)
}

function glassOf(H: number, level: Level, { keys }: Spots) {
  if (level === 'small') return undefined
  const { back, feet } = standing(H, level)
  const w = level === 'big' ? 16 : 12
  // From under the frame to a row over that head, sill included.
  return { x: keys - w / 2, y: 1, w, h: feet - back.legs - back.body - 3 }
}

export function viewOf(asked: Asked, t: number, size: Fit): View {
  const { song, mood, rests, looks, light, spot, glow } = asked
  const level = levelOf(size)
  const [W, H] = [size.columns, 2 * size.stage]
  const restOf = (...who: Rests[number]['who'][]) => rests.find(rest => who.includes(rest.who) && t >= rest.from && t < rest.to)
  const now = restOf('all')?.from ?? t
  const drops = partsOf(song, 'drop').map(({ start, end }) => ({ start: rests.find(({ who, from, to }) => who === 'all' && start >= from && start < to)?.to ?? start, end }))
  const isDrop = drops.some(({ start, end }) => now >= start && now < end)
  // The song's own beat, also in the songs that play in double time: at nine frames a
  // second the faster one would be lost. Of the fastest songs two beats count as one.
  const beats = now / (song.beat < 0.45 ? 2 * song.beat : song.beat)
  const at = spotsOf(W, level)
  const glances = looks.filter(look => t >= look.from && t < look.to)
  const lit = (changes: Light) => inSteps(8, changes.reduce((from, { at, level: to, over }) => toward(from, to, ramp(t, at, over)), 1))
  return {
    ...hoursOf(asked),
    asked,
    song,
    t,
    level,
    W,
    H,
    floor: H - (H <= 8 ? 2 : { big: 7, middle: 5, small: 3 }[level]),
    now,
    beats,
    moves: Math.floor(isDrop ? 2 * beats : beats),
    isDrop,
    isCrash: drops.some(({ start }) => t >= start && t < start + 0.7),
    heat: mood === 'quiet' ? 0 : inSteps(4, Math.max(0, ...drops.map(({ start, end }) => Math.min(ramp(t, start, 0.5), 1 - ramp(t, end, 0.8))))),
    light: lit(light),
    spot: lit(spot),
    glow: lit(glow),
    isStill: { singer: Boolean(restOf('all', 'bodies', 'singer')), bodies: Boolean(restOf('all', 'bodies')) },
    gaze: { singer: glances.at(-1)?.gaze ?? 'you', others: glances.findLast(({ who }) => who === 'all')?.gaze ?? 'you' },
    at,
    hasPiece: level === 'big' || (level === 'middle' && W >= 78),
    glass: glassOf(H, level, at),
  }
}

// ---------- where things go ----------

// From shares of the stage's width to its columns: what stands along the wall has its
// place in them, as the band has.
export const along = (W: number, places: readonly number[]) => places.map(p => Math.round(p * W))
// From the units the app draws in to a terminal's columns and rows of pixels.
export const inColumns = ({ W }: View, units: number) => (units * W) / WIDTH
export const inRows = ({ H }: View, units: number) => (units * H) / HEIGHT
// On a tall stage there is room for the sign to hang a row down; on the lowest there is
// none for it. And the first pixels under it.
export const isTall = ({ H }: View) => H > 22
export const hasSign = ({ level, H }: View) => level !== 'small' || H > 12
export const underSign = (view: View) => (hasSign(view) ? (isTall(view) ? 4 : 2) : 0)

// ---------- how things change ----------

// How bright the `i`th of many little lights is: up and down in a few steps,
// each at its own moment, `slow` seconds a step. Whatever changes on a stage is
// written to the terminal anew, so things here move in steps, and seldom.
export const twinkle = (t: number, i: number, slow = 1) => [0.3, 0.65, 1, 0.65][Math.floor(t / slow + i * 2.7) % 4] ?? 1
// Large light, that never jumps: from 0 to 1 in two steps, and back in two.
export const swell = (steps: number) => [0, 0.5, 1, 0.5][Math.floor(steps) % 4] ?? 0
// Whatever comes little by little, light above all, in as many steps as these: a terminal
// has few colours to write.
export const inSteps = (steps: number, value: number) => Math.round(steps * value) / steps
// The time, as it goes for what moves `rate` times a second.
export const paced = (t: number, rate: number) => Math.floor(t * rate) / rate
