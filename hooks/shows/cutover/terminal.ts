import type { Paint, Terminal } from '../../engine/contract'
import { between, ramp } from '../../kit/time'
import type { Canvas, Label, Picture } from '../../terminal/canvas'
import { GOLD, GREEN as LIT } from '../../terminal/canvas'
import { standing } from '../../terminal/claudes'
import { frame, inWindow } from '../../terminal/shapes'
import type { View } from '../../terminal/view'
import { inSteps, underSign } from '../../terminal/view'
import type { Mark } from './stage'
import { CRATES, FIRST, gone, HOURS, notchesOf, OPENS } from './stage'

// Cutover in a terminal: the production system is in the window; the queue goes along the
// wall over the heads, as far as the gate before the drums; and the morning is behind the
// bassist.

const [BROWN, RED, GREEN] = [0x885a33, 0xcc3338, 0x22aa55]
const [TAPE, BLOOD, FOREST] = [0xffe0aa, 0x2a0507, 0x04301a]
const [STEEL, EDGE, PALE, SCREEN] = [0x22252e, 0x5a5f6c, 0xcfd3e6, 0x03100a]

const CAN: Picture = { rows: ['.SSS.', 'BWLLB', 'BWLBB', 'BLLLB', 'BWLBB', '.SSS.'], colors: { S: PALE, B: 0x1f4fff, W: 0x7f9dff, L: 0xd6ff2e } }

// ---------- the terminal in the window ----------

// Its lines, the hour and how the import goes. A low glass has room for one only: the
// hour, or how the import goes when that `isLoud`.
function says({ glass }: View, hour: string, code: string, color: number, isLoud = false): Label[] {
  if (!glass) return []
  const line = (row: number, text: string, ink: number): Label =>
    ({ row, x: glass.x, text: text.padStart(Math.floor((glass.w + text.length) / 2)).padEnd(glass.w), color: ink, back: SCREEN })
  const clock = line(1, hour, hour === HOURS[0] ? PALE : GOLD)
  if (glass.h < 5) return [isLoud ? line(1, code, color) : clock]
  return [clock, line(2, code, color)]
}

// The production system, with the bar of the import along its foot.
const system: Paint<Mark> = (c, view, cast) => {
  const { t } = view
  inWindow(c, view, g => {
    g.box(0, 0, g.width, g.height, SCREEN)
    if (g.height > 5) notchesOf(cast).forEach((at, i, { length }) => g.dot(((i + 0.5) * g.width) / length - 0.5, g.height - 1, t >= at ? LIT : 0x0f3a22))
  })
  frame(c, view, STEEL, EDGE)
  return says(view, HOURS[0], t < cast.marks.allClear ? 'IMPORT…' : 'RC 0 ✓', t >= cast.marks.queueRuns ? LIT : PALE)
}
const failed: Paint<Mark> = (_c, view) => says(view, HOURS[0], 'RC 8', 0xff4d4d, true)

// ---------- the switch to production ----------

const PANEL = 0x2a2d36
// Its lever falls by itself, and once it is down its lamps are green.
const lever: Paint<Mark> = (c, { t, H, at: { piece } }, { marks }) => {
  const [x, top] = [piece - 5, H - 11]
  c.box(x, top, 11, 10, EDGE)
  c.box(x + 1, top + 1, 9, 8, PANEL)
  c.box(x + 5, top + 3, 1, 5, 0x0c0d12)
  const down = Math.round(between(t, [[marks.leverFalls, 0], [marks.queueRuns, 4]]))
  c.box(x + 5, top + 3 + Math.min(down, 2), 1, 3, 0x9aa0ad)
  c.box(x + 4, top + 3 + down, 3, 1, 0xe0312e)
  for (const i of [2, 8]) c.dot(x + i, top + 7, t >= marks.queueRuns ? LIT : 0xf0484a)
  return [{ row: (top + 1) / 2, x: x + 3, text: 'PROD ', color: PALE, back: PANEL }]
}

// ---------- the queue ----------

// A crate is seven pixels by four; the belt goes under them, and the gate is where it ends.
// On a small stage they go along the very top. Their labels are on the lower half of them,
// or on the upper one where the singer's head hides that.
const [CRATE, GAP] = [7, 9]
function beltOf(view: View) {
  const { H, level, at } = view
  const top = level === 'small' ? 0 : underSign(view)
  const foot = top + 4
  const { front, foot: feet } = standing(H, level)
  const isHidden = feet - front.legs - front.body < foot
  return { top, row: top / 2 + (isHidden ? 0 : 1), foot, gate: at.drums - { big: 18, middle: 10, small: 8 }[level] }
}

const crate = (c: Canvas, x: number, y: number, wide: number, color: number) => c.box(x, y, wide, 4, color)

// Where the `nth` of those that are left is, from the gate.
const placeOf = (gate: number, nth: number) => gate - GAP * (nth + 1) + 1

const queue: Paint<Mark> = (c, view, cast) => {
  const { t, W } = view
  const { top, row, foot, gate } = beltOf(view)
  const isGreen = t >= cast.marks.queueRuns
  const isRed = !isGreen && t >= cast.heart.from
  const [color, tape] = isGreen ? [GREEN, FOREST] : isRed ? [RED, BLOOD] : [BROWN, TAPE]
  const labels: Label[] = []
  const past = Math.round(GAP * between(t, gone(cast))) / GAP
  for (let i = Math.floor(past); i < CRATES; i++) {
    const x = Math.round(placeOf(gate, i - past))
    if (x + CRATE < 0) break
    crate(c, x, top, CRATE, color)
    labels.push({ row, x: x + 2, text: isGreen ? ' ✓ ' : isRed ? 'RC8' : String(FIRST + i), color: tape, back: color, isBehind: !isRed })
  }
  // The tread, under the crates; then the gate, that hides whatever goes in.
  const run = Math.round(GAP * past) % 4
  for (let x = 0; x < gate; x++) c.dot(x, foot, (x - run + 4) % 4 < 2 ? EDGE : 0x3a3f4c)
  c.box(gate, top - 1, 7, 6, STEEL)
  c.box(gate + 1, top + 2, 5, 3, SCREEN)
  c.box(gate, top - 1, 7, 1, EDGE)
  // Beyond it the belt goes on, as far as the window.
  c.box(gate + 7, foot, (view.glass ? view.glass.x - 2 : W) - gate - 7, 1, 0x1a1c24)
  return labels.filter(({ x }) => x + 3 <= gate)
}

// The one at the gate, refused.
const refused: Paint<Mark> = (c, view) => {
  const { top, row, gate } = beltOf(view)
  const x = placeOf(gate, 0)
  crate(c, x, top, CRATE, RED)
  return [{ row, x: x + 2, text: 'RC8', color: BLOOD, back: RED }]
}

// ---------- SIAMO LIVE ----------

// Down on the empty belt, a letter a crate, as large as there is room for. The letters are
// on the upper half of the crates, over the heads: on a small stage that is the row of the
// sign, which is out by then. Where the heads are up there too, the letters go before them.
const siamoLive: Paint<Mark> = (c, view, { at, marks }) => {
  const { top, gate } = beltOf(view)
  const step = Math.max(2, Math.min(7, Math.floor(gate / 10)))
  return [...'SIAMO LIVE'].flatMap((letter, i): Label[] => {
    const from = i < 5 ? at.from : marks.liveFalls
    if (letter === ' ' || view.t < from) return []
    const [x, down] = [gate - step * (10 - i), ramp(view.t, from, 0.35) ** 2]
    crate(c, x, Math.round(top - 6 * (1 - down)), step - 1, GREEN)
    return down === 1 ? [{ row: top / 2, x: x + Math.floor((step - 1) / 2), text: letter, color: 0xffffff, back: GREEN }] : []
  })
}

// ---------- the shutter and the morning ----------

// Where it is: behind the bassist, from under the belt down to the floor.
function doorOf(view: View) {
  const { at, floor, level } = view
  const half = { big: 15, middle: 11, small: 7 }[level]
  const top = beltOf(view).foot + 2
  return { x: Math.max(1, at.bassist - half), top, wide: Math.min(at.bassist, half) + half - 1, tall: Math.max(0, floor - top) }
}

// As much of it as is down: its slats, and the strip at its foot.
function shutter(c: Canvas, x: number, top: number, wide: number, tall: number) {
  for (let y = 0; y < tall; y++) c.box(x, top + y, wide, 1, y === tall - 1 ? 0x7a6430 : y % 2 ? 0x0c0914 : 0x1a1528)
}

// Down all night.
const shut = (c: Canvas, view: View) => {
  const { x, top, wide, tall } = doorOf(view)
  c.box(x - 1, top - 1, wide + 2, tall + 1, 0x2a2540)
  shutter(c, x, top, wide, tall)
}

// It goes up; the sun comes up behind the roofs, and its light falls in along the floor.
const dawn: Paint<Mark> = (c, view, { at }) => {
  const { x, top, wide, tall } = doorOf(view)
  if (tall < 2) return
  const sky = [0x6f86c9, 0xf0b7b0, 0xffd9a0, 0xffe3a3]
  for (let y = 0; y < tall; y++) c.box(x, top + y, wide, 1, sky[Math.floor((y / tall) * sky.length)] ?? 0)
  const rise = Math.round(Math.min(5, tall - 1) * ramp(view.t, at.from, at.settled - at.from))
  for (let j = 0; j < rise; j++) c.box(x + 2, view.floor - 1 - j, 5, 1, 0xfff0b8)
  for (let i = 0; i < wide; i++) c.dot(x + i, view.floor - 1, [0, 1, 1, 3].includes(i % 5) ? 0x33204f : 0x55306a)
  const left = Math.round(tall * (1 - ramp(view.t, at.from, OPENS)))
  shutter(c, x, top, wide, left)
  const lit = inSteps(4, ramp(view.t, at.from, OPENS))
  for (let y = view.floor + 1; y < view.H; y++) for (let i = -2; i < wide + 2; i++) c.tint(x + i, y, 0xffa35c, 0.3 * lit)
}

export const TERMINAL: Terminal<'failure' | 'siamoLive' | 'dawn', Mark> = {
  thing: CAN,
  window: system,
  piece: lever,
  setting: {
    back: (c, view, cast) => {
      shut(c, view)
      return queue(c, view, cast)
    },
  },
  heart: { window: (c, view, cast) => (view.t < cast.marks.queueRuns ? failed(c, view, cast) : undefined) },
  events: {
    failure: { back: refused, window: failed },
    siamoLive: { back: siamoLive, window: (_c, view, { marks }) => (view.t >= marks.liveFalls ? says(view, HOURS[0], 'LIVE ✓', LIT, true) : undefined) },
    dawn: { back: dawn, window: (_c, view) => says(view, HOURS[1], 'LIVE ✓', LIT) },
  },
}
