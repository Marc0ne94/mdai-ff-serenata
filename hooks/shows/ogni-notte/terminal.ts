import type { Cast, Paint, Terminal } from '../../engine/contract'
import type { Point } from '../../kit/time'
import { between, clamped, onNow, ramp } from '../../kit/time'
import type { Canvas, Label, Picture } from '../../terminal/canvas'
import { mix } from '../../terminal/canvas'
import { claude, SKIN, SMALL } from '../../terminal/claudes'
import { board, frame, inWindow } from '../../terminal/shapes'
import type { View } from '../../terminal/view'
import { inSteps } from '../../terminal/view'
import type { Mark } from './stage'
import { darkOf, filledOf, glancesOf, handOf, hoursOf, LEAVES, shineOf, STARS_COME } from './stage'

// Ogni notte in a terminal: the same windows going out; the green bar, which is there
// also on the smallest stage, since it is the light he sleeps by; and the same hat,
// first on whoever leaves and then on the post of his bed.

const [HER_GREEN, TROUGH, NIGHT, RED] = [0x3fe27a, 0x0f2c1b, 0x01060a, 0xff5b4d]
const [STEEL, CASE] = [0x5d72a0, 0x2b3a55]

const MUG: Picture = { rows: ['KKK..', 'WWWWW', 'WWW.W', 'WWWWW', 'WWW..'], colors: { W: 0xf4f1ea, K: 0x8f5f38 } }

// What is his, by day, and in the dark in the light of the bar.
const BY_DAY = { Y: 0xffe03a, R: 0x8a4b12, P: 0x8a5a33, W: 0xd3d4ee, F: 0xffffff, S: SKIN, E: 0x33201a, B: 0x4b46b8, C: 0x4b46b8, T: 0xdfe3ff }
type Ink = keyof typeof BY_DAY
const BY_NIGHT: Record<Ink, number> = { Y: 0x887718, R: 0x3b210c, P: 0x33261a, W: 0x66bb99, F: 0x99eebb, S: 0xb06a50, E: 0x1a0f14, B: 0x1c2458, C: 0x558899, T: 0x7788bb }
const HAT = ['..YYYYYY..', '..RRRRRR..', 'YYYYYYYYYY']

// How much there is, at a second, of what comes and goes slowly; and how dark it is for
// the singer and for her rack, who are in full light at the end.
const muchAt = (t: number, stops: readonly Point[]) => inSteps(8, between(t, stops))
const darkInFront = (t: number, cast: Cast<Mark>) => (t < cast.farewell ? muchAt(t, darkOf(cast)) : 0)

// ---------- the window ----------

// Five towers, each so high, with a window in every other row, and in which turn each
// of those goes out; the last of all is at the top of the highest.
const HEIGHTS = [0.45, 0.85, 0.3, 0.7, 0.55]
const TURNS = [3, 0, 6, 1, 5, 7, 2, 4]
const city: Paint<Mark> = (c, view, { marks: { firstOut, looksUp, lightsOut }, tempo }) => {
  const { t } = view
  inWindow(c, view, g => {
    const { width: w, height: h } = g
    g.bands(0, h, [0x0a1030, 0x141c48, 0x222c62])
    const night = inSteps(4, ramp(t, lightsOut, STARS_COME))
    const drift = Math.round(4 * ramp(t, lightsOut, tempo.duration - lightsOut))
    for (let x = 0; x < w - 3; x++) g.tint(x + 5 - drift, Math.round(2.4 - x / 6), 0xaab6ff, 0.22 * night)
    for (const [x, y] of [[0, 1], [0.45, 0], [0.62, 2], [0.8, 0], [0.96, 1]] as const) g.tint(x * w, y, 0xffffff, 0.85 * night)
    let nth = 0
    HEIGHTS.forEach((share, tower) => {
      const [left, right] = [Math.round((tower * w) / 5), Math.round(((tower + 1) * w) / 5)]
      const top = h - Math.round(share * h)
      g.box(left, top, right - left, h - top, tower % 2 ? 0x0d1230 : 0x161d45)
      for (let y = top + 1; y < h; y += 2) {
        const isLast = tower === 1 && y === top + 1
        const out = isLast ? lightsOut : firstOut + ((looksUp - firstOut) * (TURNS[nth++] ?? 0)) / TURNS.length
        g.dot(left + 1, y, t < out ? 0xffb95e : 0x28305c)
      }
    })
  })
  frame(c, view, 0x33415f, 0x46536b)
}

// ---------- HANA's rack ----------

// How wide it is, how high, and how far from the singer, as near as his arm leaves room,
// but not over the bassist's eye; where it stands, and its bar.
const SIZES = { big: [10, 16, 13], middle: [10, 14, 10], small: [6, 8, 7] } as const
function rackOf({ level, H, at }: View) {
  const [wide, high, reach] = SIZES[level]
  const [x, y] = [Math.max(at.singer - reach - wide + 1, at.bassist + 3), H - 1 - high]
  return { x, y, wide, high, bar: { x: x + 1, y: y + (level === 'small' ? 2 : 4), w: wide - 2, h: level === 'big' ? 4 : 3 } }
}

// On the smallest stage it is a case with the bar in it, and nothing else.
function rack(c: Canvas, view: View, cast: Cast<Mark>): Label[] {
  const { t } = view
  const { heart, marks } = cast
  const isSmall = view.level === 'small'
  const { x, y, wide, high, bar } = rackOf(view)
  const foot = y + high - 5
  c.box(x, y, wide, high, STEEL)
  c.box(x + 1, y + 1, wide - 2, high - 2, CASE)
  if (!isSmall) {
    c.box(x + 1, y + 1, wide - 2, bar.h + 4, 0x05120b)
    c.box(x + 1, foot, wide - 2, 3, 0x1a2436)
    const isRunning = t >= marks.turns && t < heart.from && Math.floor(3 * t) % 2
    for (const i of [0, 1]) c.dot(x + 7 + i, foot + (isRunning ? 1 - i : i), 0x8fa3c8)
  }
  const full = bar.w * between(t, filledOf(cast))
  for (let i = 0; i < bar.w; i++) c.box(bar.x + i, bar.y, 1, bar.h, mix(TROUGH, HER_GREEN, inSteps(3, clamped(full - i))))
  if (isSmall) return []
  const isOn = t >= marks.backup && t < heart.from
  return [
    { row: (y + 1) / 2, x: x + 1, text: 'HANA h24', color: mix(HER_GREEN, 0x05120b, 0.9 * darkInFront(t, cast)) },
    { row: foot / 2, x: x + 1, text: 'BACKUP', color: isOn ? 0xd9fff4 : 0x5b6d92 },
  ]
}

// ---------- the clock ----------

function clock({ t, level, at }: View, cast: Cast<Mark>): Label[] {
  if (level === 'small') return []
  const dark = muchAt(t, darkOf(cast))
  return [board(at.bassist, 1, onNow(t, hoursOf(cast), ''), mix(RED, NIGHT, 0.85 * dark), mix(0x140a0c, NIGHT, dark))]
}

// ---------- the last to leave ----------

// The lamp and its light, the cord, and him under it until he goes home.
const leaver: Paint<Mark> = (c, { t, H, level }, cast) => {
  const { lightsOut, leaves, isGone } = cast.marks
  if (level === 'small') return
  const [his, foot] = [level === 'big' ? 8 : 4, H - 1]
  const lit = 1 - inSteps(4, ramp(t, lightsOut, LEAVES.goesOut))
  for (let y = 6; y < foot; y++) {
    const half = 1 + Math.floor((y - 5) * 0.4)
    for (let x = -half; x <= half; x++) c.tint(his + x, y, 0xffd993, lit * (0.42 - 0.08 * Math.floor((4 * y) / H)))
  }
  const pulled = t > lightsOut - LEAVES.pulls && t < lightsOut + LEAVES.goesOut ? 1 : 0
  c.box(his + 5, 5, 1, foot - 16 + pulled, 0x8a97ad)
  c.dot(his + 5, foot - 11 + pulled, 0xffffff)
  c.box(his, 2, 1, 2, 0x46536b)
  c.box(his - 2, 4, 5, 1, 0x7d8dab)
  c.box(his - 1, 5, 3, 1, mix(0x3a4658, 0xfff6d8, lit))
  if (t >= isGone) return

  const { hand, hat } = handOf(cast)
  const { x, top } = claude(c, SMALL, his - 18 * ramp(t, leaves, isGone - leaves), foot, SKIN, {
    lift: t >= leaves && Math.floor((t - leaves) / LEAVES.step) % 2 ? 1 : 0,
    arms: [0, null],
    gaze: onNow(t, glancesOf(cast), 'you'),
  })
  c.art(x - 1, top - 3 - Math.round(between(t, hat)), HAT, BY_DAY)
  const up = Math.round(5 * between(t, hand))
  c.box(x + 8, top + 2 - up, 1, 2 + up, SKIN)
  c.dot(x + 9, top + 2 - up, SKIN)
  c.box(x - 4, foot - 4, 3, 3, 0x7a4a2b)
}

// ---------- the night light ----------

// Behind the singer all goes dark, the more the farther from the bar; her light goes
// farther along the floor, as far as the bed. Both ring after ring round the bar.
const [DARKS, LIGHTS] = [[0.3, 0.65, 0.85, 0.93, 0.95], [0.26, 0.19, 0.12, 0.05, 0]]
const night: Paint<Mark> = (c, view, cast) => {
  const { t, W, H, level, floor } = view
  const { x, y, w, h } = rackOf(view).bar
  const [dark, shine] = [muchAt(t, darkOf(cast)), muchAt(t, shineOf(cast))]
  const reach = { big: 18, middle: 14, small: 10 }[level]
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      const far = Math.hypot((i + 0.5 - x - w / 2) / (j > floor ? 1.8 : 1), j + 0.5 - y - h / 2)
      const ring = Math.min(4, Math.floor((4 * far) / reach))
      c.tint(i, j, NIGHT, dark * (DARKS[ring] ?? 1))
      c.tint(i, j, HER_GREEN, shine * (LIGHTS[ring] ?? 0))
    }
  }
  bed(c, view, 1, shine)
  if (!view.hasPiece) rack(c, view, cast)
}

// The singer stands before it, lit on the side of the bar only.
const SHADES = [0, 0.35, 0.7, 0.9]
const shade: Paint<Mark> = (c, view, cast) => {
  const { x, wide } = rackOf(view)
  const [from, band, dark] = [x + wide, { big: 6, middle: 5, small: 3 }[view.level], darkInFront(view.t, cast)]
  for (let i = from; i < view.W; i++) for (let j = 0; j < view.H; j++) c.tint(i, j, NIGHT, dark * (SHADES[Math.min(3, Math.floor((i - from) / band))] ?? 0))
}

// ---------- who sleeps ----------

// His head on the pillow, a little askew, and the quilt up to his chin.
const BEDS = {
  big: [
    '...................P',
    '....P.....SSSSWWWW.P',
    '....P.CCC.SSSSSSSSWP',
    '....PCBBBCSEESSSSSWP',
    '....PBBTBWSSSSSEESWP',
    '....PBBBBFFSSSSSSSWP',
    '....PBTBBBFFFFFFSSWP',
    '....PBBBBBBBTBFFFFFP',
    '....PBBBTBBBBBBTBBBP',
    '....P..............P',
  ],
  middle: [
    '...............P',
    '..P...SSSSWWWW.P',
    '..P.CCSSSSSSSSWP',
    '..PCBBSEESSSSSWP',
    '..PBTWSSSSSEESWP',
    '..PBBFFFFSSSSSWP',
    '..PBBBBBFFFFFFFP',
    '..P............P',
  ],
  small: [
    '...........P',
    '.P..SSSSSSWP',
    '.PCCSEESEEWP',
    '.PBTFFFFFFFP',
    '.PBBBBBTBBBP',
    '.P.........P',
  ],
}

// `shown` of it, and `lit` by her; the hat is on the lower post, whose top is in the
// second row. On a narrow stage, where her rack is over his pillow, the quilt is shorter.
function bed(c: Canvas, view: View, shown: number, lit: number) {
  const { level, H } = view
  const isNarrow = rackOf(view).x < (BEDS[level][0]?.length ?? 0)
  const rows = BEDS[level].map(row => (isNarrow ? row.slice(0, 2) + row.slice(4) : row))
  const lay = (art: readonly string[], left: number, top: number) =>
    art.forEach((row, j) =>
      [...row].forEach((ink, i) => {
        if (ink !== '.') c.tint(left + i, top + j, mix(BY_DAY[ink as Ink], BY_NIGHT[ink as Ink], lit), shown)
      }),
    )
  const top = H - 1 - rows.length
  lay(rows, 0, top)
  lay(HAT, (rows[1]?.indexOf('P') ?? 0) - 4, top - 2)
}

const asleep: Paint<Mark> = (c, view, cast) => {
  const { from, settled } = cast.at
  const shown = inSteps(5, ramp(view.t, from, settled - from))
  const wide = BEDS[view.level][0]?.length ?? 0
  for (let x = 0; x <= wide; x++) c.tint(x, view.H - 1, 0xc3ccff, 0.25 * shown)
  bed(c, view, shown, 0)
  if (!view.hasPiece) rack(c, view, cast)
}

export const TERMINAL: Terminal<'asleep', Mark> = {
  thing: MUG,
  window: city,
  piece: rack,
  setting: {
    middle: (c, view, cast) => {
      const labels = view.hasPiece ? [] : rack(c, view, cast)
      leaver(c, view, cast)
      return [...labels, ...clock(view, cast)]
    },
  },
  heart: { middle: night, front: shade },
  events: { asleep: { middle: asleep } },
}
