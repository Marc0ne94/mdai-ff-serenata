import type { Room } from '../../engine/contract'
import { BRONZE } from '../../terminal/canvas'
import { column, flame } from '../../terminal/shapes'
import type { View } from '../../terminal/view'
import { along } from '../../terminal/view'

// A temple at night, in a terminal: the meander, the columns, the torches.

// Where the columns and the torches are along the wall, clear of the singer and of
// the sign.
const columnsOf = ({ W, level }: View) => along(W, level === 'big' ? [0.135, 0.615, 0.97] : [0.035, 0.28, 0.615, 0.97])
const torchesOf = ({ W, level }: View) => along(W, level === 'big' ? [0.315, 0.815] : [0.1, 0.79])
// The leaves of a crown.
const LEAVES = [0x6f9a3f, 0x8fbf55]

export const ROOM: Room = {
  wall: [0x111122, 0x221122, 0x222233, 0x332233],
  floor: [0x443344, 0x332233, 0x221122],
  edge: 0x776688,
  accent: 0xffd27a,
  beams: [0xffd27a, 0xff9a3c],
  // Painted in gold under the frieze; cut into the stone; and a slab of pale stone.
  sign: [0xe9c878, 0x1c1422],
  name: [0x9a8f9e, 0x1c1422],
  tablet: [0x2a1a24, 0xc9bda6],
  riser: [0x3a3040, 0x7b6a80],
  room: (c, view) => {
    const { now, W, floor, light } = view
    for (let x = 0; x < W; x++) {
      if (x % 4 !== 3) c.dot(x, 0, 0x8a6a30)
      if (x % 4 === 0 || x % 4 === 2) c.dot(x, 1, 0x8a6a30)
    }
    for (const x of columnsOf(view)) column(c, x, 3, floor, 0x8d8292, 0x5d5462)
    for (const [i, x] of torchesOf(view).entries()) {
      const y = Math.round(floor * 0.4)
      c.box(x - 1, y + 1, 3, 1, 0x8a5a2b)
      c.box(x, y + 2, 1, 3, 0x4a3424)
      flame(c, now, x, y, i * 0.4, light)
    }
  },
  // A laurel crown, open in the middle.
  hat: (c, x, y, s) => {
    for (let i = 0; i < s.w; i++) if (Math.abs(i - (s.w - 1) / 2) > 1) c.dot(x + i, y - 1, LEAVES[i % 2] ?? 0)
    if (s.w > 8) for (const i of [1, 3, s.w - 4, s.w - 2]) c.dot(x + i, y - 2, LEAVES[1] ?? 0)
    c.box(x + s.w / 2 - 1, y - 1, 2, 1, BRONZE)
  },
}
