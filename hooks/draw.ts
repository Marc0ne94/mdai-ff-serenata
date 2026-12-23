import type { Line, Song } from './song'
import { partsOf, sectionsOf } from './song'

// What every drawing of the stage is built with: fonts, colors, timing and
// the small helpers that write SVG.
// The stage's size, in the units every drawing of it uses.
export const WIDTH = 1080
export const HEIGHT = 224

export const FONT = "-apple-system, 'Helvetica Neue', Helvetica, sans-serif"
export const NEON = "'Avenir Next Condensed', Futura, 'Helvetica Neue', sans-serif"
export const MONO = "Menlo, 'SF Mono', monospace"
export const GOLD = '#ffd166'
export const ORANGE = '#cf7b5c'
export const SKIN = '#e9a17f'

export const sec = (t: number) => `${Math.max(0, t).toFixed(2)}s`
// How long a turn lasts of what goes round without end: on a beat of 0.3947 s
// hundredths would be a quarter of a second out after a drop, half a beat.
export const lap = (t: number) => {
  const short = t.toFixed(2)

  return `${Math.abs(t - Number(short)) < 0.0001 ? short : t.toFixed(4)}s`
}
export const n1 = (x: number) => x.toFixed(1)

// Some moments, as a begin or end list; `after` is added to each.
export const list = (times: readonly number[], after = 0) => times.map(t => sec(t + after)).join(';')

// The beat the band plays, which what moves with it goes by.
export const beatOf = (song: Song) => song.pulse ?? song.beat

export function random(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const box = (x: number, y: number, w: number, h: number, fill: string, extra = '') =>
  `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}"${extra}/>`

// Boxes of one colour, in one piece.
export const blocks = (fill: string, ...boxes: readonly (readonly [number, number, number, number])[]) =>
  `<path fill="${fill}" d="${boxes.map(([x, y, w, h]) => `M${x} ${y}h${w}v${h}h${-w}z`).join('')}"/>`

// A movement of a whole group, `dur` seconds long, from a second of the song or
// from each moment of a begin list. When it is over the group is back where it
// was, unless its attributes say it stays, or starts anew without end.
export type Motion = 'translate' | 'rotate' | 'scale' | 'skewX'
export const STAY = ' fill="freeze"'
export const EVER = ' repeatCount="indefinite"'
export const move = (type: Motion, values: string, dur: number, begin: number | string, attrs = '') =>
  `<animateTransform attributeName="transform" type="${type}" values="${values}" dur="${attrs.includes(EVER) ? lap(dur) : sec(dur)}" begin="${typeof begin === 'number' ? sec(begin) : begin}"${attrs}/>`

export const grow = (begin: number, dur: number) =>
  `<animateTransform attributeName="transform" type="scale" from="0" to="1" begin="${sec(begin)}" dur="${sec(dur)}" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.2 0.8 0.3 1"/>`

// Where something is at each of its seconds of the song: straight from one to the next.
type Point = readonly [at: number, value: string]
export function through(type: Motion, points: readonly Point[], attrs = STAY) {
  const from = points[0]?.[0] ?? 0
  const took = (points.at(-1)?.[0] ?? 1) - from
  return move(type, points.map(([, value]) => value).join(';'), took, from, ` keyTimes="${points.map(([at]) => Number(((at - from) / took).toFixed(3))).join(';')}"${attrs}`)
}

// The same for what goes by more than once, one run after another: it waits off
// the stage where the next run starts, and stays at the last point of all.
export const track = (...runs: (readonly Point[])[]) =>
  through(
    'translate',
    runs.flatMap((run, i) => {
      const before = runs[i - 1]?.at(-1)?.[0]
      const start = run[0]?.[1]
      return before === undefined || start === undefined ? run : [[before, start] as const, ...run]
    }),
  )

// A step back and forth every `dur`, between `begin` and `end`, as pixel art moves.
export const toggle = (attribute: string, values: string, dur: number, begin: number, end: number) =>
  `<animate attributeName="${attribute}" values="${values}" dur="${lap(dur)}" begin="${sec(begin)}" end="${sec(end)}" calcMode="discrete" repeatCount="indefinite"/>`
export const shift = (values: string, dur: number, begin: number, end: number) =>
  `<animateTransform attributeName="transform" type="translate" values="${values}" dur="${lap(dur)}" begin="${sec(begin)}" end="${sec(end)}" calcMode="discrete" repeatCount="indefinite"/>`

export const petal = (l: number, w: number) =>
  `M0 0 C ${n1(-w)} ${n1(-l * 0.2)} ${n1(-w * 1.1)} ${n1(-l * 0.85)} 0 ${n1(-l)} C ${n1(w * 1.1)} ${n1(-l * 0.85)} ${n1(w)} ${n1(-l * 0.2)} 0 0 Z`

// When a song's drops start and when what lights up for them goes out: as
// each ends, or a moment into the outro for the one that runs into it; as
// begin lists of an animation. Drops one after the other light as one: an
// end and a start at the same moment would leave the second dark.
export function dropLights(song: Song) {
  const spans: [number, number][] = []
  for (const { start, end } of partsOf(song, 'drop')) {
    const last = spans.at(-1)
    if (last && Math.abs(last[1] - start) < 0.01) last[1] = end
    else spans.push([start, end])
  }
  return {
    spans,
    on: spans.map(([start]) => sec(start)).join(';'),
    off: spans.map(([, end]) => sec(end >= song.outroAt - 0.01 ? song.outroAt + 1 : end)).join(';'),
    first: spans[0]?.[0] ?? song.finaleAt,
  }
}

// When the rave band's kick plays (see tools/synth.mjs): from the song's
// first kick through every section but the breaks, until the outro; as begin
// and end lists of an animation.
export function kickSpans(song: Song) {
  const from = song.drumsAt ?? 0
  const spans: [number, number][] = []
  for (const { part, start, end } of sectionsOf(song)) {
    if (part === 'break' || part === 'outro' || end <= from) continue
    const last = spans.at(-1)
    if (last && Math.abs(last[1] - start) < 0.01) last[1] = end
    else spans.push([Math.max(start, from), end])
  }
  return { begin: spans.map(([b]) => sec(b)).join(';'), end: spans.map(([, e]) => sec(e)).join(';') }
}

// Texts shown one after another in the same place, each from its moment
// until the next one's; `attrs` are each text's own attributes.
export function inTurn(items: readonly { at: number; text: string; attrs: string }[]) {
  return items
    .map((item, k) => {
      const next = items[k + 1]
      return (
        `<text ${item.attrs} visibility="${k === 0 ? 'visible' : 'hidden'}">${item.text}` +
        (k > 0 ? `<set attributeName="visibility" to="visible" begin="${sec(item.at)}" fill="freeze"/>` : '') +
        (next === undefined ? '' : `<set attributeName="visibility" to="hidden" begin="${sec(next.at)}" fill="freeze"/>`) +
        `</text>`
      )
    })
    .join('')
}

// The words of a line, as shown, in lower case.
const wordsOf = (line: Line) => line.syls.map(s => s.text).join('').toLowerCase()

// When the line that holds `word` starts (the nth that does, from 0), or undefined.
export function lineAt(song: Song, word: string, nth = 0) {
  return song.lines.filter(line => wordsOf(line).includes(word))[nth]?.start
}

// Every time `word` itself is sung; and the nth of them, from 0, or undefined.
export function sung(song: Song, word: string) {
  const times: number[] = []
  for (const line of song.lines) {
    const words = wordsOf(line)
    for (let i = words.indexOf(word); i >= 0; i = words.indexOf(word, i + word.length)) {
      let from = 0
      for (const syl of line.syls) {
        if (i < from + syl.text.length) {
          times.push(syl.start)
          break
        }
        from += syl.text.length
      }
    }
  }
  return times
}
export const wordAt = (song: Song, word: string, nth = 0) => sung(song, word)[nth]

// A Claude of the extras: the band's own body, smaller, its feet at `feet`, its
// middle at `x`, in cells of `u`. `walk`: its legs step, a step every `step`
// seconds, between two begin and end lists. `front` is drawn over it, in its
// cells (8 wide, 8 high, row 0 the top of its head); `arms` instead of its arms.
export function extra({ x, feet, u, walk, front = '', arms }: { x: number; feet: number; u: number; walk?: { step: number; begin: string; end?: string }; front?: string; arms?: string }) {
  const legs = (at: readonly number[], values: string) =>
    `<g>${walk ? `<animateTransform attributeName="transform" type="translate" values="${values}" dur="${lap(2 * walk.step)}" begin="${walk.begin}"${walk.end ? ` end="${walk.end}"` : ''} calcMode="discrete" repeatCount="indefinite"/>` : ''}${at.map(lx => box(lx, 6, 1, 2, ORANGE)).join('')}</g>`
  return (
    `<g transform="translate(${n1(x - 4 * u)} ${n1(feet - 8 * u)}) scale(${u})" shape-rendering="crispEdges">` +
    box(0, 0, 8, 6, ORANGE) + (arms ?? box(-1.5, 2, 1.5, 1.5, ORANGE) + box(8, 2, 1.5, 1.5, ORANGE)) +
    legs([0, 5], '0 0;0 -0.8') + legs([2, 7], '0 -0.8;0 0') + box(1, 1, 1, 1, '#000') + box(6, 1, 1, 1, '#000') + `${front}</g>`
  )
}

// When something of the chaos happens, `offset` seconds into it: a begin list,
// on the button's press and at the song's own moment (see chaos.ts).
export type At = (offset: number) => string

// The chaos of an album's place, ten seconds long: what the sign says, and for
// how many seconds if not for all of them; what happens behind the band (over
// the room) and in front of it, both in the stage's own frame. All of it is
// hidden before it starts and after it ends.
export type Chaos = { sign: string; signFor?: number; back?: string; front?: string }

export const LEAF = 'M0 0 C -14 -16 -36 -18 -50 -8 C -36 4 -16 6 0 0 Z'

// A scenery: what a song puts on the stage around the band, which stays the same.
// Each piece follows the song's timing, as the rest of the stage does.
export type Scenery = {
  // The neon sign above the stage: while the song plays, then in its closing bars.
  neon: readonly [string, string]
  // <defs> of its own, its ids starting with its name; drawn after the stage's.
  defs?: string
  // The right-hand wall, inside the frame x 606..702, y 16..102, drawn with
  // the room's random numbers (the garland draws with them next).
  wall: (song: Song, r: () => number) => string
  // The piece beside the singer, in a frame of its own: 400 wide, standing on
  // the floor at (300, 545), drawn at 0.36 of its size.
  prop: (song: Song) => string
  // What the song brings out behind the band, over the room, in the stage's own
  // frame (1080 × 224); it takes no taps.
  backdrop?: (song: Song) => string
  // What crosses the whole stage, over the band, in the stage's own frame
  // (1080 × 224); it takes no taps, which reach the singer beneath.
  overlay?: (song: Song) => string
  // Where that puts the lights out but for a spot, what does so to the red
  // button, which is drawn over it: an animation of its opacity.
  dims?: (song: Song) => string
  // What 5 quick taps put in the singer's free hand: rows of 9 pixels, 15
  // rows, the hand at column 4 of the last rows; each letter a color, '.' none.
  gadget: { pixels: readonly string[]; colors: Readonly<Record<string, string>> }
}

// An ambience: the place an album plays in, the same for all its songs. The
// room around the band, its lights and sign, and how the Claudes look and what
// they play. What it leaves out is the band's own club, as first drawn.
export type Ambience = {
  // <defs> of its own, its ids starting with its name; drawn after the stage's.
  defs?: string
  // The room behind the band (wall, decorations, floor), 1080 × 150 and the
  // floor below; `wall` draws the song's scenery wall where the window goes.
  room?: (song: Song, wall: (r: () => number) => string) => string
  // The gradients of the two side beams, left and right.
  beams?: readonly [string, string]
  // The colours of the sign above the stage.
  sign?: { fill: string; stroke: string }
  // What each Claude wears on its head, in its own cells (8 wide, row 0 the top of its head).
  crown?: string
  // How that swings in the drops, when it is not well fastened: rotations, over two beats.
  flaps?: string
  // The instruments the band plays: the club's, the ancient ones, Rome's, or the opera's.
  instruments?: 'band' | 'antica' | 'romana' | 'opera'
  // The colours of the drummer's riser, its face and its top edge.
  riser?: { fill: string; edge: string }
  // What hangs between the band and the singer (a curtain), in the stage's own
  // frame; it takes no taps, which reach the band behind it.
  curtain?: (song: Song) => string
  // What stands in front of the band, over it (a crowd), in the stage's own
  // frame; it takes no taps, which reach the singer beneath.
  front?: (song: Song) => string
  // Its ten seconds of chaos, on the red button and at the song's climax.
  chaos?: (song: Song, at: At) => Chaos
}
