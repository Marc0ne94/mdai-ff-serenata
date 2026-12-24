import type { Paint, Terminal } from '../../engine/contract'
import { between, ramp, softly, toward } from '../../kit/time'
import type { Canvas, Label, Picture } from '../../terminal/canvas'
import { BLACK, BRASS, GOLD, mix } from '../../terminal/canvas'
import { SKIN, standing } from '../../terminal/claudes'
import { frame, inWindow } from '../../terminal/shapes'
import type { View } from '../../terminal/view'
import { underSign } from '../../terminal/view'
import type { Mark } from './stage'
import { flightOf, LIGHTS, litAt, LOBE, NAMED, NAMES, petalsFall, reachedAt, SHINES, trailFades, WAITS } from './stage'

// In principio in a terminal: the same sky and the same table; the heart of stars around
// the singer, its thread straight from a star to the next; and Cupid, where there is room
// for him, on the wall to the left.

const [WHITE, PALE, GOLDEN, WARM] = [0xffffff, 0xecd9dc, 0xffd27a, 0xffab33]
const [IVORY, ROSE, WINE] = [0xf6ecd9, 0x99405c, 0x7d2b47]

const LETTER: Picture = { rows: ['FFFFF', 'PFFFP', 'PPRPP', 'PPPPP'], colors: { P: 0xfff8e8, F: 0xd6bd92, R: 0xc2183c } }

// What lights up does it in four steps, the first of them at once, so that a terminal has
// little to write.
const lit = (t: number, from: number, took: number) => Math.ceil(4 * ramp(t, from, took)) / 4

// A star: a pixel, and half its light on the four beside it.
const AROUND = [[0, -1], [-1, 0], [1, 0], [0, 1]] as const
function star(c: Canvas, x: number, y: number, light: number) {
  for (const [dx, dy] of AROUND) c.tint(x + dx, y + dy, GOLDEN, 0.5 * light)
  c.tint(x, y, WHITE, light)
}

// ---------- the window ----------

// Two stars at the sides and one between them, higher, each over its name; a low glass
// has room for the stars alone.
type Glass = NonNullable<View['glass']>
const isLow = ({ h }: Glass) => h < 6
function placesIn(glass: Glass) {
  const [w, y] = [glass.w, glass.h - (isLow(glass) ? 1 : 4)]
  return [[2, y], [w - 3, y], [w / 2 - 1, 0]] as const
}

const sky: Paint<Mark> = (c, view, { marks }) => {
  const { t, glass } = view
  if (!glass) return
  const places = placesIn(glass)
  inWindow(c, view, g => {
    g.bands(0, g.height, [0x111133, 0x111144, 0x221144])
    star(g, ...places[0], lit(t, marks.mav, LIGHTS))
    star(g, ...places[1], lit(t, marks.m2v, LIGHTS))
  })
  frame(c, view, 0x5a2036, BRASS)
  if (isLow(glass)) return
  return NAMES.flatMap(({ name, mark }, i): Label[] => {
    const [x, y] = places[i]!
    const light = lit(t, marks[mark] + NAMED, LIGHTS)
    return light ? [{ row: Math.floor((glass.y + y) / 2) + 1, x: glass.x + x - 1, text: name, color: mix(0x221144, 0xdcd6f2, light) }] : []
  })
}

// ---------- the table ----------

// Where its candles stand, in the order of the names: from its middle, and from its top.
const CANDLES = [[-2, -2], [2, -2], [0, -4]] as const

const table: Paint<Mark> = (c, { t, H, level, at: { piece } }, cast) => {
  const [x, tall] = level === 'big' ? [piece - 3, 5] : [piece - 2, 4]
  const top = H - 1 - tall
  c.box(x - 4, top, 9, 1, ROSE)
  for (let j = 1; j < tall; j++) {
    const half = j > 2 ? 5 : 4
    for (let i = -half; i <= half; i++) c.dot(x + i, top + j, i % 2 ? 0x5f1d36 : WINE)
  }
  // The daisy in its vase, to the left; then the candlestick, its three arms, and what
  // burns on them.
  c.box(x - 4, top - 2, 1, 2, 0x9fb4c8)
  for (const [i, j] of AROUND) c.dot(x - 4 + i, top - 4 + j, WHITE)
  c.dot(x - 4, top - 4, 0xffc53d)
  c.box(x - 1, top - 1, 3, 1, BRASS)
  c.box(x, top - 4, 1, 3, BRASS)
  c.box(x - 2, top - 3, 5, 1, BRASS)
  CANDLES.forEach(([i, j], nth) => {
    c.box(x + i, top + j - 3, 1, 3, 0xdccbab)
    // Its flame and its light come up together here; the light not as far down as up.
    const light = lit(t, litAt(cast)[nth]!, 1.2)
    if (!light) return
    for (let dy = -3; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) if (Math.hypot(dx, dy) < 3.2) c.tint(x + i + dx, top + j - 5 + dy, 0xff9d3f, 0.12 * light)
    c.dot(x + i, top + j - 4, 0xffe08a)
    if (light > 0.5) c.dot(x + i, top + j - 5, WARM)
  })
}

// ---------- the heart of stars ----------

// One side of it at each size, star by star from the gap to the tip: how far each is
// from the middle, and how high over the tip.
const SIDES = {
  big: [[0, 18], [2, 19], [6, 20], [11, 18], [13, 14], [10, 6], [0, 0]],
  middle: [[0, 14], [2, 15], [5, 16], [8, 15], [10, 11], [8, 5], [0, 0]],
  small: [[0, 8], [1, 9], [3, 10], [6, 9], [7, 7], [6, 3], [0, 0]],
} as const

// The pixels of its thread, each with how many stars down its side it is: those of the
// stars themselves are whole numbers. And two of them: the one in the gap, and the one
// the arrow comes to. Where it would go over the sign, all of it is less tall.
function heartOf(view: View) {
  const { H, level, at: { singer } } = view
  const tip = H - 2
  const k = Math.min(1, (tip - underSign(view)) / Math.max(...SIDES[level].map(([, up]) => up)))
  const stars = SIDES[level].map(([x, up]) => [x, tip - Math.round(k * up)] as const)
  const side = stars.flatMap(([x, y], i) => {
    const [toX, toY] = stars[i + 1] ?? [x, y]
    const steps = Math.max(1, Math.abs(toX - x), Math.abs(toY - y))
    return Array.from({ length: steps }, (_, k) => ({ i: i + k / steps, x: Math.round(x + ((toX - x) * k) / steps), y: Math.round(y + ((toY - y) * k) / steps) }))
  })
  const thread = [true, false].flatMap(isLeft => side.map(one => ({ ...one, isLeft, x: isLeft ? singer - 1 - one.x : singer + one.x })))
  const starAt = (nth: number) => thread.find(({ i }) => i === nth)!
  return { thread, gap: starAt(0), lobe: starAt(LOBE) }
}

// Pale, drawn little by little, and open; a spark goes before what the arrow leaves.
const openHeart: Paint<Mark> = (c, view, { marks }) => {
  for (const { i, x, y, isLeft } of heartOf(view).thread) {
    const since = view.t - reachedAt(i, isLeft, marks)
    if (i < 1 || since < 0) continue
    if (since < 0.16 && view.t < marks.lands) c.dot(x, y, GOLDEN)
    else c.tint(x, y, PALE, Number.isInteger(i) ? 1 : 0.7)
  }
}

// Lit, and full of light.
const litHeart: Paint<Mark> = (c, view, { marks }) => {
  const light = lit(view.t, marks.closes, SHINES)
  if (!light) return
  const { thread } = heartOf(view)
  for (const x of new Set(thread.map(one => one.x))) {
    const column = thread.filter(one => one.x === x).map(one => one.y)
    for (let y = Math.min(...column); y <= Math.max(...column); y++) c.tint(x, y, WARM, 0.25 * light)
  }
  for (const { x, y } of thread) for (const [dx, dy] of AROUND) c.tint(x + dx, y + dy, WARM, 0.12 * light)
  for (const { i, x, y } of thread) c.tint(x, y, Number.isInteger(i) ? 0xfff6dc : GOLDEN, light)
}

// The third star, from its place in the window, or from the wings where there is none,
// under the sign and along the top of the heart to the gap, over whoever is there: but
// no lower than the singer's hair, not to end up between his eyes.
const lastStar: Paint<Mark> = (c, view, { at, marks: { closes } }) => {
  const { t, W, H, level, glass } = view
  const { gap } = heartOf(view)
  const { front, foot } = standing(H, level)
  const ends = Math.min(gap.y, foot - front.legs - front.body)
  const [top, sets] = [underSign(view), toward(at.from, closes, WAITS)]
  const [fromX, fromY] = glass ? [glass.x + placesIn(glass)[2][0], glass.y] : [W - 3, 1]
  const u = ramp(t, sets, closes - sets)
  const gone = softly(u)
  const x = Math.round(toward(fromX, gap.x, gone))
  const y = Math.round(between(gone, [[0, fromY], [0.6, top], [0.9, top], [1, ends]]))
  if (u > 0 && u < 1) for (let j = 1; j <= 9; j++) c.tint(x + j, y, GOLDEN, 0.9 * (1 - j / 10))
  star(c, x, y, lit(t, at.from, 0.3))
  // The gap is two pixels wide, with the middle of the heart between them.
  if (u === 1) star(c, x + 1, y, 1)
}

// ---------- Cupid ----------

const CUPID: Picture = {
  rows: ['...HHHHH....', '...HHHHHH.B.', '...CKCCKC..B', '...CCCCCCCCB', '...LLLLLL..B', '...C.CC.C.B.'],
  colors: { H: GOLD, C: SKIN, K: BLACK, L: IVORY, B: BRASS },
}
const WING = ['W..', 'WW.', '.WW', '..W']

// He stops beside the bassist, or over him where the wall is short, but clear of his eyes;
// and shoots along it: the arrow is on his bow, then it goes as far as the lobe of the
// heart; on a lower stage a little down, as it has to go over the bassist's hair first.
const cupid: Paint<Mark> = (c, view, cast) => {
  const { t, H, level, at: { bassist } } = view
  if (level === 'small') return
  const { at, marks: { shoots, reaches } } = cast
  const { stops, leaves, gone } = flightOf(cast)
  const { lobe } = heartOf(view)
  const [here, high] = level === 'big' ? [bassist - 19, Math.max(0, H - 23)] : [bassist - 4, Math.min(0, H - 17)]
  const x = Math.round(between(t, [[at.from, here - 9], [stops, here], [leaves, here], [gone, here + 6]]))
  const y = Math.round(between(t, [[at.from, -6], [stops, high], [leaves, high], [gone, -7]]))
  c.art(x, y, CUPID.rows, CUPID.colors)
  c.art(x, y + (Math.floor(4 * t) % 2), WING, { W: WHITE })
  const tail = Math.round(between(t, [[shoots, x + 9], [reaches, lobe.x]]))
  const down = Math.round(between(t, [[shoots, 0], [reaches, lobe.y - high - 3]]))
  if (t >= shoots) c.line(here + 13, high + 3, tail - 1, high + 3 + down, PALE, 0.5 * (1 - lit(t, ...trailFades(cast))))
  if (t < reaches) c.box(tail, y + 3 + down, 5, 1, 0xffe7ad)
}

// The petals after him: where each lies on the floor, to the left of the bassist and to
// his right.
const PETALS = [[0.3, 2], [0.42, 0], [0.52, 3], [0.62, 1], [1.38, 3], [1.5, 2]] as const
const petals: Paint<Mark> = (c, view, cast) => {
  const { t, H, level, at: { bassist } } = view
  const { from, down } = petalsFall(cast)
  if (level === 'small' || t < from) return
  const above = Math.round((H - 14) * (1 - ramp(t, from, down - from)))
  PETALS.forEach(([x, y], i) => c.dot(x * bassist, H - 4 + y - above, i % 2 ? 0xff8fb0 : 0xe0315e))
}

export const TERMINAL: Terminal<'cupid', Mark> = {
  thing: LETTER,
  window: sky,
  piece: table,
  setting: { middle: openHeart },
  heart: { middle: litHeart, front: lastStar },
  events: { cupid: { middle: cupid, front: petals } },
}
