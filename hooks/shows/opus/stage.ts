import type { Stage } from '../../engine/contract'
import { BRASS, CENTERED, GOLD, NEON, PLAYBILL, POSTER } from '../../kit/colors'
import type { Pixels } from '../../kit/pixels'
import type { Points } from '../../kit/svg'
import { change, comes, cut, drawn, during, eased, EVER, gently, glow, line, move, n1, outward, oval, put, ringed, SOFT, STAY, stretched, throughout, within, written } from '../../kit/svg'
import { ASIDE, CENTER, GLASS, PANE } from '../../kit/where'
import { conductor, sheet } from './conductor'
import { elephant, ELEPHANT_DEFS } from './elephant'
import { house, HOUSE_DEFS } from './house'
import { CREAM, DARK_BRASS, HEMP, POWDER, ROLL, WINE } from './kit'
import { backstage, garden, SET_DEFS } from './set'
import { LADDER, listener, rope, stagehand } from './stagehand'
import type { Lit, Mark, Now } from './times'
import { AHEAD, darkOf, lightOf, LIGHTS_UP, shadeOf, UNROLLS } from './times'

// The drawings of «Opus 5.6», and where each of them goes. Here are the mask, the
// playbill, the strip that makes it yours, the light that goes from one to the next, the
// last board. The conductor, the stagehand, the elephant, the set and the house have a
// file each.

const RED = '#c8102e'
// An attribute that goes from each of its moments to the next slowly at first and slowly
// at last.
const slowly = (attribute: string, points: Points) => change(attribute, points, STAY + throughout(SOFT, points))

// Where the light comes from that looks for whoever made all this.
const LAMP = [700, -110] as const

const DEFS = `<defs>
${ELEPHANT_DEFS}
${SET_DEFS}
${HOUSE_DEFS}
${outward('opusDark', [[0, '#ffe9b0', 0.03], [0.72, '#ffe0a0', 0.08], [0.8, '#12071c', 0.25], [0.95, '#0a0416']], ringed(0, 0, 100))}
${outward('opusBeam', [[0, '#ffe9b4', 0.42], [0.26, '#ffe2a0', 0.24], [0.44, '#ffdc96', 0.07], [0.56, '#ffdc96', 0.02]], ringed(...LAMP, 640))}
${glow('opusGlow', '#ffc24a', 0.55)}
</defs>`

// ---------- in the singer's hand ----------

export const MASK: Pixels = {
  pixels: [
    '.....RR..',
    '...RRPPR.',
    '..RPPRRR.',
    '..RPRR...',
    '..RPR....',
    'GGLLLLLGG',
    'GGGGLGGGG',
    'GKKGLGKKG',
    'GDKKGKKDG',
    '.GGGLGGG.',
    '..DD.DD..',
    '....W....',
    '....W....',
    '....W....',
    '....W....',
  ],
  colors: { G: GOLD, L: '#fff1c4', D: '#d9952a', K: '#3a1014', W: '#8a5a2b', R: RED, P: POWDER },
}

// ---------- the playbill ----------

// Printed from wood type on cream paper. It hangs in the half-light all evening, a
// corner of it loose, until the light comes to it, and stays.
const TYPE = ` font-family="${NEON}" font-weight="700"`
const [FLAT, LIFTED] = ['M685 20L698 33L685 32z', 'M685 20L698 33L692 27z']
function playbill(now: Now) {
  const print = (words: string, y: number, size: number, wide: number, ink = WINE, type = TYPE) =>
    written(words, PANE.x, y, size, ink, type + CENTERED + stretched(wide))
  return (
    cut(GLASS, '#2c0a14') + cut('M610 20H685L698 33V98H610z', CREAM) +
    `<path fill="#c9b48a">${change('d', [[0, FLAT], [0.54, LIFTED], [1.26, FLAT], [9, FLAT]], EVER)}</path>` +
    print('GRAN GALA', 31, 11, 56) + print('OPUS 5.6', 56, 26, 78, RED) +
    print('opera di', 67, 13, 42, WINE, ' font-family="serif" font-weight="700" font-style="italic"') + print('CLAUDE', 93, 29, 78) +
    drawn('M617 35H691M617 63H628M680 63H691', WINE, 1) +
    cut(GLASS, '#16060c', ' opacity=".4"', slowly('opacity', shadeOf(now)))
  )
}

// Its frame is gilded, with a stud at each corner.
const MOULDING = 'M607 17H701V101H607z'
const STUDS = 'M607 17h0M701 17h0M701 101h0M607 101h0'
const FRAME =
  drawn(MOULDING, DARK_BRASS, 8) + drawn(MOULDING, BRASS, 5.5) + drawn('M604.5 14.5H703.5M604.5 14.5V103.5', '#ffe9a8', 1.2) +
  line(STUDS, GOLD, 10) + line(STUDS, DARK_BRASS, 3)

// ---------- whose the opera is ----------

// A strip pasted over the author's name, from left to right, a little askew and too large
// for the frame; there is as much of it as has come off its roll.
const HALF = 59
function strip({ at }: Now) {
  const unrolls = change('width', [[at.from, 0], [at.from + UNROLLS, 2 * HALF]])
  const paper =
    cut(`M${-HALF}-20H${HALF}V20H${-HALF}z`, RED) + drawn(`M${-HALF}-17H${HALF}M${-HALF} 17H${HALF}`, '#ffd9c9', 1.2) +
    written('TE!', 0, 14, 41, '#fff', POSTER + CENTERED + stretched(88))
  const roll = `<g>${move('translate', `${-HALF} 0;${HALF} 0`, at.from, UNROLLS)}${cut('M-4-22H4V22H-4z', ROLL.paper)}${cut('M-2-22H1V22H-2z', ROLL.shine)}</g>`
  return (
    `<g transform="translate(${PANE.x + ASIDE} 90) rotate(-3)"><clipPath id="opusUnrolled"><rect x="${-HALF}" y="-22" width="0" height="44">${unrolls}</rect></clipPath>` +
    `${within('opusUnrolled', paper)}${during(roll, at.from, at.from + UNROLLS)}</g>`
  )
}

// ---------- the light ----------

// One light, that looks for whoever made all this: it stops on each of the four at
// their word, then on the singer, and leaves him as he says whose name is on the
// playbill.
type Spot = readonly [x: number, y: number, r: number]
const SPOTS: Readonly<Record<Lit, Spot>> = {
  away: [-70, 130, 48],
  sews: [156, 124, 48],
  builds: [216, 102, 46],
  tries: [366, 110, 46],
  sings: [446, 100, 54],
  singer: [CENTER, 156, 80],
  playbill: [1022, 88, 108],
}

// From the lamp to both ends of what it lights up, and round that.
function beam([x, y, r]: Spot) {
  const [dx, dy] = [x - LAMP[0], y - LAMP[1]]
  const half = r * 0.84
  const wide = half / Math.hypot(dx, dy)
  return `M${LAMP}L${n1(x - dy * wide)} ${n1(y + dx * wide)}A${n1(half)} ${n1(half)} 0 0 0 ${n1(x + dy * wide)} ${n1(y - dx * wide)}z`
}

function spotlight(now: Now) {
  const { seeks, finale } = now.marks
  const along = (value: (spot: Spot) => string | number) => lightOf(now).map(([at, who]) => [at, value(SPOTS[who])] as const)
  const [x, y, r] = SPOTS.away
  // All is dark but for a round of it, that goes about, as large as it has to be.
  const dark = `<g transform="scale(${r / 100})">${gently('scale', along(([, , wide]) => wide / 100))}${cut('M-2500-900H2500V900H-2500z', 'url(#opusDark)')}</g>`
  const goes = gently('translate', along(([left, top]) => `${left} ${top}`))
  const shines = slowly('opacity', [[seeks - 0.3, 0], [seeks + 0.1, 1], [finale, 1], [finale + LIGHTS_UP, 0]])
  return (
    `<g opacity="0">${slowly('opacity', darkOf(now))}<g transform="translate(${x} ${y})">${goes}${dark}</g></g>` +
    `<g opacity="0">${shines}${cut(beam(SPOTS.away), 'url(#opusBeam)', '', slowly('d', along(beam)))}</g>`
  )
}

// ---------- SEI TU! ----------

// Two words on a board, for who has had no part in the evening so far. It comes down on
// its ropes at the first, and the second lights up.
function lastBoard({ marks: { sei, tu } }: Now) {
  const falls = sei - AHEAD
  const down = move('translate', '0 -60;0 43;0 39;0 41', falls, 0.7, ` keyTimes="0;.62;.82;1"${STAY}${eased('.4 0 .7 1', SOFT, SOFT)}`)
  const word = (text: string, x: number, fill: string, attrs = '') => written(text, x, 14, 41, fill, `${PLAYBILL}${CENTERED} letter-spacing="2"${attrs}`)
  const lights = oval(53, 0, 80, 46, 'url(#opusGlow)') + word('TU!', 53, '#fff3c4', ' stroke="#ffb52e" stroke-width="1.6"')
  const hung =
    drawn('M-88-24V-99M88-24V-99', HEMP, 2.4) + cut('M-117-26H117V26H-117z', BRASS) + cut('M-113-22H113V22H-113z', '#3f0c18') +
    word('SEI', -54, CREAM) + word('TU!', 53, '#571525') + comes(lights, tu - 0.1, 0.35)
  return during(put(CENTER, 0, `<g>${down}${hung}</g>`), falls)
}

export const STAGE: Stage<'elephant' | 'backstage' | 'house', Mark> = {
  defs: DEFS,
  window: playbill,
  frame: FRAME,
  piece: conductor,
  setting: now => ({ back: garden(now), middle: lastBoard(now), front: LADDER + rope(now) + stagehand(now) + sheet(now) + spotlight(now) }),
  heart: now => ({ middle: strip(now) }),
  events: {
    elephant: now => ({ middle: elephant(now) }),
    backstage: now => ({ back: backstage(now) }),
    house: now => ({ back: house(now) }),
  },
  farewell: now => ({ front: listener(now) }),
}
