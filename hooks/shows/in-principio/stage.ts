import type { Cast, Stage } from '../../engine/contract'
import { extra } from '../../kit/claude'
import { BRASS, CENTERED, GOLD, NEON, ORANGE } from '../../kit/colors'
import type { Pixels } from '../../kit/pixels'
import { across, becomes, blocks, box, change, comes, copy, cut, disc, drawn, draws, during, eased, EVENLY, EVER, everUntil, fade, gently, inPixels, line, move, outward, oval, put, rides, ringed, seenAs, SETTLING, shadow, short, STAY, SWINGING, through, UNDRAWN, until, vanishes } from '../../kit/svg'
import { clamped, toward } from '../../kit/time'
import { ASIDE, DRUMMER, FOOT, framed, GLASS, PANE, SINGER } from '../../kit/where'

// In principio's drawings: a sealed letter; a night sky that waits for three stars; a
// little table with three candles and a daisy; the heart of stars around the singer; and
// Cupid, whose one arrow begins it. The sky, the table and the heart are made alike: one
// to the left, one to the right, then the one in the middle.

export type Mark = (typeof NAMES)[number]['mark'] | 'shoots' | 'reaches' | 'lands' | 'drawsOn' | 'isOpen' | 'closes'
type Now = Cast<Mark>

// The thread of the heart while it is open, and the trail of the arrow.
const PALE = '#ecd9dc'
// How high the gap of the heart is, over the singer's head: its light comes from there.
const GAP = 91
// How things arrive here, and stay: slowly at first, and more slowly still as they stop.
const SETTLES = STAY + eased(SETTLING)

const DEFS = `<defs>
${outward('inPrincipioGlow', [[0, '#ffb84d', 0.62], [0.35, '#ff9d3f', 0.25], [1, '#ff9d3f', 0]])}
${outward('inPrincipioHalo', [[0, '#fff', 0.9], [0.3, '#ffe2a8', 0.45], [1, '#ffc06a', 0]])}
${outward('inPrincipioWarmth', [[0, '#ffd795', 0.42], [0.5, '#ff9d4d', 0.2], [1, '#ff7a3c', 0.06]], ringed(0, GAP, 130))}
${across('inPrincipioTail', [[0, '#ffd48a', 0], [1, '#fff3d6']])}
<g id="inPrincipioStar">${disc(0, 0, 11, 'url(#inPrincipioHalo)')}${copy('sparkle', 0, 0, ' fill="#fff"')}</g>
<g id="inPrincipioFlame">${cut('M0 2C-11 0 -11 -14 -5 -24C-2 -30 0 -36 1 -44C5 -33 11 -23 11 -12C11 -4 7 1 0 2Z', '#ffab3d')}
${cut('M0 1C-6 0 -6 -9 -3 -15C-1 -19 0 -22 1 -27C3 -20 6 -14 6 -8C6 -3 4 1 0 1Z', '#fff3c9')}</g>
<g id="inPrincipioArrow">${drawn('M-22 0H14', '#ffe7ad', 2.2)}${cut('M11 -4.6L21 0L11 4.6Z', '#fff3cf')}${cut('M-13 0L-18 -5H-25L-20 0L-25 5H-18Z', '#ffb3c7')}</g>
</defs>`

// ---------- in the singer's hand ----------

// A cell to the right of the middle, so that it is clear of his eyes.
export const LETTER: Pixels = {
  pixels: [
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '..FFFFFFF',
    '..SFFFFFS',
    '..PSFFFSP',
    '..PPrRRPP',
    '..PPRRRPP',
    '..PPRRRPP',
    '..PPPPPPP',
  ],
  colors: { P: '#fff8e8', F: '#ecdcbf', S: '#a8895f', R: '#c2183c', r: '#ff6b8b' },
}

// ---------- the window ----------

// The three names, where the star of each lights up, and when. The last one's does not
// stay there (see `closing`): its name does.
export const NAMES = [
  { name: 'MAV', mark: 'mav', x: PANE.x - 23, y: 60 },
  { name: 'M2V', mark: 'm2v', x: PANE.x + 23, y: 60 },
  { name: 'M4V', mark: 'm4v', x: PANE.x, y: 32 },
] as const
const THIRD = NAMES[2]
// How long a star takes to light up; and how much later its name does, as slowly.
export const [LIGHTS, NAMED] = [1, 0.4]

// The night over some hills, with nothing in it until a name lights its star.
const HILLS = cut('M610 92C628 84 640 90 656 87C672 84 684 90 698 85V98H610Z', '#0b0a1e')
function sky({ marks }: Now) {
  const stars = NAMES.map(({ name, mark, x, y }) => {
    const star = put(x, y, copy('inPrincipioStar', 0, 0, ' transform="scale(0)"', move('scale', '0;1.3', marks[mark], LIGHTS, SETTLES)))
    return `${mark === THIRD.mark ? '' : star}<text x="${x}" y="${y + 21}" opacity="0">${fade('0;1', marks[mark] + NAMED, LIGHTS)}${name}</text>`
  })
  return cut(GLASS, 'url(#night)') + HILLS + `<g${CENTERED} font-family="${NEON}" font-weight="600" font-size="13" letter-spacing="0.8" fill="#dcd6f2">${stars.join('')}</g>`
}

const FRAME = `${framed('#5a2036', 5)}<path d="M610.5 20.5h87v77h-87z" fill="none" stroke="${BRASS}" opacity="0.7"/>`

// ---------- the table ----------

// A cloth with its folds and its round top; a daisy in a vase of glass; and a candlestick
// with three arms.
const CLOTH =
  cut('M-98 0C-102 40 -108 80 -114 108Q-100 120 -84 110Q-64 122 -44 111Q-22 122 0 111Q22 122 44 111Q64 122 84 110Q100 120 114 108C108 80 102 40 98 0Z', '#7d2b47') +
  drawn('M-72 8C-76 50 -80 80 -84 110M-38 11C-40 50 -42 80 -44 111M0 12V111M38 11C40 50 42 80 44 111M72 8C76 50 80 80 84 110', '#5f1d36', 5) +
  oval(0, 0, 98, 13, '#99405c')
const STEM = '#5f9a55'
const FLOWER = Array.from({ length: 9 }, (_, i) => oval(0, -15, 6.4, 12, '#fffaf2', ` transform="rotate(${40 * i})"`)).join('') + disc(0, 0, 8, '#ffc53d')
const DAISY =
  drawn('M0 -26C-2 -46 -10 -56 -12 -72', STEM, 4) + cut('M-3 -42C6 -58 16 -58 22 -56C18 -46 8 -40 -3 -42Z', STEM) +
  cut('M-8 -30H8C6 -20 12 -14 12 -6Q12 2 0 2Q-12 2 -12 -6C-12 -14 -6 -20 -8 -30Z', '#cfe0ea', ' opacity="0.85"') + put(-13, -80, FLOWER)
const CANDLESTICK =
  drawn('M0 -4V-104M-40 -80C-40 -48 -14 -54 0 -40C14 -54 40 -48 40 -80', BRASS, 7) + cut('M-24 2C-20 -8 -8 -8 -6 -16H6C8 -8 20 -8 24 2Z', BRASS) +
  disc(0, -40, 7, BRASS)

// Its candles, in the order of the names: where each stands, how tall it is, and how
// slowly its light breathes.
const CANDLES = [{ x: -40, y: -84, tall: 46, breath: 5.2 }, { x: 40, y: -84, tall: 46, breath: 6.1 }, { x: 0, y: -108, tall: 56, breath: 7 }] as const
// Each answers its star, a moment after it: the last one when its star is in its place.
export const litAt = ({ marks: { mav, m2v, closes } }: Now) => [mav + 0.6, m2v + 0.6, closes] as const

// One candle: its flame grows, the light around it comes up more slowly, and then
// breathes: the one thing here that is never quite still.
function candle({ x, y, tall, breath }: (typeof CANDLES)[number], from: number) {
  const wax = cut(`M-8 0V${-tall}H8V0Z`, '#f6ecd9') + cut(`M3 0V${-tall}H8V0Z`, '#d8c6b0')
  const dish = cut('M-13 -2H13L8 5H-8Z', '#f0c365')
  const wick = drawn(`M0 ${-tall}v-7`, '#2a1a18', 2.4)
  const light = disc(0, -14, 74, 'url(#inPrincipioGlow)', ' opacity="0"', fade('0;1', from, 1.4) + fade('1;.6;1', from + 1.4, breath, EVER))
  const flame = copy('inPrincipioFlame', 0, 0, ' transform="scale(0)"', move('scale', '0;1', from, 1, SETTLES))
  return put(x, y, wax + dish + wick + put(0, -tall - 5, light + flame))
}

// It all stands well to the left, to leave the wall behind the singer to the heart.
function table(now: Now) {
  const candles = litAt(now).map((from, i) => candle(CANDLES[i]!, from)).join('')
  return put(FOOT.x - 78, FOOT.y - 115, shadow(0, 114, 122, 8) + CLOTH + put(-76, -4, DAISY) + CANDLESTICK + candles)
}

// ---------- the heart of stars ----------

// One side of it, from the gap over the singer's head, along the lobe and down to the
// tip, between his feet: its stars, and which way the thread goes through each. The
// other is its mirror.
type Star = readonly [x: number, y: number, dx: number, dy: number]
const LEFT: readonly Star[] = [[0, GAP, -3, -10], [-19, 67, -8, -6], [-50, 59, -12, 0], [-86, 72, -9, 9], [-99, 104, 1, 12], [-80, 143, 11, 14], [0, 211, 22, 20]]
const RIGHT = LEFT.map(([x, y, dx, dy]): Star => [-x, y, -dx, dy])
const TIP = LEFT.length - 1
// Which star the arrow comes in at, on the left, and leaves by, on the right; and the
// next one, as far as the thread then falls by itself, in FALLS seconds.
export const LOBE = 3
const WIDEST = LOBE + 1
const FALLS = 1.2
// All that shine from the beginning: the one in the gap is missing, the tip has none.
const STARS = [LEFT, RIGHT].flatMap((side, nth) => side.slice(1, TIP).map(([x, y], i) => ({ x, y, i: i + 1, isLeft: nth === 0 })))

// The heart is drawn around the singer, where he stands.
const around = (art: string) => put(SINGER.x, 0, art)
// The same stars the other way; and the thread through some.
const back = (stars: readonly Star[]) => stars.map(([x, y, dx, dy]): Star => [x, y, -dx, -dy]).reverse()
const thread = (stars: readonly Star[]) =>
  stars.map(([x, y, dx, dy], i) => {
    const [fromX, fromY, goesX, goesY] = stars[i - 1] ?? [x, y, dx, dy]
    return i ? `C${fromX + goesX} ${fromY + goesY} ${x - dx} ${y - dy} ${x} ${y}` : `M${x} ${y}`
  }).join('')
// The two lobes, the way the arrow goes over them.
const LOBES = [back(LEFT.slice(1, LOBE + 1)), RIGHT.slice(1, LOBE + 1)] as const

// How long the thread is from the gap to the `i`th star of a side. A terminal asks for the
// points between two stars as well: 2.5 is halfway from the second to the third.
const downTo = (i: number) => LEFT.slice(1).reduce((far, [x, y], nth) => far + Math.hypot(x - LEFT[nth]![0], y - LEFT[nth]![1]) * clamped(i - nth), 0)
// When the thread gets to the `i`th star of a side: over the lobes with the arrow, the
// left one first; then both its ends fall a little, and wait; and after a while they go
// on as far as the tip.
export function reachedAt(i: number, isLeft: boolean, { reaches, lands, drawsOn, isOpen }: Now['marks']) {
  if (i <= LOBE) return reaches + ((lands - reaches) * (isLeft ? LOBE - i : LOBE + i - 1)) / (2 * LOBE - 1)
  if (i <= WIDEST) return lands + FALLS * (i - LOBE)
  return drawsOn + ((isOpen - drawsOn) * (downTo(i) - downTo(WIDEST))) / (downTo(TIP) - downTo(WIDEST))
}

// How what was shot, or falls, slows down.
const SLOWING = eased('.3 .45 .7 .87')

// Pale and thin, and open: nobody touches it from the moment it stops.
function openHeart({ marks }: Now) {
  const { lands, drawsOn, isOpen } = marks
  const at = (i: number, isLeft: boolean) => reachedAt(i, isLeft, marks)
  const spun = (stars: readonly Star[], from: number, to: number, ease = '') => line(thread(stars), PALE, 1.7, UNDRAWN, draws(from, to - from, STAY + ease))
  const lobes = spun(LOBES[0], at(LOBE, true), at(1, true)) + spun(LOBES[1], at(1, false), at(LOBE, false))
  const flanks = [LEFT, RIGHT].map(side => spun(side.slice(LOBE, WIDEST + 1), lands, lands + FALLS, SLOWING) + spun(side.slice(WIDEST), drawsOn, isOpen)).join('')
  const stars = STARS.map(({ x, y, i, isLeft }) => comes(copy('sparkle', x, y, ' fill="#fff"'), at(i, isLeft), 0.5)).join('')
  return around(`<g opacity="0.8">${lobes}${flanks}</g>${stars}`)
}

// The third star comes from its window over the drummer, and in along the right lobe.
const WAY = thread([[THIRD.x + ASIDE - SINGER.x, THIRD.y, -80, -10], [DRUMMER.x - SINGER.x, 54, -50, 4], ...back(RIGHT.slice(0, LOBE))])
// How long it waits there first, of the time it takes.
export const WAITS = 0.2
// How long the whole heart takes to light up, once the star is in its gap.
export const SHINES = 1.2

// It leaves its window with a tail of light, and drops into the gap; then the whole
// heart is lit, all together, and never moves again.
function closing({ at, marks: { closes } }: Now) {
  const takes = closes - at.from
  const when = (share: number) => toward(at.from, closes, share)
  const goes = (attrs = '') => rides(WAY, at.from, takes, `${STAY} keyPoints="0;0;1" keyTimes="0;${WAITS};1"${eased(EVENLY, '.4 .1 .5 1')}${attrs}`)
  const stretches = through('scale', [[at.from, '0 1'], [when(WAITS), '0 1'], [when(0.55), '1 1'], [closes, '0 1']])
  const tail = cut('M0 -3.6Q-50 -2 -160 0Q-50 2 0 3.6Z', 'url(#inPrincipioTail)', ' transform="scale(0 1)"', stretches)
  const swells = through('scale', [[at.from, 0], [when(0.13), 1.3], [when(WAITS), 1.3], [closes, 2.1]])
  const star = copy('inPrincipioStar', 0, 0, ' transform="scale(0)"', swells)
  const whole = thread(LEFT) + thread(RIGHT)
  const lit =
    oval(0, 130, 150, 110, 'url(#inPrincipioGlow)', ' opacity="0.4"') + cut(whole, 'url(#inPrincipioWarmth)') +
    drawn(whole, '#ffab33', 2, ' filter="url(#neon)" opacity="0.9"') + drawn(whole, '#ffe3a6', 1.7) +
    STARS.map(({ x, y }) => copy('sparkle', x, y, ' fill="#fff6dc"')).join('')
  return around(`${comes(lit, closes, SHINES)}<g>${goes(' rotate="auto"')}${tail}</g><g>${goes()}${star}</g>`)
}

// ---------- Cupid ----------

// A Claude in wings and curls, in cells of CELL, who looks to the right, where he aims.
const CELL = 5.5
// He comes down from over the stage, stops in the air where the wall is empty, far to the
// left, and goes up again: the two ways, and when he stops, leaves and is gone.
const STOP = '172 100'
const [DOWN, UP] = [`M56 -70C70 46 122 112 ${STOP}`, `M${STOP}C182 92 200 20 206 -70`]
export const flightOf = ({ at, marks: { lands } }: Now) => ({ stops: at.from + 1, leaves: lands + 0.5, gone: lands + 2 })

const WING =
  blocks('#fff', [-1.6, -0.6, 1.8, 1.8], [-3.2, -1.6, 1.6, 2.6], [-4.6, -3.2, 1.4, 3.6], [-5.8, -4.2, 1.2, 3], [-6.4, -4.8, 0.6, 1.8]) +
  blocks('#ffc9d8', [-1.6, 1.2, 1.4, 0.6], [-3.2, 1, 1.6, 0.6], [-4.6, 0.4, 1.4, 0.6], [-5.8, -1.2, 1.2, 0.6], [-6.4, -3, 0.6, 0.6])
const CURLS =
  blocks(
    GOLD, [0.8, -1.8, 1.6, 0.7], [4, -2, 1.8, 0.9], [0.2, -1.2, 7.4, 0.8], [-0.6, -0.6, 9.2, 0.9],
    [-1, 0.2, 1.4, 1], [7.6, 0.2, 1.4, 1], [-1, 1.2, 0.8, 0.8], [8.2, 1.2, 0.8, 0.8], [2.8, 0.2, 1.2, 0.5],
  ) +
  blocks('#e0a03a', [1.2, -1, 0.5, 0.5], [3.2, -0.8, 0.5, 0.5], [5.2, -1.1, 0.5, 0.5], [6.8, -0.6, 0.5, 0.5], [-0.6, 0.7, 0.5, 0.5], [8.2, 0.7, 0.5, 0.5])
// His cheeks, what he wears, and the arm that holds the bow.
const DRESSED = blocks('#ef8f86', [1, 2.7, 1.2, 0.6], [6.4, 2.7, 1.2, 0.6]) + blocks('#fff', [0, 4.9, 8, 1.2], [5.4, 6.1, 1.4, 1.2]) + blocks(ORANGE, [8, 3.7, 3, 1.2])

// The bow, up as he comes: he brings it down to where he aims, and draws it. The arrow
// on it is gone as he shoots.
const [SLACK, TAUT] = ['M-.6 -4L-.6 0L-.6 4', 'M-.6 -4L-3 0L-.6 4']
function bow(stops: number, shoots: number) {
  const when = (share: number) => toward(stops, shoots, share)
  const wood = drawn('M-.6 -4Q3 0 -.6 4', '#b5762c', 0.8)
  const cord = drawn(SLACK, '#fff', 0.22, '', change('d', [[stops, SLACK], [when(0.55), TAUT], [when(0.96), TAUT], [shoots, SLACK]], ''))
  // The arrow is as large as when it flies: it is not drawn in his cells.
  const nocked = `<g transform="translate(16 0)">${move('translate', '16 0;8 0', stops, 0.4, STAY)}${copy('inPrincipioArrow')}</g>`
  const lowers = move('rotate', '-48;0', stops - 0.1, 0.5, SETTLES)
  return put(11.2, 4.3, `<g transform="rotate(-48)">${lowers}${wood}${cord}<g transform="scale(${short(1 / CELL)})">${until(nocked, shoots)}</g></g>`)
}

function cupid(now: Now) {
  const { at, marks: { shoots } } = now
  const { stops, leaves, gone } = flightOf(now)
  const wing = `<g>${move('scale', '1 1;1 .45;1 1', at.from, 0.56, everUntil(gone))}${WING}</g>`
  const wings = inPixels(-4 * CELL, -4.6 * CELL, CELL, put(0.4, 0, wing) + `<g transform="translate(7.6 0) scale(-1 1)">${wing}</g>`)
  // He shuts one eye to take aim.
  const eyes = `<path d="M2 1.2h1v1h-1z">${becomes('d', 'M1.8 1.7h1.4v.35h-1.4z', stops + 0.2, shoots + 0.25)}</path><path d="M6.4 1.2h1v1h-1z"/>`
  const body = extra({ x: 0, feet: 0, u: CELL, arms: box(-1.2, 3, 1.2, 1.4, ORANGE), eyes, front: CURLS + DRESSED + bow(stops, shoots) })
  const flies = rides(DOWN, at.from, stops - at.from, STAY + eased('.2 .5 .4 1')) + rides(UP, leaves, gone - leaves, STAY + eased('.5 0 .8 .6'))
  return `<g>${flies}<g>${move('rotate', '16;0', at.from, stops - at.from, SETTLES)}${wings}${body}</g></g>`
}

// The arrow goes from the bow across the wall, and up, more and more slowly; then over
// one lobe, and with a leap over the other. What it leaves on the lobes stays, the rest
// of its trail fades: from when, and for how long.
const SHOT = 'M-320 80C-200 80 -112 98 -86 72'
const LEAPS = thread(LOBES.flat())
export const trailFades = ({ marks: { lands } }: Now) => [lands - 0.4, 1.4] as const
function arrow(now: Now) {
  const { shoots, reaches, lands } = now.marks
  const [from, took] = trailFades(now)
  const trail = drawn(SHOT, PALE, 1.7, UNDRAWN, draws(shoots, reaches - shoots, STAY + SLOWING))
  const flies = rides(SHOT, shoots, reaches - shoots, ` rotate="auto"${SLOWING}`) + rides(LEAPS, reaches, lands - reaches, `${STAY} rotate="auto"`)
  const flown = vanishes(`<g>${flies}${copy('inPrincipioArrow')}</g>`, lands - 0.25, 0.3)
  return around(seenAs(trail, [[from, 0.6], [from + took, 0]]) + during(flown, shoots))
}

// A few petals after him, all together, down to the floor: where each lies, and how; and
// how they sway on their way there.
const PETALS = [[84, 200, 20], [112, 215, -50], [138, 184, 75], [166, 206, 10], [196, 190, -30], [222, 214, 50]] as const
const SWAYS = ['10 -112', '-10 -84', '8 -52', '-5 -22', '0 0']
export const petalsFall = (now: Now) => ({ from: flightOf(now).leaves + 0.2, down: now.at.settled })
function petals(now: Now) {
  const { from, down } = petalsFall(now)
  const falls = gently('translate', SWAYS.map((where, i) => [from + ((down - from) * i) / (SWAYS.length - 1), where] as const), SWINGING)
  const each = PETALS.map(([x, y, turned], i) => cut('M-7 0Q-3 -7 7 -1Q4 7 -7 0Z', i % 2 ? '#ff8fb0' : '#e0315e', ` transform="translate(${x} ${y}) rotate(${turned})"`))
  return comes(`<g>${falls}${each.join('')}</g>`, from, 0.5)
}

export const STAGE: Stage<'cupid', Mark> = {
  defs: DEFS,
  window: sky,
  frame: FRAME,
  piece: table,
  setting: now => ({ middle: openHeart(now) }),
  heart: now => ({ middle: closing(now) }),
  events: { cupid: now => ({ middle: cupid(now) + arrow(now), front: petals(now) }) },
}
