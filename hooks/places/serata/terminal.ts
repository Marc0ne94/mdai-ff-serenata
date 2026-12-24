import type { Room } from '../../engine/contract'
import { BRASS, VELVET } from '../../terminal/canvas'
import { garland } from '../../terminal/shapes'

// The small theatre: a damask wall, warm lights, a drape tied at each side.
export const ROOM: Room = {
  wall: [0x220011, 0x221122, 0x331122, 0x441133],
  floor: [0x551144, 0x441133, 0x220022],
  edge: 0x883355,
  accent: 0xff7aa2,
  beams: [0xff7aa2, 0xffc06a],
  sign: [0xff86ae, 0x1a0010],
  name: [0xffd6e4, 0x1a0010],
  riser: [0x451831, 0x8f3459],
  room: (c, view) => {
    const { W, floor } = view
    for (let y = 7; y < floor; y += 5) for (let x = (y % 2) * 5 + 2; x < W; x += 10) c.tint(x, y, 0x8a3560, 0.4)
    garland(c, view, 0x4a1a34, [0xffd38a, 0xff9ab8])
  },
  front: (c, { W, H, level }) => {
    if (level === 'small') return
    // Narrow where the cord holds it, wider at its foot.
    const tie = Math.round(0.55 * H)
    for (let y = 2; y < H; y++) {
      const wide = y < tie ? 2 : y === tie ? 1 : Math.min(5, 1 + Math.round((y - tie) / 2))
      for (let i = 0; i < wide; i++) for (const x of [i, W - 1 - i]) c.dot(x, y, y === tie ? BRASS : VELVET[i % 3] ?? 0)
    }
  },
  // A crown of little flowers.
  hat: (c, x, y, s) => {
    c.box(x, y - 1, s.w, 1, 0x4f9a4a)
    const wide = s.w > 8 ? 2 : 1
    ;[0, (s.w - wide) / 2, s.w - wide].forEach((i, k) => c.box(x + i, y - wide, wide, wide, k === 1 ? 0xfff3f6 : 0xff6f91))
  },
}
