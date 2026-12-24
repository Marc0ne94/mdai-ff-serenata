import type { Paint, Terminal } from '../../engine/contract'
import { between, clamped, ramp, softly } from '../../kit/time'
import type { Canvas, Label, Picture } from '../../terminal/canvas'
import { ASH, GILT, GOLD, mix, POWDER, VELVET } from '../../terminal/canvas'
import type { Pose } from '../../terminal/claudes'
import { claude, SKIN, SMALL, standing } from '../../terminal/claudes'
import { board, frame, letter } from '../../terminal/shapes'
import type { View } from '../../terminal/view'
import { inSteps } from '../../terminal/view'
import { elephant } from './terminal-elephant'
import { backstage, beyond, podiumOf, TIMBER } from './terminal-set'
import type { Lit, Mark, Now } from './times'
import { AGAINS, AHEAD, darkOf, DOWN, flightOf, HUSHES, KNOTS, largoOf, lightOf, NEARS, PASSES, pullsOf, shadeOf, tripOf, UNROLLS, WALKS } from './times'

// «Opus 5.6» in a terminal. Here are the mask, the playbill, the strip that makes it yours,
// the light that goes from one to the next, the last board, the conductor, the stagehand.
// The elephant has a file of its own, and so has the set, with who works behind it and the
// house.

const [PAPER, INK, RED, NIGHT] = [0xf2e3bd, 0x5a1222, 0xc8102e, 0x0a0416]

const MASK: Picture = { rows: ['..RR.', '.RW..', 'GGGGG', 'GKGKG', '.GGG.', '..S..'], colors: { R: RED, W: POWDER, G: GOLD, K: 0x3a1014, S: TIMBER } }

// ---------- the playbill ----------

// What is printed on it, each letter in the light there is on it, but for what the strip
// is over. It hangs so high that its frame is out of sight at the top.
function printed(c: Canvas, view: View, cast: Now, x: number, w: number, h: number): Label[] {
  const shade = between(view.t, shadeOf(cast))
  const dim = (color: number) => mix(color, 0x16060c, shade)
  const [dark, over] = [darkAt(view, cast), stripOf(view, cast)]
  c.box(x, 0, w, h, dim(PAPER))
  if (h > 5) c.box(x + 2, 5, w - 4, 1, dim(INK))
  return [['OPUS 5.6 di', RED] as const, ['CLAUDE', INK] as const].flatMap(([text, color], row) =>
    [...text].flatMap((char, i): Label[] => {
      const at = x + Math.floor((w - text.length) / 2) + i
      const isUnder = at >= over.x && at < over.x + over.shown && 2 * row + 1 >= over.y
      return isUnder ? [] : [{ row, x: at, text: char, color: mix(dim(color), NIGHT, dark(at + 0.5, 2 * row + 1)) }]
    }),
  )
}
const playbill: Paint<Mark> = (c, view, cast) => {
  if (!view.glass) return
  const { x, y, w, h } = view.glass
  frame(c, view, GILT)
  return printed(c, view, cast, x, w, y + h)
}
// On a small stage, that has no window, it is there as long as the light is on it.
const held: Paint<Mark> = (c, view, cast) => {
  const { t, W, level } = view
  if (level !== 'small' || t < cast.marks.leaves + NEARS || t >= cast.marks.finale) return
  c.box(W - 20, 0, 18, 11, GILT)
  return printed(c, view, cast, W - 19, 16, 10)
}

// ---------- whose the opera is ----------

// A strip over the name and down to the frame, not to hide who plays under it; where a
// stage is so low that there is no room for five rows of a letter, over all the bill, and
// in the finale, when he jumps up to there, only a line over the name. Where a stage is
// narrow it is short, not to hide the drummer either.
// `shown` is how much of it is unrolled.
function stripOf({ t, W, glass, hasPiece }: View, { heart, marks }: Now) {
  const last = glass ? glass.y + glass.h : 9
  const isLine = last < 4 && t >= marks.finale
  const y = isLine || last > 5 ? 2 : 0
  const wide = glass && glass.w < 16 ? (hasPiece ? 20 : 14) : 24
  const x = glass ? Math.min(W - wide, glass.x + (glass.w - wide) / 2) : W - 23
  return { x, y, wide, tall: isLine ? 2 : Math.max(5, Math.min(7, last + 1 - y)), shown: Math.round(wide * ramp(t, heart.from, UNROLLS)) }
}
const strip: Paint<Mark> = (c, view, cast) => {
  if (view.level === 'small' && view.t >= cast.marks.finale) return
  const { x, y, wide, tall, shown } = stripOf(view, cast)
  const broad = wide < 20 ? 1 : 2
  const edge = (wide - 9 * broad) >> 1
  c.box(x, y, shown, tall, RED)
  if (tall < 5) return [board(x + wide / 2, y / 2, 'TE!', 0xffffff, RED)]
  for (const [i, char] of [...'TE!'].entries()) {
    const left = edge + 4 * broad * i
    if (shown > left) letter(c, x + left, y + (tall > 5 ? 1 : 0), char, 0xffffff, broad)
  }
  if (shown < wide) c.box(x + shown, y - 1, 2, tall + 1, 0xe8506a)
}

// ---------- the light ----------

// Where the light is on each, and how wide, at each size: those who work behind the
// scenes come one in the place of the other; where there is no room for them, it is on the
// singer all along.
type Spot = Readonly<Record<'x' | 'y' | 'r', number>>
function spotsOf({ W, H, level, at, glass, hasPiece }: View): Readonly<Record<Lit, Spot>> {
  const { front, feet } = standing(H, level)
  const singer = { x: at.singer, y: H - 1 - (front.body + front.legs) / 2, r: front.body + 2 }
  const work = hasPiece ? { x: at.piece, y: feet - 5, r: 9 } : singer
  const playbill = glass ? { x: glass.x + glass.w / 2, y: glass.y + glass.h / 2 + 1, r: 11 } : { x: W - 11, y: 5, r: 13 }
  return { away: { ...work, r: -1 }, sews: work, builds: work, tries: work, sings: work, singer, playbill }
}

// How dark it is all around it; and at a point, from 0 to 1: nothing where the light is.
const darkness = ({ t }: View, cast: Now) => between(t, darkOf(cast), softly)
function darkAt(view: View, cast: Now) {
  const spots = spotsOf(view)
  const dark = inSteps(16, darkness(view, cast))
  const now = (key: keyof Spot) => Math.round(between(view.t, lightOf(cast).map(([at, who]) => [at, spots[who][key]]), softly))
  const [x, y, r] = [now('x'), now('y'), now('r')]
  return (px: number, py: number) => dark * clamped((Math.hypot(px - x, py - y) - r + 1) / 2)
}

const veil: Paint<Mark> = (c, view, cast) => {
  if (!darkness(view, cast)) return
  const dark = darkAt(view, cast)
  for (let y = 0; y < view.H; y++) for (let x = 0; x < view.W; x++) c.tint(x, y, NIGHT, dark(x + 0.5, y + 0.5))
}

// ---------- SEI TU! ----------

// In letters five pixels high where there is room over their heads, beside the name of the
// band; and on a lower stage in a line, on a board that ends before the strip begins.
const lastBoard: Paint<Mark> = (c, view, cast) => {
  const { sei, tu } = cast.marks
  const { t, W, H, level, at } = view
  if (t < sei - AHEAD) return
  const isLit = t >= tu
  if (H < { big: 26, middle: 20, small: Infinity }[level]) {
    const x = level === 'small' ? at.singer + 14 : Math.min(at.singer + 14, stripOf(view, cast).x - 5)
    return t < sei ? [] : [board(x, 0, isLit ? 'SEI TU!' : 'SEI …', isLit ? GOLD : PAPER, INK)]
  }
  const [left, y] = [Math.round(0.275 * W) - 14, Math.round(-8 * (1 - ramp(t, sei - AHEAD, 0.5)))]
  c.box(left, y, 28, 7, GILT)
  c.box(left + 1, y, 26, 6, 0x1a0508)
  const word = (x: number, chars: string, color: number) => [...chars].forEach((char, i) => letter(c, left + x + 4 * i, y, char, color))
  word(2, 'SEI', PAPER)
  word(15, 'TU!', isLit ? GOLD : 0x441820)
}

// ---------- the conductor ----------

const COAT = 0x1c1424
// White hair in the wind, a black tailcoat, on his podium. From «quinte» until the light
// has left the last of the four who work behind the scenes, they have his place.
const conductor: Paint<Mark> = (c, view, cast) => {
  const { t, H } = view
  const { marks, tempo } = cast
  const stands = podiumOf(view)
  const { hush, throws, turns, dims } = marks
  const isIn = (from: number, to: number) => t >= from && t < to
  if (isIn(turns, dims + PASSES)) return
  const isHushing = isIn(hush, hush + HUSHES)
  const { from, to } = largoOf(cast)
  const half = Math.floor((2 * (t - from)) / tempo.bar)
  const hands = isIn(from, to) ? (half % 2 ? 1 : -1) : isIn(throws, throws + 0.8) ? -1 : undefined
  const isBeating = [...AGAINS.map(again => marks[again]), hush - 1, hush - 0.6].some(beat => isIn(beat, beat + 0.3))
  c.box(stands - 6, H - 3, 12, 2, VELVET[1])
  c.box(stands - 6, H - 3, 12, 1, GILT)
  claude(c, SMALL, stands, H - 3, SKIN, { lift: 0, hands, arms: [isBeating ? 0 : 2, isHushing ? null : 0] }, (_, x, y) => {
    c.box(x, y + 3, 8, 3, COAT)
    c.box(x + 3, y + 3, 2, 2, 0xffffff)
    c.art(x - 1, y - 2, ['...WWWWW.W.', '.WWWWWWWW.W', 'WWWAAWWWWW.', 'W........W.'], { W: POWDER, A: ASH })
    if (isHushing) c.art(x + 4, y + 1, ['F..', 'F..', 'FBB', '..B'], { F: 0xe08d68, B: COAT })
    const [hx, hy] = hands ? [x - 2, y - 2] : [x - 3, y + 2 - (isBeating ? 0 : 2)]
    c.line(hx, hy, hx - 3, hy + (isBeating ? 1 : -2), 0xfff6dc)
  })
}

// One sheet of the score in the air, and back in time.
const sheet: Paint<Mark> = (c, view, cast) => {
  const { t, H, at, hasPiece } = view
  if (!hasPiece || t < cast.marks.throws || t >= cast.marks.lands) return
  const flight = flightOf(cast)
  const x = Math.round(at.piece - 9 + between(t, flight.map(([then, off]) => [then, off / 7])))
  const y = Math.round(H - 9 - between(t, flight.map(([then, , high]) => [then, ((H - 14) * high) / 130])))
  c.box(x, y, 4, 3, 0xfff8e4)
  c.box(x + 1, y + 1, 2, 1, 0xbba890)
}

// ---------- the stagehand ----------

const [CAP, HEMP] = [0x3b6fd4, 0xe3c88f]
// His shirt, its braces, his cap; and no eyes nor peak while he turns his back on us.
const dressed = (isTurned: boolean) => (c: Canvas, x: number, y: number) => {
  c.box(x, y + 3, 8, 3, 0xe8dcc0)
  for (const side of [2, 5]) c.box(x + side, y + 3, 1, 3, 0x2c3f73)
  c.box(x + 1, y - 2, 6, 1, CAP)
  c.box(isTurned ? x : x - 2, y - 1, isTurned ? 8 : 10, 1, CAP)
  if (isTurned) for (const eye of SMALL.eyeX) c.dot(x + eye, y + 1, SKIN)
}

// By his rope at the right end of a large stage, and out of sight on a smaller one but
// for what he goes there to do: under the playbill, and on the edge of the stage.
function whereOf({ W, H, level, at, glass }: View) {
  const isBig = level === 'big'
  // On a small stage between the drummer and who plays the keys, not to hide an eye of theirs.
  const edge = level === 'small' ? Math.min(at.drums + 6, at.keys - 8) : at.drums
  return { post: isBig ? W - 6 : W + 8, under: glass ? glass.x + glass.w / 2 : W + 8, edge, foot: standing(H, level).foot, high: isBig ? 5 : 0 }
}
const stagehand: Paint<Mark> = (c, view, cast) => {
  const { t, W, level } = view
  const { farewell, heart, marks: { looksBack, comesDown, ties } } = cast
  if (t >= farewell + WALKS) return
  const { goes, climbs, isUp, reaches, isDown, isBack } = tripOf(cast)
  const { post, under, edge, foot, high } = whereOf(view)
  const x = between(t, [[goes, post], [climbs, under], [isDown, under], [isBack, post], [farewell, post], [farewell + WALKS, edge]])
  const feet = Math.round(between(t, [[climbs, foot], [isUp, foot - high], [comesDown, foot - high], [isDown, foot]]))
  const isPulling = pullsOf(cast).some(([from, long, times]) => t >= from && t < from + long * times && ((t - from) / long) % 1 < DOWN)
  const pose: Pose = {
    lift: Math.floor(6 * t) % 2 && x !== post && x !== under ? 1 : 0,
    bow: isPulling ? 1 : 0,
    hands: t >= reaches && t < heart.settled ? (t < heart.from + UNROLLS ? -1 : 1) : undefined,
    arms: t < goes || (t >= isBack && t < ties + KNOTS) ? [0, 3] : [0, 0],
    gaze: t < goes ? 'left' : 'you',
  }
  // The rope, the knot he ties in it, and the ladder while he needs it.
  if (level === 'big') {
    c.box(W - 1, 3, 1, foot - 3, HEMP)
    if (t >= ties + KNOTS) for (const [dx, dy] of [[-2, 0], [-1, -1], [-1, 1], [0, 0]] as const) c.dot(W - 1 + dx, 12 + dy, HEMP)
    if (t >= climbs && t < isBack) for (const side of [-3, 2]) c.box(under + side, foot - 4, 1, 5, TIMBER)
  }
  claude(c, SMALL, x, feet, SKIN, pose, dressed(t >= climbs && t < looksBack))
}

// He sits on the edge, his legs over it and his hands on his cheeks: so low, on every
// stage, that his cap is not over the eyes of who plays behind him.
const listener: Paint<Mark> = (c, view, { at }) => {
  const { t, H, level } = view
  const { feet, riser } = standing(H, level)
  if (t < at.from + WALKS) return
  claude(c, SMALL, whereOf(view).edge, Math.max(H + 1, feet - riser + 4), SKIN, { lift: 0, arms: [1, 1], gaze: 'left' }, dressed(false))
}

export const TERMINAL: Terminal<'elephant' | 'backstage' | 'house', Mark> = {
  thing: MASK,
  beyond,
  window: playbill,
  piece: conductor,
  setting: {
    middle: lastBoard,
    front: (c, view, cast) => {
      sheet(c, view, cast)
      stagehand(c, view, cast)
      veil(c, view, cast)
      return held(c, view, cast)
    },
  },
  heart: { front: strip },
  // The house is not among them: `beyond` paints it, behind the wood that flies up.
  events: { elephant: { middle: elephant }, backstage: { back: backstage } },
  farewell: { front: listener },
}
