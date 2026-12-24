import type { Point } from './time'

// The small helpers that write SVG: numbers, shapes, letters, light, what moves them and
// what makes them show. Whatever two drawings of the stage need alike is here.

// ---------- numbers ----------

export const sec = (t: number) => `${Math.max(0, t).toFixed(2)}s`
// How long a turn lasts of what goes round without end: on a beat of 0.3947 s
// hundredths would be a quarter of a second out after a drop, half a beat.
export const lap = (t: number) => {
  const hundredths = t.toFixed(2)
  return `${Math.abs(t - Number(hundredths)) < 0.0001 ? hundredths : t.toFixed(4)}s`
}
export const n1 = (x: number) => x.toFixed(1)
// A number in as few characters as it takes: the stage has a size to keep within.
export const short = (x: number, digits = 2) => String(+x.toFixed(digits)).replace(/^(-?)0\./, '$1.')
// Some moments, as a begin or an end list: seconds of the song, and taps.
export const moments = (...at: readonly (number | string)[]) => at.map(t => (typeof t === 'number' ? sec(t) : t)).join(';')

// ---------- shapes ----------

// `attrs` are what else is said of a shape, `inside` what moves in it or changes it.
const made = (tag: string, attrs: string, inside: string) => (inside ? `<${tag} ${attrs}>${inside}</${tag}>` : `<${tag} ${attrs}/>`)

export const box = (x: number, y: number, w: number, h: number, fill: string, attrs = '', inside = '') =>
  made('rect', `x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}"${attrs}`, inside)

// Boxes of one colour, in one piece.
export const blocks = (fill: string, ...boxes: readonly (readonly [number, number, number, number])[]) =>
  `<path fill="${fill}" d="${boxes.map(([x, y, w, h]) => `M${x} ${y}h${w}v${h}h${-w}z`).join('')}"/>`

// A circle and an oval round their middle; and the shadow somebody, or something, has at its feet.
const round = (x: number, y: number) => `${x ? `cx="${short(x)}" ` : ''}${y ? `cy="${short(y)}" ` : ''}`
export const disc = (x: number, y: number, r: number, fill: string, attrs = '', inside = '') => made('circle', `${round(x, y)}r="${short(r)}" fill="${fill}"${attrs}`, inside)
export const oval = (x: number, y: number, rx: number, ry: number, fill: string, attrs = '', inside = '') =>
  made('ellipse', `${round(x, y)}rx="${short(rx)}" ry="${short(ry)}" fill="${fill}"${attrs}`, inside)
export const shadow = (x: number, y: number, rx: number, ry: number, dark = 0.35) => oval(x, y, rx, ry, '#000', ` opacity="${short(dark)}"`)

// A shape of one colour; a line, `width` units wide; and one that is round at its ends.
// ROUND and JOINED are said of a line: round at its ends, round where it bends.
export const cut = (d: string, fill: string, attrs = '', inside = '') => made('path', `d="${d}" fill="${fill}"${attrs}`, inside)
export const drawn = (d: string, stroke: string, width: number, attrs = '', inside = '') =>
  made('path', `d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}"${attrs}`, inside)
export const ROUND = ' stroke-linecap="round"'
export const JOINED = ' stroke-linejoin="round"'
export const line = (d: string, stroke: string, width: number, attrs = '', inside = '') => drawn(d, stroke, width, ROUND + attrs, inside)

// The band's heart in pixels, seven of them wide and six high.
export const HEART = 'M1 0h2v1h1v-1h2v1h1v2h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1v-2h1z'

// How a curve that is smooth at each of its points comes to one of them from the one
// before: the two points it leans on, on its way.
export function leaning(points: readonly (readonly [x: number, y: number, ...unknown[]])[], to: number) {
  const at = (i: number) => points[Math.max(0, Math.min(points.length - 1, i))]!
  const [[ax, ay], [bx, by], [x, y], [cx, cy]] = [at(to - 2), at(to - 1), at(to), at(to + 1)]
  return [bx + (x - ax) / 6, by + (y - ay) / 6, x - (cx - bx) / 6, y - (cy - by) / 6] as const
}

// Something drawn round 0 0, put in its place, `k` times as large; and pixel art put there,
// whose cells are `u` wide.
export const put = (x: number, y: number, art: string, k = 1) => `<g transform="translate(${short(x)} ${short(y)})${k === 1 ? '' : ` scale(${short(k)})`}">${art}</g>`
export const inPixels = (x: number, y: number, u: number, art: string) => `<g transform="translate(${short(x)} ${short(y)}) scale(${short(u)})" shape-rendering="crispEdges">${art}</g>`
// One more of something the <defs> give a name to.
export const copy = (id: string, x = 0, y = 0, attrs = '', inside = '') => made('use', `href="#${id}"${x ? ` x="${short(x)}"` : ''}${y ? ` y="${short(y)}"` : ''}${attrs}`, inside)

// A hole of some shape, by its name; and what is seen through one, and nowhere else.
export const clip = (id: string, d: string, attrs = '', inside = '') => `<clipPath id="${id}">${made('path', `d="${d}"${attrs}`, inside)}</clipPath>`
export const within = (id: string, art: string, attrs = '') => `<g clip-path="url(#${id})"${attrs}>${art}</g>`

// Some words, from `x` on, their foot at `y`. The rest is for `attrs` to say: the hand they
// are in, and that `x` is their middle (CODE, CENTERED and the others of kit/colors.ts); or
// that they are so wide, whatever they are (`stretched`).
export const written = (words: string | number, x: number, y: number, size: number, fill: string, attrs = '') =>
  `<text x="${short(x)}" y="${short(y)}" font-size="${size}" fill="${fill}"${attrs}>${words}</text>`
export const stretched = (wide: number) => ` textLength="${wide}" lengthAdjust="spacingAndGlyphs"`

// ---------- light ----------

// The shades of a gradient: how far each is, from 0 to 1, its colour, and how much of it shows.
export type Shade = readonly [at: number, color: string, opacity?: number]
const stops = (shades: readonly Shade[]) =>
  shades.map(([at, color, opacity = 1]) => `<stop${at ? ` offset="${short(at, 3)}"` : ''} stop-color="${color}"${opacity < 1 ? ` stop-opacity="${short(opacity)}"` : ''}/>`).join('')

// From the top down; from left to right; from a middle outward, `inside` being what makes
// it change. `attrs` say from where to where, when not from side to side of what it fills:
// `ringed` as far as `r` round a point of what it is in.
export const downward = (id: string, shades: readonly Shade[]) => across(id, shades, ' x2="0" y2="1"')
export const across = (id: string, shades: readonly Shade[], attrs = '') => `<linearGradient id="${id}"${attrs}>${stops(shades)}</linearGradient>`
export const outward = (id: string, shades: readonly Shade[], attrs = '', inside = '') =>
  `<radialGradient id="${id}"${attrs}>${inside}${stops(shades)}</radialGradient>`
export const ringed = (x: number, y: number, r: number) => ` gradientUnits="userSpaceOnUse" cx="${short(x)}" cy="${short(y)}" r="${short(r)}"`
// A light of one colour, that thins out to nothing.
export const glow = (id: string, color: string, strength: number, attrs = '') => outward(id, [[0, color, strength], [1, color, 0]], attrs)

// ---------- what moves ----------

// Whatever moves, or changes, is told from when, a second of the song or each moment of a
// begin list, and then how many seconds it takes. When it is over all is back as it was,
// unless its attributes say that it stays, or that it goes round without end, or until a
// second of the song.
export type Motion = 'translate' | 'rotate' | 'scale' | 'skewX' | 'skewY'
export const STAY = ' fill="freeze"'
export const EVER = ' repeatCount="indefinite"'
export const everUntil = (t: number) => ` end="${sec(t)}"${EVER}`
// The points something goes through, each at its second of the song.
export type Points = readonly Point<number | string>[]
// How it goes from each of its values to the next, when not evenly: all at once, as pixel
// art moves; or along a curve, one for each of them, or the same from each of some points
// to the next.
export const IN_STEPS = ' calcMode="discrete"'
export const eased = (...curves: readonly string[]) => ` calcMode="spline" keySplines="${curves.join(';')}"`
export const throughout = (curve: string, points: Points) => eased(...points.slice(1).map(() => curve))
// The curves most things go along: evenly; slowly at first and slowly at last; the same,
// but slower still as it comes to rest; and as something that swings. TO_AND_FRO is for
// what goes somewhere and comes back that way.
export const EVENLY = '0 0 1 1'
export const SOFT = '.4 0 .4 1'
export const SETTLING = '.4 0 .3 1'
export const SWINGING = '.4 0 .6 1'
export const TO_AND_FRO = eased(SWINGING, SWINGING)

const lasting = (from: number | string, took: number, attrs: string) =>
  ` dur="${attrs.includes(EVER) ? lap(took) : sec(took)}" begin="${typeof from === 'number' ? sec(from) : from}"${attrs}`
export const move = (type: Motion, values: string, from: number | string, took: number, attrs = '') =>
  `<animateTransform attributeName="transform" type="${type}" values="${values}"${lasting(from, took, attrs)}/>`
// Out of nothing, to its own size or to a share of it: the move, and something that makes it.
export const grow = (from: number, took: number, size = 1) => move('scale', `0;${short(size)}`, from, took, STAY + eased('.2 .8 .3 1'))
export const sprouts = (art: string, from: number, took: number, size = 1) => `<g transform="scale(0)">${grow(from, took, size)}${art}</g>`

// A move through some points, or an attribute, evenly from one to the next. It stays at the
// last one, unless `attrs` say not.
const course = (points: Points) => {
  const from = points[0]?.[0] ?? 0
  const took = (points.at(-1)?.[0] ?? 1) - from
  const values = points.map(([, value]) => (typeof value === 'number' ? short(value) : value)).join(';')
  return { from, took, values, keyTimes: ` keyTimes="${points.map(([at]) => short((at - from) / took, 4)).join(';')}"` }
}
export function through(type: Motion, points: Points, attrs = STAY) {
  const { from, took, values, keyTimes } = course(points)
  return move(type, values, from, took, keyTimes + attrs)
}
export function change(attribute: string, points: Points, attrs = STAY) {
  const { from, took, values, keyTimes } = course(points)
  return `<animate attributeName="${attribute}" values="${values}" dur="${sec(took)}" begin="${sec(from)}"${keyTimes}${attrs}/>`
}
// The same, slowly at first and slowly at last between a point and the next; and all at
// once at each of them.
export const gently = (type: Motion, points: Points, curve = SOFT) => through(type, points, STAY + throughout(curve, points))
export const leaping = (type: Motion, points: Points) => through(type, points, STAY + IN_STEPS)

// Something that goes along a path, for so many seconds.
export const rides = (path: string, from: number, took: number, attrs = STAY) => `<animateMotion path="${path}" dur="${sec(took)}" begin="${sec(from)}"${attrs}/>`

// A line that draws itself, for so many seconds: UNDRAWN is said of the line, `draws` goes in it.
export const UNDRAWN = ' pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1.02"'
export const draws = (from: number, took: number, attrs = STAY) =>
  `<animate attributeName="stroke-dashoffset" values="1.02;0" dur="${sec(took)}" begin="${sec(from)}"${attrs}/>`

// An attribute that is something else all at once, from a second on, to the end or to another.
export const becomes = (attribute: string, to: string | number, from: number, back?: number) =>
  `<set attributeName="${attribute}" to="${to}" begin="${sec(from)}"${back === undefined ? '' : ` end="${sec(back)}"`}/>`

// A step back and forth, as pixel art moves, every `took` seconds from one moment to another.
export const toggle = (attribute: string, values: string, from: number, took: number, to: number) =>
  `<animate attributeName="${attribute}" values="${values}" dur="${lap(took)}" begin="${sec(from)}" end="${sec(to)}"${IN_STEPS}${EVER}/>`

// ---------- what shows ----------

// How much of a thing shows: it stays as it ends, unless `attrs` say not.
export const fade = (values: string, from: number | string, took: number, attrs = STAY) =>
  `<animate attributeName="opacity" values="${values}"${lasting(from, took, attrs)}/>`

// Something there from a second on, to the end or to another; something there until then.
export const during = (art: string, from: number, to?: number) => `<g opacity="0">${becomes('opacity', 1, from, to)}${art}</g>`
export const until = (art: string, to: number) => `<g>${becomes('opacity', 0, to)}${art}</g>`
// What comes little by little, as much of it as `most`, and stays; what goes the same way,
// all of it or down to a share; and what comes and then goes, each of the two from when and
// for how long.
type When = readonly [from: number, took: number]
export const comes = (art: string, from: number, took: number, most = 1) => passes(art, [from, took], undefined, most)
export const vanishes = (art: string, from: number, took: number, least = 0) => `<g>${fade(`1;${short(least)}`, from, took)}${art}</g>`
export const passes = (art: string, coming: When, going?: When, most = 1) =>
  `<g opacity="0">${fade(`0;${short(most)}`, ...coming)}${going ? fade(`${short(most)};0`, ...going) : ''}${art}</g>`
// As much of something as its points say.
export const seenAs = (art: string, points: readonly Point[]) => `<g opacity="${short(points[0]?.[1] ?? 0)}">${change('opacity', points)}${art}</g>`

// Texts shown one after another in the same place, the first from the beginning
// and each of the others from its moment, until the next one's; `attrs` are each
// text's own attributes.
export function inTurn(items: readonly { at: number; text: string; attrs: string }[]) {
  return items
    .map((item, k) => {
      const next = items[k + 1]
      return (
        `<text ${item.attrs} visibility="${k === 0 ? 'visible' : 'hidden'}">${item.text}` +
        (k > 0 ? becomes('visibility', 'visible', item.at) : '') +
        (next === undefined ? '' : becomes('visibility', 'hidden', next.at)) +
        `</text>`
      )
    })
    .join('')
}
