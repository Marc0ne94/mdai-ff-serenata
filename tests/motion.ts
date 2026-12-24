import { HEIGHT, WIDTH } from '../hooks/kit/where'
import type { Piece, Reached } from './drawing'
import { inForce, isMove, mustEnd, numbers, once, planOf, readBack, track, turnAt, valueAt } from './drawing'

// Where everything on a stage is, second by second, as SMIL plays it: what is on the
// move, and what comes. This is the one way both are counted, so that the numbers of
// two shows, or of two versions of one, can be compared.
//
// On the move, in a second of the song: something that shows, and that is carried,
// turned or stretched by a unit of the stage or more within that second. What stands in
// it goes with it and is not counted again; and all that is smaller than a letter
// counts as one thing in each part of the stage.
//
// Coming: something that shows, as large as a hand or more, of which there was not even
// a letter a second before. What stands in it comes with it, for as long as a thing takes
// to unfold; and what fades in or grows little by little does not come, it is there
// before anybody turns to look.

// How many times a second the stage is looked at, and how many seconds something takes to
// unfold; how large a letter is, and a hand, in units of the stage.
const LOOKS = 8
const UNFOLDS = 3
const [LETTER, HAND] = [10, 24]
const STAGE: Box = [0, 0, WIDTH, HEIGHT]

// ---------- places and boxes ----------

type Matrix = readonly [number, number, number, number, number, number]
type Box = readonly [left: number, top: number, right: number, foot: number]
type Point = readonly [x: number, y: number]

const STILL: Matrix = [1, 0, 0, 1, 0, 0]
const within = ([a, b, c, d, e, f]: Matrix, [g, h, i, j, k, l]: Matrix): Matrix => [a * g + c * h, b * g + d * h, a * i + c * j, b * i + d * j, a * k + c * l + e, b * k + d * l + f]
const MATRICES: Record<string, (n: readonly number[]) => Matrix> = {
  translate: ([x = 0, y = 0]) => [1, 0, 0, 1, x, y],
  scale: ([x = 1, y = x]) => [x, 0, 0, y, 0, 0],
  rotate: ([angle = 0, x = 0, y = 0]) => {
    const [c, s] = [Math.cos((angle * Math.PI) / 180), Math.sin((angle * Math.PI) / 180)]
    return [c, s, -s, c, x - c * x + s * y, y - s * x - c * y]
  },
  skewX: ([angle = 0]) => [1, 0, Math.tan((angle * Math.PI) / 180), 1, 0, 0],
  skewY: ([angle = 0]) => [1, Math.tan((angle * Math.PI) / 180), 0, 1, 0, 0],
}
const matrixOf = (type: string, n: readonly number[]) => MATRICES[type]?.(n) ?? STILL

const boxOf = (points: readonly Point[]): Box | undefined => {
  if (!points.length) return undefined
  const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)]
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
}
// The box that holds two of them.
const both = (one: Box | undefined, other: Box | undefined): Box | undefined =>
  one && other ? [Math.min(one[0], other[0]), Math.min(one[1], other[1]), Math.max(one[2], other[2]), Math.max(one[3], other[3])] : (one ?? other)
const cornersOf = ([left, top, right, foot]: Box, [a, b, c, d, e, f]: Matrix) =>
  ([[left, top], [right, top], [right, foot], [left, foot]] as const).map(([x, y]): Point => [a * x + c * y + e, b * x + d * y + f])
// Its box once it is put somewhere: what this file does the most, so without its corners.
function put(box: Box | undefined, [a, b, c, d, e, f]: Matrix): Box | undefined {
  if (!box) return undefined
  const [left, top, right, foot] = box
  return [
    Math.min(a * left, a * right) + Math.min(c * top, c * foot) + e, Math.min(b * left, b * right) + Math.min(d * top, d * foot) + f,
    Math.max(a * left, a * right) + Math.max(c * top, c * foot) + e, Math.max(b * left, b * right) + Math.max(d * top, d * foot) + f,
  ]
}
const cutBy = (edge: Box, box: Box | undefined): Box | undefined => {
  if (!box) return undefined
  const [left, top, right, foot] = [Math.max(box[0], edge[0]), Math.max(box[1], edge[1]), Math.min(box[2], edge[2]), Math.min(box[3], edge[3])]
  return right > left && foot > top ? [left, top, right, foot] : undefined
}
const sidesOf = ([left, top, right, foot]: Box) => [right - left, foot - top]

// ---------- where a move has brought something ----------

// What is asked of a piece at some second: read once where nothing there ever moves
// it (`isMoved` says so), and else kept for some forty looks, as whatever stands around it
// asks the same again.
function timed<T>(isMoved: (piece: Piece) => boolean, read: (piece: Piece, t: number) => T) {
  const known = new Map<Piece, Map<number, T> | { still: T }>()
  return (piece: Piece, t: number): T => {
    const before = known.get(piece)
    if (before && 'still' in before) return before.still
    if (!before && !isMoved(piece)) {
      const still = read(piece, 0)
      known.set(piece, { still })
      return still
    }
    const kept = before ?? new Map<number, T>()
    if (!before) known.set(piece, kept)
    let now = kept.get(t)
    if (now === undefined) {
      if (kept.size > 40) kept.clear()
      kept.set(t, (now = read(piece, t)))
    }
    return now
  }
}

const pointsOf = (list: string | undefined): Point[] => numbers(list).flatMap((x, i, all) => (i % 2 ? [] : [[x, all[i + 1] ?? 0]]))
// What a move has brought its attribute to, in numbers.
const stopsOf = once(move => planOf(move).values.map(value => numbers(value)))
const broughtTo = ({ move, from, to, u }: Reached) => between(stopsOf(move)[from] ?? [], stopsOf(move)[to] ?? [], u)
const between = (from: readonly number[], to: readonly number[], u: number) => (from.length === to.length ? from.map((n, i) => n + (to[i]! - n) * u) : from)

// Where a piece is put, in what it stands in.
const placed = once(({ tag, attrs }): Matrix => {
  const own = [...(attrs.transform ?? '').matchAll(/(\w+)\(([^)]*)\)/g)].reduce((all, [, type = '', n]) => within(all, matrixOf(type, numbers(n))), STILL)
  return tag === 'use' ? within(own, matrixOf('translate', [Number(attrs.x ?? 0), Number(attrs.y ?? 0)])) : own
})
const putAt = timed<Matrix>(({ moves }) => Boolean(moves.transform ?? moves.motion), (piece, t) => {
  let now = placed(piece)
  for (const one of inForce(piece, 'transform', t)) {
    const { type = 'translate', additive } = one.move.attrs
    const on = matrixOf(type, broughtTo(one))
    now = additive === 'sum' ? within(now, on) : on
  }
  for (const move of piece.moves.motion ?? []) {
    const turn = turnAt(move, t)
    if (!turn || (t - turn.begin >= turn.lasts && move.attrs.fill !== 'freeze')) continue
    const way = track(move.attrs.path)
    now = within(matrixOf('translate', way[Math.min(way.length - 1, Math.floor(((t - turn.begin) / planOf(move).round) * way.length))] ?? []), now)
  }
  return now
})

// What a shape fills, in its own units; and for a line that is drawn little by little,
// how far it has come.
const SHAPE = /^(rect|circle|ellipse|path|polygon|polyline|line|text|image)$/
const SIDES = ['x', 'y', 'width', 'height', 'cx', 'cy', 'r', 'rx', 'ry', 'x1', 'y1', 'x2', 'y2', 'stroke-dashoffset', 'd', 'points'] as const
const fontSizeOf = once((piece): number => Number(piece.attrs['font-size'] ?? (piece.inside ? fontSizeOf(piece.inside) : 16)))
type Shape = { box: Box | undefined; drawn: number }
const shapeAt = timed<Shape>(({ moves }) => SIDES.some(name => moves[name]), (piece, t) => {
  const { tag, attrs } = piece
  const now = (name: (typeof SIDES)[number]) => inForce(piece, name, t).at(-1)
  const side = (name: (typeof SIDES)[number]) => {
    const one = now(name)
    return one ? (broughtTo(one)[0] ?? 0) : Number(attrs[name] ?? 0)
  }
  if (tag === 'text') {
    const long = Number(attrs.textLength ?? 0.6 * fontSizeOf(piece) * piece.letters)
    const left = side('x') - { start: 0, middle: long / 2, end: long }[attrs['text-anchor'] ?? 'start']!
    return { box: [left, side('y') - fontSizeOf(piece), left + long, side('y')], drawn: 0 }
  }
  const pen = attrs.stroke && attrs.stroke !== 'none' ? Number(attrs['stroke-width'] ?? 1) / 2 : 0
  const wider = (box: Box | undefined): Box | undefined => box && [box[0] - pen, box[1] - pen, box[2] + pen, box[3] + pen]
  if (tag === 'rect' || tag === 'image') return { box: wider([side('x'), side('y'), side('x') + side('width'), side('y') + side('height')]), drawn: 0 }
  if (tag === 'circle' || tag === 'ellipse') {
    const [wide, high] = tag === 'circle' ? [side('r'), side('r')] : [side('rx'), side('ry')]
    return { box: wider([side('cx') - wide, side('cy') - high, side('cx') + wide, side('cy') + high]), drawn: 0 }
  }
  if (tag === 'line') return { box: wider(boxOf([[side('x1'), side('y1')], [side('x2'), side('y2')]])), drawn: 0 }
  // One that bends has the box of the shape it is nearer to.
  const name = tag === 'path' ? 'd' : 'points'
  const bent = now(name)
  const outline = (shape: string | undefined) => (name === 'd' ? track(shape) : pointsOf(shape))
  const box = wider(boxOf(bent ? outline(planOf(bent.move).values[bent.u < 0.5 ? bent.from : bent.to]) : outlineOf(piece)))
  const left = side('stroke-dashoffset')
  return { box, drawn: left && box ? (left / Number(attrs.pathLength ?? 1)) * (attrs.pathLength ? Math.hypot(...sidesOf(box)) : 1) : 0 }
})
const outlineOf = once(({ tag, attrs }) => (tag === 'path' ? track(attrs.d) : pointsOf(attrs.points)))

// ---------- a stage, without what never changes ----------

// Something that moves, or that has such things in it: the rest of what stands in it is
// one box, always the same. `name` is the nearest one it is called by in the drawing;
// `busy`, from when to when anything changes in it, and nothing does in between.
type Thing = { piece: Piece; name: string; isShape: boolean; rest: Box | undefined; things: Thing[]; hole: Thing | undefined; busy: Stretch[] }
type Stretch = readonly [from: number, to: number]
// A move changes something all along, or only as it begins and as it ends.
const changesOf = once((move): Stretch[] =>
  planOf(move).begins.flatMap(begin => {
    const end = begin + (turnAt(move, begin)?.lasts ?? 0)
    return move.tag === 'set' ? [[begin, begin], [end, end]] as const : [[begin, end]] as const
  }),
)
const isBusy = ({ busy }: Thing, from: number, to: number) => busy.some(([start, end]) => start <= to && end >= from)
// Those that touch, as one: there may be thousands in something large.
function joined(all: readonly Stretch[]) {
  const whole: [number, number][] = []
  for (const [from, to] of [...all].sort(([a], [b]) => a - b)) {
    const last = whole.at(-1)
    if (last && from <= last[1]) last[1] = Math.max(last[1], to)
    else whole.push([from, to])
  }
  return whole
}
const UNSEEN = /^(defs|clipPath|linearGradient|radialGradient|pattern|filter|marker|title|symbol)$/

function thingsOf(pieces: readonly Piece[]) {
  const byId = new Map<string, Piece>(pieces.flatMap(piece => (piece.attrs.id ? [[`#${piece.attrs.id}`, piece] as const] : [])))
  const thingOf = (piece: Piece, name: string, depth: number): Thing => {
    mustEnd(depth, piece)
    const isShape = SHAPE.test(piece.tag)
    const cutter = byId.get(/^url\((#[^)]*)\)$/.exec(piece.attrs['clip-path'] ?? '')?.[1] ?? '')
    const hole = cutter && thingOf(cutter, '', depth + 1)
    const thing: Thing = { piece, name: piece.attrs.id ?? name, isShape, rest: undefined, things: [], hole, busy: [...Object.values(piece.moves).flat().flatMap(changesOf), ...(hole?.busy ?? [])] }
    if (isShape) return { ...thing, rest: shapeAt(piece, 0).box }
    const used = piece.tag === 'use' ? byId.get(piece.attrs.href ?? '') : undefined
    for (const one of used ? [used] : piece.pieces) {
      if (isMove(one) || UNSEEN.test(one.tag)) continue
      const inner = thingOf(one, thing.name, depth + 1)
      if (Object.keys(one.moves).length || inner.things.length || inner.hole) {
        thing.things.push(inner)
        thing.busy.push(...inner.busy)
      } else if (lightOf(one, 0) >= 0.1) thing.rest = both(thing.rest, put(inner.rest, placed(one)))
    }
    return { ...thing, busy: joined(thing.busy) }
  }
  return (id: string) => {
    const piece = byId.get(`#${id}`)
    return piece && thingOf(piece, id, 0)
  }
}

// Where something stands on the stage at a moment: what it is put by, what hides the
// rest of it, and how much of it shows.
type Spot = { at: Matrix; edge: Box; light: number }
const WHOLE: Spot = { at: STILL, edge: STAGE, light: 1 }
const lightOf = timed(({ moves }) => Boolean(moves.opacity ?? moves.display ?? moves.visibility), (piece, t) =>
  (['opacity', 'there', 'seen'] as const).reduce((light, what) => light * (valueAt(piece, what, t) ?? 1), 1),
)
function spotOf({ piece, hole }: Thing, t: number, { at, edge, light }: Spot): Spot | undefined {
  const now = within(at, putAt(piece, t))
  const left = hole ? seen(hole, t, { at: now, edge, light: 1 }, 0) : edge
  return left && { at: now, edge: left, light: light * lightOf(piece, t) }
}

// The box of what shows of something, on the stage; nothing when it is fainter than `least`.
function seen(thing: Thing, t: number, on: Spot, least: number): Box | undefined {
  const spot = spotOf(thing, t, on)
  if (!spot || spot.light < least) return undefined
  const own = thing.isShape ? shapeAt(thing.piece, t).box : thing.rest
  return thing.things.reduce((box, one) => both(box, seen(one, t, spot, least)), cutBy(spot.edge, put(own, spot.at)))
}

// Whether something shows at all, by its id, wherever it stands.
export function isSeen(svg: string, id: string, t: number) {
  const thing = thingsOf(readBack(svg).pieces)(id)
  return thing !== undefined && seen(thing, t, { ...WHOLE, edge: [-9999, -9999, 9999, 9999] }, 0.3) !== undefined
}

// The box of all that stands in something, shown or not, in its own units.
const filled = ({ piece, isShape, rest, things }: Thing, t: number): Box | undefined =>
  isShape ? shapeAt(piece, t).box : things.reduce((box, one) => both(box, put(filled(one, t), putAt(one.piece, t))), rest)

// ---------- what is on the move ----------

type Moving = { name: string; isSmall: boolean }
const spread = (all: readonly number[]) => (all.length ? Math.max(...all) - Math.min(...all) : 0)

// How far something is carried in the course of some moments, even if it comes back: as far
// as the one of its corners that goes the farthest.
function carried(thing: Thing, times: readonly number[], { at }: Spot) {
  const { piece, isShape } = thing
  if (!['transform', 'motion', ...SIDES].some(name => piece.moves[name])) return 0
  const inside = isShape ? undefined : filled(thing, times[0]!)
  const corners = times.map(t => {
    const box = isShape ? shapeAt(piece, t).box : inside
    return box ? cornersOf(box, within(at, putAt(piece, t))) : []
  })
  return Math.max(isShape ? spread(times.map(t => shapeAt(piece, t).drawn)) : 0, ...[0, 1, 2, 3].flatMap(i => ([0, 1] as const).map(side => spread(corners.flatMap(all => all[i]?.[side] ?? [])))))
}
function movingIn(thing: Thing, times: readonly number[], on: Spot): Moving[] {
  if (!isBusy(thing, times[0]!, times.at(-1)!)) return []
  const boxes = times.map(t => seen(thing, t, on, 0.1)).filter(box => box !== undefined)
  if (!boxes.length) return []
  if (carried(thing, times, on) >= 1) return [{ name: thing.name, isSmall: boxes.every(box => sidesOf(box).every(side => side < LETTER)) }]
  const spot = times.map(t => spotOf(thing, t, on)).find(one => one && one.light >= 0.1)
  return spot ? thing.things.flatMap(one => movingIn(one, times, spot)) : []
}

// ---------- what comes ----------

type Coming = { t: number; name: string }
const isThere = (thing: Thing, t: number, on: Spot) => sidesOf(seen(thing, t, on, 0.3) ?? [0, 0, 0, 0]).every(side => side >= HAND)
const isBegun = (thing: Thing, t: number, on: Spot) => sidesOf(seen(thing, t, on, 0.1) ?? [0, 0, 0, 0]).every(side => side >= LETTER)
function comingAt(thing: Thing, t: number, on: Spot, came: Map<Thing, number>): Coming[] {
  if (!isBusy(thing, t - 1, t) || t - (came.get(thing) ?? -Infinity) < UNFOLDS || !isThere(thing, t, on)) return []
  // A second before it is looked for where it would stand now, so that what is only
  // brought along by something larger does not come by itself.
  if (!isBegun(thing, t - 1, on)) {
    came.set(thing, t)
    const looks = Array.from({ length: LOOKS }, (_, i) => t - 1 + (i + 1) / LOOKS)
    return [{ t: looks.find(look => isBegun(thing, look, on)) ?? t, name: `${thing.name} ${thing.piece.text.slice(0, 80)}` }]
  }
  const spot = spotOf(thing, t, on)
  return spot ? thing.things.flatMap(one => comingAt(one, t, spot, came)) : []
}

// ---------- the measure of a stage ----------

// What is looked at: the place, and what the show puts in it. The four of the band,
// their lights, the sign and the crowd keep time from beginning to end: they are the
// ground all the rest is seen against.
const PARTS = ['room', 'back', 'curtain', 'middle', 'piece', 'front']

export type Measure = {
  // For each second of the song, what is on the move, and how many things that makes.
  moving: { names: string[]; many: number }[]
  // What comes, and when; what comes within a second of something else comes with it.
  comes: { t: number; names: string[] }[]
}

export function measure(svg: string, duration: number): Measure {
  const find = thingsOf(readBack(svg).pieces)
  const things = PARTS.flatMap(name => find(`part-${name}`) ?? [])
  const moving = Array.from({ length: Math.floor(duration) }, (_, second) => {
    const times = Array.from({ length: LOOKS + 1 }, (_, i) => second + i / LOOKS)
    const each = things.map(thing => movingIn(thing, times, WHOLE))
    const small = each.filter(found => found.some(({ isSmall }) => isSmall)).length
    return { names: each.flat().map(({ name }) => name), many: each.flat().filter(({ isSmall }) => !isSmall).length + small }
  })
  const came = new Map<Thing, number>()
  const comes: Measure['comes'] = []
  for (let i = LOOKS; i <= duration * LOOKS; i++) {
    for (const thing of things) {
      const spot = spotOf(thing, i / LOOKS, WHOLE)
      for (const { t, name } of spot ? thing.things.flatMap(one => comingAt(one, i / LOOKS, spot, came)) : []) {
        const last = comes.at(-1)
        if (last && t - last.t < 1) last.names.push(name)
        else comes.push({ t, names: [name] })
      }
    }
  }
  return { moving, comes }
}
