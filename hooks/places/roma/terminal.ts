import type { Room } from '../../engine/contract'
import { BRONZE } from '../../terminal/canvas'
import { column, flame } from '../../terminal/shapes'
import { along } from '../../terminal/view'
import { ALONG, flamesOf, sillOf } from './where'

// The dining room of a house in Pompeii, in a terminal: red walls over a black dado,
// pilasters of marble, garlands, two lamps, a mosaic along the floor. On the left, as
// far as the singer, the wall is open down to a marble sill, on whatever a song has out
// there: it is painted before the room, which leaves it seen between its pilasters.

const [MARBLE, SHADE, OCHRE] = [0xd8d0c2, 0x958c80, 0xc9973f]
const [IVY, YOUNG, MYRTLE] = [0x336633, 0x77aa55, 0xffeedd]
const WALL = [0x441111, 0x551111, 0x662211]
const DADO = 0x1c0e0c

export const ROOM: Room = {
  wall: WALL,
  floor: [0x554433, 0x443322, 0x221111],
  edge: 0x997755,
  accent: 0xffd27a,
  // Painted in dark red on a coat of white, as the walls of Pompeii were written
  // on; and charcoal on the bare plaster.
  sign: [0x8e1b12, 0xe3d3ae],
  name: [0x8e1b12, 0xe3d3ae],
  tablet: [0x2b2420, 0xe3d8c1],
  riser: [0x4a1c18, BRONZE],
  room: (c, view) => {
    const { now, W, floor, level, light } = view
    const { posts, lamps, open } = ALONG[level]
    const [edge = 0] = along(W, [open])
    const sill = sillOf(view)
    for (let y = 0; y < sill; y++) c.box(edge, y, W, 1, WALL[Math.floor((WALL.length * y) / floor)] ?? 0)
    c.box(0, sill, W, 1, 0x8a6530)
    c.box(0, sill, edge, 1, MARBLE)
    c.box(0, sill + 1, W, floor - sill - 1, DADO)
    // The frieze and, drawn tight under it, the garlands.
    c.box(0, 0, W, 1, 0x331111)
    for (let x = 0; x < W; x++) {
      if (x % 4 < 2) c.dot(x, 0, OCHRE)
      c.dot(x, 1, x % 3 ? 0x5d8a3e : 0x86b05a)
      c.dot(x, floor + 1, x % 2 ? 0x8f877c : 0x2a201c)
    }
    for (const x of along(W, posts)) column(c, x, 2, floor, MARBLE, SHADE)
    for (const [i, x] of along(W, lamps).entries()) {
      const y = flamesOf(view)
      c.line(x, 1, x, y, 0x8a6a2a)
      c.box(x - 2, y + 1, 5, 1, BRONZE)
      flame(c, now, x, y, i * 0.4, light)
    }
  },
  // A wreath of ivy along the brow, with a sprig at each temple and little white flowers.
  hat: (c, x, y, s) => {
    for (let i = 0; i < s.w; i++) c.dot(x + i, y - 1, i % 3 === 1 ? YOUNG : IVY)
    if (s.w > 8) {
      for (const side of [x - 1, x + s.w]) c.box(side, y - 1, 1, s.eyeY + 1, IVY)
      for (let i = 1; i < s.w - 1; i += 3) c.box(x + i, y - 2, 2, 1, i % 2 ? IVY : YOUNG)
    }
    for (const at of s.w > 8 ? [0.2, 0.55, 0.85] : [0.25, 0.7]) c.dot(x + Math.floor(at * s.w), y - 1, MYRTLE)
  },
}
