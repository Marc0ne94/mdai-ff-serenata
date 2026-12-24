import type { Moment, Paint, Terminal } from '../../engine/contract'
import { between, onNow, ramp, track } from '../../kit/time'
import type { Label, Picture } from '../../terminal/canvas'
import { BLACK, GOLD, mix } from '../../terminal/canvas'
import { standing } from '../../terminal/claudes'
import { frame, inWindow } from '../../terminal/shapes'
import type { View } from '../../terminal/view'
import { paced, underSign } from '../../terminal/view'
import type { Mark } from './stage'
import { breaths, DROPS, gaze, herLids, landsAt, LINES, LIT, SLIDES, theirLids, TUMBLES } from './stage'

// SAP in ogni casa in a terminal: the same house beside the singer, at every size, for
// all goes through her eyes. The fridge and the dog come where there is room for them,
// the washing machine and her sisters only on a big stage.

const [BLUE, APPROVED, WHITE, INK] = [0x1e6fd9, 0x2a9d5c, 0xffffff, 0x24130f]
const [SCREEN, SLATE, STEEL] = [0x0f1830, 0x2b2f3a, 0x8f979f]

const KEY: Picture = { rows: ['.GGG.', '.G.G.', '.GGG.', '..G..', '..GG.', '..GG.'], colors: { G: GOLD } }

// Where something is, to the pixel, that goes from one place to the next, each at its
// second.
const placeAt = (t: number, way: readonly (readonly [at: number, x: number, y: number])[]) => [Math.round(between(t, track(way, 1))), Math.round(between(t, track(way, 2)))] as const

// ---------- the list in the window ----------

// Two lines to a row; a low glass has room for the last one lit only.
const list: Paint<Mark> = (c, view, { marks }) => {
  const { t, glass } = view
  if (!glass) return
  inWindow(c, view, g => g.box(0, 0, g.width, g.height, SCREEN))
  frame(c, view, SLATE)
  const rows = Math.max(1, Math.floor((glass.h - 1) / 2))
  const cell = (row: number, x: number, wide: number, [name, from, to]: (typeof LINES)[number]): Label => {
    const isLit = t >= marks[from]
    return { row, x: glass.x + x, text: ` ${name}`.padEnd(wide), color: isLit ? WHITE : 0x7286ad, back: t >= marks[to] ? BLUE : isLit ? mix(SCREEN, BLUE, 0.5) : SCREEN }
  }
  const last = LINES.findLast(([, from]) => t >= marks[from])
  const lines = rows > 2 ? LINES.map((line, i) => cell(2 + Math.floor(i / 2), i % 2 ? 7 : 0, i % 2 ? glass.w - 7 : 7, line)) : last ? [cell(rows, 0, glass.w, last)] : []
  return rows > 1 || !last ? [{ row: 1, x: glass.x, text: ' HOME'.padEnd(glass.w), color: WHITE, back: BLUE }, ...lines] : lines
}

// ---------- the house ----------

// Her walls stand a pixel from the singer's arm, but not over the bassist, or he would
// have an eye behind them; where there is no room for that, halfway between the two. Her
// eyes are three pixels or four, with a shutter at each side of them if they have room.
const SIZES = { big: [4, 1, 10, 5, 1], middle: [3, 1, 9, 4, 1], small: [3, 0, 7, 2, 0] } as const
function plotOf({ level, H, at }: View) {
  const { front, back, foot } = standing(H, level)
  const [eye, side, tall, roof, gap] = SIZES[level]
  const wide = 2 * (eye + 2 * side) + 1
  const clear = Math.min(at.bassist + back.w / 2, Math.floor((at.bassist + at.singer - wide) / 2))
  const x = Math.max(clear, at.singer - front.w / 2 - front.arm - gap - wide)
  return { x, top: foot - tall, foot, wide, eye, side, roof, ridge: foot - tall - roof }
}

const house: Paint<Mark> = (c, view, cast) => {
  const { t, level } = view
  const { heart, marks } = cast
  const { x, top, foot, wide, eye, side, roof, ridge } = plotOf(view)
  // All but her eyes is in the dark until she has opened them.
  const dark = 0.5 * (1 - paced(ramp(t, heart.from + LIT.after, LIT.takes), 4))
  const inTheDark = (left: number, y: number, w: number, h: number, color: number) => c.box(left, y, w, h, mix(color, 0x2a0a15, dark))

  // Her breath, a pixel to a side and to the other.
  for (const [from, to, each] of breaths(cast)) {
    if (t < from || t >= to) continue
    const u = paced(((t - from) % each) / each, 8)
    for (let j = 0; j < 4 * u; j++) c.tint(x + (j % 2), ridge - 3 - j - Math.floor(3 * u), 0xe6d3dc, 0.5 * Math.sin(Math.PI * u))
  }
  inTheDark(x, ridge - 2, 2, 5, 0xc98f63)
  inTheDark(x, top, wide, foot - top, 0xe3bd83)
  inTheDark(x, foot - 1, wide, 1, 0xbd9058)
  // A row of the roof is over the ridge, not to have the end of the bass stick out there;
  // and on a small stage it has no eaves, or they would be over an eye at each side.
  for (let j = -1; j < roof; j++) {
    const inset = Math.ceil((roof - 1 - j) / 2) - (level === 'small' ? 0 : 1)
    inTheDark(x + inset, ridge + j, wide - 2 * inset, 1, j === roof - 1 ? 0x8d3d2c : 0xb0503a)
  }
  for (let i = 0; i < wide; i++) c.tint(x + i, foot, BLACK, 0.4)

  // Her eyes; and her shutters over them, or at their sides once they are open.
  const [lookX, lookY] = placeAt(t, gaze(cast))
  const shutter = (left: number, many: number) => {
    for (let j = 0; j < eye; j++) inTheDark(left, top + 1 + j, many, 1, j % 2 ? 0x2a5a40 : 0x3f7d5a)
  }
  ;[x + side, x + wide - side - eye].forEach((left, i) => {
    c.box(left, top + 1, eye, eye, 0xfff1c0)
    c.box(left + 1 + lookX, top + 2 + lookY, eye - 2, eye - 2, INK)
    const shut = Math.ceil((eye / 2) * (1 - between(t, herLids(cast, i === 1))))
    if (shut) for (const at of [left, left + eye - shut]) shutter(at, shut)
    else if (side) for (const at of [left - 1, left + eye]) shutter(at, 1)
  })

  // The door, and its letter slot, which turns up at the corners.
  const door = wide > 7 ? 7 : 5
  const [dx, dy] = [x + (wide - door) / 2, foot - eye]
  inTheDark(dx, dy, door, eye, 0x7d2f2a)
  const bend = t >= marks.smiles ? 1 : 0
  inTheDark(dx + 1 + bend, dy + 1 + bend, door - 2 - 2 * bend, 1, 0xf6d27a)
  if (bend) for (const at of [dx + 1, dx + door - 2]) c.dot(at, dy + 1, 0xf6d27a)

  // Her sign, that comes down faster and faster; on the lowest stages there is no wall over
  // her roof, and it hangs on that. On a middle stage it keeps clear of the song's title.
  const falls = ramp(t, marks.signLands - DROPS, DROPS)
  const row = Math.round(Math.max(0, ridge / 2 - 1) * falls ** 2)
  return falls ? [{ row, x: x + (level === 'middle' ? 1 : 2), text: level === 'big' ? ' SAP ' : 'SAP', color: WHITE, back: BLUE }] : []
}

// ---------- the fridge and the washing machine ----------

// Where something is that slides in from the left as far as `x`; the two of them go
// at one pace, as far as it takes for both to be gone.
const slid = (t: number, { from, to }: Moment, x: number, wide: number) =>
  Math.round(x - (x + wide) * (1 - ramp(t, from, SLIDES.comes)) ** 2 - 18 * ramp(t, to - SLIDES.goes, SLIDES.goes) ** 2)

const [CREAM, SHADE] = [0xddd2ba, 0xa89c84]
const fridge: Paint<Mark> = (c, view, { at, marks }) => {
  const { t, level } = view
  if (level === 'small') return
  const { foot } = plotOf(view)
  const [wide, tall] = level === 'big' ? [9, 13] : [7, 10]
  const [x, y] = [slid(t, at, 0, wide), foot - tall]
  c.box(x + 1, y, wide - 2, 1, CREAM)
  c.box(x, y + 1, wide, tall - 1, CREAM)
  c.box(x + wide - 1, y + 1, 1, tall - 1, SHADE)
  c.box(x, y + 4, wide, 1, SHADE)
  for (const handle of [y + 1, y + 5]) c.box(x + wide - 3, handle, 1, 2, STEEL)
  const tag = (text: string, color: number, back: number): Label => ({ row: (foot - 7) / 2, x, text: text.padStart(Math.floor((wide + text.length) / 2)).padEnd(wide), color, back })
  const said = onNow(t, [
    [marks.runsMrp, tag('MRP', WHITE, BLUE)],
    [marks.readsTag, tag(level === 'big' ? 'IN ATTESA' : 'ATTESA', INK, 0xf0a030)],
    [marks.approves, tag('VA BENE', WHITE, APPROVED)],
  ], undefined)
  return said && [said]
}

// The washing goes round behind its glass, a pixel at a time.
const WAY_ROUND = [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1]] as const
const washer: Paint<Mark> = (c, view, { at, marks }) => {
  const { t, level } = view
  if (level !== 'big') return
  const [x, y] = [slid(t, at, 10, 7), plotOf(view).foot - 8]
  c.box(x, y, 7, 8, 0xd8d2c5)
  c.box(x + 1, y + 1, 2, 1, SLATE)
  c.dot(x + 5, y + 1, STEEL)
  c.box(x + 1, y + 2, 5, 5, STEEL)
  c.box(x + 2, y + 3, 3, 3, t >= marks.approves ? APPROVED : 0x22395a)
  const step = Math.floor((t - at.from) / (TUMBLES / WAY_ROUND.length))
  ;[0xff7d92, GOLD].forEach((color, i) => {
    const [dx, dy] = WAY_ROUND[(step + 4 * i) % WAY_ROUND.length] ?? [0, 0]
    c.dot(x + 2 + dx, y + 3 + dy, color)
  })
}

// ---------- the dog ----------

const DOG = {
  colors: { F: 0xeab25c, P: 0x96552a, N: INK, W: 0xf7f3ea, R: 0xd9483b, Y: GOLD },
  runs: ['.RWWRPFF..', '.RWWRPFNFN', 'PFFFFFFF..', '.FFFFFF...', '.F.F..F...'],
  flies: ['YRWWRPFF..', 'YRWWRPFNFN', '.PFFFFFF..', '..FFFFF...', '.F.F......'],
  sits: ['..RPFF..', '..WPFNFN', '..WFFF..', '.PWFFFF.', '.PRFFFF.'],
}
const dog: Paint<Mark> = (c, view, cast) => {
  const { t, level, at: { bassist } } = view
  const { seesDog, followsDog } = cast.marks
  if (level === 'small') return
  const { x, wide, foot, ridge } = plotOf(view)
  // On her roof; or, where the show's sign is over that, down its slope, clear of it.
  const perch = level === 'big' ? ridge : underSign(view) + 5
  const [seat, lands] = [x + wide - 6, landsAt(cast)]
  if (t >= lands) {
    // He wags his tail once: a pixel is up for the middle of it only.
    const isWagging = t >= lands + 0.5 && t < lands + 0.8
    return c.art(seat, perch - 5, isWagging ? DOG.sits.with(3, 'P.WFFFF.') : DOG.sits, DOG.colors)
  }
  // In from the left, up beside the bassist, over his head and down to where he sits.
  const beside = Math.max(0, bassist - 19)
  const [left, under] = placeAt(t, [[seesDog, -10, foot], [followsDog, beside, foot], [followsDog + 0.5, beside + 3, 7], [lands - 0.3, seat - 6, 6], [lands, seat, perch]])
  c.art(left, under - 5, t < followsDog ? DOG.runs : DOG.flies, DOG.colors)
}

// ---------- the rest of the street ----------

// Two of her sisters, at the left, where there is wall to see them on: how far from the
// bassist, how tall, and how far their walls go to each side of their middle.
const SISTERS = [[18, 9, 4], [10, 7, 3]] as const
const street: Paint<Mark> = (c, { t, W, level, floor, at: { bassist } }, cast) => {
  const { at, marks } = cast
  if (level !== 'big') return
  const up = ramp(t, at.from, marks.eyesOpen - at.from)
  // The last light of the day, behind them.
  for (let j = 1; j < 10; j++) for (let x = 0; x < W; x++) c.tint(x, floor - 10 + j, 0xa8456c, 0.055 * j * paced(up, 4))
  return SISTERS.flatMap(([off, tall, half]): Label[] => {
    const [x, top] = [bassist - off, floor - Math.round(tall * up)]
    const row = (y: number, from: number, wide: number) => {
      if (y < floor) c.box(from, y, wide, 1, 0x12060e)
    }
    row(top - 1, x - half + 1, 2)
    for (let j = 0; j < tall; j++) {
      const eaves = j < 3 ? j - 1 : 0
      row(top + j, x - half - eaves, 2 * (half + eaves) + 1)
    }
    ;[x - 3, x + 1].forEach((eye, i) => {
      const open = Math.round(3 * between(t, theirLids(cast, i === 1)))
      c.box(eye, top + 7 - open, 3, open, GOLD)
      if (open > 1) c.dot(eye + (t < marks.endsWithYou ? 2 : 1), top + 5, INK)
    })
    return t >= marks.eyesOpen ? [{ row: top / 2 - 1, x: x - 1, text: 'SAP', color: WHITE, back: BLUE, isBehind: true }] : []
  })
}

export const TERMINAL: Terminal<'fridge' | 'washer' | 'dog' | 'street', Mark> = {
  thing: KEY,
  window: list,
  setting: {
    middle: (c, view, cast) => (view.level === 'small' ? undefined : house(c, view, cast)),
    // A small stage has no room for her beside his microphone: she stands before it.
    front: (c, view, cast) => (view.level === 'small' ? house(c, view, cast) : undefined),
  },
  // She opens her eyes by herself (see `house`).
  heart: {},
  events: { fridge: { front: fridge }, washer: { front: washer }, dog: { front: dog }, street: { back: street } },
}
