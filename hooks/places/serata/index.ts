import { POP } from '../../bands/pop'
import type { Place, RoomCast } from '../../engine/contract'
import { shining } from '../../engine/lights'
import { BRASS, CENTERED, CODE, GOLD } from '../../kit/colors'
import { floor, garland, NAME, neonSign, wall } from '../../kit/room'
import { across, box, downward, written } from '../../kit/svg'
import { aside, WIDTH } from '../../kit/where'
import { ROOM } from './terminal'

// An evening of its own, for the album MDO: a small theatre in red velvet, the wall
// an old damask the colour of wine, a string of warm lights under the valance, a
// drape tied at each side. Everything hangs still, and the Claudes wear crowns of
// little flowers. Its floor and its wall are left free: each of its songs furnishes
// them its own way.

const DEFS = `<defs>
${downward('serataWall', [[0, '#1f0a17'], [1, '#3a1428']])}
${downward('serataFloor', [[0, '#3a1630'], [1, '#1c0a18']])}
${downward('serataBeamRose', [[0, '#ff7aa2', 0.5], [1, '#ff7aa2', 0]])}
${downward('serataBeamGold', [[0, '#ffc06a', 0.5], [1, '#ffc06a', 0]])}
${across('serataVelvet', [[0, '#4d0a18'], [0.5, '#8f152d'], [1, '#bd2745']], ' gradientUnits="userSpaceOnUse" x2="17" spreadMethod="reflect"')}
</defs>`

// The valance along the top, in swags.
const SWAGS = `H120${'q90 20 180 0'.repeat(5)}H${WIDTH}`
const VALANCE = `<path d="M0 0V4${SWAGS}V0Z" fill="url(#serataVelvet)"/><path d="M0 4${SWAGS}" fill="none" stroke="${BRASS}" stroke-width="1.4"/>`

// The string of lights along its edge, gold and rose by turns.
const LIGHTS = garland('#4a1a34', ['#ffd38a', '#ff9ab8'])

function room({ window }: RoomCast) {
  // Dots in rows on the wall: dashes as long as nothing.
  const rows = [30, 54, 78, 102, 126].map((y, i) => `M${i % 2 ? 36 : 12} ${y}H${WIDTH}`).join('')
  const damask = `<path d="${rows}" stroke="#5a2340" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="0 48" opacity="0.6"/>`
  return (
    `${wall('url(#serataWall)')}${damask}${VALANCE}${aside(window)}${LIGHTS.wire}${shining(LIGHTS.bulbs)}` +
    // The name is a little larger here, over the drape at its side.
    written(NAME, 70, 19, 12.5, '#ffd6e4', `${CODE}${CENTERED} letter-spacing="1" filter="url(#neon)"`) +
    floor('url(#serataFloor)', '#7a2a4a')
  )
}

// A drape at each side, before everybody, tied with a cord of brass; narrow at its
// top, clear of the window.
function drapes() {
  const folds = (from: number, color: string, width: number) =>
    `<path d="${[0, 1, 2, 3].map(k => `M${from + k * 5} 0L${from + k * 4 - 1} 112Q${from + k * 7} 160 ${from * 3 + k * 14 - 2} 222`).join('')}" fill="none" stroke="${color}" stroke-width="${width}"/>`
  return (
    `<g id="serataDrape"><path d="M-60 -20H22L17 112Q25 170 61 222H-60Z" fill="#7d1128"/>${folds(2, '#4d0a18', 2.4)}${folds(5, '#b92743', 2.6)}` +
    `<path d="M-60 220H60" stroke="${BRASS}" stroke-width="4"/><path d="M-6 112H16L19 128H13Z" fill="${BRASS}" stroke="${BRASS}" stroke-width="4" stroke-linejoin="round"/></g>` +
    `<use href="#serataDrape" transform="translate(${WIDTH} 0) scale(-1 1)"/>`
  )
}

// A crown of little flowers, in a Claude's own cells: a green band, three
// blossoms on it, rose, white and rose, each with a golden heart.
const CROWN =
  box(0, -0.25, 8, 0.25, '#4f9a4a') +
  [0.4, 3.4, 6.4]
    .map((x, i) => box(x, -1.15, 1.2, 1, i === 1 ? '#fff3f6' : '#ff6f91') + box(x + 0.4, -0.8, 0.4, 0.35, GOLD))
    .join('')

export const SERATA: Place = {
  defs: DEFS,
  room,
  beams: ['serataBeamRose', 'serataBeamGold'],
  sign: neonSign('#ffe6ee', '#ff4f86'),
  hat: CROWN,
  band: POP,
  // The riser in the wine of the walls; the shelf in the drapes' velvet, edged in
  // their brass.
  riser: { fill: '#3a1426', edge: '#7a2a4a' },
  shelf: { fill: '#7d1128', edge: BRASS },
  front: drapes,
  terminal: ROOM,
}
