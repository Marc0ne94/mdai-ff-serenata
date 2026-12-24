import { copy, cut, drawn, eased, line, move, n1, outward, ringed, SOFT, STAY } from '../../kit/svg'
import { FLOOR } from '../../kit/where'
import { BACK, flats, LEFT, RIGHT } from './set'
import type { Now } from './times'
import { FLIES } from './times'

// What there is behind the last of the wood: the house, seen from the stage. Three tiers
// of boxes in a horseshoe, its two ends as near as the columns and its middle far away,
// and the stalls in the dark.

const MIDDLE = (LEFT + RIGHT) / 2
export const HOUSE_DEFS = outward('opusCeiling', [[0, '#6b2a20'], [0.5, '#34101a'], [1, '#1a0810']], ringed(MIDDLE, 40, 420))

// A place in it is an angle, from one end (-90) through the middle (0) to the other, and
// how high, from the eye.
const EYE = 118
function seat(angle: number, high: number): string {
  const a = (angle * Math.PI) / 180
  const far = 1 + 0.95 * Math.cos(a)
  return `${n1(MIDDLE + ((MIDDLE - LEFT) * Math.sin(a)) / far)} ${n1(EYE - (84 * high) / far)}`
}

// ---------- the boxes ----------

// The three tiers, and the eleven boxes on the left half of each: how wide one is, and
// where each begins.
const TIERS = [0.2, 0.58, 0.96]
const WIDE = 90 / 11
const BOXES = Array.from({ length: 11 }, (_, i) => -90 + WIDE * i)
const eachBox = (draw: (angle: number, tier: number, nth: number) => string) =>
  TIERS.flatMap((tier, k) => BOXES.map((angle, i) => draw(angle, tier, 3 * i + k))).join('')
// The left half of the house at one height, point by point; and on all three tiers a line,
// so high over each, or a belt between two heights.
const along = (high: number) => [...BOXES, 0].map(angle => seat(angle, high))
const rails = (high: number) => TIERS.map(tier => `M${along(tier + high).join('L')}`).join('')
const belts = (low: number, high: number) => TIERS.map(tier => `M${along(tier + low).join('L')}L${along(tier + high).reverse().join('L')}z`).join('')

const ARCHES = eachBox((angle, tier) => {
  const [a, b, foot, spring] = [angle + 1.4, angle + WIDE - 1.4, tier + 0.1, tier + 0.25]
  return `M${seat(a, foot)}L${seat(a, spring)}Q${seat((a + b) / 2, tier + 0.38)} ${seat(b, spring)}L${seat(b, foot)}z`
})
// Who is there: two of them in a box, or one; those at the ends are nearer.
const heads = (isNear: boolean) =>
  eachBox((angle, tier, nth) => {
    const seats = [0.34, 0.66].filter((_, k) => angle < -50 === isNear && (nth + k) % 4 > 0)
    return seats.map(share => `M${seat(angle + WIDE * share, tier + 0.155)}h0`).join('')
  })
const LAMPS = eachBox((angle, tier) => `M${seat(angle, tier + 0.1)}h0`)

const HALF_HOUSE =
  cut(belts(0, 0.38), '#2c0c16') + cut(ARCHES, '#7a3a1c', ' stroke="#4f1f1a" stroke-width="2"') +
  line(heads(true), '#260b10', 5.4) + line(heads(false), '#260b10', 3.4) +
  cut(belts(-0.01, 0.12), '#4f2f1a') + drawn(rails(0.12), '#b98a45', 1.2) + line(LAMPS, '#ffc766', 8, ' opacity=".25"') + line(LAMPS, '#ffe9b8', 2.4) +
  cut(`M${along(0.19).join('L')}V${FLOOR}H${LEFT}z`, '#14070d')

// ---------- the stalls ----------

// Three rows of heads, the farthest first.
const row = (y: number, wide: number, gaps: string, color: string) => line(`M${LEFT + 4} ${y}H${RIGHT}`, color, wide, ` stroke-dasharray="${gaps}"`)
const STALLS = row(125, 5, '0 9 0 7 0 12 0 8', '#211018') + row(134, 8, '0 13 0 10 0 16', '#2a131c') + row(146, 12, '0 19 0 15 0 24 0 17', '#341822')

// At a pull of the rope the wood flies up, and the lights come back on all this.
export function house({ at }: Now) {
  const flies = move('translate', '0 0;0 5;0 -156', at.from, FLIES, ` keyTimes="0;.2;1"${STAY}${eased(SOFT, '.4 0 .7 1')}`)
  return (
    cut(`M${LEFT} 0H${RIGHT}V${FLOOR}H${LEFT}z`, 'url(#opusCeiling)') + `<g id="opusHalf">${HALF_HOUSE}</g>` +
    copy('opusHalf', 0, 0, ` transform="translate(${2 * MIDDLE}) scale(-1 1)"`) + STALLS +
    `<g>${flies}${flats(() => BACK)}</g>`
  )
}
