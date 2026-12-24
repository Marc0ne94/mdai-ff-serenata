import type { Cast, Paint, Terminal } from '../../engine/contract'
import { between, onNow, ramp, track } from '../../kit/time'
import type { Canvas, Label, Picture } from '../../terminal/canvas'
import { colorAt, hex, mix, passing } from '../../terminal/canvas'
import type { Body } from '../../terminal/claudes'
import { BEHIND, SKIN, standing } from '../../terminal/claudes'
import { board, frame, inWindow, letter } from '../../terminal/shapes'
import type { View } from '../../terminal/view'
import { inColumns, inSteps, paced, underSign } from '../../terminal/view'
import type { Answer, Book, Mark } from './stage'
import { ABOVE, answersOf, beginsAt, BOOKS, darkAt, fallOf, fillsAt, heightOf, LASTS, paperOf, reachOf, turnsOf, typing } from './stage'

// Dimmi cos'è in a terminal: the same screen, which finds the same; the books by the
// bassist, in a pile and then on the floor; and the light of «ciao!», which gets as far
// as it does on the stage, over the wall and the floor behind the band. A small stage
// has no window: there the screen is a line of text in the same corner.

const [COLD, DIM, SCREEN, NIGHT] = [0xa9dcff, 0x44667f, 0x0a0d20, 0x06030e]
const [PINK, INK, PAPER, RIM] = [0xff4f86, 0xe3246c, 0xfff4ef, 0xff8fb4]

const LOLLY: Picture = { rows: ['.R.R.', 'RRRRR', '.RRR.', '..R..', '..S..', '..S..'], colors: { R: PINK, S: 0xf4f1ea } }

// ---------- the screen ----------

// A line of text in the middle of it, or of where it would be; and there, all of a small
// one: wider than the head below, that has only its first pixels behind it.
function onScreen({ glass, at }: View, row: number, text: string, color: number, back: number): Label {
  const middle = glass ? glass.x + glass.w / 2 : at.keys
  return { row, x: Math.round(middle - text.length / 2), text, color, back }
}
const smallScreen = ({ at }: View, text: string, color: number, back: number) => board(at.keys, 0, text.padStart((8 + text.length) >> 1).padEnd(8), color, back)

// The frame around what shines on it, `back`; and where the glass is lower than a line of
// text that goes up to the edge of the picture, for the text to be all on it.
function framed(c: Canvas, view: View, wood: number, back: number) {
  frame(c, view, wood)
  if (view.glass && view.glass.h < 3) c.box(view.glass.x, 0, view.glass.w, 1, back)
}

// What a terminal writes where the stage has a drawing, or signs a terminal may lack.
const SPELLED: Readonly<Partial<Record<Answer, string>>> = { 'no signal': '▂▄▆ x', warning: '/!\\', 'C₈H₁₁N': 'C8H11N', '∞': 'Infinity' }

// The question at the top, typed once; under it what it finds, and the bar while it
// reads, where there is a line for that too; on a low glass, and where there is none, what
// it finds, alone. It shines by itself, so it is painted over the lights of the place.
const ASKED = '> amore ='
const screen: Paint<Mark> = (c, view, cast) => {
  const { t, glass } = view
  const { heart, marks } = cast
  if (t >= marks.answer) return answer(c, view)
  const what = onNow(t, answersOf(cast), '')
  const found = what === 'spinning' ? ('|/-\\'[Math.floor(4 * t) % 4] ?? '') : (SPELLED[what] ?? what)
  if (!glass) return found ? [smallScreen(view, found, COLD, SCREEN)] : []
  const row = Math.min(2, (glass.h - 1) >> 1)
  inWindow(c, view, g => {
    g.box(0, 0, g.width, g.height, SCREEN)
    if (g.height < 6 || !what.endsWith('%')) return
    g.box(1, g.height - 1, g.width - 2, 1, DIM)
    g.box(1, g.height - 1, Math.round(((g.width - 2) * parseInt(what)) / 100), 1, COLD)
  })
  framed(c, view, 0x3b3f6b, SCREEN)
  const typed = Math.floor(ASKED.length * ramp(t, ...typing(cast)))
  const isAsking = row > 1 && (t < marks.clears || t >= heart.to)
  const lines = isAsking ? [onScreen(view, 1, ASKED.slice(0, typed).padEnd(ASKED.length), DIM, SCREEN)] : []
  return found ? [...lines, onScreen(view, row, found, COLD, SCREEN)] : lines
}

// While somebody writes on it the whole of the window is the screen, its frame too;
// where there is no window, as much of the wall as the word takes, down to the head below.
// The word is as large as there is room for: in pixels, in letters with some space between
// them, or without.
function panelOf({ H, level, glass, at }: View) {
  const { back, feet } = standing(H, level)
  const panel = glass ? { x: glass.x - 1, y: 0, w: glass.w + 2, h: glass.h + 1 } : { x: at.keys - 5, y: 0, w: 10, h: Math.max(2, feet - back.legs - back.body) }
  return { ...panel, row: Math.floor(panel.h / 4), isWide: panel.w > 16 && panel.h > 7 }
}

// At the end, the answer on a sheet of paper.
function answer(c: Canvas, view: View): Label[] {
  if (!view.glass) return [smallScreen(view, 'TU ♥', INK, PAPER)]
  const { x, y, row, isWide } = panelOf(view)
  inWindow(c, view, g => g.box(0, 0, g.width, g.height, PAPER))
  framed(c, view, RIM, PAPER)
  if (!isWide) return [onScreen(view, row, 'T U  ♥', INK, PAPER)]
  for (const [char, dx] of [['T', 2], ['U', 6], ['♥', 11]] as const) letter(c, x + dx, y + 2, char, INK)
  return []
}

// ---------- the heart of pixels ----------

// Its edge, and what fills by a row now and then, from the tip up.
const ROWS = ['.EE.EE.', 'EOOEOOE', 'EOOOOOE', '.EOOOE.', '..EOE..', '...E...']
const pixelHeart: Paint<Mark> = (c, { t, H, at: { piece } }, cast) => {
  const top = H - 16
  const full = fillsAt(cast).filter(at => t >= at).length
  ROWS.forEach((row, j) => c.art(piece - 3, top + j, [row], j < ROWS.length - full ? { E: 0xaa6090, O: 0x1b0f30 } : { E: RIM, O: PINK }))
  c.box(piece - 3, top + 7, 7, 1, 0x8a63c0)
  c.box(piece - 2, top + 8, 5, H - top - 10, 0x4c3270)
  c.box(piece - 3, H - 2, 7, 1, 0x4c3270)
}

// ---------- «ciao!» ----------

// The word, and how many of its columns there are once each letter is.
const CIAO = ['....X.........X', '..............X', '.XX.X..XX..X..X', 'X...X.X.X.X.X.X', 'X...X.X.X.X.X..', '.XX.X..XX..X..X']
const ENDS = [3, 5, 9, 13, 15] as const
const message: Paint<Mark> = (c, view, cast) => {
  const { t } = view
  const { x, y, w, h, row, isWide } = panelOf(view)
  const [whitens, darkens] = turnsOf(cast)
  const [back, ink] = [colorAt(t, paperOf(cast)), t < whitens || t >= darkens ? PAPER : INK]
  c.box(x, y, w, h, back)
  framed(c, view, t < cast.marks.isWritten || t >= darkens ? RIM : PAPER, back)
  const typed = ENDS.filter((_, i) => t >= beginsAt(cast, i)).length
  if (!isWide) return [onScreen(view, row, [...'ciao!'].map((char, i) => (i < typed ? char : ' ')).join(view.glass ? ' ' : ''), ink, back)]
  c.art(x + 1, y + 1, CIAO.map(pixels => pixels.slice(0, ENDS[typed - 1])), { X: ink })
}

// ---------- its light ----------

// The middle of the screen, where it comes from; and what is the screen itself.
function lampOf(view: View) {
  const { x, y, w, h } = panelOf(view)
  return { x: x + w / 2, y: y + h / 2, isPanel: (px: number, py: number) => px >= x && px < x + w && py >= y && py < y + h }
}

// From the pink around the window to the violet of the far wall, in ten steps; and the
// shadows of the two who stand on the floor behind, away from it.
const SHADES = [0xffb0b4, 0xd84c90, 0x4a206a]
const light: Paint<Mark> = (c, view, cast) => {
  const { t, W, H, level, at, floor } = view
  const lamp = lampOf(view)
  const reach = inColumns(view, between(paced(t, 8), reachOf(cast)))
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const far = Math.floor((10 * Math.hypot(x - lamp.x, y - lamp.y)) / reach) / 10
    if (far < 1 && !lamp.isPanel(x, y)) c.tint(x, y, passing(far, SHADES), 0.8 - 0.5 * far + (y > floor ? 0.1 : 0))
  }
  const { back, feet } = standing(H, level)
  for (const x of [at.bassist, at.keys].filter(x => reach > lamp.x - x)) for (let y = feet; y < H; y++) {
    const away = Math.round(((x - lamp.x - 4) / (feet - lamp.y)) * (y - feet + 1))
    for (let i = 0; i < back.w; i++) c.tint(x - back.w / 2 + i + away, y, 0x2a0f38, 0.6)
  }
}

// The dark that is there before it and after it, over everything but the screen, that a
// small stage has only while somebody writes on it.
const gloomOf = ({ t }: View, cast: Cast<Mark>) => 0.6 * inSteps(5, between(t, darkAt(cast)))
const dark: Paint<Mark> = (c, view, cast) => {
  const gloom = gloomOf(view, cast)
  if (!gloom) return
  const { isPanel } = lampOf(view)
  const isThere = view.glass || (view.t >= cast.heart.from && view.t < cast.heart.to)
  for (let y = 0; y < view.H; y++) for (let x = 0; x < view.W; x++) if (!isThere || !isPanel(x, y)) c.tint(x, y, NIGHT, gloom)
}

// The side of a Claude that is turned to it, where nothing hides him, in the dark too;
// and the cheeks of the singer, who blushes at it until the refrain is back.
function edge(c: Canvas, { w, body, legs }: Body, cx: number, feet: number, gloom: number) {
  const [x, top] = [Math.round(cx - w / 2), feet - legs - body]
  const skins = [SKIN, BEHIND].map(skin => mix(skin, NIGHT, gloom))
  const touch = (px: number, py: number) => skins.includes(c.get(px, py)) && c.tint(px, py, PAPER, 0.6)
  for (let i = 0; i < w; i++) touch(x + i, top)
  for (let j = 1; j < body; j++) touch(x + w - 1, top + j)
}
function blush(c: Canvas, { H, level, at }: View) {
  const { front: { w, body, legs, eyeX, eyeY, eyeW, eyeH }, foot } = standing(H, level)
  const out = w > 8 ? 1 : 0
  for (const eye of eyeX) c.box(at.singer - w / 2 + eye + out, foot - legs - body + eyeY + eyeH + out, eyeW, 1, PINK)
}
const touched: Paint<Mark> = (c, view, cast) => {
  const { t, H, level, at } = view
  const { front, back, foot, feet, riser } = standing(H, level)
  const [lamp, reach] = [lampOf(view).x, inColumns(view, between(t, reachOf(cast)))]
  const all = [[at.keys, feet, back], [at.drums, feet - riser, back], [at.singer, foot, front], [at.bassist, feet, back]] as const
  for (const [x, stands, body] of all) if (reach > lamp - x + 8) edge(c, body, x, stands, gloomOf(view, cast))
  // All at once here, when on the stage it is nearly all there.
  if (t >= cast.heart.settled + 0.5) blush(c, view)
}

// ---------- the books ----------

// A book is two pixels high on a big stage, with its letter if a terminal has it; one
// on a lower one; and on a small one there is no room for them by the bassist. HIGH is
// about the height of one in the units of the stage.
const HIGH = 14.4
const LATIN_OR_GREEK = /[A-Za-zÀ-ÿΑ-ω]/
type Lying = readonly [x: number, y: number, turn: number, isOpen?: boolean]
function books(c: Canvas, view: View, cast: Cast<Mark>, placeOf: (one: Book, nth: number) => Lying): Label[] {
  const { H, level, at } = view
  if (level === 'small') return []
  const [thick, middle, foot] = [level === 'big' ? 2 : 1, at.bassist - standing(H, level).back.w - 1, H - 2]
  return BOOKS.flatMap((one, i) => {
    const [dx, dy, turn, isOpen] = placeOf(one, i)
    const [x, y, half] = [middle + inColumns(view, dx), foot + Math.round((dy * thick) / HIGH), inColumns(view, one.wide / 2)]
    const color = isOpen ? 0xefe3cf : hex(one.color)
    if (Math.abs(turn) > 10) {
      const [cos, sin] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)]
      for (let j = 1; j <= thick; j++) c.line(x - half * cos, y - j - half * sin, x + half * cos, y - j + half * sin, color)
      return []
    }
    const [left, wide] = [Math.round(x - half), Math.round(2 * half)]
    c.box(left, y - thick, wide, thick, color)
    if (isOpen) c.dot(left + Math.floor(wide / 2), y - 1, hex(one.color))
    else for (const band of [1, wide - 2]) c.box(left + band, y - thick, 1, thick, mix(color, 0xffffff, 0.4))
    const hasLetter = thick === 2 && y % 2 === 0 && !isOpen && LATIN_OR_GREEK.test(one.letter)
    return hasLetter ? [{ row: y / 2 - 1, x: Math.round(x), text: one.letter, color: mix(PAPER, NIGHT, gloomOf(view, cast)) }] : []
  })
}

const pile: Paint<Mark> = (c, view, cast) =>
  books(c, view, cast, (one, nth) => [one.x, -heightOf(nth) - ABOVE * (1 - ramp(view.t, beginsAt(cast, nth), LASTS) ** 2), 0])
// The one that opens is open here once it is down.
const collapse: Paint<Mark> = (c, view, cast) =>
  books(c, view, cast, (one, nth) => {
    const [way, u] = [fallOf(one, nth), view.t - cast.at.from]
    const now = (which: number) => between(u, track(way, which))
    return [now(1), now(2), now(3), one.opens && u >= (way.at(-1)?.[0] ?? 0)]
  })

// ---------- the thought ----------

// The same word over the head of the singer: a small cloud, and then one as wide as it,
// under the sign, even if that is on the edge of his head. Where there is no room over
// him, he has it in mind and blushes.
const thought: Paint<Mark> = (c, view, { at }) => {
  const { t, H, level, at: { singer } } = view
  const { front, foot } = standing(H, level)
  const top = foot - front.legs - front.body
  const free = Math.floor((top - 2) / 2)
  blush(c, view)
  if (free < 0) return
  const row = Math.max(free, underSign(view) / 2)
  const isOpen = t >= at.settled
  const half = isOpen ? 5 : 3
  c.box(singer - half, 2 * row, 2 * half + 1, 2, PAPER)
  if (level !== 'small') c.box(singer - half + 1, 2 * row - 1, 2 * half - 2, 1, PAPER)
  if (level === 'big') c.box(singer - 1, 2 * row - 2, half - 1, 1, PAPER)
  c.dot(singer + 2, top - 1, PAPER)
  return isOpen ? [{ row, x: singer - 2, text: 'ciao!', color: INK, back: PAPER }] : []
}

export const TERMINAL: Terminal<'pile' | 'collapse' | 'thought', Mark> = {
  thing: LOLLY,
  piece: pixelHeart,
  setting: { middle: screen, front: dark },
  heart: { back: light, middle: message, front: touched },
  events: { pile: { middle: pile }, collapse: { middle: collapse }, thought: { front: thought } },
}
