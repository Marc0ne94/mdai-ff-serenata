import type { Room } from '../../engine/contract'
import type { Canvas } from '../../terminal/canvas'
import { ASH, BRASS, GILT, mix, OLD_GILT, POWDER, VELVET } from '../../terminal/canvas'
import type { Body } from '../../terminal/claudes'
import { pool } from '../../terminal/shapes'
import type { View } from '../../terminal/view'

// The opera house, in a terminal: velvet and gold, a chandelier, the footlights, and a
// powdered wig on every head.

// A box of the house: nobody in it, a warm light at the back, its parapet of velvet.
function loge(c: Canvas, { light }: View, x: number, y: number) {
  const dark = 0x2a0a10
  c.box(x, y, 12, 12, GILT)
  c.box(x + 1, y + 1, 10, 5, dark)
  c.box(x + 3, y + 3, 6, 3, mix(dark, 0x885533, 0.6 * light))
  c.box(x + 4, y + 4, 4, 2, mix(dark, 0xaa7744, 0.8 * light))
  for (const j of [0, 1, 2]) for (const side of [x + 1 + j, x + 10 - j]) c.box(side, y + 1, 1, 3 - j, VELVET[2 - j] ?? 0)
  c.box(x, y + 6, 12, 1, GILT)
  c.box(x, y + 7, 12, 5, VELVET[1])
  for (const k of [1, 5, 9]) c.box(x + k, y + 8, 2, 2, OLD_GILT)
}

// The chandelier, over the bassist, its candles lit all evening.
const CHANDELIER = {
  colors: { G: GILT, D: OLD_GILT, W: 0xfff1c4 },
  big: ['......D......', '......G......', '.F..F.G.F..F.', '.W..W.G.W..W.', '.G..G.G.G..G.', '.GG.GGGGG.GG.', '..WGG.W.GGW..'],
  small: ['....D....', 'F.F.G.F.F', 'W.W.G.W.W', 'GGG.G.GGG', '..GGGGG..', '....W....'],
}
function chandelier(c: Canvas, { W, level, light }: View) {
  const x = Math.round(0.24 * W)
  const art = level === 'big' ? CHANDELIER.big : CHANDELIER.small
  pool(c, x, 2, 9, 9, 0xffcc77, 0.18 * light)
  c.line(x, 0, x, 1, OLD_GILT)
  c.art(x - ((art[0]?.length ?? 0) >> 1), 0, art, { ...CHANDELIER.colors, F: mix(0x553322, 0xffee99, light) })
}

// The pelmet along the top, in swags; on a low stage only its braid.
function pelmet(c: Canvas, { W, level }: View) {
  const swag = level === 'big' ? 12 : 10
  for (let x = 0; x < W; x++) {
    const deep = level === 'small' ? 0 : 1 + Math.round(1.4 * (1 - ((2 * (x % swag)) / (swag - 1) - 1) ** 2))
    c.box(x, 0, 1, deep, VELVET[x % 3] ?? 0)
    c.dot(x, deep, GILT)
  }
}

// The house round the stage: the pelmet and the gold arch under it; on
// a large stage the walls outside the arch, with a box; the footlights.
function theatre(c: Canvas, view: View) {
  const { W, H, floor, level } = view
  const isBig = level === 'big'
  const wall = isBig ? 12 : 0
  for (const x of [0, W - wall]) c.box(x, 0, wall, floor, 0x330a1a)
  if (level !== 'small') {
    for (const x of [wall, W - wall - 2]) {
      c.box(x, 0, 2, floor, GILT)
      for (let y = 4; y < floor - 1; y += 3) c.box(x, y, 2, 1, OLD_GILT)
    }
    chandelier(c, view)
  }
  pelmet(c, view)
  if (isBig) loge(c, view, 0, floor - 12)
  for (let x = 4; x < W; x += 8) {
    c.box(x - 1, H - 1, 3, 1, OLD_GILT)
    for (const i of [-1, 0, 1]) c.tint(x + i, H - 2, 0xffe9a8, i ? 0.35 : 1)
  }
}

// A powdered wig: high over the head, and in rolls of curls down its sides, as
// far as the arms.
function wig(c: Canvas, x: number, y: number, s: Body) {
  const [roll, high] = s.w > 12 ? [2, 3] : s.w > 8 ? [2, 2] : [1, 1]
  for (let j = 1; j <= high; j++) c.box(x + j - 1, y - j, s.w + 2 - 2 * j, 1, POWDER)
  // The smallest has it down on its forehead: on a low stage there is no room above.
  if (high === 1) c.box(x, y, s.w, 1, POWDER)
  for (const i of [s.w / 4, s.w / 2, (3 * s.w) / 4 - 1]) c.dot(x + i, y - 1, ASH)
  for (const side of [x - roll, x + s.w]) for (let j = -1; j < s.armY - 1; j++) c.box(side, y + j, roll, 1, j % 2 ? POWDER : ASH)
}

export const ROOM: Room = {
  wall: [0x220011, 0x331111, 0x441122],
  floor: [0x664433, 0x553322, 0x331111],
  edge: 0xaa7733,
  accent: 0xffd98a,
  beams: [0xffd98a, 0xff8fa0],
  sign: [0xffb84a, 0x1a0508],
  name: [0xffe9c4, 0x1a0508],
  riser: [0x5a1222, BRASS],
  curtain: [VELVET[0], VELVET[2]],
  room: theatre,
  hat: wig,
}
