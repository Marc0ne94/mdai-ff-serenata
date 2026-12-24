import type { Cast, Paint, Terminal } from '../../engine/contract'
import type { Point } from '../../kit/time'
import { between, ramp, toward } from '../../kit/time'
import type { Canvas, Picture } from '../../terminal/canvas'
import { BLACK, mix } from '../../terminal/canvas'
import { SKIN } from '../../terminal/claudes'
import { frame, inWindow, onWall } from '../../terminal/shapes'
import type { View } from '../../terminal/view'
import { inColumns, inSteps } from '../../terminal/view'
import type { Mark } from './stage'
import { BLINKS, clearOf, greyOf, GROWS, LIGHTS, PARTS, RISES, swellOf, wayOf, weatherOf } from './stage'

// Dipende da me in a terminal: the same storm over the same grey room, the one skiff
// that goes by behind the singer, its cloak at every size, and on the left the owl's
// own picture, as large as the wall and all in shadow.

const [CLOTH, LIT, DEEP, HEM] = [0x9c3328, 0xcc5a3e, 0x5e1b1a, 0xeedd99]
const [SEA, FOAM, FAR_SEA, FAR_FOAM] = [0x447766, 0xbbccbb, 0x334444, 0x668888]
const [PLANK, RIM] = [0x774422, 0xcc9955]
const [PALE, SHADE] = [0xbbccbb, 0x111a1c]

// A line of something drawn in the app, in its units: how far across it is at each
// height, from the top down. An outline has one on its left and one on its right.
type Edge = readonly Point[]
type Outline = readonly [left: Edge, right: Edge]
const isIn = ([left, right]: Outline, x: number, y: number) => x >= between(y, left) && x <= between(y, right)

const ROLL: Picture = { rows: ['BPPPB', 'RKKPR', 'RPPPR', 'RKPKR', 'RPPPR', 'BPPPB'], colors: { P: 0xeeddaa, R: 0xccaa66, K: 0x664433, B: PLANK } }

// ---------- the window ----------

const sea: Paint<Mark> = (c, view, cast) => {
  const { t } = view
  const { marks, tempo } = cast
  const { storm, calm, parting, light } = weatherOf(cast)
  inWindow(c, view, g => {
    const { width: w, height: h } = g
    const horizon = Math.max(1, h - 3)
    const rough = inSteps(4, Math.min(ramp(t, ...storm), 1 - ramp(t, ...calm)))
    const seen = (color: number) => mix(color, 0x223331, 0.5 * rough)
    g.bands(0, horizon, t < marks.opens ? [0xaabbb4] : [0xaaccdd, 0xddddcc, 0xffeecc])
    // One bank of cloud is there, the other comes up with the wind; and they part.
    const parted = Math.round((w / 2 + 1) * ramp(t, ...parting))
    const late = Math.round(0.4 * w * (1 - ramp(t, 0, marks.cloudsOver)))
    for (let y = 0; y < horizon; y++) {
      const middle = w / 2 + (y % 2 ? 0 : 1)
      g.box(0, y, Math.max(0, middle - parted), 1, seen(y ? 0x7f8d8a : 0x99a6a2))
      g.box(middle + parted + late, y, w, 1, seen(y ? 0x8b9895 : 0xa3aeaa))
    }
    const lit = inSteps(4, ramp(t, ...light))
    g.box(0, horizon, w, 1, seen(mix(0x7d9391, 0xbbeedd, lit)))
    g.box(0, horizon + 1, w, 2, seen(mix(0x557070, 0x55aa99, lit)))
    if (lit === 1) [4, 7, 9].forEach((wide, i) => g.box(Math.round(w / 2 - wide / 2) + (i % 2), horizon + i, wide, 1, 0xffffdd))
    else for (const [x, y] of [[2, 1], [3, 1], [9, 0], [10, 0], [7, 2], [8, 2]] as const) g.dot(x, horizon + y, seen(0xa9bab4))
    if (rough) for (let x = 0; x < w; x++) if ((x + Math.floor(2 * t)) % 5 < 2) g.dot(x, horizon + (x % 2), 0xaabbaa)
    // Very far away, somebody goes by with his cloak open.
    if (t < marks.sailsFar) return
    const x = Math.round(w - (w - 5) * ramp(t, marks.sailsFar, tempo.duration - marks.sailsFar))
    g.art(x, Math.max(0, horizon - 2), ['.LC.', 'LCCC', 'L.PP'], { L: LIT, C: CLOTH, P: PLANK })
  })
  frame(c, view, 0x7a7c78, 0xb4b8ae)
}

// ---------- the owl ----------

const FEATHERS = { F: 0x775544, D: 0x553322, B: 0xddcc99, Y: 0xffcc44, K: BLACK, S: 0x999988, s: 0x666666 }
const OWLS = {
  big: ['F.....F', 'FF...FF', '.FFFFF.', 'FYKFKYF', 'FYYDYYF', 'DFBBBFD', 'DFBFBFD', 'DFBBBFD', '.FFFFF.', '..Y.Y..'],
  small: ['F...F', 'FF.FF', 'YKFKY', 'FFDFF', 'DBBBD', 'DBBBD', '.FFF.'],
}
// Where she is, how wide, and on how high a stone.
function owlOf({ level, H, at: { piece } }: View) {
  const rows = level === 'big' ? OWLS.big : OWLS.small
  const [wide, stone] = [rows[0]?.length ?? 0, level === 'big' ? 6 : 5]
  return { rows, wide, stone, x: piece - Math.ceil(wide / 2) - 1, y: H - 1 - stone - rows.length }
}

// Her eyes are shut a little longer than in the app, for there are fewer frames to see
// it in; and her wing is up, and down again, at once.
const owl: Paint<Mark> = (c, view, { marks, tempo }) => {
  const { t } = view
  const { rows, wide, stone, x, y } = owlOf(view)
  const top = y + rows.length
  c.box(x, top, wide, 1, FEATHERS.S)
  for (let i = 1; i < wide - 1; i++) c.box(x + i, top + 1, 1, stone - 2, i % 2 ? FEATHERS.S : FEATHERS.s)
  c.box(x, top + stone - 1, wide, 1, FEATHERS.S)
  const isBlinking = (t / (BLINKS * tempo.bar)) % 1 > 0.96
  const seen = t < marks.looksOut ? rows : rows.map(cells => cells.replace('KFKY', 'KFYK'))
  c.art(x, y, seen, isBlinking ? { ...FEATHERS, Y: FEATHERS.B, K: FEATHERS.D } : FEATHERS)
  if (t >= marks.liftsWing && t < marks.shrinks + 0.5) c.box(x - 2, top - 5, 2, 2, FEATHERS.D)
}

// ---------- the light of the day ----------

// Grey over the whole room but the window; and when the clouds have gone it is clear,
// the more the nearer to the glass.
const CLEAR = [0xccc8a0, 0xa0ac8c, 0x778c7a, 0x557a7a, 0x44666a]
const day: Paint<Mark> = (c, view, cast) => {
  const { t, W, H, glass } = view
  const [grey, clear] = [inSteps(16, between(t, greyOf(cast))), inSteps(4, ramp(t, ...clearOf(cast)))]
  const [fromX, fromY] = glass ? [glass.x + glass.w / 2, glass.y + glass.h / 2] : [W, 0.2 * H]
  onWall(c, view, 1, (x, y) => {
    c.tint(x, y, 0x2a4a46, grey)
    const far = Math.floor((CLEAR.length * Math.hypot(x - fromX, y - fromY)) / W)
    c.tint(x, y, CLEAR[Math.min(far, CLEAR.length - 1)] ?? 0, 0.45 * clear)
  })
}

// ---------- the skiff ----------

// His cloak when it is full, in the frame of his feet: its two sides; how low its hem is,
// from the left to the right; and its seams.
const CLOAK: Outline = [
  [[-131, -78], [-113, -113], [-82, -135], [-41, -143], [6, -136]],
  [[-131, -78], [-127, -38], [-111, 0], [-86, 34], [-56, 62], [-28, 52], [0, 24]],
]
const HEMLINE: readonly Point[] = [[-136, 6], [-107, -10], [-69, -16], [-24, -12], [24, 0]]
const SEAMS: readonly Edge[] = [
  [[-130, -56], [-100, -92], [-76, -109], [-40, -112], [-13, -106]],
  [[-126, -32], [-100, -60], [-74, -76], [-45, -82], [-19, -78]],
  [[-110, 0], [-88, -25], [-66, -40], [-42, -49], [-21, -48]],
]
// Blown flat behind his shoulders at 0, full at 1; `k` pixels to a unit.
function cloak(c: Canvas, cx: number, feet: number, k: number, full: number) {
  const [wide, high] = [k * (0.43 + 0.57 * full), k * (0.31 + 0.69 * full)]
  for (let py = Math.floor(-131 * high); py < 6 * high; py++)
    for (let px = Math.floor(-143 * wide); px <= 62 * wide; px++) {
      const [x, y] = [(px + 0.5) / wide, (py + 0.5) / high]
      if (y < -131 || !isIn(CLOAK, x, y) || y > between(x, HEMLINE)) continue
      const isSeam = full > 0.6 && SEAMS.some(seam => y > (seam[0]?.[0] ?? 0) && Math.floor(between(y, seam) * wide) === px)
      // How far out this pixel is in the round gradient of the app's cloak.
      const far = Math.hypot((x - 41) / 209, (y + 49) / 137)
      const color = x < 24 && y + 1 / high > between(x, HEMLINE) ? HEM : isSeam || far < 0.3 ? DEEP : far < 0.75 ? CLOTH : LIT
      c.dot(cx + px, feet + py, color)
    }
}

// Bowed at the oar, a stroke forward and as much back; then he lets it go, and looks
// up; and then the heart: on his feet, his arms open, his eyes on where the wind goes.
const skiff: Paint<Mark> = (c, view, cast) => {
  const { t, H, level } = view
  const { at, heart, marks, tempo } = cast
  if (t >= heart.to) return
  const k = { big: 0.13, middle: 0.11, small: 0.08 }[level]
  const isRowing = t < marks.letsGo
  const pulls = isRowing && Math.floor((t - at.settled) / tempo.beat) % 2 ? 1 : 0
  const cx = Math.round(inColumns(view, between(t, wayOf(cast)))) + pulls
  const foot = H - (level === 'big' ? 2 : 1)
  const deck = foot - Math.max(2, Math.round(26 * k))
  const opens = ramp(t, heart.from, heart.settled - heart.from)
  const feet = deck - Math.round(13 * k * opens)
  cloak(c, cx, feet, k, opens)

  const [wide, high] = [Math.round(48 * k), Math.round(38 * k)]
  const [x, y] = [cx - Math.floor(wide / 2) + (isRowing ? 1 - pulls : 0), feet - high]
  c.box(x, y, wide, high, SKIN)
  if (feet < deck) for (const leg of [x + 1, x + wide - 2]) c.box(leg, feet, 1, deck - feet, SKIN)
  for (let i = 1; i <= Math.round(38 * k * opens); i++) for (const arm of [x - i, x + wide - 1 + i]) c.box(arm, y + (i > 2 ? 0 : 1), 1, level === 'big' ? 2 : 1, SKIN)
  const [glance, bow] = isRowing ? [1, 1] : [t < heart.from + PARTS ? 0 : -1, 0]
  // With a pixel between his eyes at least, or they are a mouth.
  const apart = Math.max(2, wide - 3)
  const eye = x + Math.min(1 + glance, wide - 1 - apart)
  for (const seen of [eye, eye + apart]) c.dot(seen, y + 1 + bow, BLACK)

  const half = Math.round(58 * k)
  for (let i = 0; i < foot - deck; i++) c.box(cx - half + i, deck + i, 2 * (half - i) + 1, 1, i ? PLANK : RIM)
  for (const end of [-1, 1]) c.dot(cx + end * (half + 1), deck - 1, RIM)
  if (isRowing) c.line(cx + 30 * k, deck - 1, cx + (pulls ? 16 : 50) * k, foot, RIM)
}

// ---------- the sea it is on ----------

// Waves that break to the left, their crests a pixel out over the hollow before them.
function row(c: Canvas, foot: number, long: number, high: number, past: number, water: number, foam: number) {
  if (high <= 0) return
  for (let x = c.width; x >= 0; x--) {
    const u = (x + past) % long
    const y = foot - Math.round(high * Math.max(0, 1 - u / (0.8 * long)))
    c.box(x, y, 1, c.height - y, water)
    c.dot(x, y, foam)
    if (!u) c.dot(x - 1, y, foam)
  }
}
// How high the two rows are now, of so much at each size: in steps, as all that is
// large here.
const [NEAR, FAR] = [{ big: 2.6, middle: 2, small: 1.4 }, { big: 3.8, middle: 2.8, small: 0 }]
const highOf = (sizes: typeof NEAR, { t, level }: View, cast: Cast<Mark>) => sizes[level] * inSteps(8, between(t, swellOf(cast)))
// And how many pixels they have gone by, at so many a second.
const gone = (t: number, rate: number) => Math.floor(rate * t)
const farRow: Paint<Mark> = (c, view, cast) => row(c, view.H - (view.level === 'big' ? 4 : 3), 11, highOf(FAR, view, cast), gone(view.t, 0.7), FAR_SEA, FAR_FOAM)
const nearRow: Paint<Mark> = (c, view, cast) => row(c, view.H - 1, 9, highOf(NEAR, view, cast), gone(view.t, 3), SEA, FOAM)

// ---------- the shadow ----------

// The right half of the app's owl, who is BROAD and TALL in all: the tufts above, and
// then the rest of her.
const [BROAD, TALL] = [122, 146]
const HALF: Outline = [
  [[-TALL, 52], [-132, 49], [-118, 36], [-108, 14], [-104, 0], [0, 0]],
  [[-TALL, 53], [-134, 60], [-118, BROAD / 2], [-104, 48], [-88, 35], [-60, 46], [-34, 40], [-8, 20], [0, 0]],
]
// The shadow of a beast in a patch of pale light, its horns over the bassist; it lifts
// a wing when she does, and before the light goes it is beside her, and no larger than
// she is.
const horns: Paint<Mark> = (c, view, { at, marks }) => {
  const { t, W, H, floor, hasPiece } = view
  if (!hasPiece) return
  const her = owlOf(view)
  const [left, right, top] = [Math.round(0.05 * W), Math.round(0.335 * W), H < 20 ? 2 : 3]
  // With the gust a little wider than the patch, and as high; and then as she is.
  const shrinks = (large: number, small: number) => between(t, [[marks.shrinks, large], [at.settled, small]])
  const grown = 0.85 + 0.15 * ramp(t, marks.secondGust, GROWS)
  const wide = shrinks((grown * (right - left)) / 120, her.wide / BROAD)
  const high = shrinks((grown * (floor - top)) / TALL, her.rows.length / TALL)
  const cx = shrinks(toward(left, right, 0.52), her.x - 3)
  const foot = shrinks(floor + 8 * (1 - ramp(t, at.from, RISES)), Math.max(her.y + 4, top + her.rows.length))
  const lit = inSteps(4, Math.min(ramp(t, at.from, LIGHTS), 1 - ramp(t, marks.goesOut, at.to - marks.goesOut)))
  const isLifted = t >= marks.liftsWing && t < marks.shrinks + 0.3
  for (let py = top; py < floor; py++)
    for (let px = left; px < right; px++) {
      const [x, y] = [(px + 0.5 - cx) / wide, (py + 0.5 - foot) / high]
      // From her shoulder to the end of the light, each feather a step lower.
      const isWing = isLifted && x < -20 && y > -92 + 0.12 * x && y < -46 + (px % 3) * 9 + 0.2 * x
      c.tint(px, py, isWing || (y >= -TALL && y <= 0 && isIn(HALF, Math.abs(x), y)) ? SHADE : PALE, 0.85 * lit)
    }
}

export const TERMINAL: Terminal<'headwind' | 'horns', Mark> = {
  thing: ROLL,
  window: sea,
  piece: owl,
  setting: { back: day },
  // It is told by the skiff, which is there already.
  heart: {},
  events: {
    headwind: {
      middle: (c, view, cast) => {
        farRow(c, view, cast)
        skiff(c, view, cast)
      },
      front: nearRow,
    },
    horns: { back: horns },
  },
}
