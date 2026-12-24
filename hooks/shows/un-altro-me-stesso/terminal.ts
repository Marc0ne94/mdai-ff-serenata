import type { Cast, Paint, Terminal } from '../../engine/contract'
import { between, onNow, ramp } from '../../kit/time'
import type { Picture } from '../../terminal/canvas'
import { mirrored, mix, passing } from '../../terminal/canvas'
import type { Body } from '../../terminal/claudes'
import { claude, SKIN, SMALL } from '../../terminal/claudes'
import { frame, inWindow, isPane } from '../../terminal/shapes'
import type { View } from '../../terminal/view'
import { inSteps, underSign } from '../../terminal/view'
import type { Mark } from './stage'
import { clearingOf, comingOf, cupsOf, eveningOf, givingOf, glancesOf, saltOf, walkOf } from './stage'

// «Un altro me stesso» in a terminal: the same cloud over one and then over two, the
// same bowl between them. A big stage has a corner to be alone in; on the others it
// rains on the table laid for two and on the empty place at it, and there he is joined.

type Now = Cast<Mark>
const [RAW, WOAD] = [{ W: 0xece0c4, F: 0xc9b993 }, { W: 0x6f9dc0, F: 0x4f7a9b }]

const SALT: Picture = { rows: ['..W..', '.WWW.', 'RRRRR', 'BBBBB', '.BBB.'], colors: { W: 0xffffff, R: 0xd3a86e, B: 0x84552d } }

const evening = (t: number, now: Now) => inSteps(4, ramp(t, ...eveningOf(now)))

// ---------- the window ----------

// The same year, a season after the other, and the same gold in the end.
const grove: Paint<Mark> = (c, view, now) => {
  const { t } = view
  const { marks } = now
  const [gold, year] = [evening(t, now), inSteps(12, ramp(t, marks.yearTurns, marks.yearIsOver - marks.yearTurns))]
  const seen = (color: number) => mix(color, 0xffb54a, 0.3 * gold)
  inWindow(c, view, g => {
    const { width: w, height: h } = g
    const land = Math.round(0.45 * h)
    g.bands(0, land, [mix(0xa5c0c4, 0xf2a552, gold), mix(0xdfe2cc, 0xffe3a0, gold)])
    for (const x of [1, w - 5]) g.box(x, land - 1, 5, 1, seen(0x8aa5a3))
    g.box(0, land, w, h - land, seen(passing(year, [0x9db36b, 0xe3bd58, 0xd9ae4e, 0x9b7748, 0x93b85f])))
    // The path, from the sill up to the hills, and the trees along it.
    const path = Array.from({ length: h - land }, (_, i) => Math.round(0.55 * w - 0.7 * i))
    path.forEach((x, i) => g.box(x, land + i, 1 + Math.ceil(i / 2), 1, seen(0xd9c79a)))
    for (const [x, y, wide] of [[0, land, 4], [w - 5, land, 5], [w - 3, h - 2, 3]] as const) {
      g.box(x, y, wide, 1, seen(passing(year, [0xb9cbb0, 0xc3cba0, 0x7c8f6c, 0x7c8f6c, 0xb9cbb0])))
      g.box(x + 1, y + 1, wide - 2, 1, seen(passing(year, [0x6f8a70, 0x7f9470, 0x43573f, 0x43573f, 0x64805f])))
    }
    if (t >= marks.blooms + 2) for (const [x, y, color] of [[1, h - 1, 0xe4636a], [3, Math.max(land, h - 2), 0xfff7ea], [w - 5, h - 1, 0xf2b3c4]] as const) g.dot(x, y, seen(color))
  })
  frame(c, view, 0x6e6474, 0xa89db0)
}

// ---------- where everything is ----------

// How big the two are: smaller than the band on a big stage; on the others, as big as
// there is room for between the kithara and the singer.
const little = (w: number, body: number): Body => ({ w, body, legs: 1, legX: [0, w - 1], legW: 1, eyeX: [1, w - 2], eyeW: 1, eyeH: 1, eyeY: 1, arm: 1, armY: 2, mouthY: 2, mouthW: 2 })
const BODIES: Record<View['level'], Body> = { big: SMALL, middle: little(6, 5), small: little(5, 4) }

// The middle of the table and that of the cloud, how far from it each one is when they
// are together, how high they sit, and the row under their feet: nearer to us than the
// singer's, so that his arm goes over their heads.
function spotsOf({ H, level, hasPiece, at }: View) {
  const s = BODIES[level]
  const table = at.singer - { big: 18, middle: hasPiece ? 17 : 14, small: 11 }[level]
  return { s, table, cloud: level === 'big' ? 8 : table, beside: (s.w + 1) / 2, seat: level === 'middle' && hasPiece ? 1 : 0, foot: H }
}
const middleOf = (view: View, { marks }: Now) => {
  const { cloud, table } = spotsOf(view)
  const [setsOff, there] = walkOf(marks)
  return Math.round(between(view.t, [[setsOff, cloud], [there, table]]))
}

// ---------- the light ----------

// Silver from the grove, and gold in the end. The few colours a terminal has make
// stripes of a wall: these are the ones that leave it whole.
const LIGHT = [0x5b7d55, 0x939855, 0xb09839, 0xccb439, 0xe8b439]
// The wall and the floor are darker than anything that stands before them.
const isStone = (color: number) => ((color >> 8) & 255) < 0x3c

// It does not reach him in the dark of his cloud, which closes as the rain is over;
// then a little of it goes where the two of them go, and the last falls on the place
// between them.
const light: Paint<Mark> = (c, view, now) => {
  const { t, W, H } = view
  const { cloud, foot, beside } = spotsOf(view)
  const [color, middle] = [passing(evening(t, now), LIGHT), middleOf(view, now)]
  // Sooner than in the app, and in less time: here it goes in steps.
  const clears = inSteps(6, ramp(t, now.marks.isDry + 0.1, 1))
  const isYours = t >= givingOf(now).haveRoom
  for (let y = 2; y < H; y++)
    for (let x = 0; x < W; x++) {
      const isDark = Math.hypot((x - cloud) / (3.6 * beside), (y - 0.6 * H) / (0.75 * H)) < 1 - clears
      if (isDark) c.tint(x, y, 0x0d1220, 0.55)
      else if (isStone(c.get(x, y)) && !isPane(view, x, y, 1)) c.tint(x, y, color, 0.6)
      const far = Math.hypot((x - middle) / (3 * beside), (y - foot + 2) / (2 * beside))
      const isBetween = isYours && Math.abs(x - middle + 0.5) < 2
      if (clears === 1 && far < 1) c.tint(x, y, 0xffcf78, isBetween ? 0.8 : far < 0.65 ? 0.42 : 0.22)
    }
}

// ---------- his cloud ----------

const CLOUDS: Record<View['level'], readonly string[]> = {
  big: ['......LLLL.......', '..LLLLLLLLLL.....', '.LLLLMMMMLLLLLL..', 'LLMMMMMMMMMMLLLLL', 'LMMMDDDDDMMMMMMLL', '.DDDDDDDDDDDDDDD.'],
  middle: ['....LLLL.....', '.LLLLLLLLLL..', 'LLMMMMMMMMLLL', '.DDDDDDDDDDD.'],
  small: ['...LLL...', '.LLMMMLL.', 'DDDDDDDDD'],
}
// On a small stage it is as high as it can be, and on the lowest it has no top: or it would
// be on his face, or on that of whoever plays behind him.
function cloudOf(view: View) {
  const rows = CLOUDS[view.level].slice(view.H < 12 ? 1 : 0)
  const wide = rows[0]?.length ?? 0
  const top = view.level === 'small' ? underSign(view) : 3
  return { rows, wide, top, foot: top + rows.length, x: spotsOf(view).cloud - (wide - 1) / 2 }
}
const cloud: Paint<Mark> = (c, view, { marks }) => {
  const { rows, x, top } = cloudOf(view)
  const { turnsFair, melts } = clearingOf(marks)
  const [fair, gone] = [inSteps(4, ramp(view.t, ...turnsFair)), inSteps(4, ramp(view.t, ...melts))]
  const colors: Record<string, number> = { L: mix(0x8c98b6, 0xfffdf4, fair), M: mix(0x66718f, 0xfdf0cc, fair), D: mix(0x4a5472, 0xf6d696, fair) }
  rows.forEach((row, j) => [...row].forEach((coat, i) => coat !== '.' && c.tint(x + i, top + j, colors[coat] ?? 0, 1 - gone)))
}
// Behind everybody, so that whoever is under it has it on his head.
const rain: Paint<Mark> = (c, view, { marks }) => {
  if (view.t >= marks.isDry + 0.4) return
  const { wide, x, foot } = cloudOf(view)
  const falls = Math.floor(6 * view.t)
  for (let i = 1; i < wide - 1; i += 2) for (let y = foot; y < view.H; y++) if ((y - falls + 5 * i + 6000) % 4 < 2) c.dot(x + i, y, 0xa9c6e6)
}

// ---------- one, and another like him ----------

// The cloth of the one on the right, from the shoulder that is away from the other.
const DRAPES: Record<View['level'], readonly string[]> = {
  big: ['', '', '.....HHH', '...HHWFW', 'HHHWFWFW', 'WWFWFWFW'],
  middle: ['', '', '...HHH', '.HHWFW', 'HWFWFW'],
  small: ['', '', '..HHW', 'HHWWW'],
}

const one = (who: 'first' | 'other'): Paint<Mark> => (c, view, now) => {
  const { t, level } = view
  const { heart, marks, farewell, tempo } = now
  const { s, cloud: under, beside, seat, foot } = spotsOf(view)
  const { isSeen, stops, makesRoom, hasRoom, stepsIn, isBeside } = comingOf(now)
  const { haveRoom } = givingOf(now)
  const { sip, lower } = cupsOf(marks)
  const [setsOff, there] = walkOf(marks)
  const isFirst = who === 'first'
  // How far he is from the middle: he was there, and makes room; or he comes, stops
  // where the rain begins, and steps in. In the end there is more room on the left.
  const away = between(t, isFirst
    ? [[makesRoom, level === 'big' ? 0 : beside], [hasRoom, beside], [farewell, beside], [haveRoom, beside + 1]]
    : [[heart.from, under + s.w], [stops, beside + 4], [stepsIn, beside + 4], [isBeside, beside], [farewell, beside], [haveRoom, beside + 2]])
  // Only a big stage has them walk to the table: on the others they are there.
  const isWalking = (!isFirst && t < stops) || (level === 'big' && t >= setsOff && t < there)
  const stands = !isFirst && t >= marks.toYou && t < farewell + 0.3 ? Math.floor(s.w / 4) : 0
  const glance = onNow(t, glancesOf(now)[who], 'other')
  const { x, top } = claude(c, s, middleOf(view, now) + 0.5 + (isFirst ? away : -away), foot, SKIN, {
    lift: isWalking ? Math.floor((2 * t) / tempo.beat) % 2 : (isFirst || t >= isBeside ? seat : 0) + stands,
    arms: [null, null],
    gaze: glance === 'other' ? (isFirst ? 'left' : 'right') : glance,
    isBlinking: (isFirst && t < isSeen) || (t >= sip && t < lower),
  })
  const damp = isFirst || t >= isBeside ? 0.4 * (1 - inSteps(3, ramp(t, ...clearingOf(marks).clears))) : 0
  const [wool, hem] = isFirst ? [RAW, WOAD.W] : [WOAD, RAW.W]
  const [W, F, H] = [wool.W, wool.F, hem].map(color => mix(color, 0x2c3a55, damp)) as [number, number, number]
  c.art(x, top, isFirst ? DRAPES[level] : mirrored(DRAPES[level]), { W, F, H })
}

// ---------- every other good ----------

const GOODS: Partial<Record<View['level'], { x: number; rows: readonly string[] }>> = {
  big: { x: 17, rows: ['.bbb........', 'b.C.b.......', 'bCCCb.G...G.', '.CgC..G...G.', '.CCC..GG.GG.', '..b.SS.GGG.S'] },
  middle: { x: 0, rows: ['bCb.....', 'CCC.G..G', 'CCC.G..G', '.b...GG.'] },
}
const goods: Paint<Mark> = (c, { level, H }) => {
  const { x, rows } = GOODS[level] ?? { x: 0, rows: [] }
  c.art(x, H - rows.length, rows, { b: 0xa85a3c, C: 0xe8dab8, g: 0x5f7a58, G: 0xf0c556, S: 0xdbe2ea })
}

// ---------- the table ----------

// Low, before them as they sit; on a small stage there is only the bowl, on the floor.
const table: Paint<Mark> = (c, view, now) => {
  const { foot, table: x, s: { w } } = spotsOf(view)
  c.box(x - w, foot - 2, 2 * w + 1, 1, 0xb98a55)
  c.box(x - w + 1, foot - 1, 2 * w - 1, 1, 0x2a1c16)
  for (const leg of [1 - w, w - 1]) c.dot(x + leg, foot - 1, 0x7a5230)
  const { marks, farewell } = now
  const { sip, lower, areBack } = cupsOf(marks)
  // A cup each, that goes up in the same moment, and a little more as they drink.
  const isBig = view.level === 'big'
  const up = view.t < marks.lift + 0.2 || view.t >= areBack - 0.2 ? 0 : (isBig ? 2 : 1) + (view.t >= sip && view.t < lower ? 1 : 0)
  const cup = isBig ? ['VVV', '.V.'] : ['VVV']
  for (const side of [-1, 1]) c.art(x + side * (Math.floor(w / 2) + 1 + (view.t >= farewell + 0.3 ? 1 : 0)) - 1, foot - 2 - cup.length - up, cup, { V: 0x8c2a4c })
  bowl(c, view, now)
}

// Less and less in it; and in the end it comes this way.
const BOWLS: Record<'wide' | 'narrow', readonly (readonly string[])[]> = {
  wide: [['.....', '..W..', 'BBBBB'], ['.....', '.WWW.', 'BBBBB'], ['..W..', '.WWW.', 'BBBBB'], ['RWWWWWR', 'BBBBBBB', '.BBBBB.']],
  narrow: [['...', '.W.', 'BBB'], ['...', 'WWW', 'BBB'], ['.W.', 'WWW', 'BBB'], ['RWWWR', 'BBBBB', '.BBB.']],
}
const bowl: Paint<Mark> = (c, view, now) => {
  const { t, level, hasPiece } = view
  const { foot, table: x } = spotsOf(view)
  const { pushes, isGiven } = givingOf(now)
  const [[from], [to]] = saltOf(now)
  const left = 1 - ramp(t, from, to - from)
  const isYours = t >= (pushes + isGiven) / 2
  const rows = BOWLS[level === 'big' ? 'wide' : 'narrow'][isYours ? 3 : Math.round(2 * left)] ?? []
  c.art(x - ((rows[0]?.length ?? 1) - 1) / 2, foot - 3 - (hasPiece ? (isYours ? 1 : 2) : 0), rows, SALT.colors)
}

export const TERMINAL: Terminal<'together', Mark> = {
  thing: SALT,
  window: grove,
  piece: table,
  setting: {
    back: (c, view, now) => {
      light(c, view, now)
      rain(c, view, now)
    },
    middle: (c, view, now) => {
      goods(c, view, now)
      one('first')(c, view, now)
      cloud(c, view, now)
    },
    front: (c, view, now) => {
      if (!view.hasPiece) bowl(c, view, now)
    },
  },
  heart: { middle: one('other') },
  events: {},
}
