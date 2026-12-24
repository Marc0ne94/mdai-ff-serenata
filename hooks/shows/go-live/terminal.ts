import type { Cast, Paint, Terminal } from '../../engine/contract'
import type { Point } from '../../kit/time'
import { between, onNow, ramp } from '../../kit/time'
import type { Canvas, Label, Picture } from '../../terminal/canvas'
import { BLACK, hex, mix } from '../../terminal/canvas'
import { SKIN, standing } from '../../terminal/claudes'
import { frame, inWindow, letter, pool } from '../../terminal/shapes'
import type { View } from '../../terminal/view'
import { along, swell } from '../../terminal/view'
import type { Mark } from './stage'
import { CIRCLES, FLIPS, HUSH, LIGHTS, PAGES, signsOf, TURN } from './stage'

// Go-live in a terminal: the traffic light in the window; the calendar; the three signs
// in a row along the top, which turn over one by one; the lorry in front of the band. On
// a small stage there are the signs and the telephone, and nothing else.

const NIGHT = 0x0b0e1f
const colorOf = (light: keyof typeof LIGHTS) => hex(LIGHTS[light])

const PHONE: Picture = { rows: ['...A.', 'BBBBB', 'BSSSB', 'BSSSB', 'BBBBB', 'BKBKB'], colors: { A: 0xa2abc6, B: 0x34509f, S: 0xd0f5df, K: 0x8fa0d6 } }

// ---------- the traffic light in the window ----------

// Its three lamps one over the other, and under it the wet road. The air around the red
// one comes and goes; around the green one it stands still, and halves as the lights go
// down.
const crossing: Paint<Mark> = (c, view, { marks, heart, tempo }) => {
  const { t } = view
  const isGreen = t >= marks.green
  const lit = colorOf(isGreen ? 'Green' : 'Red')
  const strength = isGreen ? (t < heart.from - HUSH ? 0.3 : 0.15) : 0.2 + 0.1 * swell((2 * t) / tempo.bar)
  inWindow(c, view, g => {
    const [x, foot] = [g.width / 2 - 2, 6]
    // Where the glass is low the green one is as far down as is seen.
    const y = isGreen ? Math.min(foot, g.height) - 2 : 0
    g.bands(0, foot - 1, [0x0c1322, 0x1a2740])
    g.box(0, foot - 1, g.width, 2, 0x0a0d16)
    pool(g, x + 1.5, y + 0.5, 5, 5, lit, strength)
    g.box(x, 0, 4, foot, NIGHT)
    ;(['Red', 'Amber', 'Green'] as const).forEach((lamp, i) => g.box(x + 1, 2 * i, 2, 2, mix(NIGHT, colorOf(lamp), 0.18)))
    g.box(x + 1, y, 2, 2, lit)
    g.box(x + 1, foot, 2, 1, mix(BLACK, lit, 0.5))
  })
  frame(c, view, 0x3a2a55, 0x4a3670)
}

// ---------- the calendar ----------

const [PAPER, BACK, INK, COVER, LEGS, SHADE] = [0xeee5d8, 0xc4bdb4, 0x2b2b38, 0xb3173f, 0x7a5442, 0x3a1d18]

// The page of the day; over it the one that is being turned, going up with its back to
// us; and on the last the red ring, in four strokes, where there is room for it.
const calendar: Paint<Mark> = (c, { t, H, level, at: { piece } }, { marks, heart }) => {
  const isBig = level === 'big'
  const wide = 11
  const [tall, legs] = isBig ? [9, 7] : [7, 3]
  const [x, top] = [piece - 7, H - legs - tall]
  // It goes dark with the lights, in four steps.
  const dusk = Math.floor(4 * ramp(t, heart.from - HUSH, HUSH)) / 4
  const patch = (i: number, j: number, w: number, h: number, color: number) => c.box(x + i, top + j, w, h, mix(color, SHADE, 0.65 * dusk))
  for (const lean of [-1, 0, 1]) c.line(x + 5 + 3 * lean, H - legs, x + 5 + 5 * lean, H - 1, lean ? LEGS : mix(LEGS, BLACK, 0.3))
  patch(0, -2, wide, 2, COVER)
  patch(0, 0, wide, tall, PAPER)

  const turned = PAGES.filter(mark => t >= marks[mark])
  const write = (text: string, from: number) => [...text].forEach((char, i) => letter(c, x + from + 4 * i, top + (tall - 5) / 2, char, INK))
  if (turned.length < PAGES.length) write(String(PAGES.length - turned.length), 4)
  else write(isBig ? 'GO' : 'GO!', isBig ? 2 : 1)
  const strokes = [[1, 0, wide - 2, 1], [0, 1, 1, tall - 2], [1, tall - 1, wide - 2, 1], [wide - 1, 1, 1, tall - 2]] as const
  if (isBig) for (const [i, j, w, h] of strokes.slice(0, Math.floor(4 * ramp(t, marks.ringed, CIRCLES)))) patch(i, j, w, h, colorOf('Red'))
  const last = turned.at(-1)
  if (last) patch(0, 0, wide, Math.round(tall * (1 - ramp(t, marks[last], FLIPS))), BACK)
}

// ---------- the signs ----------

const [PINE, EDGE, PAINT] = [0xe8bf80, 0x9a6530, 0x3a1a0c]
const CUP: Picture = { rows: ['PPPP..', 'WWWWPP', 'WWWW.P', '.WWPP.'], colors: { W: 0xffffff, P: PAINT } }

// Where they hang, clear of the sign over the stage and of the window; how large they
// are, with what room there is over the drummer, who stands the highest; and the row
// that is written on.
function hungIn({ W, H, level, hasPiece }: View) {
  const { back, feet, riser } = standing(H, level)
  const free = feet - riser - back.legs - back.body
  const isHigh = free >= 6
  return {
    xs: along(W, { big: [0.15, 0.325, 0.7], middle: [0.175, 0.325, 0.71], small: [0.13, 0.64, 0.87] }[level]),
    wide: level === 'big' ? 13 : hasPiece ? 11 : 9,
    tall: isHigh ? 6 : Math.max(2, Math.min(3, free)),
    row: isHigh ? 1 : 0,
    hasCup: isHigh && hasPiece,
  }
}

// Each of them at this moment: the light it is in, how far one side has closed and how
// far the other has opened.
function signsAt(view: View, cast: Cast<Mark>) {
  const { t } = view
  const { xs } = hungIn(view)
  return signsOf(cast).map(({ lit, turns, reached, code, words }, i) => {
    const [closed, open] = [ramp(t, turns, TURN / 2), ramp(t, turns + TURN / 2, TURN / 2)]
    return { x: xs[i] ?? 0, light: colorOf(onNow(t, lit, 'Blue')), reached, code, words, closed, open }
  })
}

// What one gives, half as much towards the edge: to the wall around it, and to the floor
// under it.
function halo(c: Canvas, view: View, x: number, color: number, strength: number) {
  const { H, floor } = view
  const { wide, tall } = hungIn(view)
  const spread = (y: number, rx: number, ry: number, most: number) => pool(c, x, y, rx, ry, color, far => (far < 0.75 ? most : most / 2))
  spread((tall - 1) / 2, 0.85 * wide, 1.15 * tall, strength)
  spread((H + floor) / 2, 1.15 * wide, (H - floor) / 2, 0.7 * strength)
}

// One side, as much of its width as is seen, and what it says once it is all there.
function side(c: Canvas, view: View, x: number, seen: number, text: string, [plank, edge, ink]: readonly [number, number, number]): Label[] {
  const { wide, tall, row } = hungIn(view)
  const half = Math.round((seen * (wide - 1)) / 2)
  c.box(x - half, 0, 2 * half + 1, tall, edge)
  // On the lowest stages there is no edge under what is written.
  if (half) c.box(x - half + 1, row, 2 * half - 1, Math.max(2, tall - 1 - row), plank)
  const label = text.length < 4 ? [...text].join(' ') : text
  return seen < 1 ? [] : [{ row, x: x - (label.length - 1) / 2, text: label, color: ink, back: plank }]
}

const halos: Paint<Mark> = (c, view, cast) => signsAt(view, cast).forEach(({ x, light, closed }) => closed || halo(c, view, x, light, 0.22))
const neons: Paint<Mark> = (c, view, cast) =>
  signsAt(view, cast).flatMap(({ x, light, code, closed, open }) => (open ? [] : side(c, view, x, 1 - closed, code, [NIGHT, mix(NIGHT, light, 0.85), light])))

const warmth: Paint<Mark> = (c, view, cast) => signsAt(view, cast).forEach(({ x, open }) => halo(c, view, x, colorOf('Warm'), 0.3 * open))
// The last word makes room for the cup, where there is any.
const boards: Paint<Mark> = (c, view, cast) =>
  signsAt(view, cast).flatMap(({ x, words, open }) => {
    const labels = open ? side(c, view, x, open, words, [PINE, EDGE, PAINT]) : []
    if (words !== 'TE' || !hungIn(view).hasCup || !labels.length) return labels
    c.art(x - 1, 1, CUP.rows, CUP.colors)
    return labels.map(label => ({ ...label, x: x - 4, text: words }))
  })

// ---------- the lorry ----------

const LORRY: Picture = {
  rows: [
    'YYYYYYYYYYYYY......',
    'YYYTTTYTTYYYY......',
    'YYYYTYYTYTYYY.RRRR.',
    'YYYYTYYTTYYYY.RGGGR',
    'YYYYTYYTYTYYY.ROKGR',
    'YYYYTYYTYTYYY.RRRRR',
    'YYYYYYYYYYYYYRRRRRL',
    '..KHK......KHK.....',
    '..KKK......KKK.....',
  ],
  colors: { Y: colorOf('Amber'), T: 0x3a2410, R: 0xd81b4f, G: 0xbfe6ff, O: SKIN, K: 0x0d0b12, H: 0x9a9ab0, L: 0xfff3b0 },
}

// Under each sign as its name is sung.
const lorry: Paint<Mark> = (c, view, cast) => {
  if (view.level === 'small') return
  const half = 10
  const way: readonly Point[] = [[cast.at.from, -half], ...signsAt(view, cast).map(({ reached, x }) => [reached, x] as const), [cast.at.settled, view.W + half]]
  c.art(Math.round(between(view.t, way)) - half, view.H - LORRY.rows.length, LORRY.rows, LORRY.colors)
}

export const TERMINAL: Terminal<'lorry', Mark> = {
  thing: PHONE,
  window: crossing,
  piece: calendar,
  setting: { back: halos, middle: neons },
  // As in the app, the painted sides open where the neon ones have closed.
  heart: { back: warmth, middle: boards },
  events: { lorry: { middle: lorry } },
}
