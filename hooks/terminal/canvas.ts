import * as colors from '../kit/colors'
import type { Point } from '../kit/time'
import { between, toward } from '../kit/time'

// The pixels of the terminal's stage: its colours, the canvas everything is drawn
// on, and the words that are written over it.

export const BLACK = 0x000000
const hexes = new Map<string, number>()
export function hex(color: string) {
  let value = hexes.get(color)
  if (value === undefined) {
    const digits = color.slice(1)
    value = parseInt(digits.length === 3 ? [...digits].map(d => d + d).join('') : digits, 16)
    hexes.set(color, value)
  }
  return value
}

// From one colour to another, `k` of the way; through several of them, `part` of the whole
// way, from 0 to 1; and through some that the app names, each at its second.
const blend = (a: number, b: number, k: number) => Math.round(toward(a, b, k))
export const mix = (from: number, to: number, k: number) =>
  (blend((from >> 16) & 255, (to >> 16) & 255, k) << 16) | (blend((from >> 8) & 255, (to >> 8) & 255, k) << 8) | blend(from & 255, to & 255, k)
export function passing(part: number, colors: readonly number[]) {
  const at = part * (colors.length - 1)
  const i = Math.min(colors.length - 2, Math.floor(at))
  return mix(colors[i] ?? BLACK, colors[i + 1] ?? BLACK, at - i)
}
export const colorAt = (t: number, stops: readonly Point<string>[]) =>
  passing(between(t, stops.map(([at], i) => [at, i / (stops.length - 1)])), stops.map(([, color]) => hex(color)))

// The nearest colour a Raster shows: Claude Code paints sixteen steps to a
// channel. Taken here, a frame is what is seen, and one that looks like the
// last is the same.
const STEPS = Uint8Array.from({ length: 256 }, (_, value) => 17 * Math.round(value / 17))
const step = (value: number) => STEPS[value & 255] ?? 0
export const shown = (color: number) => (step(color >> 16) << 16) | (step(color >> 8) << 8) | step(color)

// The same as in the app.
export const GOLD = hex(colors.GOLD)
export const BRASS = hex(colors.BRASS)
export const MOUTH = hex(colors.MOUTH)
export const BRONZE = hex(colors.BRONZE)
export const GREEN = hex(colors.GREEN)
export const MAGENTA = hex(colors.MAGENTA)
export const CYAN = hex(colors.CYAN)

// The colours of a theatre: the gilding and its shade; the velvet, from the
// bottom of a fold to its top; the powder of the wigs and its shade.
export const [GILT, OLD_GILT] = [0xdda844, 0x885522]
export const VELVET = [0x4a0a18, 0x8a1426, 0xb01c34] as const
export const [POWDER, ASH] = [0xf4f1ea, 0xbbb4cc]

export function canvas(width: number, height: number) {
  const px = new Uint32Array(width * height)
  const get = (x: number, y: number) => px[y * width + x] ?? 0
  const dot = (x: number, y: number, color: number) => {
    const [cx, cy] = [Math.round(x), Math.round(y)]
    if (cx >= 0 && cx < width && cy >= 0 && cy < height) px[cy * width + cx] = color
  }
  // Lets what is under it through: `k` of the colour.
  const tint = (x: number, y: number, color: number, k: number) => {
    const [cx, cy] = [Math.round(x), Math.round(y)]
    if (cx >= 0 && cx < width && cy >= 0 && cy < height) px[cy * width + cx] = mix(get(cx, cy), color, k)
  }
  const box = (x: number, y: number, w: number, h: number, color: number) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, color)
  }
  const line = (x1: number, y1: number, x2: number, y2: number, color: number, k = 1) => {
    const steps = Math.max(1, Math.round(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))))
    for (let i = 0; i <= steps; i++) tint(x1 + ((x2 - x1) * i) / steps, y1 + ((y2 - y1) * i) / steps, color, k)
  }
  const ring = (cx: number, cy: number, r: number, color: number) => {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) {
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) if (Math.abs(Math.hypot(x - cx, y - cy) - r) < 0.5) dot(x, y, color)
    }
  }
  const disc = (cx: number, cy: number, r: number, color: number) => {
    for (let y = -Math.ceil(r); y <= r; y++) for (let x = -Math.ceil(r); x <= r; x++) if (Math.hypot(x, y) <= r + 0.3) dot(cx + x, cy + y, color)
  }
  // From side to side, one colour under the other.
  const bands = (top: number, foot: number, colors: readonly number[]) => {
    for (let y = top; y < foot; y++) box(0, y, width, 1, colors[Math.floor(((y - top) / (foot - top)) * colors.length)] ?? BLACK)
  }
  // Rows of letters, each a colour; '.' lets what is behind show.
  const art = (x: number, y: number, rows: readonly string[], colors: Readonly<Record<string, number>>) => {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const color = colors[row[i] ?? '.']
        if (color !== undefined) dot(x + i, y + j, color)
      }
    })
  }
  return { width, height, get, dot, tint, box, line, ring, disc, bands, art, copy: () => px.slice() }
}
export type Canvas = ReturnType<typeof canvas>

// Words written over the pixels, a letter to a cell; `back` is the board they
// are on, spaces included, where they have one. Those that are on the wall
// (`isBehind`) are hidden by whatever stands before it.
export type Label = { row: number; x: number; text: string; color: number; back?: number; isBehind?: boolean }

// A picture in pixels: its rows, and the colour of each letter; and its rows the other way
// round, as in a mirror.
export type Picture = { rows: readonly string[]; colors: Readonly<Record<string, number>> }
export const mirrored = (rows: readonly string[]) => rows.map(row => [...row].reverse().join(''))
