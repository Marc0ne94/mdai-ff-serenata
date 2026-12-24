import { random } from '../kit/random'
import type { Canvas, Label } from './canvas'
import { canvas, GOLD, mix } from './canvas'
import type { Player } from './claudes'
import { drummer } from './claudes'
import { rowsOfLetter, widthOf } from './letters'
import type { View } from './view'

// The drawings that more than one place, band or song has: what is seen in the window and
// round it, what hangs and stands along the wall, a light, the drum, a letter.

// What is seen in the window, over what is there already: painted in the glass's
// own pixels, and no farther than its edges.
export function inWindow(c: Canvas, { glass }: View, paint: (g: Canvas) => void) {
  if (!glass) return
  const { x, y, w, h } = glass
  const g = canvas(w, h)
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g.dot(i, j, c.get(x + i, y + j))
  paint(g)
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) c.dot(x + i, y + j, g.get(i, j))
}

// Whether a pixel is one of the glass's; or of what is `around` it, 1 for its frame.
export const isPane = ({ glass }: View, x: number, y: number, around = 0) =>
  glass !== undefined && x >= glass.x - around && x < glass.x + glass.w + around && y >= glass.y - around && y < glass.y + glass.h + around

// Each pixel of the stage but those, for what falls on the whole room and not on what is
// seen outside.
export function onWall(c: Canvas, view: View, around: number, paint: (x: number, y: number) => void) {
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (!isPane(view, x, y, around)) paint(x, y)
}

// The frame round it, and its sill.
export function frame(c: Canvas, { glass }: View, wood: number, sill = wood) {
  if (!glass) return
  const { x, y, w, h } = glass
  c.box(x - 1, y - 1, w + 2, 1, wood)
  for (const side of [x - 1, x + w]) c.box(side, y, 1, h, wood)
  c.box(x - 2, y + h, w + 4, 1, sill)
}

// A string of lights in swags along the top.
export function garland(c: Canvas, { W, light }: View, wire: number, bulbs: readonly number[]) {
  const swag = 20
  for (let x = 0; x < W; x++) {
    const u = (x % swag) / swag
    const y = Math.round(3 * (1 - (2 * u - 1) ** 2))
    c.dot(x, y, wire)
    if (x % 5 === 2) {
      const i = (x - 2) / 5
      c.dot(x, y + 1, mix(wire, bulbs[i % bulbs.length] ?? wire, 0.8 * light))
    }
  }
}

// A soft light round a point, `rx` by `ry` pixels: of one `strength`, or as strong as that
// says at each of them, told how far from the middle it is, from 0 to 1.
export function pool(c: Canvas, cx: number, cy: number, rx: number, ry: number, color: number, strength: number | ((far: number) => number)) {
  const at = typeof strength === 'number' ? () => strength : strength
  for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
    for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      const far = Math.hypot((x - cx) / rx, (y - cy) / ry)
      if (far < 1) c.tint(x, y, color, at(far))
    }
  }
}

// A flame that flickers, and the warm air around it, `light` of it.
export function flame(c: Canvas, t: number, x: number, y: number, seed: number, light = 1) {
  if (!light) return
  for (let j = -4; j <= 3; j++) for (let i = -5; i <= 5; i++) if (Math.hypot(i, j * 1.2) < 5) c.tint(x + i, y + j, 0xffb35c, 0.14 * light)
  const lean = Math.floor(t * 2.5 + seed * 7) % 3
  c.box(x, y - 1, 1, 2, GOLD)
  c.dot(x + (lean === 1 ? 1 : lean === 2 ? -1 : 0), y - 2, 0xff7b39)
}

export function column(c: Canvas, x: number, top: number, floor: number, stone: number, shade: number) {
  c.box(x - 3, top, 7, 1, stone)
  for (let y = top + 1; y < floor - 1; y++) for (let i = -2; i <= 2; i++) c.dot(x + i, y, i === -2 || i === 2 ? shade : i === 0 ? mix(stone, shade, 0.4) : stone)
  c.box(x - 3, floor - 1, 7, 1, shade)
}

const DRUM = {
  small: ['.RRRRR.', 'RWHWHWR', 'RWHHHWR', 'RWWHWWR', '.RRRRR.'],
  middle: ['..RRRRR..', '.RWWWWWR.', 'RWWHWHWWR', 'RWWHHHWWR', 'RWWWHWWWR', '.RWWWWWR.', '..RRRRR..'],
}

// The drum, and a cymbal at each side of it, which rings as a drop begins: `metal` is
// their colour; `R`, `W` and `H` the drum's rim, its skin and the heart on it, if any.
export function drumKit({ c, view, cx, feet }: Player, { isBig, half, isPlaying }: ReturnType<typeof drummer>, metal: number, { R, W, H = W }: Readonly<{ R: number; W: number; H?: number }>) {
  for (const side of [-1, 1]) {
    const sx = Math.round(cx) + side * (half - 2) - (side > 0 ? 1 : 0)
    const sy = feet - (isBig ? 8 : 5) - (side > 0 ? 1 : 0)
    c.box(sx, sy, 1, feet - sy, 0x6c6c7a)
    const tip = view.isCrash && Math.floor(view.t * 9) % 2 ? 1 : 0
    for (let i = -2; i <= 2; i++) if (isBig || Math.abs(i) < 2) c.dot(sx + i, sy + (tip ? Math.sign(i) : 0), metal)
  }
  const drum = isBig ? DRUM.middle : DRUM.small
  const boom = isPlaying && Math.floor(view.beats) % 2
  c.art(Math.round(cx) - (isBig ? 5 : 4), feet - drum.length, drum, { R: boom ? mix(R, 0xffffff, 0.35) : R, W, H })
}

// The colours of what is written on a board with some light on it, from 0 to 1: letters
// and board come together out of what is `under` them.
export const inLight = (under: number, [letters, board]: readonly [number, number], lit: number) => {
  const back = mix(under, board, lit)
  return { color: mix(back, letters, lit), back }
}
// A board that hangs over the band, its middle at `x`.
export const board = (x: number, row: number, text: string, color: number, back: number): Label => ({ row, x: Math.round(x - text.length / 2) - 1, text: ` ${text} `, color, back })

// A letter in pixels, its top left at `x`, `y`, each of them `broad` pixels wide.
export function letter(c: Canvas, x: number, y: number, char: string, color: number, broad = 1) {
  const wide = widthOf(char)
  rowsOfLetter(char).forEach((bits, j) => {
    for (let i = 0; i < wide; i++) if ((bits >> (wide - 1 - i)) & 1) c.box(x + broad * i, y + j, broad, 1, color)
  })
}

// Little stars, `many` of them, down to `foot`.
export function stars(c: Canvas, foot: number, many: number, seed: number) {
  const r = random(seed)
  for (let i = 0; i < many; i++) c.dot(r() * c.width, 1 + r() * (foot - 2), r() < 0.3 ? 0xeeeeff : 0x7777aa)
}
