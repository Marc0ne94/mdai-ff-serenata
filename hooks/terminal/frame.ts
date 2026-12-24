import type { Label } from './canvas'
import { mix, shown } from './canvas'
import type { Staging } from './stage'
import { stage } from './stage'
import type { Fit } from './view'
import { viewOf } from './view'
import type { Letter } from './words'
import { barAt, PLAYED, STRIP, wordsAt } from './words'

// The frame: the stage's pixels and the words, as the cells of a terminal.

const UPPER = 0x2580
const LOWER = 0x2584
const SPACE = 0x20
// The terminal's own colour, the shortest there is to write: a cell with no
// character in it has that for its letters.
const NONE = 0x1000000
// How bright a colour looks, near enough.
const light = (color: number) => 2 * ((color >> 16) & 255) + 4 * ((color >> 8) & 255) + (color & 255)

// A frame: for each cell, row by row, its character and its two colours, as a
// Raster takes them; and what is written on its stage, in sight or not.
export type Frame = { columns: number; rows: number; cells: Uint32Array; labels: readonly Label[] }

export function frameAt(second: number, size: Fit, staging: Staging): Frame {
  const { columns, rows } = size
  const { asked, closing, room } = staging
  const { song } = asked
  const t = Math.min(Math.max(0, second), song.duration)
  const cells = new Uint32Array(3 * columns * rows)
  const put = (x: number, row: number, code: number, color: number, back: number) => {
    if (x < 0 || x >= columns || row < 0 || row >= rows) return
    cells.set([code, color === NONE ? NONE : shown(color), shown(back)], 3 * (row * columns + x))
  }
  const drawn = size.stage ? stage(viewOf(asked, t, size), staging) : undefined
  if (drawn) {
    const { c, wall, labels } = drawn
    for (let row = 0; row < size.stage; row++) {
      for (let x = 0; x < columns; x++) {
        // The brighter of the two is always the letter's, so along a shape's edge,
        // above it or below, a colour is written once for many cells.
        const [top, bottom] = [shown(c.get(x, 2 * row)), shown(c.get(x, 2 * row + 1))]
        if (top === bottom) put(x, row, SPACE, NONE, top)
        else if (light(top) > light(bottom)) put(x, row, UPPER, top, bottom)
        else put(x, row, LOWER, bottom, top)
      }
    }
    for (const { row, x, text, color, back, isBehind } of labels) {
      if (row < 0 || row >= size.stage) continue
      ;[...text].forEach((char, i) => {
        if (x + i < 0 || x + i >= columns || (char === ' ' && back === undefined)) return
        const [top, bottom] = [c.get(x + i, 2 * row), c.get(x + i, 2 * row + 1)]
        const at = 2 * row * columns + x + i
        if (isBehind && (wall[at] !== top || wall[at + columns] !== bottom)) return
        put(x + i, row, char.charCodeAt(0), color, back ?? mix(top, bottom, 0.5))
      })
    }
  }
  const write = (row: number, letters: Letter[], from: number, played = 0) => {
    for (let x = 0; x < columns; x++) put(x, row, SPACE, NONE, x < played ? PLAYED : STRIP)
    letters.forEach(({ text, color }, i) => text !== ' ' && put(from + i, row, text.charCodeAt(0), color, from + i < played ? PLAYED : STRIP))
  }
  const [now, next] = wordsAt(song, t, columns, closing)
  const middle = (letters: Letter[]) => Math.floor((columns - letters.length) / 2)
  // With no row for the bar, the words' own row fills up as the song goes.
  if (size.hasWords) write(size.stage, now, middle(now), size.hasBar ? 0 : Math.round((columns * t) / song.duration))
  if (size.hasNext) write(size.stage + 1, next, middle(next))
  if (size.hasBar) write(rows - 1, barAt(song, t, columns, room.accent), 0)

  return { columns, rows, cells, labels: drawn?.labels ?? [] }
}

// The cells as a Raster takes them: little-endian words in base64.
export function encode({ cells }: Frame): string {
  const bytes = new Uint8Array(cells.length * 4)
  const view = new DataView(bytes.buffer)
  cells.forEach((word, i) => view.setUint32(i * 4, word, true))
  let text = ''
  for (let i = 0; i < bytes.length; i += 8190) text += String.fromCharCode(...bytes.subarray(i, i + 8190))

  return btoa(text)
}

// The frame as bare text, a row to a line.
export function textOf({ columns, rows, cells }: Frame): string {
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: columns }, (_, x) => String.fromCharCode(cells[3 * (row * columns + x)] ?? SPACE)).join(''),
  ).join('\n')
}
