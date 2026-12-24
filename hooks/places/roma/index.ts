import { ROMANA } from '../../bands/romana'
import type { Place, RoomCast } from '../../engine/contract'
import { shining } from '../../engine/lights'
import { round } from '../../engine/tuned'
import { extra } from '../../kit/claude'
import { CARVED, CENTERED, ORANGE, SERIF } from '../../kit/colors'
import { floor, NAME } from '../../kit/room'
import { across, blocks, cut, downward, drawn, glow, n1, stretched, written } from '../../kit/svg'
import { aside, CENTER, HEIGHT, WIDTH } from '../../kit/where'
import { ROOM } from './terminal'
import { LAMPS, LINTEL, OPENINGS, SILL } from './where'

// The dining room of a house in Pompeii in 79 AD, for the album Roma: walls in
// Pompeian red over a black dado, with two Claudes in togas painted on them, garlands
// of leaves, a stone floor with a black and white mosaic along its edge. Between its
// pilasters of marble the wall is open, down to a sill, on whatever a song has out
// there. One age only: what is written is in paint or in charcoal, and nothing moves
// but the flames of two bronze lamps. The Claudes wear the wreaths of a banquet.

const OCHRE = '#c9973f'
const LAMP_BRONZE = '#b8893a'

// A pilaster: a slab, a capital with a scroll at each side, a fluted shaft, a base.
const PILASTER =
  `<g id="romaPilaster">${blocks('#d8d0c2', [-16, 16, 32, 5])}${blocks('#c5bcae', [-13, 21, 26, 7], [-15, 144, 30, 6])}` +
  `<circle cx="-12" cy="25" r="3.2" fill="#e8e0d2"/><circle cx="12" cy="25" r="3.2" fill="#e8e0d2"/><rect x="-11" y="28" width="22" height="116" fill="url(#romaMarble)"/>` +
  `<path d="M-5 30V142M0.5 30V142M6 30V142" stroke="#8a8176" stroke-width="0.8" opacity="0.6"/></g>`

// A toga over a Claude, in its own cells: the cloth from the left shoulder down, its
// purple border, two folds, and laurel on the head; and who wears it, painted on the
// wall, one arm up and one out.
const TOGA =
  cut('M-0.2 2.2H2.4L8.2 4.6V7H-0.2Z', '#f2ead8') + cut('M2.2 2.2H3.8L8.2 4V5.2Z', '#a02c58') +
  blocks('#cfc4ae', [1.8, 3.8, 0.5, 3.2], [4.6, 5, 0.5, 2]) + blocks('#5f8f3a', [-0.2, -0.5, 8.4, 0.6]) + blocks('#8fbf55', [0.6, -1, 1.4, 0.6], [6, -1, 1.4, 0.6])
const FIGURE = `<g id="romaPainted">${extra({ x: 0, feet: 0, u: 4, front: TOGA, arms: blocks(ORANGE, [-1.6, -1.4, 1.3, 4.6], [-1.6, 2, 1.6, 1.2], [8, 2.4, 2, 1.3]) })}</g>`

const DEFS = `<defs>
${downward('romaWall', [[0, '#3b0f0d'], [1, '#6b1d17']])}
${downward('romaFloor', [[0, '#4a3a33'], [1, '#1e1513']])}
${across('romaMarble', [[0, '#a59c90'], [0.5, '#e8e0d2'], [1, '#958c80']])}
${downward('romaSky', [[0, '#4f8fbf'], [1, '#cfe3e2']])}
${glow('romaLamp', '#ffc06a', 0.55)}
<pattern id="romaTeeth" width="10" height="10" patternUnits="userSpaceOnUse"><rect y="3" width="6" height="6" fill="${OCHRE}"/></pattern>
<pattern id="romaMosaic" width="8" height="8" patternUnits="userSpaceOnUse">
<rect width="8" height="8" fill="#e8e0d2"/><rect width="4" height="4" fill="#1a1412"/><rect x="4" y="4" width="4" height="4" fill="#1a1412"/></pattern>
${PILASTER}${FIGURE}
</defs>`

// ---------- the wall ----------

// Where the pilasters stand along the wall, clear of the window; and the garlands, one from
// each of them to the next, drawn tight.
const PILASTERS = [150, 470, 620, 930]
const SWAGS = [[162, 458], [482, 608], [632, 918]] as const

const HOLES = OPENINGS.map(([a, b]) => `M${a} ${LINTEL}V${SILL}H${b}V${LINTEL}Z`).join('')
// The slabs of the floor, which go away from us.
const SLABS = `M0 178H${WIDTH}M0 199H${WIDTH}${Array.from({ length: 19 }, (_, i) => `M${CENTER + (i - 9) * 74} 161L${n1(CENTER + (i - 9) * 116)} ${HEIGHT}`).join('')}`
const GARLANDS = SWAGS.map(([a, b]) => `M${a} 16Q${(a + b) / 2} ${n1(20 + (b - a) / 30)} ${b} 16`).join('')

// An oil lamp of bronze on its chain: a ring to hold it, a spout with a flame that
// breathes, its glow.
const lamp = (x: number, i: number, duration: number) =>
  `<g transform="translate(${x} ${LINTEL})${i % 2 ? '' : ' scale(-1 1)'}"><circle cx="9" cy="36" r="36" fill="url(#romaLamp)"/><path d="M0 0V40" stroke="#8a6a2a" stroke-dasharray="2 1.5"/>` +
  `<path d="M-9 44Q-9 39 -2 39H5L12 42V44Q2 50 -9 44Z" fill="${LAMP_BRONZE}"/><circle cx="-10" cy="41" r="2.6" fill="none" stroke="${LAMP_BRONZE}" stroke-width="1.4"/>` +
  `<g transform="translate(11 42)"><g>${round('scale', '1 1;1.06 0.95;0.96 1.03;1 1', 1.8 + i * 0.4, [[0, duration]], 'place')}` +
  `<path d="M0 0C-4 -3 -2.5 -8 0 -12C2.5 -8 4 -3 0 0Z" fill="#ff8a3c"/><path d="M0 0C-2 -2 -1.2 -5 0 -7.5C1.2 -5 2 -2 0 0Z" fill="#ffe08a"/></g></g></g>`

const FRESCO =
  `<rect x="12" y="78" width="116" height="40" fill="#1c0c0b" stroke="${OCHRE}" stroke-width="1.4"/>` +
  '<g opacity="0.9"><use href="#romaPainted" x="39" y="115"/><use href="#romaPainted" transform="translate(101 115) scale(-1 1)"/>' +
  `<path d="M63 99H77L73 104H71L75 115H72L70 107L68 115H65L69 104H67Z" fill="${OCHRE}"/><path d="M70 98C65 94 68 90 70 85C72 90 75 94 70 98Z" fill="#ff8a3c"/></g>`

function room({ window, beyond, tempo }: RoomCast) {
  return (
    `${cut(HOLES, 'url(#romaSky)')}${beyond}${cut(`M0 0H${WIDTH}V156H0Z${HOLES}`, 'url(#romaWall)')}` +
    `<rect x="${PANEL.x}" y="${PANEL.y}" width="${PANEL.wide}" height="${PANEL.high}" fill="#000" fill-opacity="0.14" stroke="${OCHRE}" stroke-width="1.2" stroke-opacity="0.55"/>` +
    cut(`M0 ${SILL + 2}H${WIDTH}V156H0Z`, '#160b0a', ' opacity="0.85"') + drawn(`M0 ${SILL + 1.6}H${WIDTH}`, OCHRE, 1.2, ' opacity="0.6"') +
    blocks('#d8d0c2', ...OPENINGS.map(([a, b]) => [a, SILL, b - a, 4] as const)) +
    `<rect y="2" width="${WIDTH}" height="10" fill="url(#romaTeeth)" opacity="0.8"/><rect y="13" width="${WIDTH}" height="1.5" fill="${OCHRE}" opacity="0.6"/>${FRESCO}` +
    floor('url(#romaFloor)', '#8a6a4a', drawn(SLABS, '#000', 1, ' opacity="0.3"')) +
    `<rect y="153" width="${WIDTH}" height="8" fill="url(#romaMosaic)" opacity="0.5"/>${PILASTERS.map(x => `<use href="#romaPilaster" x="${x}"/>`).join('')}${aside(window)}` +
    drawn(GARLANDS, '#4f7a34', 3.4) + drawn(GARLANDS, '#86b05a', 1.2, ' stroke-dasharray="3 4"') + blocks('#c8372d', ...SWAGS.flat().map(x => [x - 1.5, LINTEL, 3, 5] as const)) +
    shining(LAMPS.map((x, i) => lamp(x, i, tempo.duration)).join('')) + inPaint(16, 34, 13, NAME)
  )
}

// ---------- what is written ----------

// Letters painted on the plaster in dark red, as the signs of Pompeii were, with a
// pale edge that tells them from the wall, as dark as they are.
const inPaint = (x: number, y: number, size: number, text: string, attrs = '') =>
  written(text, x, y, size, '#8e1b12', `${CARVED} letter-spacing="1" stroke="#ecdcb9" stroke-width="${n1(size * 0.15)}" stroke-linejoin="round" paint-order="stroke"${attrs}`)

// What the show is called, in the painted panel over the singer, a word to a line: there
// is little wall between those two pilasters.
const PANEL = { x: 489, y: 26, wide: 112, high: 68 }
function sign(text: string) {
  const words = text.split(' ')
  const step = 26
  const first = PANEL.y + PANEL.high / 2 + 8 - (step * (words.length - 1)) / 2
  return words.map((word, i) => inPaint(PANEL.x + PANEL.wide / 2, first + step * i, 23, word, CENTERED)).join('')
}

// A piece of wall, broken off, that has kept its red in two corners only. It hangs over
// the singer from pilaster to pilaster, and leaves what is seen in the openings alone.
const PLASTER =
  'M447 27L452 21L473 23L496 20.5L510 22.5L547 20L573 22.5L588 20.5L620 22L630 20.5L634 28L632.5 49L634 72' +
  'L632 88L623 93.5L607 91L572 94L539 91.5L501 94L467 91.5L450 94L446 86L448 65L446 43Z'
const CORNERS =
  'M447 27L452 21L473 23L487 21.4L478 26L467 25L461 29L455 30L453 39L449 45L446 43Z' +
  'M623 93.5L607 91L588 92.7L596 89.5L609 89.5L617 87L625 87L628 77L633.4 70L634 72L632 88Z'
// How long a line on it can be, and about how long one is: some letters are half
// the others, some half as much again.
const LONGEST = 166
const lengthOf = (size: number, words: string) => size * [...words].reduce((sum, letter) => sum + (/[ ij.,;:!'’]/i.test(letter) ? 0.3 : /[mw]/i.test(letter) ? 0.9 : 0.6), 0)

// A sentence on its bare plaster, in charcoal, and whose it is, in the hand of that
// age where there is a font for it. A line too long is drawn closer.
function inCharcoal(text: readonly string[], by?: string) {
  const line = (y: number, size: number, words: string) =>
    `<text x="${CENTER}" y="${n1(y)}" font-size="${size}"${lengthOf(size, words) > LONGEST ? stretched(LONGEST) : ''}>${words}</text>`
  const step = 23
  const first = 64 - (step * (text.length - 1) + (by ? 16 : 0)) / 2
  return (
    cut(PLASTER, '#000', ' transform="translate(2 4)" opacity="0.3"') + cut(PLASTER, '#a8987a', ' transform="translate(0 3)"') + cut(PLASTER, '#e3d8c1') + cut(CORNERS, '#7d2219') +
    drawn('M633 49L622 54L618 50M467 91.5L471 83L468 77M510 22.5L513 28L509 32', '#b7a98c', 1) +
    `<g text-anchor="middle" font-family="Herculanum, ${SERIF}" fill="#2b2420">` +
    `<g stroke="#e3d8c1" stroke-width="0.6" stroke-dasharray="0.5 2.3">${text.map((words, i) => line(first + step * i, 20, words)).join('')}</g>` +
    `${by ? line(first + step * (text.length - 1) + 16, 12, by) : ''}</g>`
  )
}

// ---------- what they wear ----------

// A wreath of ivy, in a Claude's own cells: leaves all along the brow, dark and light, a
// sprig that hangs at each temple, and three little white flowers of myrtle.
const flower = (x: number, y: number) => blocks('#fbf3e4', [x - 0.5, y - 0.17, 1, 0.34], [x - 0.17, y - 0.5, 0.34, 1]) + blocks('#e9b44c', [x - 0.17, y - 0.17, 0.34, 0.34])
const WREATH =
  blocks('#2f5a2c', [-0.3, -0.5, 8.6, 0.6], [-0.7, 0, 0.8, 0.8], [7.9, 0, 0.8, 0.8], [1.2, -1, 0.9, 0.6], [3.9, -1.1, 0.9, 0.7], [6.2, -1, 0.9, 0.6]) +
  blocks('#5f9443', [0.1, -0.85, 0.9, 0.6], [2.5, -0.9, 1, 0.6], [5.1, -0.9, 0.9, 0.6], [7.1, -0.85, 0.8, 0.6], [-0.5, 0.7, 0.6, 0.7], [7.9, 0.7, 0.6, 0.7]) +
  flower(2.2, -0.55) + flower(4.9, -0.75) + flower(7, -0.4)

export const ROMA: Place = {
  defs: DEFS,
  room,
  // No beams: the light of the day comes in by itself, and they would only be seen
  // against the sky.
  sign,
  tablet: inCharcoal,
  // A low table of marble; the drummer's platform in the red of the walls, edged in ochre.
  shelf: { fill: '#a59c90', edge: '#e8e0d2' },
  riser: { fill: '#4a1c18', edge: OCHRE },
  isAncient: true,
  hat: WREATH,
  band: ROMANA,
  terminal: ROOM,
}
