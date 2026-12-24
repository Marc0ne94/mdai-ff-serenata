import { extra, EYES } from '../../kit/claude'
import { BRASS, GOLD, MOUTH, ORANGE } from '../../kit/colors'
import { becomes, copy, cut, downward, drawn, during, gently, line, n1, oval, put, until, vanishes } from '../../kit/svg'
import type { Point } from '../../kit/time'
import { FLOOR } from '../../kit/where'
import { ARCH } from '../../places/teatro/where'
import { CREAM } from './kit'
import type { Now } from './times'
import { HALF_TURN } from './times'

// The set: four flats side by side, from column to column, a garden by night painted
// across them. On «quinte», the wings, they turn on themselves, to their bare wood; and
// four who were behind them all along come round with them.

// Its two ends, a hair behind the columns of the arch; and how wide a flat is.
export const [LEFT, RIGHT] = [ARCH.left + 6, ARCH.right - 6]
const FLATS = 4
const WIDE = (RIGHT - LEFT) / FLATS
const HALF = WIDE / 2
// Something on each flat, drawn round the middle of it, from the top down.
const middleOf = (i: number) => LEFT + WIDE * (i + 0.5)
export const flats = (draw: (i: number) => string) => Array.from({ length: FLATS }, (_, i) => put(middleOf(i), 0, draw(i))).join('')
// Half a turn of one, from its face to its edge or from its edge to its back: the last on
// the right is the first to go.
function turned(i: number, begins: number, before: string, after: string) {
  const from = begins + 0.08 * (FLATS - 1 - i)
  return gently('scale', [[from, before], [from + HALF_TURN, after]])
}

// What is the same on every flat: its shape; the night with a few stars; the balustrade,
// and the joint with the next one; the battens on its back, and the light on them. The
// hills and the cypresses are drawn for each.
const FLAT = `M${-HALF} 0h${WIDE}v${FLOOR}h${-WIDE}z`
const SKY = cut(FLAT, 'url(#opusNight)') + line('M-52 40h0M-20 62h0M9 33h0M38 54h0M58 70h0', '#cfe3f2', 2)
const RAIL =
  drawn(`M${-HALF} 138h${WIDE}`, '#4f6c8c', 18, ' stroke-dasharray="4 7.555"') + drawn(`M${-HALF} 129h${WIDE}M${-HALF} 148h${WIDE}`, '#7f9cbb', 4) +
  drawn(`M${HALF} 0V${FLOOR}`, '#081226', 1.6)
const BATTENS =
  drawn('M-100 0V150M0 0V150M100 0V150M-100 78H100M-100 147H100M-96 74L-4 18M4 18L96 74M-96 143L-4 84M4 84L96 143', '#80603b', 7) +
  drawn('M-103.4 0V150M-3.4 0V150M96.6 0V150M-100 74.8H100', '#a98556', 1.2)
export const SET_DEFS = `${downward('opusNight', [[0, '#0f1a40'], [0.7, '#3b6a93']])}
<g id="opusSky">${SKY}</g>
<g id="opusRail">${RAIL}</g>
<g id="opusBack">${cut(FLAT, '#4b3828')}${BATTENS}</g>`
export const BACK = copy('opusBack')

// ---------- the garden ----------

// Its hills, from the farthest: how high each is, how it goes up and down along the wall;
// its colour, and that of its edge. And its cypresses: where each is, its foot, how tall.
const HILLS = [
  { top: 88, up: [15, 118, 0.6, 5, 41], fill: '#2d5a80', edge: '#6b9fc2' },
  { top: 108, up: [11, 86, 2.4, 4, 33], fill: '#1f4860', edge: '#4c869a' },
  { top: 126, up: [7, 64, 4.4, 3, 27], fill: '#143440', edge: '#35707a' },
] as const
const CYPRESSES = [
  [131, 146, 86], [152, 143, 62], [214, 140, 50], [232, 144, 74], [352, 142, 58], [372, 145, 82], [470, 138, 40],
  [606, 141, 48], [622, 144, 66], [792, 143, 66], [812, 146, 84], [926, 144, 74], [942, 146, 92],
] as const

// As much of a hill as is on a flat, in five bends; and `down` from its edge.
function hill({ top, up: [high, long, late, less, brief] }: (typeof HILLS)[number], middle: number, down = 0) {
  const y = (x: number) => top + down - high * Math.sin((middle + x) / long + late) - less * Math.sin((middle + x) / brief)
  const at = (bend: number) => (bend * WIDE) / 5 - HALF
  const bends = [0, 1, 2, 3, 4].map(k => {
    const [a, half, b] = [at(k), at(k + 0.5), at(k + 1)]
    return `Q${n1(half)} ${n1(2 * y(half) - (y(a) + y(b)) / 2)} ${n1(b)} ${n1(y(b))}`
  })
  return `M${-HALF} ${FLOOR}V${n1(y(-HALF))}${bends.join('')}V${FLOOR}z`
}
const cypress = (x: number, foot: number, tall: number) =>
  `M${n1(x)} ${foot}c${n1(-tall / 6)} 0 ${n1(-tall / 7)} ${n1(-tall * 0.6)} 0 ${-tall}c${n1(tall / 7)} ${n1(tall * 0.4)} ${n1(tall / 6)} ${tall} 0 ${tall}z`

function painted(i: number) {
  const middle = middleOf(i)
  const hills = HILLS.map(one => cut(hill(one, middle), one.edge) + cut(hill(one, middle, 2.4), one.fill)).join('')
  const trees = CYPRESSES.filter(([x]) => Math.abs(x - middle) < HALF).map(([x, foot, tall]) => cypress(x - middle, foot, tall)).join('')
  return copy('opusSky') + hills + cut(trees, '#0c2329', ' stroke="#2f6a6c"') + copy('opusRail')
}
export const garden = ({ marks: { turns } }: Now) =>
  until(flats(i => `<g>${turned(i, turns, '1 1', '0 1')}${painted(i)}</g>`), turns + 2 * HALF_TURN + 0.3)

// ---------- who works behind it ----------

// Each does one thing, on a word: `at`. Their right arm swings from the shoulder: it is
// straight out at 0, and up at less than that.
const swings = (...poses: readonly Point[]) => gently('rotate', poses.map(([then, angle]) => [then, `${angle} 8 3`]))
const LEFT_ARM = cut('M-1.5 2.6H0V4.1H-1.5z', ORANGE)
const RIGHT_ARM = cut('M8 2.2h3v1.5H8z', ORANGE)

// She sews the hem of a curtain: one long stitch.
function sews(at: number) {
  const needle = drawn('M11 1.2V4.6', '#fff', 0.35)
  const stitch = `<g>${swings([at, 0], [at + 1 / 3, -58], [at + 2 / 3, -58], [at + 1, -20])}${RIGHT_ARM}${needle}</g>`
  const hair = cut('M-.5 .7V-.6Q0-1.9 4-1.9T8.5-.6V.7L6.5-.1H1.5z', '#b9a7c7') + cut('M2.6-3.6H5.4V-1.6H2.6z', '#a390b4')
  const glasses = drawn('M.6.6h1.8v1.7H.6zM5.6.6h1.8v1.7H5.6zM2.4 1.4h3.2', '#fff1c4', 0.3)
  const curtain =
    cut('M-1.4 4.6Q4 3 9.2 4.6L12.6 8H-4.6z', '#b01c34') + drawn('M-3.8 7.3H12', GOLD, 0.7) + drawn('M2 4.2L1 6.6M6 4.2L7.4 6.6', '#6d1020', 0.4)
  return extra({ x: -68, feet: FLOOR, u: 5, arms: LEFT_ARM + stitch, front: hair + glasses + curtain })
}

// He puts a flat together, up on a trestle: one blow of the hammer.
function builds(at: number) {
  const trestle = drawn('M-26 122H14M-20 122L-24 150M8 122L12 150', '#a07a4a', 4)
  const hammer = drawn('M10.4 3H14.4', '#c69a5c', 0.7) + cut('M13.4 1.2h1.8v3.6h-1.8z', '#aab2c4')
  const blow = `<g transform="rotate(-62 8 3)">${swings([at - 0.25, -62], [at, 8], [at + 0.3, 8], [at + 0.8, -30])}${RIGHT_ARM}${hammer}</g>`
  const helmet = cut('M-.6 .4Q-.4-2.6 4-2.6T8.6.4H9.4V1H-1.4V.4z', '#f2b632') + cut('M3.2-2.6h1.6V.2H3.2z', '#c98f1e')
  return trestle + extra({ x: -8, feet: 120, u: 5, arms: LEFT_ARM + blow, front: helmet })
}

// He tries on a wig a storey too high, and leans to have a look at himself.
function tries(at: number) {
  const mirror =
    drawn('M-90 122L-88 110', BRASS, 3) + oval(-87, 99, 8, 11, '#a9cfe0', ` stroke="${BRASS}" stroke-width="3"`) + drawn('M-91 101L-84 92', '#fff', 2)
  const arms = cut('M-4.4 2.6H0V4.1H-4.4z', ORANGE) + cut('M8-1.4H9.5V3.6H8z', ORANGE)
  const wig =
    line('M.2 0H7.8M.9-1.9H7.1M1.6-3.8H6.4M2.4-5.7H5.6', '#f3cfdc', 2.1) + line('M-.5 1.6h0M-.6 3.4h0M8.5 1.6h0M8.6 3.4h0', '#f3cfdc', 1.9) +
    line('M1.4.2h2M5 0h1.6M2.4-1.8h2M3-3.7h1.6', '#d9a5b8', 0.45)
  const him = extra({ x: -54, feet: FLOOR, u: 5, arms, eyes: put(-0.6, 0, EYES), front: `<g shape-rendering="auto">${wig}</g>` })
  return `${mirror}<g>${gently('rotate', [[at, '0 -58 130'], [at + 0.4, '-9 -58 130']])}${him}</g>`
}

// And she sings, in a helmet with horns: one note, held, her mouth wide open and her eyes
// shut.
function sings(at: number) {
  const robe = cut('M-14 150L-10 100Q16 88 42 100L48 150z', '#7c1730')
  const arms = cut('M-1.5 2.2H0V3.8H-1.5z', ORANGE) + `<g>${swings([at, 0], [at + 0.5, -42])}${cut('M8 2.2h3.2v1.6H8z', ORANGE)}</g>`
  const eyes = until(EYES, at) + during(drawn('M.8 1.7h1.4M5.8 1.7h1.4', '#000', 0.4), at)
  const armour = cut('M-.2 4.4H8.2V6.4H-.2z', '#c8cfdd') + line('M2.2 5.2h0M5.8 5.2h0', GOLD, 1.8, ' shape-rendering="auto"')
  const plaits = drawn('M-.4 .8V6.6M8.4 .8V6.6', '#f2c14e', 1.6) + drawn('M-.4 1.6V6.4M8.4 1.6V6.4', '#b9822a', 1.6, ' stroke-dasharray=".35 .9"')
  const horns = cut('M.4-1C-3-.8-3.9-2.6-3-5C-2.2-3.2-1-3 1-2.6zM7.6-1C11-.8 11.9-2.6 11-5C10.2-3.2 9-3 7-2.6z', CREAM)
  const helmet = `<g shape-rendering="auto">${horns}${cut('M-.4.3Q-.4-2.9 4-2.9T8.4.3z', '#c8cfdd')}</g>${cut('M-.8-.2H8.8V.7H-.8zM3.5-3.7H4.5V.3H3.5z', GOLD)}`
  const mouth = cut('M3.2 3.2h1.6v.5H3.2z', MOUTH, '', becomes('d', 'M2.8 2.7h2.4v1.6H2.8z', at))
  return robe + extra({ x: 16, feet: 144, u: 7, arms, eyes, front: armour + plaits + helmet + mouth })
}

// The other side of the flats, and those four on the first two of them: they come round
// with the wood, and are gone in the dark.
export function backstage({ at, marks }: Now) {
  const people = [sews(marks.sews) + builds(marks.builds), tries(marks.tries) + sings(marks.sings)].map(two => vanishes(two, marks.leaves + 1.2, 1))
  return flats(i => `<g transform="scale(0 1)">${turned(i, at.from + HALF_TURN, '0 1', '1 1')}${BACK}${people[i] ?? ''}</g>`)
}
