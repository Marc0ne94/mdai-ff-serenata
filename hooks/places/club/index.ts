import { POP } from '../../bands/pop'
import type { Place, RoomCast } from '../../engine/contract'
import { shining } from '../../engine/lights'
import { GOLD } from '../../kit/colors'
import { floor, garland, named, neonSign, wall } from '../../kit/room'
import { downward } from '../../kit/svg'
import { aside, FLOOR, WIDTH } from '../../kit/where'
import { ROOM } from './terminal'

// The band's own club, for the album La band: a small violet room, a string of
// lights along the top of the wall, purple and pink light. Everything in it is
// still, and steps back for the song.

const DEFS = `<defs>
${downward('clubWall', [[0, '#120b22'], [1, '#241539']])}
${downward('clubFloor', [[0, '#2d1b44'], [1, '#170e25']])}
${downward('clubPurple', [[0, '#a78bfa', 0.55], [1, '#a78bfa', 0]])}
${downward('clubPink', [[0, '#f472b6', 0.55], [1, '#f472b6', 0]])}
</defs>`

// The string of lights: the only lamps of the room, which a song may turn down.
const LIGHTS = garland('#3a2a55', [GOLD, '#ff6f91', '#a78bfa', '#7dd3fc'])

function room({ window }: RoomCast) {
  let panels = ''
  for (let x = 0; x < WIDTH; x += 48) panels += `M${x} 0h1v${FLOOR}h-1z`
  return (
    `${wall('url(#clubWall)')}<path d="${panels}" opacity="0.18"/>${aside(window)}${LIGHTS.wire}${shining(LIGHTS.bulbs)}` +
    `${named('#ffd6f3')}${floor('url(#clubFloor)', '#4c3270')}`
  )
}

export const CLUB: Place = {
  defs: DEFS,
  room,
  beams: ['clubPurple', 'clubPink'],
  sign: neonSign('#ffe3f6', '#ff4fc3'),
  shelf: { fill: '#4c3270', edge: '#8a63c0' },
  riser: { fill: '#2e1f45', edge: '#5b3d86' },
  band: POP,
  terminal: ROOM,
}
