import type { Cast, Paint, Terminal } from '../../engine/contract'
import { between, ramp, toward, track } from '../../kit/time'
import type { Canvas, Label, Picture } from '../../terminal/canvas'
import { hex, mix, MOUTH } from '../../terminal/canvas'
import { claude, MIDDLE, SKIN, SMALL } from '../../terminal/claudes'
import { frame, inWindow, pool } from '../../terminal/shapes'
import type { View } from '../../terminal/view'
import { inSteps } from '../../terminal/view'
import type { Mark } from './stage'
import { CROSSES, DARK, DOZES, HIDDEN, NOTES, PROGRAM, WATCHES, wayBack } from './stage'

// Tutto pronto in a terminal: the same story at the left edge of the stage, and the
// same seconds. The blackboard has its titles only where the window is large.

const [OAK, OAK_EDGE] = [0x7a5442, 0x94694f]

const PILLOW: Picture = { rows: ['W...W', 'WWWWW', 'WWWWL', 'WWLLL', 'L...S'], colors: { W: 0xf4f1ff, L: 0xd5cdf0, S: 0xaea3d8 } }

// Where he sleeps, and how large he is: lower than the bassist's face, and as near to it as
// she can be on his head without hiding an eye; and where there is less room so near to us
// that the foot of the picture cuts him. On the largest stage he takes up more of it, so
// he sweeps `far` pixels further in, where there is room for her too.
const sleeperOf = ({ H, level, at: { bassist, singer } }: View) =>
  ({
    big: { s: MIDDLE, size: 'middle', x: Math.min(15, bassist - 9), feet: H, far: 6 },
    middle: { s: SMALL, size: 'small', x: bassist + 7, feet: H + 1, far: 0 },
    small: { s: SMALL, size: 'small', x: Math.min(bassist, singer - 14) + 7, feet: H + 2, far: 0 },
  } as const)[level]

// How low his head is: a pixel down from when he nods, then up and down with his breath,
// a bar for the two.
const bowOf = (t: number, { marks: { nods, breathes }, tempo }: Cast<Mark>) => (t < nods || (t >= breathes && Math.floor((2 * (t - breathes)) / tempo.bar) % 2) ? 0 : 1)

// ---------- the blackboard in the window ----------

// Its titles are where there is room under them for a note; a note has its tick where all of
// it is seen, and on a row of letters.
const blackboard: Paint<Mark> = (c, view, { marks }) => {
  const { t, glass } = view
  if (!glass) return
  const hasTitles = glass.w > 12 && glass.h > 4
  const [wide, top] = [glass.w > 12 ? 3 : 2, hasTitles ? 3 : Math.min(1, glass.h - 2)]
  const title = (text: string, x: number): Label => ({ row: 1, x: glass.x + x, text, color: 0xefe9dc })
  const labels = hasTitles ? [title('DA FARE', 0), title('FATTO', 10)] : []
  inWindow(c, view, g => {
    g.box(0, 0, g.width, g.height, 0x1d2b33)
    for (let y = 0; y < g.height; y += 2) g.box(g.width / 2 - 1, y, 2, 1, 0x33454f)
    // The first note of each row goes the farthest, in front of the other.
    for (const [i, { goes, color }] of [...NOTES.entries()].reverse()) {
      const [from, to] = i % 2 ? [wide + 1, 2 * wide + 3] : [0, 3 * wide + 4]
      const [x, y] = [Math.round(between(t, [[marks[goes], from], [marks[goes] + CROSSES, to]])), top + 2 * Math.floor(i / 2)]
      g.box(x, y, wide, 2, hex(color))
      if (x === to && top && y + 1 < g.height) labels.push({ row: (glass.y + y) / 2, x: glass.x + x + Math.floor(wide / 2), text: '✓', color: 0x1c6b38 })
    }
  })
  frame(c, view, OAK, OAK_EDGE)
  return labels
}

// ---------- the desk ----------

const [CASE, BLANK] = [0x444459, 0x0d1420]
const desk: Paint<Mark> = (c, { t, H, level, at: { piece, singer } }, { marks, tempo }) => {
  const isBig = level === 'big'
  const [wide, tall] = isBig ? [11, 8] : [9, 6]
  // Clear of the singer's hand, which would be over the letters.
  const [x, top] = [isBig ? Math.min(piece - 7, singer - 22) : piece - 4, H - 6 - tall]
  c.box(x, H - 5, wide, 1, OAK_EDGE)
  for (const leg of [x, x + wide - 1]) c.box(leg, H - 4, 1, 3, OAK)
  c.box(x + 3, H - 6, wide - 6, 1, CASE)
  c.box(x, top, wide, tall, CASE)
  c.box(x + 1, top + 1, wide - 2, tall - 2, BLANK)
  if (t >= marks.isDone) return
  // A letter every half beat; where there is no room for letters, a bar as long as they
  // would be, nine of them from side to side.
  let typed = Math.floor((2 * t) / tempo.beat) - 2
  return PROGRAM.flatMap(([call, what, done], i): Label[] => {
    const code = `${call}(${what})`
    const text = code.slice(0, Math.max(0, typed))
    typed -= code.length + 1
    const color = mix(t >= marks[done] ? 0x4fd67a : 0x9ecbff, BLANK, t >= marks.breathes ? 0.6 : 0)
    if (isBig) return [{ row: top / 2 + 1 + i, x: x + 1, text, color }]
    c.box(x + 1, top + 1 + 2 * i, Math.round((text.length / 9) * (wide - 2)), 1, color)
    return []
  })
}

// ---------- the ladybird ----------

// On her feet, her head to the right; and as she goes up a handle.
const LADYBIRD = {
  colors: { R: 0xe8343c, K: 0x2a0a18, H: 0x5d4f78, W: 0xffffff, A: 0x8f7fae, L: 0x6a5a8a },
  small: ['.RRR..A', 'RKRRHH.', 'RRRKHWH'],
  middle: ['..RRRR..A.', '.RKRRRRHHA', 'RRRRKRRHWH', 'RKRRRRRHHH', '.L..L..L..'],
}
const upright = (rows: readonly string[]) => [...rows[0]!].map((_, i) => rows.map(row => row.at(-1 - i)).join(''))
// The middle of her feet is at `x`, `foot`, but no lower than the foot of the picture, and no
// higher than where all of her is in it: on the largest stage, under the name of the band.
function ladybird(c: Canvas, size: 'small' | 'middle', x: number, foot: number, { isSteep = false, isAsleep = false } = {}) {
  const rows = isSteep ? upright(LADYBIRD[size]) : LADYBIRD[size]
  const wide = rows[0]!.length
  const { colors } = LADYBIRD
  const top = Math.max(size === 'middle' ? 2 : 0, Math.min(foot, c.height - 1) - rows.length + 1)
  c.art(Math.round(x - (isSteep ? wide - 1 : wide / 2)), top, rows, isAsleep ? { ...colors, W: colors.K } : colors)
}

// On the floor she goes from out of the picture to her place by his broom; or, where that is
// too near the edge, to where all of her is seen. Both times.
function floorOf(view: View) {
  const { s, size, x, far } = sleeperOf(view)
  const half = LADYBIRD[size][0]!.length / 2
  return { out: -half, by: Math.max(half, x + far - (7 * s.w) / 8 - 7) }
}

// Her way back is the app's, in his cells: the same but on the floor and up the broom.
const comesBack: Paint<Mark> = (c, view, cast) => {
  const { t } = view
  const { isUp } = cast.marks
  const { s, size, x: place, feet } = sleeperOf(view)
  const { out, by } = floorOf(view)
  const way = wayBack(cast)
  const [x = 0, y = 0, tilt = 0] = [1, 2, 3].map(which => between(t, track(way, which)))
  const [cell, top, bow] = [s.w / 8, between(isUp, track(way, 1)), t >= isUp ? bowOf(t, cast) : 0]
  const across = between(x, [[way[0]![1], out], [way[1]![1], by], [top, place + cell * top], [0, place]])
  ladybird(c, size, across, Math.round(feet - 1 + cell * y) + bow, { isSteep: tilt < -40, isAsleep: t >= cast.farewell + DOZES })
}

// ---------- who sweeps up ----------

const BROOM = {
  colors: { B: 0xb5533c, S: 0xf2c14e, T: 0xc98f2b },
  small: ['...BB', '..SSS', '.SSSS', 'SSSSS'],
  middle: ['...BB.', '..SSSS', '.SSTSS', '.STSTS', 'SSTSTS', 'SSSSSS'],
}
// His lids, and the corner of his mouth.
const FACE = {
  small: { lid: ['DD'], eyes: [1, 5], brow: 1, smile: ['..D', 'DD.'], mouth: [3, 3] },
  middle: { lid: ['D.D', '.D.'], eyes: [1, 8], brow: 2, smile: ['...D', 'DDD.'], mouth: [5, 5] },
} as const

const sweeper: Paint<Mark> = (c, view, cast) => {
  const { t } = view
  const { at, marks: { stops, sweeps, nods, sleeps, sits } } = cast
  const { s, size, x: place, feet, far } = sleeperOf(view)
  const cell = s.w / 8

  // In he comes from out of the picture, however wide it is, and she is right behind him,
  // her nose to the broom; a push, and where he is further in he goes a little after her.
  const [walked, chased] = [ramp(t, at.from, stops - at.from), ramp(t, sweeps, 0.6)]
  const isPushing = chased > 0 && chased < 1
  const missing = Math.min(HIDDEN * cell, -place - s.w) * (1 - walked)
  const x = Math.round(place + missing + far * (1 - chased))
  const [handle, bristles] = [x - 7 * cell - (isPushing ? 2 : 0), BROOM[size]]
  c.line(handle, feet - 3 * cell - 1, x - 5 * cell, feet - 9 * cell - 1, 0xc98a5a)
  c.art(Math.round(handle) + 1 - bristles[0]!.length, feet - bristles.length, bristles, BROOM.colors)
  const { out, by } = floorOf(view)
  if (chased < 1) ladybird(c, size, missing + toward(by, out, chased), feet - 1)

  const isWalking = walked < 1 || (far > 0 && isPushing)
  const [bow, lean] = [bowOf(t, cast), t >= sleeps ? -1 : 0]
  const gaze = t >= stops && t < sweeps + WATCHES ? 'left' : 'you'
  claude(c, s, x, feet, SKIN, { lift: isWalking ? Math.floor(6 * t) % 2 : 0, bow, lean, arms: [0, null], gaze, isBlinking: t >= nods })
  const { lid, eyes, brow, smile, mouth } = FACE[size]
  const [left, top] = [x - s.w / 2 + lean, feet - s.legs - s.body + bow]
  if (t >= sleeps) for (const eye of eyes) {
    c.box(left + eye, top + brow, 3, 2, SKIN)
    c.art(left + eye, top + brow, lid, { D: MOUTH })
  }
  // All at once, where in the app it comes little by little.
  if (t >= sits + 0.6) c.art(left + mouth[0], top + mouth[1], smile, { D: MOUTH })
}

// ---------- the dark ----------

// Here it waits until he sleeps, and falls on the room in two steps, as whatever is large
// changes seldom in a terminal. There is none in the middle of the lamp behind him, and
// two rings of warm light round that.
const HOLE = 0.35
const dusk: Paint<Mark> = (c, view, { marks }) => {
  const { t, W, H } = view
  const { s: { w }, x: his, feet } = sleeperOf(view)
  const night = inSteps(2, ramp(t, marks.sleeps, 1.4))
  const [cx, cy, rx, ry] = [his - 2, feet - w / 2, 1.6 * w, (1.6 * w) / 1.4]
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (Math.hypot((x - cx) / rx, (y - cy) / ry) > HOLE) c.tint(x, y, 0x07040f, DARK * night)
  pool(c, cx, cy, rx, ry, 0xffa05c, far => (far > 0.7 ? 0.25 : far > HOLE ? 0.5 : 0.1) * night)
}

export const TERMINAL: Terminal<'sweeper' | 'dusk', Mark> = {
  thing: PILLOW,
  window: blackboard,
  piece: desk,
  heart: { front: comesBack },
  events: { sweeper: { front: sweeper }, dusk: { middle: dusk } },
}
