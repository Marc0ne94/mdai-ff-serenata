import { extra, EYES } from '../../kit/claude'
import { MOUTH, ORANGE } from '../../kit/colors'
import { becomes, clip, cut, drawn, draws, during, eased, EVENLY, gently, inPixels, line, moments, move, put, SOFT, SWINGING, UNDRAWN, until, within } from '../../kit/svg'
import type { Point } from '../../kit/time'
import { ASIDE, PANE, SINGER } from '../../kit/where'
import { HEMP, ROLL } from './kit'
import type { Now, Pull } from './times'
import { DOWN, KNOTS, pullsOf, tripOf, UNROLLS, WALKS } from './times'

// The stagehand, in shirt sleeves and a blue cap, by the rope of the curtain all evening;
// the rope, the ladder. He pulls, and the stage changes; the rest of the time he looks up
// at what he holds. He goes up the ladder once, in the dark, while everybody looks at
// somebody else; and the last thing he does is to sit down and listen.

// Where he is: by the rope, under the playbill, on the edge of the stage; and how large.
const [POST, UNDER, EDGE] = [916, PANE.x + ASIDE, 712]
const GROUND = SINGER.feet
const CELL = 6

// How a pull moves something, as many times as it is given: where that is as the pull
// begins, at its lowest and before the next, and the curves it goes along, down and up.
const pulled = (values: string, down: string, up: string) => ([from, long, times]: Pull) =>
  move('translate', values, from, long, ` keyTimes="0;${DOWN};1" repeatCount="${times}"${eased(down, up)}`)

// ---------- how he looks ----------

// In a Claude's own cells: his shirt, its braces, his cap; and what is hidden of him
// while he turns his back on us, his eyes and the peak of the cap.
const [CAP, BAND] = ['#3b6fd4', '#27468f']
const CLOTHES =
  cut('M0 3.2H8V6H0z', '#e8dcc0') + cut('M1.5 3.2h.9V6h-.9zM5.6 3.2h.9V6h-.9z', '#2c3f73') +
  cut('M8.4.5V-.7Q7.6-2.3 4-2.3T-.4-.7V.5z', CAP) + cut('M8.4 0H-.4V.5H8.4z', BAND)
const FACE = put(-0.4, -0.3, EYES) + cut('M0-.7H-2.6V.2H0z', CAP) + cut('M0 0H-2.6V.5H0z', BAND)
const ARMS = {
  left: 'M-1.5 2H0V3.5H-1.5z', right: 'M8 2H9.5V3.5H8z',
  leftUp: 'M-1.5-3.6H0V3.5H-1.5z', rightUp: 'M8-3.6H9.5V3.5H8z',
  // Up on the rope, and the other one there too, across his chest.
  holds: 'M7.8 2L8.4-2.6H10L9.4 3.5H7.8z', hauls: 'M4.6 3.4H9.8V4.9H4.6z',
}
// An arm, that is another one from each of some moments on, until the next.
const arm = (first: string, ...then: readonly Point<string>[]) => cut(first, ORANGE, '', then.map(([at, d]) => becomes('d', d, at)).join(''))

// ---------- what he does ----------

export function stagehand(now: Now) {
  const { farewell, heart, marks: { looksBack, comesDown, ties } } = now
  const { goes, climbs, isUp, reaches, isDown, isBack } = tripOf(now)
  // Up the ladder a rung at a time, and down again.
  const to = (x: number, y = GROUND) => `${x} ${y}`
  const way = gently('translate', [
    [goes, to(POST)], [climbs, to(UNDER)], [climbs + 0.4, to(UNDER, 199)], [climbs + 0.8, to(UNDER, 184)], [isUp, to(UNDER, 170)],
    [comesDown, to(UNDER, 170)], [comesDown + 0.3, to(UNDER, 184)], [comesDown + 0.6, to(UNDER, 199)], [isDown, to(UNDER)], [isBack, to(POST)],
    [farewell, to(POST)], [farewell + WALKS, to(EDGE)],
  ])
  const walk = { step: 0.17, begin: moments(goes, isDown, farewell), end: moments(climbs, isBack, farewell + WALKS) }
  // Down with his knees at each pull, and up again.
  const bends = pullsOf(now).map(pulled('0 0;0 7;0 0', '.4 0 .5 1', SWINGING)).join('')
  // He leans to where the strip starts, and goes along with it.
  const leans = gently('translate', [[heart.from - 0.5, '0 0'], [heart.from - 0.15, '-14 0'], [heart.from, '-14 0'], [heart.from + UNROLLS, '14 0'], [heart.settled, '0 0']])

  const holding = arm(ARMS.holds, [goes, ARMS.right], [reaches, ARMS.rightUp], [heart.settled, ARMS.right], [isBack, ARMS.holds], [ties + KNOTS, ARMS.right])
  const busy: Pull[] = [...pullsOf(now), [ties, KNOTS, 1]]
  const hauling = busy.flatMap(([from, long, times]) => [[from, ARMS.hauls], [from + long * times, ARMS.left]] as const)
  const helping = arm(ARMS.left, ...hauling, [reaches, ARMS.leftUp], [heart.settled, ARMS.left])
  // The strip, a roll under his arm until he needs it.
  const roll = during(cut('M-4.4 3.6L-.4 2.6 0 4-4 5z', ROLL.paper) + cut('M-4.4 3.6L-.4 2.6-.2 3.1-4.2 4.1z', ROLL.shine), goes, reaches)
  const face = `<g>${becomes('opacity', 0, climbs, looksBack)}${FACE}</g>`
  const him = extra({ x: 0, feet: 0, u: CELL, arms: holding, eyes: '', walk, front: CLOTHES + face + helping + roll })
  return until(`<g transform="translate(${to(POST)})">${way}<g>${leans}${bends}${him}</g></g>`, farewell + WALKS)
}

// At the end he sits down on the edge of the stage, his legs over it and his hands beside
// him, and listens: for once he is still, and smiles.
const SEATED =
  cut('M1.2 5.2h1.4v3.4h-1.4zM5.4 5.2h1.4v3.4h-1.4z', '#b96a4d') + cut('M0 0H8V6H0z', ORANGE) + CLOTHES + FACE +
  cut('M0 4.8h3.2v1.5H0zM4.8 4.8H8v1.5H4.8z', '#c4745a') + cut('M2.7 2h.5v.45h1.6V2h.5v.9H2.7z', MOUTH) +
  cut('M-1.2 3H.3V5.9H-1.2zM7.7 3H9.2V5.9H7.7z', '#dd8a69')
export function listener({ at }: Now) {
  const sits = at.from + WALKS
  const down = gently('translate', [[sits, '0 -10'], [sits + 0.3, '0 0']])
  return during(put(EDGE, GROUND, `<g>${down}${inPixels(-4 * CELL, -5.7 * CELL, CELL, SEATED)}</g>`), sits)
}

// ---------- the rope and the ladder ----------

// The rope of the curtain, down along the column, through his hands and into a coil on
// the floor. It runs a pull at a time; and on «cala», falls, he ties it to its cleat, and
// leaves it there.
const EDGED = '#3a2412'
const COIL = 'M946 210a13 4 0 1 0 26 0a13 4 0 1 0-26 0M950 206a9 3 0 1 0 18 0a9 3 0 1 0-18 0'
const KNOT = 'M951 136c-5-12-17-12-17 0s12 12 17 0 17-12 17 0-12 12-17 0'
const CLEAT = line('M944 136H958', EDGED, 6) + line('M944 135H958', '#9a6a36', 2.4)
export function rope(now: Now) {
  const hemp = (d: string, width: number, attrs = '', inside = '') => drawn(d, EDGED, width + 2.4, attrs, inside) + drawn(d, HEMP, width, attrs, inside)
  const runs = pullsOf(now).map(pulled('0 0;0 21;0 21', SOFT, EVENLY)).join('')
  const strands = within('opusRope', `<g>${runs}${drawn('M951-28V207', '#bb9355', 3.4, ' stroke-dasharray="2 5"')}</g>`)
  return (
    `${clip('opusRope', 'M946 0h10v207h-10z')}${hemp('M951 0V207', 3.4)}${strands}` +
    hemp(COIL, 2.4) + CLEAT + hemp(KNOT, 3.4, UNDRAWN, draws(now.marks.ties, KNOTS))
  )
}

// It stands under the playbill all evening.
export const LADDER =
  drawn('M1002 170L994 214M1026 170L1034 214', '#5b3a1e', 4) + drawn('M1000 184H1028M998 198H1030', '#7d532c', 3.4) + cut('M998 168h32v5h-32z', '#a06d3a')
