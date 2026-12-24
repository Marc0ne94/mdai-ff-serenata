import type { Cast, Paint, Terminal } from '../../engine/contract'
import { between, ramp } from '../../kit/time'
import type { Label, Picture } from '../../terminal/canvas'
import { BLACK, GREEN, hex, mix, MOUTH } from '../../terminal/canvas'
import { SKIN, standing } from '../../terminal/claudes'
import { frame, inWindow } from '../../terminal/shapes'
import type { View } from '../../terminal/view'
import { inColumns, inRows, paced } from '../../terminal/view'
import type { Mark } from './stage'
import { armsUpAt, beatAt, bent, BREATH, coveredAt, fallOf, FLIGHT, flown, LEVELS, NOTCHES, POMS, pressed, reachOf, risen, shutAt, WEIGHT, WORK } from './stage'

// Centottanta in a terminal: the battery, with its number inside; the same stack of
// speakers, and the work that lands on it, written on boards; the heartbeat; and at the
// foot of the drums, where there is room for him, the colleague.

const PALE = 0xcfd3e6

const STICK: Picture = { rows: ['.G.', 'GLG', 'GLG', 'GLG', '.G.', 'KKK'], colors: { G: GREEN, L: 0xd9ffe9, K: mix(PALE, BLACK, 0.7) } }

// Every pixel around one, as far as `r`.
const around = (r: number, paint: (dx: number, dy: number) => void) => {
  for (let dy = -Math.ceil(r); dy <= r; dy++) for (let dx = -Math.ceil(r); dx <= r; dx++) paint(dx, dy)
}

// ---------- the battery in the window ----------

const [NIGHT, DEEP] = [0x07060d, 0x07301a]

// Its case is as wide as the glass allows and one row of words high, lit as far as it is
// charged; as it gets to twice that, the charge comes up over it, evenly, in a second.
const battery: Paint<Mark> = (c, view, cast) => {
  const { marks } = cast
  const { t, glass } = view
  if (!glass) return
  const [wide, row] = [glass.w - 3, glass.h > 6 ? 2 : 1]
  const flood = ramp(t, marks.overflows, 1)
  const isCovered = t > coveredAt(cast)
  inWindow(c, view, g => {
    g.box(0, 0, g.width, g.height, NIGHT)
    const top = Math.round(g.height * (1 - flood))
    for (let x = 0; flood && x < g.width; x++) g.box(x, top + ((x + Math.floor(t)) % 6 < 3 ? 1 : 0), 1, g.height, GREEN)
    const edge = isCovered ? DEEP : PALE
    g.box(1, 2 * row - 2, wide, 4, edge)
    g.box(2, 2 * row - 1, wide - 2, 2, NIGHT)
    g.box(wide + 1, 2 * row - 1, 1, 2, edge)
  })
  frame(c, view, 0x3a3450)
  const notches = NOTCHES.filter(notch => t >= marks[notch]).length
  const text = `${isCovered ? 200 : 20 * notches}%`
  const room = wide - 2
  const words = text.padStart(Math.ceil((room + text.length) / 2)).padEnd(room)
  const lit = isCovered ? room : Math.round((room * notches) / NOTCHES.length)
  const color = hex(LEVELS[Math.max(0, notches - 1)]!)
  const x = glass.x + 2
  return [
    { row, x, text: words.slice(0, lit), color: DEEP, back: color },
    { row, x: x + lit, text: words.slice(lit), color, back: NIGHT },
  ]
}

// ---------- the speakers ----------

const [BODY, RIM, PAPER, CAP, AIR] = [0x1c182b, 0x4b4468, 0x2a2540, 0x7a70a0, 0xd9ccff]

// The stack stands beside the singer, and where there is no room for that between him
// and the bassist, one box of it; its top is on a row of words, and its cone in the
// lower box.
function stackOf({ H, level, at, hasPiece }: View) {
  const { foot } = standing(H, level)
  const { x, half, low, high } = hasPiece ? { x: at.piece, half: 5, low: 8, high: 13 } : { x: Math.floor((at.bassist + at.singer) / 2), half: 3, low: 7, high: 7 }
  return { x, half, low, foot, top: foot - high, cone: foot - low / 2 }
}
// How many rows lower it is: one with two pieces of work on it or more, and on a low stage
// as many as it takes for all that lies on it to be in the picture.
function sunk(view: View, cast: Cast<Mark>) {
  const { t } = view
  const here = WORK.filter(({ lands, goes }) => t >= cast.marks[lands] && t <= cast.marks[goes])
  return Math.max(between(t, pressed(cast)) > 1.5 * WEIGHT ? 1 : 0, here.length - stackOf(view).top / 2)
}

const speakers: Paint<Mark> = (c, view, cast) => {
  const { t } = view
  const { x, half, low, foot, top, cone } = stackOf(view)
  const from = top + 2 * sunk(view, cast)
  const box = (y: number, to: number, side: number) => {
    c.box(x - side, y, 2 * side + 1, to - y, RIM)
    c.box(x - side + 1, y + 1, 2 * side - 1, to - y - 1, BODY)
  }
  if (view.hasPiece) {
    box(from, foot - low, half - 1)
    for (const side of [-3, 2]) c.box(x + side, from + 2, 2, 2, CAP)
  }
  box(Math.max(from, foot - low), foot, half)
  // The cone, larger for an instant at each «pom».
  const isOut = POMS.some(pom => t >= cast.marks[pom] && t < cast.marks[pom] + 0.2)
  const [r, y] = [half - (isOut ? 1 : 2), Math.max(cone, from + 1)]
  c.disc(x, y, r, isOut ? RIM : PAPER)
  c.disc(x, y, r > 3 ? 2 : 1, isOut ? AIR : CAP)
}

// The air it moves: a ring that goes out behind the band, and thins as it widens.
const air: Paint<Mark> = (c, view, { marks }) => {
  const { x, cone } = stackOf(view)
  for (const pom of POMS) {
    const past = ramp(view.t, marks[pom], BREATH)
    if (!past || past === 1) continue
    const r = inColumns(view, reachOf(pom)) * (1 - 0.8 * (1 - past) ** 2)
    around(r, (dx, dy) => {
      const near = 1 - Math.abs(Math.hypot(dx, dy) - r + 2) / 2.5
      if (near > 0) c.tint(x + dx, cone + dy, AIR, 0.7 * near * (1 - past))
    })
  }
}

// ---------- the work ----------

const INK = 0x241019
// The three of them, in the order of WORK: what is written on each, how far to the side
// it is, and its colour.
const SLABS = [
  { text: ' TICKET ', shift: 0, back: 0xffd23f },
  { text: '  MAIL  ', shift: 0, back: 0xe6f3ff },
  { text: ' RIUNIONI ', shift: -1, back: 0xff8ac4 },
]
// One of them lying in its place, `high` rows over it.
const lying = (view: View, cast: Cast<Mark>, i: number, high = 0): Label => {
  const { x, top } = stackOf(view)
  const { text, shift, back } = SLABS[i]!
  return { row: top / 2 + sunk(view, cast) - i - 1 - high, x: x - text.length / 2 + shift, text, color: INK, back }
}

const work: Paint<Mark> = (_c, view, cast) =>
  WORK.flatMap(({ lands }, i) => {
    const fallen = ramp(view.t, cast.marks[lands] - fallOf(cast), fallOf(cast)) ** 2
    return fallen ? [lying(view, cast, i, Math.round((1 - fallen) * 6))] : []
  })

// Off they go from where they lay, over and over: too fast to be read, each a board of its
// colour, darker along its foot. On a low stage they go along the top of the picture.
const blown: Paint<Mark> = (c, view, cast) =>
  WORK.flatMap(({ goes, up, turn }, i) => {
    const at = cast.marks[goes]
    const lay = lying({ ...view, t: Math.min(view.t, at) }, cast, i)
    const p = ramp(view.t, at, FLIGHT)
    if (!p) return [lay]
    if (p === 1) return []
    const { text, back } = SLABS[i]!
    const [way, angle, half] = [flown(p, up), (p * turn * Math.PI) / 180, text.length / 2]
    const [x, y] = [stackOf(view).x + inColumns(view, way.x), Math.max(1, 2 * lay.row + 1 + inRows(view, way.y))]
    around(half, (dx, dy) => {
      const [along, across] = [dx * Math.cos(angle) + dy * Math.sin(angle), dy * Math.cos(angle) - dx * Math.sin(angle)]
      if (Math.abs(along) <= half && Math.abs(across) < 1.6) c.dot(x + dx, y + dy, across > 0.5 ? mix(back, INK, 0.45) : back)
    })
    return []
  })

// ---------- the heartbeat ----------

const PULSE = 0xff5c7a
// One beat, a column at a time: how much of the peak each is.
const BEAT = [0, 0.5, 1, 0.5, -0.33]

// Along the wall as far as the window, a beat every half of it.
const heartbeat: Paint<Mark> = (c, view, cast) => {
  const { at, marks, tempo } = cast
  const { t, W, glass } = view
  if (!glass) return
  const { base, peak } = beatAt(between(t, risen(cast)))
  const [foot, high, gap] = [Math.round(inRows(view, base)) - 2, inRows(view, peak), W / 2]
  const gone = (gap * paced(t - at.from, 10)) / tempo.bar
  const up = (column: number) => high * (BEAT[column - 6] ?? 0)
  const to = (glass.x - 1) * ramp(t, at.from, at.settled - at.from)
  for (let x = Math.ceil(glass.x * ramp(t, marks.charges, at.to - marks.charges)); x < to; x++) {
    const column = Math.round((((x - gone) % gap) + gap) % gap)
    c.line(x, foot - up(column), x, foot - (up(column) + up(column + 1)) / 2, PULSE)
  }
}

// ---------- the colleague ----------

const [DIM, CLOSED] = [mix(SKIN, BLACK, 0.3), 0x5c3021]
const [STEEL, SCREEN, GLOW] = [0x7e87a8, 0xe2f5ff, 0x9fe0ff]
const [SHOE, CASE] = [0xe6e9f5, 0x3a3450]

// He sits at the foot of the drums, turned to the singer: the top left of his body when
// he is upright, and what he sits on, which is under all of it.
function seatOf({ H, level, at }: View) {
  const { feet, riser } = standing(H, level)
  const y = feet - riser + 1
  return { x: at.drums - 4, y, seat: Math.min(y + 5, H - 1) }
}

// Something of his keeps time, from a moment on until the song is over.
const isInTime = (t: number, from: number, { farewell, tempo }: Cast<Mark>) => t >= from && t < farewell && (t - from) % (2 * tempo.beat) < 0.2

const colleague: Paint<Mark> = (c, view, cast) => {
  const { t, H, level } = view
  if (level === 'small') return
  const { marks } = cast
  const { x, y, seat } = seatOf(view)
  // He is asleep when he is halfway down.
  const [isAsleep, isUp, isShut, isCheering] = [t >= marks.nodsOff + 0.6 && t < marks.pom1, t >= marks.looksUp, t >= shutAt(cast), t >= armsUpAt(cast)]
  const skin = isShut ? SKIN : DIM
  // The more he is bent the farther his head is over the laptop, and the lower; what is
  // near the screen is lit by it.
  const lean = between(t, bent(cast).flat()) / 9 + (isInTime(t, marks.nodsAlong, cast) ? 1 : 0)
  const head = y + (lean > 1.5 ? 1 : 0)
  const leftOf = (row: number) => x - Math.round((lean * (seat - row)) / (seat - y))
  for (let row = head; row < seat; row++) {
    c.box(leftOf(row), row, 8, 1, skin)
    if (!isShut) [0.55, 0.35, 0.15].forEach((lit, i) => c.tint(leftOf(row) + i, row, GLOW, lit))
  }
  const eyes = isShut ? seat - 4 : head + (isUp ? 1 : 2)
  for (const eye of isShut ? [1, 6] : [0, 5]) c.dot(leftOf(eyes) + eye, eyes, isAsleep ? CLOSED : BLACK)
  // A smile, and then his mouth is open.
  if (isShut) c.box(x + 3, seat - 1, 2, 1, MOUTH)
  if (isShut) for (const corner of isCheering ? [3, 4] : [2, 5]) c.dot(x + corner, seat - 2, MOUTH)
  // The case he sits on, and his knees; on them the laptop, its lid up until the song is
  // over, and his hand; and his shoes.
  c.box(x, seat, 9, H - seat, CASE)
  c.box(x - 4, seat, 5, 1, skin)
  c.box(x - 6, seat - 1, 6, 1, STEEL)
  if (!isShut) [STEEL, SCREEN].forEach((color, i) => c.box(x - 7 + i, y, 1, seat - 1 - y, color))
  if (!isCheering) c.box(x - 2, seat - 1, 2, 1, skin)
  c.box(x - 5, H - (isInTime(t, marks.overflows, cast) ? 2 : 1), 2, 1, SHOE)
  c.box(x - 2, H - 1, 2, 1, SHOE)
}

// His arms up, at the sides of the drum.
const armsUp: Paint<Mark> = (c, view, cast) => {
  if (view.level === 'small' || view.t < armsUpAt(cast)) return
  const { x, y } = seatOf(view)
  for (const side of [-3, 9]) c.box(x + side, y - 4, 2, 7, SKIN)
  for (const side of [-1, 8]) c.dot(x + side, y + 2, SKIN)
}

export const TERMINAL: Terminal<'work' | 'heartbeat', Mark> = {
  thing: STICK,
  window: battery,
  piece: speakers,
  setting: { back: air, middle: (c, view, cast) => (view.hasPiece ? undefined : speakers(c, view, cast)), front: colleague },
  heart: { middle: blown },
  events: { work: { middle: work }, heartbeat: { back: heartbeat } },
  farewell: { front: armsUp },
}
