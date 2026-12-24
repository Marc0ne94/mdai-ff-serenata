import type { Room } from '../../engine/contract'
import type { Canvas } from '../../terminal/canvas'
import { CYAN, GREEN, MAGENTA, mix } from '../../terminal/canvas'
import type { View } from '../../terminal/view'

// A warehouse at night, in a terminal: the truss and its lamps, a strip of light on the
// beat, the floor's neon lines, and the crowd before everybody.

const NEONS = [GREEN, MAGENTA, CYAN]

// The crowd of the rave at both edges, Claudes too, seen from behind: arms up, the
// stage's light along the top of them, a glow stick each; in the refrains they jump
// by turns.
const FAN = ['L........L', 'X.LLLLLL.X', 'XXXXXXXXXX', '..XXXXXX..', '..XXXXXX..', '..XXXXXX..', '..X.XX.X..']
function crowd(c: Canvas, { W, H, level, isDrop, moves, isStill }: View) {
  if (level === 'small') return
  const many = level === 'big' ? 2 : 1
  for (let i = 0; i < 2 * many; i++) {
    const isLeft = i < many
    const x = isLeft ? 11 * i : W - 10 - 11 * (i - many)
    const y = H - 6 + (i % 2) - (isDrop && !isStill.bodies && (moves + i) % 2 ? 2 : 0)
    c.art(x, y, FAN, { X: 0x6a3a3a, L: 0xd08060 })
    c.box(isLeft ? x + 9 : x, y - 3, 1, 3, NEONS[i % 3] ?? GREEN)
  }
}

export const ROOM: Room = {
  wall: [0x000011, 0x110011, 0x110022],
  floor: [0x220033, 0x110022, 0x000011],
  edge: 0xaa2288,
  accent: GREEN,
  beams: [GREEN, MAGENTA],
  sign: [0xff7de6, 0x0a0014],
  name: [0xc7b3ff, 0x0a0014],
  riser: [0x1c1828, GREEN],
  room: (c, { t, W, H, floor, beats, drumsAt, drumsEnd, light }) => {
    const isOn = t >= drumsAt && t < drumsEnd
    for (let x = 0; x < W; x++) {
      c.dot(x, 0, 0x34323f)
      if (x % 4 < 2) c.dot(x, 1, 0x26242f)
      // The lamps light one after the other, a step to the beat; so do the lights low on the wall.
      if (x % 8 < 2) c.dot(x, 2, mix(0x1a1824, NEONS[Math.floor(x / 8) % 3] ?? 0, light * (isOn && Math.floor(x / 8) % 4 === Math.floor(beats) % 4 ? 1 : 0.25)))
      if (x % 3 === 1) c.dot(x, floor - 1, mix(0x180c2a, NEONS[Math.floor(x / 3) % 3] ?? 0, light * (isOn && Math.floor(x / 3) % 8 === Math.floor(beats) % 8 ? 1 : 0.22)))
    }
    for (let y = floor + 2; y < H; y += 2) c.box(0, y, W, 1, 0x440055)
  },
  front: crowd,
  // Dark glasses, a glint on each lens.
  hat: (c, x, y, s) => {
    const lens = Math.round(s.w * 0.38)
    const tall = s.eyeH + (s.w > 8 ? 1 : 0)
    // No eye over them, wherever it looks.
    c.box(x, y + s.eyeY - 1, s.w, 1, c.get(x, y + s.eyeY - 1))
    c.box(x, y + s.eyeY, s.w, 1, 0x0b0a12)
    for (const [i, left] of [0, s.w - lens].entries()) {
      c.box(x + left, y + s.eyeY, lens, tall, 0x0b0a12)
      c.box(x + left + 1 - (i && s.w <= 8 ? 1 : 0), y + s.eyeY, s.w > 8 ? 2 : 1, 1, 0x9ffcff)
    }
  },
}
