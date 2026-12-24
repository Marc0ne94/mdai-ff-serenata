import type { Cast, Stage } from '../../engine/contract'
import { CENTERED, CODE, FONT } from '../../kit/colors'
import type { Pixels } from '../../kit/pixels'
import type { Shade } from '../../kit/svg'
import { becomes, blocks, box, change, clip, comes, cut, disc, drawn, during, eased, EVENLY, EVER, fade, HEART, IN_STEPS, JOINED, move, outward, put, ringed, seenAs, short, STAY, through, until, vanishes, within, written } from '../../kit/svg'
import type { Point } from '../../kit/time'
import { toward } from '../../kit/time'
import { ALL, ASIDE, BASSIST, BUT_THE_WINDOW, CORNER, DRUMMER, FLOOR, FOOT, footShadow, framed, fromPiece, GLASS, HEIGHT, inCells, KEYS, PANE, SHELF, SINGER, SPOT, WIDTH } from '../../kit/where'

// The drawings of Dimmi cos'è: a screen that looks a word up, and finds nothing but
// errors; an empty heart of pixels, that fills by a row now and then; «ciao!», that
// somebody writes on the screen, and the light of it, that gets as far as the last
// book; the books, all that there are, in a pile and then on the floor; and what the
// singer has in mind, that same word.

export type Mark =
  | 'reads' | 'sticks' | 'notFound' | 'spins' | 'notANumber' | 'wonders' | 'number1' | 'signal1' | 'error1' | 'chemistry' | 'bug'
  | 'clears' | 'isWritten' | 'withdraws' | 'number2' | 'signal2' | 'error2' | 'almost' | 'givesUp' | (typeof ROWS)[number][0]
type Now = Cast<Mark>

// The machine writes in a cold light, in letters all of one width; whoever writes to it
// does so in a warm one, by hand.
const COLD = '#a9dcff'
const SCREEN = '#0a0d20'
const BY_HAND = ` font-family="${FONT}" font-weight="700"${CENTERED}`
const PAPER = '#fff4ef'
const INK = '#e3246c'
const PINK = '#ff4f86'
// The edges of whatever the light of «ciao!» falls on.
const GLEAM = '#ffd0d8'

const DEFS = `<defs>
${clip('dimmiCoseRoom', BUT_THE_WINDOW)}
${outward('dimmiCosePaper', [[0.4, PAPER], [1, '#ffbccb']], ' r="0.75"')}
${outward('dimmiCoseHalo', [[0, '#ff9db8', 0.75], [1, PINK, 0]])}
</defs>`

// What comes little by little, stays, and goes the same way: from when to when it does.
const slowly = (art: string, from: number, isThere: number, leaves: number, isGone: number) => seenAs(art, [[from, 0], [isThere, 1], [leaves, 1], [isGone, 0]])
// Where things come one after the other, it is half a beat apart: when the `nth` does.
export const beginsAt = ({ at, tempo }: Now, nth: number) => at.from + (nth * tempo.beat) / 2

// ---------- in the singer's hand ----------

export const LOLLY: Pixels = {
  pixels: [
    '.........',
    '.RR...RR.',
    'RHHR.RRRR',
    'RHRRRRRRD',
    'RRRRRRRRD',
    '.RRRRRRD.',
    '..RRRRD..',
    '...RRD...',
    '....D....',
    '....S....',
    '....S....',
    '....S....',
    '....S....',
    '....S....',
    '....S....',
  ],
  colors: { R: PINK, H: '#ffd0dd', D: '#c92f66', S: '#f4f1ea' },
}

// ---------- the screen ----------

// It types its question a letter at a time, from when and in how long: the caret goes
// along it, and with it the dark that hides what is not there yet.
export const typing = ({ tempo }: Now) => [tempo.beat, 3 * tempo.beat] as const
const question = (fill: string) => written('&gt; amore =', 651, 37, 13, fill, `${CODE}${CENTERED} opacity="0.7"`)
function asking(now: Now) {
  const { heart, marks } = now
  const along = Array.from({ length: 10 }, (_, i) => `${short(i * 7.85)} 0`).join(';')
  const caret = box(617, 27, 6, 11, COLD, '', fade('.8;0', 0, 1.1, EVER + IN_STEPS))
  return (
    `<g>${becomes('opacity', 0, marks.clears, heart.to)}${question(COLD)}` +
    `<g>${move('translate', along, ...typing(now), STAY + IN_STEPS)}${box(615, 24, 90, 18, SCREEN)}${caret}</g></g>`
  )
}

// What it finds, each thing until the next: a text, or one of its signs. It reads as
// far as 99%, and stays there; from then on it is an error a line. While «ciao!» is on
// it, it is somebody else's.
export const answersOf = ({ marks, tempo }: Now) => [
  [2 * tempo.bar, '0%'], [3 * tempo.bar, '31%'], [4 * tempo.bar, '62%'], [marks.reads, '98%'], [marks.sticks, '99%'],
  [marks.notFound, '404'], [marks.spins, 'spinning'], [marks.notANumber, 'NaN'], [marks.wonders, '???'],
  [marks.number1, '42'], [marks.signal1, 'no signal'], [marks.error1, 'warning'], [marks.chemistry, 'C₈H₁₁N'], [marks.bug, 'undefined'], [marks.clears, ''],
  [marks.number2, '∞'], [marks.signal2, 'offline'], [marks.error2, ':('], [marks.almost, '99,9%'], [marks.givesUp, 'boh…'], [marks.answer, ''],
] as const
export type Answer = ReturnType<typeof answersOf>[number][1]

const said = (text: string, size = Math.min(23, 132 / text.length), foot = 74) => written(text, PANE.x, foot, Number(short(size, 1)), COLD, CODE + CENTERED)
const signs = ({ marks }: Now): Partial<Record<Answer, string>> => ({
  '∞': said('∞', 36, 79),
  ':(': said(':(', 34, 79),
  spinning: put(PANE.x, 67,
    drawn('M0 -12a12 12 0 1 0 .01 0z', COLD, 4.5, ' opacity="0.25"') +
    `<g>${move('rotate', '0;720', marks.spins, marks.notANumber - marks.spins)}${drawn('M0 -12A12 12 0 0 1 12 0', COLD, 4.5)}</g>`),
  'no signal': cut('M633 76v-6h7v6zM644 76v-12h7v12zM655 76v-18h7v18zM666 76v-24h7v24z', COLD, ' opacity="0.35"') + drawn('M630 53l11 11M641 53l-11 11', COLD, 3.5),
  offline: drawn('M633 63a30 30 0 0 1 42 0M640 70a20 20 0 0 1 28 0', COLD, 4.5, ' opacity="0.35"') + disc(PANE.x, 79, 4, COLD) + drawn('M666 72l11 11M677 72l-11 11', COLD, 3.5),
  warning: drawn('M654 51L673 82H635z', COLD, 3.5, JOINED) + cut('M652 60h4l-1 11h-2zM652 74h4v4h-4z', COLD),
})
function finding(now: Now) {
  const { marks, tempo } = now
  const [art, answers] = [signs(now), answersOf(now)]
  const found = answers.map(([at, what], i) => what && during(art[what] ?? said(what), at, answers[i + 1]?.[0])).join('')
  // The bar under the number, as long as there is one.
  const lengths = answers.filter(([, what]) => what.endsWith('%')).map(([at, what]) => [at, 0.72 * parseInt(what)] as const)
  const bar = box(618, 82, 72, 6, COLD, ' opacity="0.25"') + box(618, 82, 0, 6, COLD, '', change('width', lengths, STAY + IN_STEPS))
  return found + during(bar, 2 * tempo.bar, marks.notFound) + during(bar, marks.almost, marks.givesUp)
}

// At the end it has the answer, on a sheet of paper; and the question is still over it.
const SHEET = cut(GLASS, 'url(#dimmiCosePaper)')
const ANSWER = SHEET + question(INK) + written('TU&#8201;♥', PANE.x, 80, 32, INK, BY_HAND)
const screen = (now: Now) => cut(GLASS, SCREEN) + asking(now) + finding(now) + comes(ANSWER, now.marks.answer, 0.4)
const FRAME = framed('#3b3f6b')

// ---------- the heart of pixels ----------

// Its rows from the tip up, in cells, by the mark each fills at: the last, the answer.
const ROWS = [
  ['row1', 'M3 5h1v1h-1z'], ['row2', 'M2 4h3v1h-3z'], ['row3', 'M1 3h5v1h-5z'],
  ['row4', 'M0 2h7v1h-7z'], ['row5', 'M0 1h7v1h-7z'], ['answer', 'M1 0h2v1h-2zM4 0h2v1h-2z'],
] as const
const RIM = '#ff8fb4'
const GRID = 'M1 1V3M2 0V4M3 1V5M4 1V5M5 0V4M6 1V3M1 1H6M0 2H7M1 3H6M2 4H5'
export const fillsAt = ({ marks }: Now) => ROWS.map(([row]) => marks[row])

// Empty on its pedestal, it fills by a row now and then; and once it is full it shines.
function pixelHeart({ marks }: Now) {
  const pedestal =
    cut('M236 545h128v-14h-12V424h12v-16H236v16h12v107h-12z', '#4c3270') +
    blocks('#8a63c0', [236, 408, 128, 5], [248, 424, 104, 4], [236, 531, 128, 4], [295, 380, 10, 28])
  const shine = comes(disc(300, 295, 175, 'url(#dimmiCoseHalo)'), marks.answer, 0.8, 0.8)
  const rows = ROWS.map(([row, d]) => comes(cut(d, PINK), marks[row], 0.4)).join('')
  const edges = `<path d="${GRID}" stroke="${RIM}" stroke-width="0.09" opacity="0.3"/>` + drawn(HEART, RIM, 0.28, JOINED)
  return footShadow(92, 7) + pedestal + shine + put(202, 212, cut(HEART, '#1b0f30') + rows + edges, 28)
}

// ---------- «ciao!» ----------

// Somebody writes, where there has been nothing but errors: each letter, its middle,
// and where the caret is after it. The screen turns from night to white, and halfway
// the word on it from white to red; and all goes back as it came, until there is only
// the word, as it was written.
const CIAO = [['c', 630, 638.5], ['i', 643.5, 647.5], ['a', 655, 663.5], ['o', 672.5, 682], ['!', 685, 690]] as const
const [PALE, DEEP] = ['#ffd9e0', '#d63a78']
export const turnsOf = ({ heart, marks }: Now) => [(marks.isWritten + heart.settled) / 2, (marks.withdraws + heart.to) / 2] as const
export function paperOf(now: Now): readonly Point<string>[] {
  const [whitens, darkens] = turnsOf(now)
  return [
    [now.marks.isWritten - 0.2, SCREEN], [whitens - 0.2, DEEP], [whitens + 0.2, PALE],
    [darkens - 0.4, PALE], [darkens + 0.4, DEEP], [now.heart.to, SCREEN],
  ]
}
function message(now: Now) {
  const { heart, marks } = now
  const [whitens, darkens] = turnsOf(now)
  const letters = CIAO.map(([letter, x, end], i) => {
    const [from, next] = [beginsAt(now, i), letter === '!' ? whitens : beginsAt(now, i + 1)]
    return during(`<text x="${x}" y="71">${letter}</text>`, from) + during(`<path d="M${end} 46h3v30h-3z"/>`, from, next)
  })
  return (
    cut(GLASS, SCREEN, '', change('fill', paperOf(now))) + slowly(SHEET, whitens, heart.settled, marks.withdraws, darkens - 0.4) +
    `<g${BY_HAND} font-size="33" fill="${PAPER}">${becomes('fill', INK, whitens, darkens)}${letters.join('')}</g>`
  )
}

// ---------- its light ----------

// The middle of the window, where it comes from; and how far it gets: out of the window
// while the word is being written, then over the whole room, as far as the books, and
// slowly back to where it was.
const LAMP = { x: PANE.x + ASIDE, y: PANE.y } as const
export const reachOf = ({ heart, marks }: Now): Point[] => [
  [heart.from, 40], [marks.isWritten, 150], [heart.settled, 1080], [marks.withdraws, 1080], [heart.to, 40],
]

// Whatever it touches is painted with one of these, all of them as wide as it gets.
const shed = (id: string, now: Now, ...shades: readonly Shade[]) =>
  outward(id, shades, ringed(LAMP.x, LAMP.y, 40), change('r', reachOf(now), STAY + eased(EVENLY, '.5 0 .5 1', EVENLY, '.3 0 .6 1')))

// The shadows of all that stands on the floor, the amplifier and the pedestal too: away
// from the window.
function away(left: number, right: number, foot: number) {
  const far = (x: number) => `${short(x + 0.6 * (x - LAMP.x), 0)} ${short(foot + 0.6 * (foot - LAMP.y), 0)}`
  return `M${short(left, 0)} ${foot}H${short(right, 0)}L${far(right)}L${far(left)}z`
}
const SHADOWS =
  [KEYS, SINGER, BASSIST].map(({ x, feet, u }) => away(x - 4 * u, x + 4 * u, feet)).join('') +
  away(CORNER.x, CORNER.x + CORNER.wide, SINGER.feet) + away(fromPiece(236, FOOT.y).x, fromPiece(364, FOOT.y).x, SPOT.y)

// It is on the wall, and more of it on the floor; it is a beam, from the window's frame
// to the other side of the stage; and that frame is the first thing it lights.
const BEAM = `M${LAMP.x - 46} ${LAMP.y - 41}L0 -60V${HEIGHT}H760L${LAMP.x - 46} ${LAMP.y + 41}z`
const LIT_FRAME = `M${LAMP.x - 48} ${LAMP.y - 43}h96v86h-96z`
const light = (now: Now) =>
  shed('dimmiCoseGlow', now, [0.04, '#ffc4bd', 1], [0.1, '#ff7f9e', 0.85], [0.35, '#ea4c8a', 0.56], [0.7, '#ad3a8a', 0.38], [1, '#7a2a80', 0]) +
  shed('dimmiCoseBeam', now, [0.04, '#fff0e2', 0.8], [0.2, '#ffa59a', 0.5], [0.55, '#ff7596', 0.24], [1, '#ff6f96', 0]) +
  shed('dimmiCoseEdge', now, [0.5, '#ffe9e2', 1], [0.85, '#ffc2cf', 0.8], [1, '#ffb0c4', 0]) +
  shed('dimmiCoseShade', now, [0.8, '#2a0f38', 0.85], [1, '#2a0f38', 0]) +
  within('dimmiCoseRoom',
    cut(ALL, 'url(#dimmiCoseGlow)') + box(0, FLOOR, WIDTH, HEIGHT - FLOOR, 'url(#dimmiCoseGlow)', ' opacity="0.5"') +
    cut(BEAM, 'url(#dimmiCoseBeam)') + cut(SHADOWS, 'url(#dimmiCoseShade)')) +
  slowly(drawn(LIT_FRAME, PAPER, 3), now.at.from, now.marks.isWritten, now.marks.withdraws, now.at.to)

// Of each of the four, who are where the engine has them, for nobody moves by then: the
// side that is turned to the window, and the one in the shade. Of the singer and the
// bassist from head to foot, of the others what the drums and the keys leave in sight.
// A glint in every eye; and the singer blushes, until the refrain is back.
const [WHOLE, HALF] = [[SINGER, BASSIST], [DRUMMER, KEYS]] as const
const SIDES = inCells(WHOLE, [0, 0, 7.6, 0.4], [7.6, 0, 0.4, 2], [8, 2, 2, 0.4], [9.6, 2.4, 0.4, 1.6], [7.6, 4, 0.4, 4]) + inCells(HALF, [0, 0, 7.6, 0.4], [7.6, 0, 0.4, 4.2])
const BACKS = inCells([SINGER], [-2, 2, 2, 2]) + inCells(WHOLE, [0, 0.4, 1, 7.6]) + inCells(HALF, [0, 0.4, 1, 3.8])
const GLINTS = inCells([...WHOLE, ...HALF], [2.35, 1.05, 0.35, 0.35], [7.35, 1.05, 0.35, 0.35])
const BLUSH = cut(inCells([SINGER], [1, 2.05, 1.4, 0.6], [6, 2.05, 1.4, 0.6]), '#ff3f7a', ' opacity="0.7" shape-rendering="crispEdges"')
// The edges of what stands around: the pedestal, the drums' riser, but where the big
// drum is before it, the shelf and the amplifier.
const EDGES =
  `M408 167.6H452M447.8 173V211M${DRUMMER.x - 72} ${DRUMMER.feet + 1}h62m20 0h61V${FLOOR}` +
  `M${SHELF.x} ${SHELF.y + 1}h${SHELF.wide}M${CORNER.x + CORNER.wide - 1} 177V213`

// All that it touches: the four of them, those edges, and last of all the books.
function touched({ at, heart: { settled }, marks: { withdraws } }: Now) {
  const books = BOOKS.map(one =>
    lying(one, one.opens
      ? cut(PAGES, PAPER, ` opacity="0.7" stroke="${GLEAM}" stroke-width="2"`)
      : drawn(`M${1 - one.wide / 2} ${1 - one.high}h${one.wide - 2}v${one.high - 2}`, GLEAM, 2)))
  return (
    `<g shape-rendering="crispEdges">${cut(BACKS, 'url(#dimmiCoseShade)', ' opacity="0.4"')}${cut(SIDES, 'url(#dimmiCoseEdge)')}` +
    `${slowly(cut(GLINTS, '#fff'), at.from, at.from + 0.6, at.to - 1, at.to - 0.5)}${slowly(BLUSH, settled, settled + 0.6, at.to, at.to + 1)}</g>` +
    drawn(EDGES, 'url(#dimmiCoseEdge)', 1.8) + slowly(books.join(''), settled - 0.4, settled + 0.2, withdraws, withdraws + 0.5)
  )
}

// The dark, from «ma»: it closes in on the window, opens as the light comes, and is
// there again, less of it, as that goes, until the lights of the place are up.
export const darkAt = ({ heart, marks }: Now): Point[] => [
  [marks.clears, 0], [heart.from, 1], [marks.isWritten, 1], [heart.settled, 0], [marks.withdraws + 1, 0], [heart.to, 0.7], [heart.to + 2, 0],
]
function dark(now: Now) {
  const stops = ([[0.09, 0], [0.2, 0.45], [1, 0.62]] as const).map(([offset, most]) => {
    const deepens = change('stop-opacity', darkAt(now).map(([at, much]) => [at, much * most]))
    return `<stop offset="${offset}" stop-color="#06030e" stop-opacity="0">${deepens}</stop>`
  })
  return `<radialGradient id="dimmiCoseDark"${ringed(LAMP.x, LAMP.y, 700)}>${stops.join('')}</radialGradient>${cut(ALL, 'url(#dimmiCoseDark)')}`
}

// With the answer a little of it is back, round the window, and stays.
const afterglow = ({ marks }: Now) =>
  disc(LAMP.x, LAMP.y, 120, 'url(#dimmiCoseHalo)', ' clip-path="url(#dimmiCoseRoom)" opacity="0"', fade('0;.7', marks.answer, 0.8))

// ---------- the books ----------

// From the bottom of the pile up, each with a letter of another language: how big it
// is; where it stands in the pile, to the right of the middle; when it slips off, once
// the pile leans; and where it ends up, the middle of its foot and how it is turned.
export type Book = { letter: string; color: string; wide: number; high: number; x: number; slips: number; lies: readonly [x: number, y: number, turn: number]; opens?: true }
export const BOOKS: readonly Book[] = [
  { letter: 'A', color: '#c8446a', wide: 104, high: 17, x: 0, slips: 0.6, lies: [8, 0, 0] },
  { letter: 'Ω', color: '#2f7fb8', wide: 92, high: 14, x: 5, slips: 0.6, lies: [-2, -17, 0] },
  { letter: 'ñ', color: '#7a56c0', wide: 90, high: 14, x: -6, slips: 0.6, lies: [22, -31, 0] },
  { letter: 'Ж', color: '#d99a2b', wide: 98, high: 16, x: 3, slips: 0.58, lies: [-56, -28, -38] },
  { letter: 'א', color: '#d4693a', wide: 78, high: 13, x: -4, slips: 0.54, lies: [68, -16, 34] },
  { letter: 'ß', color: '#2f9a72', wide: 82, high: 13, x: 4, slips: 0.48, lies: [-88, 9, 0] },
  { letter: 'é', color: '#b04a86', wide: 74, high: 12, x: -3, slips: 0.5, lies: [-92, -10, 0], opens: true },
  { letter: '本', color: '#3d8f9e', wide: 86, high: 15, x: 3, slips: 0.44, lies: [-14, 14, 0] },
]
// The middle of the foot of the pile, and how high in it each of them stands.
const PILE = { x: 150, y: 206 } as const
export const heightOf = (nth: number) => BOOKS.slice(0, nth).reduce((sum, { high }) => sum + high, 0)

const closed = ({ letter, color, wide, high }: Book) =>
  box(-wide / 2, -high, wide, high, color) + box(-wide / 2, -2.5, wide, 2.5, '#000', ' opacity="0.28"') +
  cut(`M${8 - wide / 2} ${-high}h4v${high}h-4zM${wide / 2 - 12} ${-high}h4v${high}h-4z`, '#fff', ' opacity="0.4"') +
  written(letter, 0, 4.8 - high / 2, 14, '#fff4e6', CODE + CENTERED)
const PAGES = 'M0 -5C-9 -15 -30 -16 -43 -11V-1C-30 -6 -9 -5 0 4C9 -5 30 -6 43 -1V-11C30 -16 9 -15 0 -5z'
const opened = ({ color }: Book) =>
  cut('M-46 -9V2C-30 -3 -9 -2 0 6C9 -2 30 -3 46 2V-9z', color) + cut(PAGES, '#efe3cf') +
  drawn('M0 -5V4M-36 -8.5C-26 -11 -14 -10 -7 -5M36 -8.5C26 -11 14 -10 7 -5', '#b9a88c', 1.6)
const lying = ({ lies: [x, y, turn] }: Book, art: string) => put(PILE.x + x, PILE.y + y, `<g transform="rotate(${turn})">${art}</g>`)

// They come down one on top of the other: from how high, and in how long.
export const [ABOVE, LASTS] = [260, 0.32]
const pile = (now: Now) =>
  put(PILE.x, PILE.y, BOOKS.map((one, i) => {
    const down = move('translate', `0 ${-ABOVE};0 0`, beginsAt(now, i), LASTS, STAY + eased('.5 0 1 1'))
    return put(one.x, -heightOf(i), `<g transform="translate(0 ${-ABOVE})">${down}${closed(one)}</g>`)
  }).join(''))

// Where one of the pile is, the `nth`, `u` seconds after it starts to go: the pile
// leans a little to the right, then to the left, the higher the further, and from there
// each falls as things do.
export function fallOf({ x: stands, slips, lies: [x, y, turn] }: Book, nth: number): (readonly [u: number, x: number, y: number, turn: number])[] {
  const up = -heightOf(nth)
  const lean = (up / 100) ** 2
  const from = stands - 26 * lean
  const lasts = Math.max(0.15, Math.sqrt(Math.max(0, y - up) / 550))
  const falls = [0.25, 0.5, 0.75, 1].map(k => [slips + lasts * k, toward(from, x, k), toward(up, y, k * k), turn * k] as const)
  return [[0, stands, up, 0], [0.22, stands + 6 * lean, up, 0], [slips, from, up, 0], ...falls]
}
const collapse = ({ at }: Now) =>
  put(PILE.x, PILE.y, BOOKS.map((one, i) => {
    const way = fallOf(one, i)
    const opens = at.from + (way.at(-2)?.[0] ?? 0)
    const art = one.opens ? until(closed(one), opens) + during(opened(one), opens) : closed(one)
    const falls = through('translate', way.map(([u, x, y]) => [at.from + u, `${short(x, 1)} ${short(y, 1)}`]))
    const turns = through('rotate', way.map(([u, , , turn]) => [at.from + u, short(turn, 1)]))
    return `<g transform="translate(${one.x} ${-heightOf(i)})">${falls}<g>${turns}${art}</g></g>`
  }).join(''))

// ---------- the thought ----------

// The same word, as it was written: from the screen, where it is gone, it has come to
// be over the head of the singer, and a little of its light falls on him. He goes on
// blushing as long as it is there.
const OVER = { x: SINGER.x - 21, y: 82 } as const
const CLOUD =
  'M-32 16a14 14 0 0 1 -4 -27.4a16 16 0 0 1 23 -9.6a18 18 0 0 1 29 1a14 14 0 0 1 20 10a13.2 13.2 0 0 1 -4 26z' +
  'M5 26a4.5 4.5 0 1 1 9 0a4.5 4.5 0 1 1 -9 0zM13 38a3 3 0 1 1 6 0a3 3 0 1 1 -6 0z'
const TOPS = inCells([SINGER], [0, 0, 8, 0.4], [-2, 2, 2, 0.4], [8, 2, 2, 0.4])
const inMind = (art: string, { at: { from, to } }: Now) => slowly(art, from, from + 0.3, to - 0.4, to)
const halo = (now: Now) => inMind(put(OVER.x, OVER.y, disc(0, 0, 95, 'url(#dimmiCoseHalo)')), now)
function thought(now: Now) {
  const { at } = now
  const grows = move('scale', '.6;1', at.from, at.settled - at.from, STAY + eased('.2 .7 .3 1'))
  const cloud = `<g transform="scale(0.6)">${grows}${cut(CLOUD, PAPER)}${written('ciao!', 0, 6, 24, INK, BY_HAND)}</g>`
  return vanishes(BLUSH, at.to - 0.4, 0.4) + inMind(cut(TOPS, GLEAM, ' shape-rendering="crispEdges"') + put(OVER.x, OVER.y, cloud), now)
}

export const STAGE: Stage<'pile' | 'collapse' | 'thought', Mark> = {
  defs: DEFS,
  window: screen,
  frame: FRAME,
  piece: pixelHeart,
  setting: now => ({ back: afterglow(now), front: dark(now) }),
  heart: now => ({ window: message(now), back: light(now), front: touched(now) }),
  events: {
    pile: now => ({ middle: pile(now) }),
    collapse: now => ({ middle: collapse(now) }),
    thought: now => ({ back: halo(now), front: thought(now) }),
  },
}
