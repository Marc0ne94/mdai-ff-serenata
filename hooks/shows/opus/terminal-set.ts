import type { Paint } from '../../engine/contract'
import { onNow, ramp } from '../../kit/time'
import type { Canvas, Picture } from '../../terminal/canvas'
import { canvas, GILT } from '../../terminal/canvas'
import type { Pose } from '../../terminal/claudes'
import { BEHIND, claude, SMALL, standing } from '../../terminal/claudes'
import { stars } from '../../terminal/shapes'
import type { View } from '../../terminal/view'
import type { Mark } from './times'
import { CREW, FLIES, HALF_TURN, PASSES } from './times'

// What is behind the band in a terminal: the set, that is a painted garden and, from
// «quinte» on, its bare back, with who works there; and in the finale, as that flies up,
// the house.

type Cloth = (c: Canvas, view: View) => void

// ---------- the garden ----------

// By night: two hills, the cypresses, a balustrade.
const garden: Cloth = (c, { W, floor }) => {
  c.bands(0, floor, [0x111c44, 0x1c3462, 0x2b4f7c, 0x3b6a93])
  stars(c, Math.round(0.6 * floor), W / 9, 17)
  for (const [top, high, long, late, color] of [[0.56, 0.12, 17, 0.6, 0x2d5a80], [0.72, 0.1, 12, 2.4, 0x1f4860]] as const) {
    for (let x = 0; x < W; x++) {
      const y = Math.round(floor * (top - high * Math.sin(x / long + late)))
      c.box(x, y, 1, floor - y, color)
    }
  }
  for (let i = 0; 13 * i < W; i++) cypress(c, 13 * i + (i % 2 ? 4 : 0), Math.round(floor * (i % 3 ? 0.3 : 0.48)), floor)
  c.box(0, floor - 4, W, 1, 0x7f9cbb)
  c.box(0, floor - 1, W, 1, 0x4f6c8c)
  for (let x = 0; x < W; x += 3) c.box(x, floor - 3, 1, 2, 0x4f6c8c)
}
// Each is lit on its left side.
function cypress(c: Canvas, x: number, top: number, foot: number) {
  for (let y = top; y < foot; y++) {
    const half = Math.round(1 + (y - top) / (foot - top))
    for (let i = -half; i <= half; i++) c.dot(x + i, y, i < half * 0.25 ? 0x1c4a4e : 0x0f2c33)
  }
}

// ---------- the wood ----------

// The other side of the flats, with their battens: four of them, or two on a small stage.
export const TIMBER = 0x8a6840
const wideOf = ({ W, level }: View) => W / (level === 'small' ? 2 : 4)
const wood: Cloth = (c, view) => {
  const { W, floor } = view
  const [wide, middle] = [wideOf(view), floor >> 1]
  c.box(0, 0, W, floor, 0x44342a)
  for (let x = 0; x < W; x += wide) for (const [y, foot] of [[1, middle], [middle, floor - 1]] as const) c.line(x + 1, foot, x + wide - 1, y, TIMBER, 0.7)
  for (const y of [middle, floor - 1]) c.box(0, y, W, 1, TIMBER)
  for (let x = 0; x <= W; x += wide) c.box(x - 1, 0, 2, floor, TIMBER)
}

// ---------- the house ----------

// As it is seen from the stage, three tiers of boxes in a horseshoe: as near as the
// columns at both ends, far away in the middle; and the stalls in the dark.
const house: Cloth = (c, { W, floor }) => {
  const eye = floor - 4
  c.bands(0, floor, [0x1a0810, 0x2a0f18, 0x3a141c])
  c.box(0, eye, W, floor - eye, 0x1a0910)
  for (let x = 0; x < W; x++) {
    const near = 0.5 + 0.5 * ((2 * x + 1) / W - 1) ** 2
    const parapets = [0.02, 0.36, 0.7, 1.04].map(high => Math.round(eye - high * eye * near))
    // The boxes of each tier: a post between one and the next, a head here and there, and
    // along the parapet a lamp every two of them.
    parapets.slice(0, 3).forEach((foot, i) => {
      const top = (parapets[i + 1] ?? 0) + 1
      const [isPost, isHead] = [x % 6 < 2, x % 6 === 3 + ((x + i) % 2) && (x * 7 + i) % 3 > 0]
      for (let y = top; y < foot; y++) c.dot(x, y, isPost || (isHead && y === foot - 1) ? 0x2c0e16 : 0x5e2f18)
      c.dot(x, foot, x % 12 === 0 ? 0xffe0a0 : 0x74501f)
    })
    if (x % 3 === 1) c.dot(x, floor - 3, 0x331520)
    if (x % 4 === 2) c.box(x, floor - 1, 2, 1, 0x442030)
  }
}

// ---------- from one to the next ----------

// A cloth on flats that turn, each on the middle of itself, `open` of the way.
function turning(c: Canvas, view: View, cloth: Cloth, open: number) {
  const { W, H, floor } = view
  const wide = wideOf(view)
  const flat = canvas(W, H)
  cloth(flat, view)
  for (let x = 0; x < W; x++) {
    const middle = wide * (Math.floor(x / wide) + 0.5)
    const away = x + 0.5 - middle
    if (Math.abs(away) < (open * wide) / 2) for (let y = 0; y < floor; y++) c.dot(x, y, flat.get(Math.floor(middle + away / open), y))
  }
}
// A cloth on its way up: as much of its foot as is still under the top, `rows` of it.
function flying(c: Canvas, view: View, cloth: Cloth, rows: number) {
  const { W, H, floor } = view
  const flat = canvas(W, H)
  cloth(flat, view)
  for (let y = 0; y < rows; y++) for (let x = 0; x < W; x++) c.dot(x, y, flat.get(x, y + floor - rows))
}

export const beyond: Paint<Mark> = (c, view, { marks: { turns, finale } }) => {
  const { t, floor } = view
  const turn = (t - turns) / HALF_TURN
  if (turn < 0) return garden(c, view)
  if (turn < 2) return turning(c, view, turn < 1 ? garden : wood, Math.abs(1 - turn))
  if (t < finale) return wood(c, view)
  house(c, view)
  const rows = Math.ceil(floor * (1 - ramp(t, finale, FLIES) ** 2))
  if (rows) flying(c, view, wood, rows)
}

// ---------- who works behind it ----------

// How each stands, on its word, and what it has on: who sews, who builds, who tries on a
// wig, who sings, in a helmet with horns and the plaits under it.
const HELMET: Picture = {
  rows: ['H..........H', 'HH........HH', '.HH.SSSS.HH.', '..HSSGGSSH..', '..GGGGGGGG..', '.Y........Y.', '.Y........Y.', '.Y........Y.', '.D........D.', '.Y.SSSSSS.Y.'],
  colors: { H: 0xf2e3bd, S: 0xc8cfdd, G: 0xffcc44, Y: 0xf2c14e, D: 0xb9822a },
}
type Worker = readonly [Pose, (c: Canvas, x: number, y: number) => void]
const WORKERS: Readonly<Record<(typeof CREW)[number], Worker>> = {
  sews: [{ lift: 0, arms: [0, 3] }, (c, x, y) => {
    c.box(x + 1, y - 1, 6, 1, 0xb9a7c7)
    c.box(x - 3, y + 5, 14, 3, 0xb01c34)
    c.box(x - 3, y + 7, 14, 1, 0xffcc44)
    c.line(x + 10, y - 2, x + 10, y + 1, 0xffffff)
  }],
  builds: [{ lift: 0, arms: [0, 1] }, (c, x, y) => {
    c.box(x + 1, y - 2, 6, 1, 0xf2b632)
    c.box(x - 1, y - 1, 10, 1, 0xf2b632)
    c.line(x + 10, y + 2, x + 13, y + 2, 0xc69a5c)
    c.box(x + 13, y + 1, 2, 3, 0xaab2c4)
  }],
  tries: [{ lift: 0, arms: [2, 0], gaze: 'left' }, (c, x, y) => {
    for (const [j, wide] of [10, 8, 8, 6, 4].entries()) c.box(x + 4 - wide / 2, y - j, wide, 1, j % 2 ? 0xd9a5b8 : 0xf3cfdc)
    c.box(x - 5, y - 1, 3, 4, 0xa9cfe0)
    c.box(x - 4, y + 3, 1, 2, GILT)
  }],
  sings: [{ lift: 0, arms: [0, 2], mouth: 1 }, (c, x, y) => c.art(x - 2, y - 5, HELMET.rows, HELMET.colors)],
}

// Where the conductor stands beside the singer, whose hand is not to be over his eye.
export const podiumOf = ({ H, level, at }: View) => {
  const { front } = standing(H, level)
  return Math.min(at.piece, at.singer - front.w / 2 - front.arm - 3)
}

// One in the place of the other, and of the conductor, from when the flats have their back
// to us until the light has gone on to the singer.
export const backstage: Paint<Mark> = (c, view, { at, marks }) => {
  const { t, H, level, hasPiece } = view
  if (!hasPiece || t < at.from + 2 * HALF_TURN || t >= marks.dims + PASSES) return
  const who = onNow(t, CREW.map(name => [marks[name] - 0.2, name] as const), 'sews')
  const [pose, wear] = WORKERS[who]
  claude(c, SMALL, podiumOf(view), standing(H, level).feet, BEHIND, pose, wear)
}
