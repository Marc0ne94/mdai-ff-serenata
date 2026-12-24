import type { Room } from '../../engine/contract'
import { GOLD } from '../../terminal/canvas'
import { garland } from '../../terminal/shapes'

// The band's own club: a string of lights along the top.
export const ROOM: Room = {
  wall: [0x111122, 0x221133, 0x221144],
  floor: [0x332255, 0x221144, 0x221133],
  edge: 0x664499,
  accent: 0xa78bfa,
  beams: [0xa78bfa, 0xf472b6],
  sign: [0xff8fd8, 0x110011],
  name: [0xffd6f3, 0x110011],
  riser: [0x3a2757, 0x7a55b0],
  room: (c, view) => garland(c, view, 0x3a2a55, [GOLD, 0xff6f91, 0xa78bfa, 0x7dd3fc]),
}
