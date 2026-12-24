import type { Room } from '../../engine/contract'
import { random } from '../../kit/random'
import { ramp } from '../../kit/time'
import type { Canvas } from '../../terminal/canvas'
import { GOLD, mix } from '../../terminal/canvas'
import { along, twinkle } from '../../terminal/view'
import { ROLLING } from './where'

// A server room at night, in a terminal: rows of servers under the cables that feed them;
// the two on the sides of the singer roll apart when a show has the place open.

// A rack of servers, its lights steady but for a few that come and go, `light` of them.
function rack(c: Canvas, t: number, x: number, top: number, floor: number, r: () => number, light: number) {
  c.box(x - 5, top, 11, floor - top, 0x2a3850)
  c.box(x - 4, top + 1, 9, floor - top - 1, 0x0f1726)
  for (let y = top + 2; y < floor; y += 2) {
    c.box(x - 3, y, 4, 1, 0x26334b)
    for (const i of [1, 3]) {
      const color = r() < 0.65 ? 0x2ee6c0 : r() < 0.5 ? GOLD : 0x4f8dff
      const seed = 9 * r()
      c.dot(x + i, y, mix(0x0f1726, color, light * (seed < 1.6 ? twinkle(t, seed, 2) : 0.75)))
    }
  }
}

export const ROOM: Room = {
  wall: [0x111122, 0x112233, 0x112244],
  floor: [0x223344, 0x112233],
  edge: 0x229988,
  accent: 0x2ee6c0,
  beams: [0x2ee6c0, 0x4f8dff],
  sign: [0x5ff0d0, 0x061414],
  name: [0x5ff0d0, 0x061414],
  tablet: [0x9ff5e0, 0x070c16],
  riser: [0x2c3850, 0x5a6c90],
  room: (c, { t, now, W, floor, level, light, asked: { opens } }) => {
    const r = random(7)
    const aside = opens === undefined ? 0 : ramp(t, opens, ROLLING)
    c.box(0, 0, W, 1, 0x1f2b42)
    along(W, [level === 'big' ? 0.155 : 0.03, 0.3 - 0.06 * aside, 0.6 + 0.09 * aside, 0.79, 0.95]).forEach(x => {
      c.line(x - 2, 0, x - 2, 2, 0x2ee6c0, 0.6)
      c.line(x + 2, 0, x + 2, 2, 0x4f8dff, 0.6)
      rack(c, now, x, 3, floor, r, light)
    })
  },
  // An operator's headset.
  hat: (c, x, y, s) => {
    c.box(x + 1, y - 1, s.w - 2, 1, 0x6a7690)
    for (const side of [x - 1, x + s.w]) c.box(side, y + s.eyeY - 1, 1, s.eyeH + 1, 0x2ee6c0)
  },
}
