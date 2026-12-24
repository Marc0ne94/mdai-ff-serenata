// A drawing read back, as strictly as XML is, and looked at second by second, as
// SMIL plays it: what the tests of the stage and of the scripts measure with.

// How many characters the app takes in a drawing at the most: Claude Code's types say so,
// at the `source` of an Svg.
export const LONGEST = 131_072

// One tag of a drawing: as it is spelled, its attributes, what it stands in,
// what stands in it, and what moves it, by the attribute moved; and how many
// letters are written in it.
export type Piece = { tag: string; text: string; attrs: Readonly<Record<string, string>>; inside: Piece | undefined; pieces: Piece[]; moves: Record<string, Piece[]>; letters: number }

const TOKEN = /<!--[^]*?-->|<\/([\w:]+)>|<([\w:]+)((?:\s+[\w:-]+="[^"<]*")*)\s*(\/?)>|[^<]+/y
const STRAY = /&(?!(#\d+|#x[\da-f]+|amp|lt|gt|quot|apos);)/i

export const isMove = ({ tag }: { tag: string }) => /^(set|animate(Transform|Motion)?)$/.test(tag)

// Reads a drawing strictly, as XML is read: a tag left open, an attribute given
// twice or a bare & and a surface that reads it so would draw nothing at all.
export function readBack(svg: string) {
  const pieces: Piece[] = []
  let inside: Piece | undefined
  let fault = ''
  for (let at = 0; at < svg.length && !fault; at = TOKEN.lastIndex) {
    TOKEN.lastIndex = at
    const [text, shut, tag, given = '', alone] = TOKEN.exec(svg) ?? []
    if (text === undefined || STRAY.test(text)) fault = `not well formed: ${svg.slice(at, at + 100)}`
    else if (shut) {
      if (shut !== inside?.tag) fault = `</${shut}> closes ${inside?.text}`
      inside = inside?.inside
    } else if (tag) {
      const pairs = [...given.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, name = '', value = '']) => [name, value] as const)
      const piece: Piece = { tag, text, attrs: Object.fromEntries(pairs), inside, pieces: [], moves: {}, letters: 0 }
      if (Object.keys(piece.attrs).length < pairs.length) fault = `an attribute given twice: ${text}`
      inside?.pieces.push(piece)
      if (inside && isMove(piece)) (inside.moves[piece.attrs.attributeName ?? 'motion'] ??= []).push(piece)
      pieces.push(piece)
      if (!alone) inside = piece
    } else for (let up = inside; up; up = up.inside) up.letters += text.trim().length
  }
  if (inside && !fault) fault = `left open: ${inside.text}`

  return { svg, pieces, fault }
}

export const numbers = (text = '') => (text.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number)
// Seconds as the drawing writes them, or NaN (before zero, a move is under way
// as the song starts); the moments of a list; a press, with what is pressed; and
// when a moment comes, as if whatever takes a press got one as the song starts.
export const seconds = (text = '') => (/^-?\d*\.?\d+s$/.test(text) ? parseFloat(text) : NaN)
export const moments = (list: string | undefined) => (list === undefined ? [] : list.split(';').map(moment => moment.trim()))
export const pressedIn = (moment: string) => /^([\w-]+)\.(?:dbl)?click(?:\+\d*\.?\d+s)?$/.exec(moment)?.[1]
const comesAt = (moment: string) => seconds(pressedIn(moment) ? (moment.split('+')[1] ?? '0s') : moment)
// A move as a failure names it, with the piece it moves.
export const named = (move: Piece) => `${move.text.slice(0, 200)} in ${move.inside?.text.slice(0, 100)}`

// ---------- what shows, and when ----------

// Reads something of a piece once, as it is asked for at every second looked at.
export function once<T>(read: (piece: Piece) => T) {
  const known = new Map<Piece, T>()

  return (piece: Piece) => {
    const before = known.get(piece)
    if (before !== undefined) return before
    const now = read(piece)
    known.set(piece, now)

    return now
  }
}

// How light a colour is, 0 to 1; a gradient counts as a light one.
function lightness(colour: string) {
  const hex = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(colour)?.[1]
  if (!hex) return /^(none|transparent|black)$/.test(colour) ? 0 : 1
  const [r = 0, g = 0, b = 0] = (hex.length === 3 ? [...hex].map(c => c + c) : (hex.match(/../g) ?? [])).map(c => (parseInt(c, 16) / 255) ** 2.2)

  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

// How much wider (0) or higher (1) a transform makes what is in it.
const grown = (side: 0 | 1) => (transform: string) =>
  [...transform.matchAll(/scale\(([^)]*)\)/g)].reduce((all, [, by]) => all * Math.abs(numbers(by)[side] ?? numbers(by)[0] ?? 1), 1)

// What makes a piece show, more or less: the attribute, and what a value of it counts.
const COUNTS = {
  opacity: ['opacity', Number],
  stop: ['stop-opacity', Number],
  there: ['display', (value: string) => (value === 'none' ? 0 : 1)],
  seen: ['visibility', (value: string) => (value === 'visible' ? 1 : 0)],
  veil: ['fill-opacity', Number],
  filled: ['fill', (value: string) => (/^(none|transparent)$/.test(value) ? 0 : 1)],
  colour: ['fill', lightness],
  wide: ['transform', grown(0)],
  high: ['transform', grown(1)],
} as const
type Counts = Partial<Record<keyof typeof COUNTS, number>>
const countsOf = (name: string, value: string): Counts =>
  Object.fromEntries(Object.entries(COUNTS).flatMap(([what, [attribute, count]]) => (attribute === name ? [[what, count(value)]] : [])))
const drawnAs = once(({ attrs }): Counts => Object.assign({}, ...Object.entries(attrs).map(([name, value]) => countsOf(name, value))))

// When a move begins and ends, in order; how long one round of it lasts, and all
// of them; and what it goes through, with when, from 0 to 1 of a round, and along which
// curves. With no value to start from, it starts from what is there.
export const planOf = once(move => {
  const { attrs } = move
  const inOrder = (list: string | undefined) => moments(list).map(comesAt).sort((a, b) => a - b)
  const round = seconds(attrs.dur) || Infinity
  const rounds = attrs.repeatCount === 'indefinite' || (attrs.repeatDur && !attrs.repeatCount) ? Infinity : Number(attrs.repeatCount ?? 1)
  const name = attrs.attributeName ?? ''
  const values = move.tag === 'set' ? [attrs.to] : (attrs.values?.split(';') ?? [attrs.from, attrs.to])
  const isStepped = values.length === 1 || attrs.calcMode === 'discrete' || name === 'visibility' || name === 'display'

  return {
    begins: inOrder(attrs.begin ?? '0s'), ends: inOrder(attrs.end), round, most: Math.min(round * rounds, seconds(attrs.repeatDur) || Infinity),
    values, steps: values.map(value => (value === undefined ? {} : countsOf(name, name === 'transform' ? `${attrs.type}(${value})` : value.trim()))),
    isStepped, curves: attrs.calcMode === 'spline' ? attrs.keySplines?.split(';').map(numbers) : undefined,
    keys: attrs.keyTimes?.split(';').map(Number) ?? values.map((_, i) => i / (isStepped ? values.length : values.length - 1)),
  }
})

// The points a path passes through or bends towards.
export function track(d = '') {
  const points: (readonly [number, number])[] = []
  let [x, y, startX, startY] = [0, 0, 0, 0]
  for (const [, letter = '', rest] of d.matchAll(/([mlhvcsqtaz])([^mlhvcsqtaz]*)/gi)) {
    const kind = letter.toLowerCase()
    const given = numbers(rest)
    const step = { h: 1, v: 1, s: 4, q: 4, c: 6, a: 7 }[kind] ?? 2
    if (kind === 'z') [x, y] = [startX, startY]
    for (let i = 0; i + step <= given.length; i += step) {
      const [fromX, fromY] = letter === kind ? [x, y] : [0, 0]
      // An arc gives its radii and three flags before the point it ends in.
      const on = given.slice(kind === 'a' ? i + 5 : i, i + step)
      const [endX, endY] = kind === 'h' ? [fromX + on[0]!, y] : kind === 'v' ? [x, fromY + on[0]!] : [fromX + on.at(-2)!, fromY + on.at(-1)!]
      if (kind === 'a') {
        const bulge = Math.min(given[i]!, Math.hypot(endX - x, endY - y) / 2)
        for (const by of [-bulge, bulge]) points.push([(x + endX) / 2 + by, (y + endY) / 2 + by])
      } else if (on.length > 1) for (let j = 0; j < on.length; j += 2) points.push([fromX + on[j]!, fromY + on[j + 1]!])
      points.push([endX, endY])
      ;[x, y] = [endX, endY]
      if (kind === 'm' && i === 0) [startX, startY] = [x, y]
    }
  }

  return points
}

// How wide and high a shape is at its largest, in its own units.
export const sizeOf = once(shape => {
  const most = (name: string) => Math.max(0, ...numbers(shape.attrs[name]), ...(shape.moves[name] ?? []).flatMap(({ attrs }) => numbers(`${attrs.values} ${attrs.from} ${attrs.to}`)))
  if (shape.tag === 'rect') return [most('width'), most('height')]
  if (shape.tag === 'circle') return [2 * most('r'), 2 * most('r')]
  if (shape.tag === 'ellipse') return [2 * most('rx'), 2 * most('ry')]
  const corners = numbers(shape.attrs.points)
  const points = shape.tag === 'path' ? track(shape.attrs.d) : corners.flatMap((x, i) => (i % 2 ? [] : [[x, corners[i + 1] ?? 0] as const]))

  return ([0, 1] as const).map(side => Math.max(...points.map(p => p[side])) - Math.min(...points.map(p => p[side])))
})

// How much wider and higher a piece makes what is in it, at the most.
export const growthOf = once(piece => {
  const all = [drawnAs(piece), ...(piece.moves.transform ?? []).flatMap(move => planOf(move).steps)]

  return (['wide', 'high'] as const).map(side => Math.max(...all.map(counts => counts[side] ?? 1)))
})

// The moves that make a piece show more or less: a transform only carries it
// about, or makes it larger or smaller, unless it shrinks it to next to nothing.
export const movesOf = once(piece =>
  [...new Set(Object.values(COUNTS).map(([attribute]) => attribute))].flatMap(name => {
    const moves = piece.moves[name] ?? []

    return name !== 'transform' || [drawnAs(piece), ...moves.flatMap(move => planOf(move).steps)].some(({ wide = 1, high = 1 }) => Math.min(wide, high) < 0.1) ? moves : []
  }),
)

// The turn a move is in at a second of the song: when it began, and how long it goes on.
export function turnAt(move: Piece, t: number) {
  const { begins, ends, most } = planOf(move)
  const begin = begins.findLast(b => b <= t)
  const end = begin === undefined ? undefined : ends.find(e => e > begin)
  // A list of ends that are all past lets a move begin no more.
  return begin === undefined || (ends.length && end === undefined) ? undefined : { begin, lasts: Math.min(most, (end ?? Infinity) - begin) }
}

// How far along a curve of its own a move is, when it does not go evenly.
function eased(u: number, [x1 = 0, y1 = 0, x2 = 1, y2 = 1]: readonly number[]) {
  const on = (a: number, b: number, k: number) => 3 * a * k * (1 - k) ** 2 + 3 * b * k * k * (1 - k) + k ** 3
  let [low, high] = [0, 1]
  for (let i = 0; i < 12; i++) {
    const k = (low + high) / 2
    if (on(x1, x2, k) < u) low = k
    else high = k
  }

  return on(y1, y2, (low + high) / 2)
}

// Where a move is at a second of the song, as SMIL plays it: since when; which of its
// values it comes from, and which it goes to; and how far it is from the one to the other.
// Nothing before it begins, nor once it is over, unless it freezes.
export type Reached = { move: Piece; begin: number; from: number; to: number; u: number }
function reached(move: Piece, t: number): Reached | undefined {
  const turn = turnAt(move, t)
  const isOver = turn && t - turn.begin >= turn.lasts
  if (!turn || (isOver && move.attrs.fill !== 'freeze')) return undefined
  const { keys, isStepped, round, curves } = planOf(move)
  const rounds = Math.min(t - turn.begin, turn.lasts) / round
  // Frozen at the end of a round it keeps the last value, not the first of the next.
  const at = isOver && rounds > 0.5 && Math.abs(rounds - Math.round(rounds)) < 1e-6 ? 1 : rounds % 1
  const from = Math.max(0, keys.findLastIndex(key => key <= at))
  if (isStepped || from === keys.length - 1) return { move, begin: turn.begin, from, to: from, u: 0 }
  const u = (at - keys[from]!) / (keys[from + 1]! - keys[from]! || 1)

  return { move, begin: turn.begin, from, to: from + 1, u: curves?.[from] ? eased(u, curves[from]!) : u }
}

// The moves an attribute of a piece is under at a second of the song: the one that began
// last has the last word, on top of those before it.
export const inForce = (piece: Piece, attribute: string, t: number) =>
  (piece.moves[attribute] ?? []).flatMap(move => reached(move, t) ?? []).sort((a, b) => a.begin - b.begin)

// What one of those COUNTS comes to in a piece at a second of the song: what its moves make
// of it, or as it is drawn; or undefined, left to what the piece stands in.
export function valueAt(piece: Piece, what: keyof Counts, t: number) {
  let value = drawnAs(piece)[what]
  for (const { move, from, to, u } of inForce(piece, COUNTS[what][0], t)) {
    const { steps } = planOf(move)
    const start = steps[from]?.[what] ?? value ?? 1
    // A transform may come on top of what is there.
    value = (move.attrs.additive === 'sum' ? (value ?? 1) : 1) * (start + ((steps[to]?.[what] ?? start) - start) * u)
  }

  return value
}

// A shape with all it stands in, from the drawing down to it: how wide and high
// it is at a second of the song, how much of it shows, 0 to 1, and how light it
// is. Less than SPECK units wide or high it is as good as gone; and an outline,
// with no fill, is a thin line however far it goes.
export type Chain = readonly Piece[]
const SPECK = 6
export function lookAt(chain: Chain, t: number) {
  let [wide = 0, high = 0] = sizeOf(chain.at(-1)!)
  let [opacity, seen, veil, filled, colour] = [1, 1, 1, 1, 0]
  for (const piece of chain) {
    wide *= valueAt(piece, 'wide', t) ?? 1
    high *= valueAt(piece, 'high', t) ?? 1
    opacity *= (valueAt(piece, 'opacity', t) ?? 1) * (valueAt(piece, 'stop', t) ?? 1) * (valueAt(piece, 'there', t) ?? 1)
    seen = valueAt(piece, 'seen', t) ?? seen
    veil = valueAt(piece, 'veil', t) ?? veil
    filled = valueAt(piece, 'filled', t) ?? filled
    colour = valueAt(piece, 'colour', t) ?? colour
  }
  const shows = Math.min(wide, high) < SPECK ? 0 : opacity * seen * veil * filled

  return { t, wide, high, shows, light: shows * colour }
}

// A <use> that brings itself has no end. A stage goes no deeper than some forty things, each
// in the one before: past a hundred, it is that.
export function mustEnd(depth: number, { text }: Piece) {
  if (depth > 100) throw new Error(`there is no end to what stands in ${text}`)
}

// Every shape a drawing shows; what a <use> brings stands in it. One that is filled with a
// gradient comes once more for each stop of it that shows more or less, as if it stood in
// that stop.
export function shapesOf(pieces: readonly Piece[], shape: RegExp) {
  const byId = new Map<string, Piece>(pieces.flatMap(piece => (piece.attrs.id ? [[`#${piece.attrs.id}`, piece] as const] : [])))
  const stopsOf = (chain: Chain) => {
    const fill = chain.findLast(({ attrs }) => attrs.fill)?.attrs.fill ?? ''
    return byId.get(/^url\((#.*)\)$/.exec(fill)?.[1] ?? '')?.pieces.filter(({ moves }) => moves['stop-opacity']) ?? []
  }
  const visit = (piece: Piece, inside: Chain): Chain[] => {
    const chain = [...inside, piece]
    mustEnd(chain.length, piece)
    if (shape.test(piece.tag)) return [chain, ...stopsOf(chain).map(stop => [...inside, stop, piece])]
    const used = piece.tag === 'use' ? byId.get(piece.attrs.href ?? '') : undefined
    if (used) return visit(used, chain)

    return /^(svg|g)$/.test(piece.tag) ? piece.pieces.flatMap(p => visit(p, chain)) : []
  }

  return pieces.slice(0, 1).flatMap(piece => visit(piece, []))
}
