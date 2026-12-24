import type { Cast, Paint, Terminal } from '../../engine/contract'
import { between, ramp, toward } from '../../kit/time'
import type { Canvas, Picture } from '../../terminal/canvas'
import { BLACK, GOLD, mix } from '../../terminal/canvas'
import { SKIN } from '../../terminal/claudes'
import { flame, frame, inWindow, pool } from '../../terminal/shapes'
import type { View } from '../../terminal/view'
import { inSteps } from '../../terminal/view'
import type { Mark } from './stage'
import { duskOf, floodOf, SINKS, wayOf, wovenOf } from './stage'

// Odissea in a terminal: the same sea over the stage, the same ship on it, and on its
// right the fog, low before the player of the pipes, with the shore behind it.

const [CLOTH, WINE] = [0xf1e6d0, 0xa3283a]
const [TIMBER, PLANK, BLACK_SHIP] = [0x6b4526, 0x8f6238, 0x38211a]
const [FELT, CLAY, MIST] = [0x2f8f8a, 0xb5653a, 0x8d83a8]

const LYRE: Picture = { rows: ['G...G', 'GGGGG', 'GS.SG', 'GS.SG', '.DDD.', '..D..'], colors: { G: 0xd4a24c, S: 0xf4f1ea, D: 0x8a5a2b } }

// ---------- the window ----------

// The sun goes down, red and then gone, and the stars come out; the last of them is the
// morning's. Behind the fog there is a hill, and a house with its light on.
const STARS = [[1, 2], [12, 1], [8, 3], [10, 0], [6, 1]] as const
const sunset: Paint<Mark> = (c, view, cast) => {
  const { t } = view
  const { heart, marks } = cast
  const { red, wine, night } = duskOf(cast)
  inWindow(c, view, g => {
    const { width: w, height: h } = g
    const horizon = Math.max(1, h - 2)
    const dark = inSteps(6, ramp(t, ...night))
    const seen = (color: number) => mix(mix(color, 0x7a1f4a, 0.4 * ramp(t, ...wine)), 0x0b1030, 0.86 * dark)
    g.bands(0, horizon, [0x3d3478, 0xb85a80, 0xf7a860].map(seen))
    if (t < marks.isNight) g.box(6, Math.round(between(t, [[0, 0], [marks.isNight, horizon + 1]])), 3, 2, mix(0xffe09a, 0xff6a3c, ramp(t, ...red)))
    g.box(0, horizon, w, 2, seen(0x40407a))
    if (dark < 1) g.box(5, h - 1, 5, 1, seen(0xffd0a0))
    // The stars go one by one while nobody plays.
    STARS.forEach(([x, y], i) => {
      if (t >= marks.isNight + 0.4 * i && t < marks.silence + 1 + i) g.dot(x, Math.min(y, horizon - 1), 0xaab0dd)
    })
    if (t >= marks.isNight) g.dot(4, Math.min(1, horizon - 1), 0xffffff)
    if (t >= heart.from) {
      g.box(w - 7, horizon - 1, 7, 1, 0x4a4272)
      g.box(w - 5, horizon - 2, 4, 1, 0x4a4272)
      g.dot(w - 3, Math.max(0, horizon - 2), 0xffd27a)
    }
    bank(g, w - 3, h - 3, 7, 2.5, leftOf(t, cast))
  })
  frame(c, view, 0x6e6474, 0xa89db0)
}

// ---------- the loom ----------

const loom: Paint<Mark> = (c, { t, H, level, at: { piece } }, cast) => {
  const [wide, tall] = level === 'big' ? [11, 12] : [9, 9]
  const [x, top, warp] = [piece - Math.ceil(wide / 2) - 1, H - 1 - tall, tall - 5]
  for (const side of [x, x + wide - 1]) c.box(side, top, 1, tall, TIMBER)
  for (let i = 1; i < wide - 1; i += 2) {
    c.box(x + i, top + 2, 1, warp, 0xd3c19c)
    c.box(x + i, top + 2 + warp, 1, 2, CLAY)
  }
  const woven = Math.round(warp * between(t, wovenOf(cast)))
  c.box(x + 1, top + 2, wide - 2, woven, CLOTH)
  for (const band of [1, 5]) if (band < woven) c.box(x + 1, top + 2 + band, wide - 2, 1, WINE)
  c.box(x - 1, top + 1, wide + 2, 1, PLANK)
}

// ---------- the shore, and the fog before it ----------

// Who waits and who comes back, where the stage is big and where it is not.
const [HERS, HIS] = [{ V: CLOTH, W: WINE, O: SKIN, K: BLACK }, { F: FELT, O: SKIN, K: BLACK }]
const SHE = { large: ['.VVV.', 'VWWWV', 'VKOKV', 'VOOOV', '.O.O.'], little: ['VVV', 'KOK', 'OOO'] }
const HE = { large: ['.FFF.', 'FFFFF', 'OKOKO', 'OOOOO', '.O.O.'], little: ['FFF', 'KOK', 'OOO'] }

// Where the two stand, at the edge of the stage: a torch between them, and the hands
// that meet on it.
function shoreOf({ W, H, level }: View) {
  const isBig = level === 'big'
  const size = isBig ? 5 : 3
  return { isBig, size, ground: H - (isBig ? 2 : 1), her: W - size - 1, torch: W - size - 3, his: W - 2 * size - 5 }
}

const shore: Paint<Mark> = (c, view, cast) => {
  const { t, W, H } = view
  const { marks } = cast
  const { isBig, size, ground, her, torch, his } = shoreOf(view)
  const [she, he] = isBig ? [SHE.large, HE.large] : [SHE.little, HE.little]
  // The sand, and its lower edge in the shade.
  c.box(his - 1, ground, W - his + 1, H - ground, 0xcdb084)
  c.box(his - 5, ground + 1, 4, H - ground, 0xa98a63)
  if (isBig) {
    c.box(torch, ground - 5, 1, 5, TIMBER)
    flame(c, t, torch, ground - 6, 0.3)
  }
  c.art(her, ground - she.length, she, HERS)
  if (t < marks.goesAshore) return
  // To the prow, down from it at once, for he is too few pixels to climb, and up to her.
  const { x: from, seat, wide, head } = shipOf(view, cast)
  const ashore = marks.goesAshore + 1.4
  const x = Math.round(between(t, [[marks.goesAshore, from + seat], [ashore, from + wide - 3], [marks.meet, his]]))
  if (t < ashore) return sailor(c, x, head)
  c.art(x, ground - he.length, he, HIS)
  if (t < marks.meet) return
  c.box(his + size, ground - 2, her - his - size, 1, SKIN)
  if (isBig) c.dot(torch, ground - 2, TIMBER)
}

// A bank of fog, `thick` in the middle and thinner at its edge; and how much of it is
// left as it lifts, in four steps.
const bank = (c: Canvas, x: number, y: number, rx: number, ry: number, thick: number) =>
  pool(c, x, y, rx, ry, MIST, far => thick * (far < 0.6 ? 0.92 : far < 0.82 ? 0.7 : 0.35))
const leftOf = (t: number, { heart }: Cast<Mark>) => 1 - Math.ceil(4 * ramp(t, heart.from, 2.4)) / 4

// The fog over the shore, `thick` of it, that lifts on the name of the island; until
// then, as soon as it is all there, a light shows through it.
function fog(c: Canvas, view: View, cast: Cast<Mark>, thick: number) {
  const { t, W, H, level } = view
  const { ground, torch } = shoreOf(view)
  const wide = { big: 17, middle: 12, small: 10 }[level]
  bank(c, W - wide / 2 + 1, ground - 2, wide, H > 16 ? 6 : 4, thick * leftOf(t, cast))
  if (t < cast.heart.from && thick === 1) for (const [x, y] of [[0, 0], [1, 0], [0, -1], [1, -1]] as const) c.tint(torch + x, ground - 5 + y, 0xffb45c, 0.5)
}

// ---------- Troy ----------

const HORSE: Picture = {
  rows: [
    '...........W.W...',
    '..........MWWWW..',
    '.........MWWKWWWW',
    '.........MWWWWWWW',
    '........MWWWW.WW.',
    '........MWWWW....',
    'MWWWWWWWWWWWW....',
    'M.WWWDDDDWWWW....',
    'M.wwwDDDDwwww....',
    '..WWWDDDDWWWW....',
    '..wwwwwwwwwww....',
    '..WW.......WW....',
    '..WW.......WW....',
    '.BBBBBBBBBBBBBB..',
    '..OO........OO...',
  ],
  colors: { W: 0xc08a4a, w: 0xa8743a, D: 0x22130b, M: WINE, K: BLACK, B: 0x6b4320, O: 0x4a2f16 },
}
// It rolls evenly, and stops a little sooner than in the app; the face in the hatch is
// there, and gone, at once.
const horse: Paint<Mark> = (c, { t, H, level, at: { bassist } }, { at, marks }) => {
  if (level === 'small') return
  const here = Math.max(-5, bassist - 28)
  const x = Math.round(between(t, [[at.from, -18], [marks.peeks - 0.4, here], [marks.leaves, here], [at.to, -18]]))
  // The lower the stage the nearer to its edge, or the name on the wall would be over its head.
  const y = level === 'big' ? H - HORSE.rows.length - 3 : H / 2 - 7
  c.art(x, y, HORSE.rows, HORSE.colors)
  if (t < marks.peeks || t >= marks.peeks + 2.4) return
  c.box(x + 5, y + 7, 4, 1, FELT)
  c.art(x + 5, y + 8, ['KOOK', 'OOOO'], { O: SKIN, K: BLACK })
}

// ---------- the sea on the stage ----------

// A row of waves: cusps, and hollows between them, that go by a pixel at a time.
function row(c: Canvas, top: number, long: number, past: number, water: number, foam: number) {
  for (let x = 0; x < c.width; x++) {
    const y = top + Math.round(1.7 * (1 - (2 * (((x + past) % long) / long) - 1) ** 2))
    c.box(x, y, 1, c.height - y, water)
    c.dot(x, y, foam)
  }
}

// Out of the window and down the wall, while the stage fills.
const pouring: Paint<Mark> = (c, { t, H, glass }, { at: { from } }) => {
  if (!glass || t > from + 5) return
  const [top, foot] = [glass.y + glass.h, Math.round(H * between(t, [[from, 0.3], [from + 0.8, 1]]))]
  for (let y = top; y < foot; y++) for (let i = 0; i < glass.w; i++) c.dot(glass.x + i, y, (y + 3 * (i % 5) - Math.floor(8 * t) + 800) % 7 < 2 ? 0x955078 : 0x5a2358)
}

// The rows behind the band, and the one in front of everybody.
const waters: Paint<Mark> = (c, { t, H }, cast) => {
  const down = Math.round((H / 2) * (1 - ramp(t, ...floodOf(cast).back)))
  const [past, far] = [Math.floor(0.8 * t), Math.floor(0.4 * t)]
  row(c, Math.round(0.55 * H) + down, 17, far, 0x3a1636, 0x7c4166)
  row(c, Math.round(0.62 * H) + down, 15, past, 0x4b1c44, 0x955078)
  row(c, Math.round(0.78 * H) + down, 21, past, 0x5c2452, 0xb06a91)
}
const nearest: Paint<Mark> = (c, { t, H, level }, cast) =>
  row(c, H - (level === 'big' ? 2 : 1) + Math.round(4 * (1 - ramp(t, ...floodOf(cast).front))), 9, 0, 0x74336a, 0xe0a9c6)

// ---------- the ship ----------

// It goes in front of the band, or behind it nobody would see it go by: only the sailor's
// head and shoulders show over its side. Each picture has its sail on top, which the
// lowest stages have no room for; `seat` is where he is. On a small stage both are lower,
// or they would go by before the singer's face.
const SHIP_COLORS = { M: TIMBER, C: CLOTH, W: WINE, B: BLACK_SHIP, G: 0xd9a24a, R: WINE, E: 0xffffff }
const SHIPS = {
  big: { seat: 4, rows: ['..CCCCCCC....', '..WCWCWCW....', '..CCCCCCC....', '.....M......R', 'B....M.....RR', 'BBBBBBBBBBBRE', 'BGGGGGGGGGRR.', '.BBBBBBBBRR..'] },
  middle: { seat: 3, rows: ['..CCCCC...', '..WCWCW...', '....M....R', 'B...M...RR', 'BGGGGGGGRE', '.BBBBBBRR.'] },
  small: { seat: 3, rows: ['..CCCCC...', '..WCWCW..R', 'B...M...RR', 'BGGGGGGGRE', '.BBBBBBRR.'] },
}

// Where it is on a stage this wide: it goes past the rock, and stops at the sand.
function shipOf(view: View, cast: Cast<Mark>) {
  const { t, W, H, level } = view
  const { seat, rows: all } = SHIPS[level]
  const wide = all[0]?.length ?? 0
  // Its sail comes down as he goes ashore, where it would hide the drum.
  const rows = level === 'small' && (H < 12 || t >= cast.marks.goesAshore) ? ['....M....R', ...all.slice(2)] : all
  const way = wayOf(cast)
  const gone = between(t, way) / (way.at(-1)?.[1] ?? 1)
  const [from, to] = [0.07 * W - wide / 2, shoreOf(view).his - 3 - wide]
  const y = H - (level === 'big' ? 1 : 0) - rows.length
  const deck = y + rows.length - 3
  return { seat, rows, x: Math.round(toward(from, to, gone)), y, wide, deck, head: Math.max(4, deck - (level === 'small' ? 2 : 3)) }
}

const sailor = (c: Canvas, x: number, y: number, isAsleep = false) => c.art(x, y, HE.little, { ...HIS, K: isAsleep ? mix(SKIN, BLACK, 0.35) : BLACK })

// He leans to the sirens and is held, and lies down when he lets the ship go by itself.
const sailing: Paint<Mark> = (c, view, cast) => {
  const { t } = view
  const { marks, heart } = cast
  const [[setsSail]] = wayOf(cast)
  if (t < setsSail) return
  const { rows, seat, x, y, deck, head } = shipOf(view, cast)
  c.art(x, y, rows, SHIP_COLORS)
  if (t >= marks.goesAshore) return
  const leans = t >= marks.leans && t < marks.holds ? 1 : 0
  const lies = t >= marks.sleeps && t < marks.rises ? 1 : 0
  sailor(c, x + seat - leans, head + lies, t >= marks.sleeps && t < heart.from)
  // The side of the ship, before whoever lies behind it, and the foot of its mast, but where
  // he is so low that it would go before his face; and the rope that ties him to it.
  const side = head + lies + 1 < deck ? 3 : 2
  c.art(x, deck + 3 - side, rows.slice(-side), SHIP_COLORS)
  if (t >= marks.isTied && t < marks.isFree) c.box(x + seat - leans, head + 2, 3, 1, 0xecd9ac)
}

// ---------- the sirens ----------

// They come up out of the water on their rock, and go down with it, a little faster than
// in the app, for nothing swings here at the end: two birds, until they lift their heads.
const sirens: Paint<Mark> = (c, { t, H, level }, { marks }) => {
  if (level !== 'big') return
  // How far they are under water, of the nine rows they take.
  const down = Math.round(9 * Math.max(1 - ramp(t, marks.isles, 1.2), ramp(t, marks.holds + SINKS, 1.4)))
  const [x, y] = [1, H - 9 + down]
  c.art(x, y + 4, ['.BBb..bBB.', 'BBbb..bbBB', '..y....y..'], { B: 0x3d5f86, b: 0x7fa9c9, y: 0xe0a54c })
  if (t >= marks.sirens && t < marks.holds + 0.4) {
    const mouth = Math.floor(2 * t) % 2 ? 'OKO' : 'OOO'
    for (const side of [x + 2, x + 6]) c.art(side, y, ['GGG', 'KOK', mouth], { G: GOLD, O: 0xe08d68, K: BLACK })
  }
  c.art(x - 1, y + 7, ['..RRRRRRRR..', '.RRRRRRRRRR.', 'rrrrrrrrrrrr'], { R: 0x6f6485, r: 0x4d4460 })
}

export const TERMINAL: Terminal<'horse' | 'sea', Mark> = {
  thing: LYRE,
  window: sunset,
  piece: loom,
  heart: {
    front: (c, view, cast) => {
      shore(c, view, cast)
      fog(c, view, cast, 1)
    },
  },
  events: {
    horse: { back: horse },
    sea: {
      back: (c, view, cast) => {
        pouring(c, view, cast)
        waters(c, view, cast)
      },
      front: (c, view, cast) => {
        sailing(c, view, cast)
        sirens(c, view, cast)
        nearest(c, view, cast)
        if (view.t < cast.heart.from) fog(c, view, cast, inSteps(4, ramp(view.t, ...floodOf(cast).fog)))
      },
    },
  },
}
