import { ANTICA } from '../../bands/antica'
import type { Place, RoomCast } from '../../engine/contract'
import { shining } from '../../engine/lights'
import { round, tuned } from '../../engine/tuned'
import { BRONZE, CARVED, GOLD, SERIF } from '../../kit/colors'
import { floor, inscribed, NAME, signed, wall } from '../../kit/room'
import { across, box, cut, downward, glow, n1 } from '../../kit/svg'
import { aside, FLOOR, HEIGHT, WIDTH } from '../../kit/where'
import { ROOM } from './terminal'

// A Greek temple at night, for the album Odissea: a meander along the frieze,
// Doric columns, two niches with their statues, golden light. One age only:
// what is written is painted or carved, and nothing moves but the two flames.

// Where the columns, the torches and the niches are along the wall, clear of the window.
const COLUMNS = [150, 470, 620, 930]
const TORCHES = [330, 800]
const NICHES = [225, 870]
const STONE = { dark: '#5d5462', mid: '#8f8597', light: '#a89db0' }

const DEFS = `<defs>
${downward('anticoWall', [[0, '#17121d'], [1, '#2c2131']])}
${downward('anticoFloor', [[0, '#3d3242'], [1, '#1c1621']])}
${across('anticoColumn', [[0, '#6e6474'], [0.5, '#9a8f9e'], [1, '#5d5462']])}
${glow('anticoTorch', '#ffb35c', 0.55)}
${downward('anticoBeamGold', [[0, '#ffd27a', 0.5], [1, '#ffd27a', 0]])}
${downward('anticoBeamAmber', [[0, '#ff9a3c', 0.5], [1, '#ff9a3c', 0]])}
<pattern id="anticoKey" width="20" height="10" patternUnits="userSpaceOnUse">
<path d="M 0 9 H 8 V 1 H 2 V 6 H 5 V 4 M 10 9 H 18 V 1 H 12 V 6 H 15 V 4" stroke="#b8893a" stroke-width="1.2" fill="none"/></pattern>
<g id="anticoPillar"><rect x="-13" y="-116" width="26" height="116" fill="url(#anticoColumn)"/>
${cut([1, 2, 3, 4].map(i => `M${n1(i * 5.2 - 13)} 0h0.8v-116h-0.8z`).join(''), '#4d4552', ' opacity="0.6"')}${cut('M-15 -121h30v5h-30zM-19 -127h38v6h-38z', '#a89db0')}</g>
<g id="anticoNiche"><path d="M-29 0V-62H29V0z" fill="#0d0912" stroke="#6e6474" stroke-width="2.5"/><path d="M-23 -7h46v7h-46z" fill="#6e6474"/><path d="M-25 -8h50v2h-50z" fill="#9a8f9e"/>
<g transform="translate(-19.2 -46.4) scale(4.8)" shape-rendering="crispEdges">
${cut('M0 0h8v6h-8zM0 6h1v2h-1zM2 6h1v2h-1zM5 6h1v2h-1zM7 6h1v2h-1zM-2 2h2v2h-2zM8 2h2v2h-2z', STONE.mid)}
${cut('M-0.2 -0.5h8.4v0.7h-8.4z', STONE.light)}${cut('M1 1.6h1v0.4h-1zM6 1.6h1v0.4h-1z', STONE.dark)}</g></g>
</defs>`

// A torch on the wall: a bracket, a bowl, its glow, and a flame that breathes.
function torch(x: number, i: number) {
  const { song } = tuned()
  const always = [[0, song.duration]] as const
  return (
    `<g transform="translate(${x} 62)"><circle cy="-8" r="40" fill="url(#anticoTorch)"/>${cut('M-1.5 4h3v16h-3z', '#4a3424')}${cut('M-8 0H8L5 6H-5z', '#8a5a2b')}` +
    `<g>${round('scale', '1 1;1.08 0.92;0.95 1.08;1 1', 1.7 + i * 0.4, always, 'place')}` +
    `${cut('M0 0C-7 -4 -4 -12 0 -20C4 -12 7 -4 0 0z', '#ff7b39')}${cut('M0 0C-4 -3 -2 -8 0 -13C2 -8 4 -3 0 0z', GOLD)}</g></g>`
  )
}

// Letters cut into the stone: dark, with the light on their lower edge.
const carved = (x: number, y: number, size: number, text: string) =>
  `<g${CARVED} font-size="${size}" letter-spacing="1"><text x="${x + 0.7}" y="${y + 0.9}" fill="${STONE.mid}">${text}</text><text x="${x}" y="${y}" fill="#0f0b14">${text}</text></g>`

function room({ window }: RoomCast) {
  let joints = ''
  for (let row = 0; row < 6; row++) {
    const y = 24 + row * 21
    joints += `M0 ${y}h${WIDTH}v0.8H0z`
    for (let x = row % 2 ? 30 : 0; x < WIDTH; x += 60) joints += `M${x} ${y}h0.8v21h-0.8z`
  }
  let tiles = ''
  for (let x = 0; x < WIDTH; x += 80) tiles += `M${x} ${FLOOR}h0.8v${HEIGHT - FLOOR}h-0.8z`
  return (
    `${wall('url(#anticoWall)')}<path d="${joints}" opacity="0.22"/>` +
    `<rect y="2" width="${WIDTH}" height="10" fill="url(#anticoKey)" opacity="0.8"/><rect y="13" width="${WIDTH}" height="1.5" fill="#b8893a" opacity="0.6"/>` +
    NICHES.map(x => `<use href="#anticoNiche" x="${x}" y="93"/>`).join('') +
    COLUMNS.map(x => `<use href="#anticoPillar" x="${x}" y="${FLOOR}"/>`).join('') +
    `${aside(window)}${shining(TORCHES.map(torch).join(''))}${carved(16, 34, 13, NAME)}` +
    floor('url(#anticoFloor)', '#7b6a80', `<path d="${tiles}" opacity="0.18"/>`)
  )
}

// A slab of pale stone for a sentence, over the singer, and whose it is.
function tablet(text: readonly string[], by?: string) {
  return (
    cut('M357 22h286l2 76h-290z', '#000', ' opacity="0.35" transform="translate(2 3)"') +
    cut('M357 20h286l2 80h-290z', '#c9bda6') + cut('M357 20h286v3h-286z', '#e2d8c4') + cut('M355.2 96h289.6l0.2 4h-290z', '#a3967e') +
    inscribed(text, by, { font: SERIF, fill: '#2a1a24', size: 25, step: 27, foot: 9, whose: ' font-size="13" font-style="italic"' })
  )
}

// A laurel crown, in a Claude's own cells: leaves rising to the front on each
// side of a golden band.
const LEAF = ['#6f9a3f', '#8fbf55']
const CROWN =
  box(0, -0.25, 8, 0.25, BRONZE) +
  [[-0.2, -0.55], [0.9, -0.85], [2.0, -1.1]]
    .map(([x, y], i) => box(x ?? 0, y ?? 0, 1.2, 0.6, LEAF[i % 2] ?? '') + box(8 - (x ?? 0) - 1.2, y ?? 0, 1.2, 0.6, LEAF[i % 2] ?? ''))
    .join('')

export const ANTICO: Place = {
  defs: DEFS,
  room,
  beams: ['anticoBeamGold', 'anticoBeamAmber'],
  // Painted in gold under the frieze.
  sign: signed(24, '#e9c878', `${CARVED} letter-spacing="4" stroke="#2a1d10" stroke-width="3" paint-order="stroke"`),
  tablet,
  shelf: { fill: '#6e6474', edge: '#a89db0' },
  riser: { fill: '#3a3040', edge: '#6b5a70' },
  isAncient: true,
  hat: CROWN,
  band: ANTICA,
  terminal: ROOM,
}
