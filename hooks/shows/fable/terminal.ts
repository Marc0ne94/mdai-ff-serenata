import type { Cast, Paint, Terminal } from '../../engine/contract'
import { between, ramp, track } from '../../kit/time'
import type { Canvas, Label, Picture } from '../../terminal/canvas'
import { BLACK, GREEN, mix } from '../../terminal/canvas'
import { SKIN, standing } from '../../terminal/claudes'
import { frame, inWindow } from '../../terminal/shapes'
import type { View } from '../../terminal/view'
import { inColumns, inRows, inSteps } from '../../terminal/view'
import type { Kind, Mark, Tree } from './stage'
import { ASKS, BOOK, burningOf, FAR, flightOf, GLOOM, gloomOf, goneAt, NEAR, RISES, shinesOf, timesOf, wayOf } from './stage'

// Fable in a terminal: the same theatre, the same prompt with his face written on him,
// and the same leap. On a small stage the book is on the floor, to the left of the singer,
// and there is no room for the castle, nor for the end and the dragon that burns it.

type Now = Cast<Mark>

const [PAPER, INK, YELLOW, WHITE] = [0xf4ead2, 0x5a4632, 0xffcc55, 0xeeeeff]

const WAND: Picture = { rows: ['..Y..', 'YYWYY', '.YYY.', '..P..', '..P..', '..P..'], colors: { Y: YELLOW, W: 0xffffff, P: 0x9966ff } }

// ---------- the window ----------

const CLOUD = ['..CCC.CC.', '.CCCCCCCC', 'CCCCCCCCC', 'CCCCCCCCC']
const STAR = ['....G....', '...GGG...', 'GGGGGGGGG', '.GGGGGGG.', '..GGGGG..', '.GGG.GGG.', '.G.....G.']
const GRAY = 0x8488a4

// The card is turned over: for a moment only its edge is seen.
const sky: Paint<Mark> = (c, view, { marks }) => {
  const { t, glass } = view
  if (!glass) return []
  const middle = Math.floor(glass.w / 2)
  const since = t - marks.isHere
  const [isEdge, isHere] = [since > 0 && since < 0.3, since >= 0.3]
  inWindow(c, view, g => {
    g.bands(0, g.height, [0x1c2160, 0x3b3a86, 0x5b4b9e])
    for (let x = 0; x < g.width; x++) g.box(x, g.height - (x % 5 < 3 ? 2 : 1), 1, 2, 0x8d78cc)
    if (isEdge) g.box(middle, 1, 1, g.height - 2, PAPER)
    else if (isHere) g.art(middle - 4, 0, STAR, { G: YELLOW })
    else g.art(middle - 4, 2, CLOUD, { C: GRAY })
  })
  frame(c, view, 0x5b4b9e, PAPER)
  // The dragon comes in before it.
  const isHidden = t >= marks.isScared + 0.1 && t < marks.isScared + 0.7
  if (isEdge || isHidden) return []
  const number = isHere ? { text: '5.2', color: 0x883311, back: YELLOW } : { text: '5.1', color: WHITE, back: GRAY }
  return [{ row: glass.h < 5 ? 1 : 2, x: glass.x + middle - 1, ...number }]
}

// ---------- the wood ----------

// What grows there, and in the book: a fir in steps, a cactus with its arms up; an oak
// and a poplar are round.
function grown(c: Canvas, kind: Kind | 'Cactus', x: number, foot: number, tall: number, color: number) {
  const top = foot - tall
  if (kind === 'Cactus') {
    for (const [i, j, high] of [[0, 0, tall], [-2, 1, 2], [-1, 2, 1], [2, 0, 2], [1, 1, 1]] as const) c.box(x + i, top + j, 1, Math.min(high, tall - j), color)
    return
  }
  if (kind === 'Fir') for (let j = 1; j < tall; j++) c.box(x - Math.floor(j / 2.4), top + j - 1, 2 * Math.floor(j / 2.4) + 1, 1, color)
  else c.disc(x, top + Math.floor(tall / 3), tall / 3, color)
  c.box(x, foot - 3, 1, 3, color)
}

// The trees of the app, every other one of them on a small stage; and how high a fir is in
// its units. The oaks and the poplars are as high here.
const HIGH = 84
const trees = (c: Canvas, view: View, all: readonly Tree[], color: number) =>
  all
    .filter((_, i) => view.level !== 'small' || i % 2 === 0)
    .forEach(([x, size, kind]) => grown(c, kind, Math.round(inColumns(view, x)), view.floor, Math.round(inRows(view, HIGH * size)), color))

const MOON = ['.MMM.', '...MM', '..KMM', '...MM', '.MMM.']
const [FARTHER, NEARER] = [0x223377, 0x1f5a62]
const wood: Paint<Mark> = (c, view, cast) => {
  const { t, level, at } = view
  const { falls, lifts } = gloomOf(cast)
  const dark = inSteps(4, GLOOM * (ramp(t, ...falls) - ramp(t, ...lifts)))
  trees(c, view, FAR, mix(FARTHER, BLACK, dark))
  trees(c, view, NEAR, mix(NEARER, BLACK, dark))
  if (level === 'big') c.art(at.bassist - 2, 2, MOON, { M: 0xeeddaa, K: INK })
}

// ---------- the prompt ----------

// A window with two legs, and what is written on it is his face: his feet at `feet`,
// and two rows of him where there is room, to look up from the lower one.
const SCREEN = 0x111a2a
function him(c: Canvas, { level }: View, x: number, feet: number, face: string, isUp = false, isStepping = false): Label[] {
  const rows = level === 'big' ? 2 : 1
  const row = Math.floor((feet - 1) / 2) - rows
  c.box(x - 3, 2 * row - 1, 7, 2 * rows + 2, WHITE)
  c.box(x - 2, 2 * row, 5, 2 * rows, SCREEN)
  ;[0xff6b6b, YELLOW, 0x3ecf7a].forEach((color, i) => c.dot(x - 2 + i, 2 * row - 1, color))
  for (const leg of isStepping ? [x - 1, x + 1] : [x - 2, x + 2]) c.dot(leg, 2 * (row + rows) + 1, 0xbbaaee)
  return [{ row: row + (rows > 1 && !isUp ? 1 : 0), x: x - 2, text: ` ${face}`.padEnd(5), color: GREEN, back: SCREEN }]
}

// He is seven columns wide on any stage, and on a narrow one he would come out before the
// bassist's face, and stop to ask in front of the book: so his way is longer than in the
// app, but he is never cut by the edge; and on a small stage he comes along the floor.
const LONGER = 5 / 4
const prompt: Paint<Mark> = (c, view, cast) => {
  const { t } = view
  const { heart, marks: { asks, waits, isHere } } = cast
  const way = wayOf(cast)
  if (t > (way.at(-1)?.[0] ?? 0)) return []
  const { x: middle, foot } = bookOf(view)
  const xAt = (when: number) => between(when, track(way, 1))
  const y = between(view.level === 'small' ? Math.max(t, asks) : t, track(way, 2))
  const x = Math.max(3, Math.round(middle + inColumns(view, LONGER * (xAt(t) - BOOK.x))))
  // As he leaps, his way bends to where the book is here.
  const feet = Math.floor(inRows(view, y) + (foot - inRows(view, BOOK.y)) * ramp(t, heart.from, 0.6))
  const isMoving = t < heart.from && Math.abs(xAt(t) - xAt(t - 0.2)) > 1
  return him(c, view, x, feet, t >= isHere + 0.2 ? '^_^' : '>_', t >= isHere || (t >= asks && t < waits), isMoving && Math.floor(5 * t) % 2 === 1)
}

// ---------- the book ----------

// Its middle, a little to the left for the singer not to dance before it, and on a small
// stage halfway between him and the bassist, so that it is on nobody's face; its foot; how
// far each half of it goes when it is open; how tall it is, and the hill in it: there has
// to be room over it for who hops on top.
function bookOf({ H, level, at }: View) {
  const { foot } = standing(H, level)
  return {
    big: { x: at.piece - 4, foot: H - 7, half: 7, tall: 8 },
    middle: { x: at.piece - 2, foot: H - 5, half: 6, tall: 6 },
    small: { x: Math.floor((at.bassist + at.singer) / 2), foot, half: 5, tall: Math.min(6, foot - 4) },
  }[level]
}

// Its cover, its pages, and those of the second tale.
const [CLOTH, PAGE, SAND] = [0xaa2233, 0xeeddbb, 0xffaa66]
const book: Paint<Mark> = (c, view, cast) => {
  const { t, level } = view
  const { x, foot, half, tall } = bookOf(view)
  const { opens, turns } = timesOf(cast)
  const [top, opened, turned] = [foot - tall, ramp(t, ...opens), ramp(t, ...turns)]
  if (opened === 0) {
    const left = x - Math.ceil(half / 2)
    c.box(left, top, half + 2, tall, CLOTH)
    c.box(left, top, 1, tall, 0x771122)
    c.box(left + 1, foot - 1, half + 1, 1, PAGE)
    if (level === 'small') c.dot(x + 1, top + 1, YELLOW)
    return level === 'small' ? [] : [{ row: (foot - 5) / 2, x: left + 1, text: 'Fable', color: YELLOW, back: CLOTH }]
  }
  const out = Math.round(half * (0.5 + 0.5 * opened))
  c.box(x - out, top, 2 * out + 1, tall, CLOTH)
  c.box(x - out + 1, top, 2 * out - 1, tall - 1, PAGE)
  // The page goes from right to left; what is on its right is the second tale's already.
  const edge = x + Math.round((half - 1) * Math.cos(Math.PI * turned))
  const left = Math.min(x, edge)
  if (turned > 0) c.box(left, top, x + half - left, tall - 1, SAND)
  if (turned > 0 && turned < 1) c.box(left, top - 2, Math.abs(edge - x) + 1, tall + 1, turned < 0.5 ? PAGE : SAND)
  c.box(x, top, 1, tall - 1, turned === 1 ? 0xcc7744 : 0xccbb99)
  return tale(c, view, cast)
}

// The two tales: the colours of the hill and of the ground before it; and what grows at
// each side, its colour, and how much lower than the hill.
const FIRST = { hill: 0x55aa66, ground: 0x99cc66, sides: [['Fir', 0x228866, 2], ['Oak', 0xee8833, 2]] } as const
const NEXT = { hill: 0xdd8844, ground: 0xffcc77, sides: [['Cactus', 0x339955, 2], ['Cactus', 0x339955, 3]] } as const

// What stands up from its fold: a hill as high as the pages, with its trees, and him on
// top, over them all. It is all in one piece here, and is up sooner than in the app.
function tale(c: Canvas, view: View, cast: Now): Label[] {
  const { t } = view
  const { x, foot, half, tall } = bookOf(view)
  const { stands, folds, standsNext } = timesOf(cast)
  const isNext = t >= standsNext
  const up = isNext ? ramp(t, standsNext + 0.1, 0.4) : ramp(t, stands + 0.1, 0.4) * (1 - ramp(t, ...folds))
  const high = Math.round(tall * up)
  if (high < 2) return []
  const { hill, ground, sides } = isNext ? NEXT : FIRST
  for (let j = 1; j < high - 1; j++) c.box(x - 1 - Math.floor(j / 2), foot - high + j, 3 + 2 * Math.floor(j / 2), 1, hill)
  sides.forEach(([kind, color, less], i) => grown(c, kind, x + (i ? half - 2 : 2 - half), foot - 1, high - less, color))
  c.box(x - half + 1, foot - 2, 2 * half - 1, 1, ground)
  if (up < 0.6) return []
  // Two hops each time, and a moment on the ground between one and the other.
  const { hop1, hop2, hop3 } = cast.marks
  const isHopping = [hop1, hop2, hop3].some(hop => (t >= hop && t < hop + 0.5) || (t >= hop + 0.7 && t < hop + 1.1))
  const labels = him(c, view, x, foot - high + 1 - (isHopping ? 2 : 0), '^_^', true)
  if (isNext) c.art(x - 3, 2 * (labels[0]?.row ?? 0) - 3, ['..HHH..', 'HHHHHHH'], { H: 0xbb7733 })
  return labels
}

// The lectern, and the book on it.
const lectern: Paint<Mark> = (c, view, cast) => {
  const { x, foot } = bookOf(view)
  c.box(x - 5, foot, 11, 1, 0xc79a5e)
  c.box(x, foot + 1, 1, view.H - foot - 2, 0x8f6238)
  c.box(x - 2, view.H - 2, 5, 1, 0x7d532c)
  return book(c, view, cast)
}

// The light that comes out of it, warm, in rays, on the wall and on the trees.
const warmth: Paint<Mark> = (c, view, cast) => {
  const { x, foot, tall } = bookOf(view)
  const [from, lit] = [foot - tall / 2, inSteps(3, ramp(view.t, ...shinesOf(cast)))]
  for (let y = 0; y < view.floor; y++) {
    for (let i = -view.H; i <= view.H; i++) {
      const [angle, away] = [Math.abs(Math.atan2(i, from - y)), Math.hypot(i, from - y) / view.H]
      if (away < 0.8 && angle < 1.2 && Math.abs((angle % 0.4) - 0.2) < 0.1) c.tint(x + i, y, 0xffdd99, lit * (away < 0.55 ? 0.36 : 0.18))
    }
  }
}

// ---------- happily ever after ----------

const CASTLE: Picture = {
  rows: [
    '.......EFF.....', '.......E.......', '.......R.......', '......RRR......', '.....RRRRR.....', '......PPP......', '..R...PYP...R..', '.RRR..PPP..RRR.',
    'RRRRR.PPP.RRRRR', '.LLL..PPP..LLL.', '.LYL..PPP..LYL.', 'W.W.W.W.W.W.W.W', 'WWWWWWWWWWWWWWW', 'WWYWWWDDDWWWYWW', 'WWWWWWDDDWWWWWW', 'WWWWWWDDDWWWWWW',
  ],
  colors: { E: 0x8d97d8, F: 0xe58a3a, R: 0x7a3568, P: 0x2f3478, L: 0x383e88, W: 0x434a98, Y: YELLOW, D: 0x141744 },
}
// Far away, behind the nearer trees.
const castle: Paint<Mark> = (c, view, { at }) => {
  const { t, floor, level } = view
  if (level === 'small') return
  const rows = CASTLE.rows.slice(-(floor - (level === 'big' ? 3 : 2)))
  const up = Math.round(rows.length * ramp(t, at.from, RISES))
  c.art(level === 'big' ? 4 : 0, floor - up, rows.slice(0, up), CASTLE.colors)
  trees(c, view, NEAR, NEARER)
}

// ---------- the end, and who does not agree ----------

// The board comes down over the singer's head, open already, so in its own time; and it
// burns from its right. On the lowest stage that has it, there is no room between the head
// and the sign: so it hangs before the head.
const theEnd: Paint<Mark> = (c, view, cast) => {
  const { t, H, level } = view
  if (level === 'small') return []
  const { front: { body, legs }, foot } = standing(H, level)
  const [text, row] = ['    Fine    ', Math.max(1, Math.floor((foot - legs - body - 3) / 2))]
  const down = Math.round(3 * (1 - ramp(t, cast.at.from, 0.6)))
  const [wide, burnt] = [text.length, Math.round((text.length + 2) * ramp(t, ...burningOf(cast)))]
  if (burnt > wide) return []
  const [left, top] = [view.at.singer - wide / 2, 2 * (row - down) - 1]
  for (const wire of [1, wide - 2]) if (wire < wide - burnt) c.box(left + wire, 0, 1, Math.max(0, top), PAPER)
  c.box(left, top, wide - burnt, 4, PAPER)
  if (burnt) c.box(left + wide - burnt, top, 1, 4, 0xff7722)
  return row < down ? [] : [{ row: row - down, x: left, text: text.slice(0, wide - burnt), color: 0xaa3344, back: PAPER }]
}

const DRAGON: Picture = {
  rows: ['..GWGW......O...', '.GGKGK....OOO...', 'GGGGGGG.OOOOO..G', 'GGGGGGGGGOOGG.GG', '.DDD.GGGGGGGGGG.', '.....GGLLLLGGG..', '......D...D.....'],
  colors: { G: 0x4fb86c, D: 0x2f8a52, L: 0xe4f2a0, O: 0xe58a3a, W: 0xffffff, K: BLACK },
}
// From the right, over the heads, and before them where there is no room for that; the fire
// goes from his mouth as far as the board, and is out all at once: a moment sooner than in
// the app, where it dies down first.
const dragon: Paint<Mark> = (c, view, cast) => {
  const { t, level, at: { singer } } = view
  const { burns } = cast.marks
  if (level === 'small') return
  const x = Math.round(inColumns(view, between(t, track(flightOf(cast), 1)))) - 8
  const y = 1 - (Math.floor(4 * t) % 2)
  c.art(x, y, DRAGON.rows, DRAGON.colors)
  if (t < burns || t >= burns + 0.9) return
  const long = Math.round(ramp(t, burns, 0.25) * Math.max(3, x - singer - 5))
  c.box(x - long, y + 3, long, 3, 0xff6a2b)
  c.box(x - long + 2, y + 4, long - 2, 1, YELLOW)
}

// ---------- who listens ----------

// The little one, his chin in his hands: only his eyes move, and go where the fable goes,
// until he has something to ask. Here they turn, but do not rise too: on the edge of his
// head they would be two notches in it.
const [ARM, PALM] = [0xaa5544, 0xeeaa88]
const seatOf = ({ W, H, level, at }: View) => ({ big: { x: at.drums + 3, y: H - 6 }, middle: { x: at.drums + 4, y: H - 6 }, small: { x: W - 8, y: H - 4 } })[level]
const listener: Paint<Mark> = (c, view, cast) => {
  const { t, level } = view
  const { farewell, marks: { isHere, stepsBack, isScared, burns } } = cast
  const { x, y } = seatOf(view)
  const [isAmazed, isAfraid] = [t >= isHere && t < stepsBack, t >= isScared && t < goneAt(cast)]
  const toSide = isAmazed || (isAfraid && t < burns) ? 1 : -1
  c.box(x, y, 8, level === 'small' ? 4 : 5, SKIN)
  for (const eye of [1, 6]) c.box(x + eye + toSide, y + 1, 1, isAfraid ? 2 : 1, BLACK)
  if (level === 'small') return
  for (const hand of t >= farewell ? [x] : [x, x + 6]) {
    c.box(hand, y + 3, 2, 1, PALM)
    c.dot(hand + (hand > x ? 0 : 1), y + 4, ARM)
  }
  for (const foot of [x - 1, x + 6]) c.box(foot, y + 5, 3, 1, PALM)
}
// He is always there; and the book with him, where it has no place beside the singer: on
// the ground of a small stage, that has no room for the lectern.
const front: Paint<Mark> = (c, view, cast) => {
  listener(c, view, cast)
  if (view.hasPiece) return
  return view.level === 'small' ? book(c, view, cast) : lectern(c, view, cast)
}

// A hand goes up, and he asks: right over his head, below the eyes of whoever plays the
// keys; on the lowest stage, over them.
const again: Paint<Mark> = (c, view, { at }) => {
  const { x, y } = seatOf(view)
  c.box(x + 9, y - 1, 1, 4, SKIN)
  c.dot(x + 9, y - 2, PALM)
  return view.t < at.from + ASKS ? [] : [{ row: Math.floor(y / 2) - (view.H > 8 ? 1 : 2), x: x - 1, text: ' Ancora? ', color: INK, back: 0xffffee }]
}

export const TERMINAL: Terminal<'prompt' | 'castle' | 'theEnd' | 'dragon', Mark> = {
  thing: WAND,
  window: sky,
  piece: lectern,
  setting: { back: wood, front },
  heart: { back: warmth },
  events: { prompt: { front: prompt }, castle: { back: castle }, theEnd: { back: theEnd }, dragon: { middle: dragon } },
  farewell: { front: again },
}
