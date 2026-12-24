import type { Cast, Paint, Terminal } from '../../engine/contract'
import { between, ramp } from '../../kit/time'
import type { Label, Picture } from '../../terminal/canvas'
import { BLACK, mix, passing } from '../../terminal/canvas'
import { SKIN, standing } from '../../terminal/claudes'
import { frame, inWindow } from '../../terminal/shapes'
import { inSteps, paced, twinkle, underSign } from '../../terminal/view'
import type { Mark } from './stage'
import { BREATH, daylight, DOZES, FIRST_LIGHT, FLIGHT, glare, memory, outlined, sunrise } from './stage'

// HANA di notte in a terminal: the same night, with the server where there is room for
// it and the office with its light on where there is a window; and at every size the
// same morning, and the singer against the sun.

const [TEAL, AMBER, SCREEN] = [0x33eebb, 0xffcc66, 0x060d16]
const [STEEL, CASE, EMPTY] = [0x4a5a78, 0x262f42, 0x131c2e]
const [SUN, EMBER, SHADE] = [0xffeecc, 0xffbb55, 0x442222]

const CLOCK: Picture = { rows: ['GG.GG', '.RRR.', 'RWKWR', 'RWWKR', 'RWWWR', '.R.R.'], colors: { G: 0xffcf57, R: 0xe8452f, W: 0xfff6e0, K: 0x2a1410 } }

// ---------- the window ----------

// Who works there is seen from the desk up, behind a computer, and where the glass is low
// without the desk; beside the office, where there is room, one that is dark.
const city: Paint<Mark> = (c, view, cast) => {
  const { t, floor, glass } = view
  if (!glass) return
  inWindow(c, view, g => {
    const { width: w, height: h } = g
    const [sky, come, day] = [skyAt(t, cast), opened(t, cast), dayAt(t, cast)]
    g.bands(0, h, [0x0b1030, 0x15153a, 0x221a44])
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) g.tint(x, y, passing((floor - glass.y - y) / floor, sky), come)
    const [x, desk] = [w - 9, Math.max(3, h - 2)]
    const left = Math.max(2, x - 4)
    g.box(left, 1, w, h, mix(0x161c33, 0x445577, day))
    g.box(left + 1, desk - 4, x - left - 2, 5, mix(0x223355, 0x99bbcc, day))
    g.box(x, desk - 4, 9, 4, mix(0xffcc77, 0x99bbcc, day))
    g.dot(x + 1, desk - 4, 0xb8452e)
    g.art(x + 3, desk - 3, ['OOOOO', 'OKOKO', 'OOOOO'], { O: SKIN, K: BLACK })
    g.box(x + 4, desk - 1, 3, 1, 0x2a2f3e)
    g.box(x, desk, 9, 1, 0x6b3f26)
  })
  frame(c, view, 0x2f3d58)
}

// ---------- the server ----------

// Its name, and its memory under it: five bars that rise and sink until they are all
// full, and in the morning are the report, which goes up from left to right.
const server: Paint<Mark> = (c, { t, H, level, at: { piece } }, cast) => {
  const { marks, tempo } = cast
  const tall = level === 'big' ? 12 : 10
  const cells = tall - 6
  const [x, top] = [piece - 6, H - 1 - tall]
  c.box(x, top, 11, tall, STEEL)
  c.box(x + 1, top + 1, 9, tall - 2, CASE)
  c.box(x + 1, top + 1, 9, 2, SCREEN)
  const taken = between(t, memory(cast))
  const isDone = t >= marks.isDone
  for (let i = 0; i < 5; i++) {
    const wave = taken > 0 && taken < 1 ? 0.3 * Math.cos(2 * Math.PI * ((paced(t, 2) - marks.wakes) / (BREATH * tempo.bar) - (i - 2) / 7)) : 0
    const high = Math.round(cells * (isDone ? (i + 2) / 6 : taken + wave))
    for (let j = 0; j < cells; j++) c.dot(x + 1 + 2 * i, top + 3 + cells - j, j < high ? (isDone ? AMBER : TEAL) : EMPTY)
  }
  const isAwake = t >= marks.wakes && t < marks.sleeps + DOZES
  const name: Label = { row: (top + 1) / 2, x: x + 1, text: isAwake ? '  HANA' : '   ZZZ', color: isAwake ? 0x77ffdd : 0x3f8f88, back: SCREEN }
  return [name]
}

// ---------- the morning ----------

// The sky, from the edge of the city up, at first light and by day: the same behind the
// racks and in the window. And how much there is of it, where there was a wall.
const FIRST = [0xffbb88, 0xdd7777, 0x775577, 0x444466, 0x222255, 0x112244]
const DAY = [0xffcc99, 0xffddbb, 0xccdddd, 0x88bbdd, 0x4488cc, 0x225599]
const dayAt = (t: number, cast: Cast<Mark>) => inSteps(6, between(t, daylight(cast)))
const skyAt = (t: number, cast: Cast<Mark>) => FIRST.map((color, i) => mix(color, DAY[i] ?? color, dayAt(t, cast)))
const opened = (t: number, { heart: { from } }: Cast<Mark>) => inSteps(4, ramp(t, from, FIRST_LIGHT))

// The roofs of the city, low, a pixel or a few.
const ROOFS = [1, 1, 2, 2, 1, 3, 3, 2, 1, 1, 2, 2, 4, 2, 1, 1, 3, 3, 3, 1, 2, 2, 1]
// What comes up slows down as it gets there.
const slowing = (k: number) => 1 - (1 - k) ** 3

// As far as `share` of the stage on each side of the singer. The sun stops just under
// where the sign was, half of it over the edge, in a sky that is warmer around it; and
// where his head is as high as that, it is so wide that it is seen on both sides of him.
const morning = (share: number): Paint<Mark> => (c, view, cast) => {
  const { t, W, H, floor, level, at: { singer } } = view
  const come = opened(t, cast)
  if (!come) return
  const [left, right] = [Math.max(0, Math.round(singer - share * W)), Math.min(W, Math.round(singer + share * W))]
  const [sky, up] = [skyAt(t, cast), between(t, sunrise(cast))]
  const { front, foot } = standing(H, level)
  const stops = Math.max(1, underSign(view))
  const isHidden = foot - front.legs - front.body < stops + 2
  const r = isHidden ? 1.5 * front.w : floor - stops
  for (let y = 1; y < floor; y++) {
    const color = passing((floor - y) / floor, sky)
    for (let x = left; x < right; x++) {
      c.tint(x, y, color, come)
      const far = Math.hypot(x - singer, floor - y) / (1.9 * r)
      if (far < 1) c.tint(x, y, 0xffeebb, inSteps(5, up) * inSteps(6, 1 - far))
    }
  }
  const top = Math.round(floor + 1 - (floor - stops + 1) * slowing(up))
  const color = mix(EMBER, SUN, inSteps(4, between(t, glare(cast))))
  for (let y = top; y < floor; y++) {
    const wide = Math.round(Math.sqrt(Math.max(0, r * r - (top + r - y - 0.5) ** 2)))
    c.box(singer - wide, y, 2 * wide, 1, color)
  }
  for (let x = left; x < right; x++) {
    const roof = ROOFS[(x + W) % ROOFS.length] ?? 1
    for (let y = floor - roof; y <= floor; y++) c.tint(x, y, mix(0x222244, 0x335588, dayAt(t, cast)), come)
  }
}

// Its light on the floor, towards us. On a small stage the racks hardly make way: there
// the morning comes in over them.
const inside: Paint<Mark> = (c, view, cast) => {
  const { t, H, floor, level, at: { singer } } = view
  if (level === 'small') morning(0.24)(c, view, cast)
  const lit = inSteps(6, between(t, sunrise(cast)))
  const wide = { big: 16, middle: 11, small: 8 }[level]
  for (let y = floor; y < H; y++) {
    const half = wide + 3 * (y - floor)
    for (let x = -half; x < half; x++) c.tint(singer + x, y, mix(0xffcc88, 0xffddaa, lit), lit * (Math.abs(x) < half / 2 ? 0.8 : 0.5))
  }
}

// Against the light the singer is a shape, with a bright edge on his head.
const against: Paint<Mark> = (c, { t, H, level, at: { singer } }, cast) => {
  const k = inSteps(4, between(t, outlined(cast)))
  const { front, foot } = standing(H, level)
  const [left, wide, head] = [singer - front.w / 2, front.w, foot - front.legs - front.body]
  for (let y = head; y < foot; y++) for (let x = left - front.arm; x < left + wide + front.arm; x++) if (c.get(x, y) === SKIN) c.tint(x, y, SHADE, 0.35 * k)
  for (let x = left + 1; x < left + wide - 1; x++) c.tint(x, head - 1, SUN, k)
}

// ---------- the data in the air ----------

// Up from the server, over the heads and under the sign, and out before the window. The
// drummer's head is the highest.
const flight: Paint<Mark> = (c, { t, W, H, level, at: { piece, singer, drums } }, { at }) => {
  if (level === 'small') return
  const { back, feet, riser } = standing(H, level)
  const over = Math.max(1, feet - riser - back.legs - back.body - 2)
  const [from, low, high] = level === 'big' ? [H - 14, 6, Math.min(3, over)] : [H - 12, 4, Math.min(2, over)]
  const many = 8
  for (let i = 0; i < many; i++) {
    const u = (t - at.from - (i / many) * FLIGHT.last) / FLIGHT.takes
    if (u < 0 || u > 1) continue
    const x = between(u, [[0, piece - 1], [0.15, piece], [0.5, singer + 6], [0.75, drums + 2], [1, 0.82 * W]])
    const y = between(u, [[0, from], [0.15, low + 1], [0.5, low], [0.6, high], [0.9, high + 1], [1, -2]]) + (i % 2 ? 1 : -1)
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) c.tint(x + dx, y + dy, 0xaadd33, 0.35)
    c.dot(x, y, mix(0xaacc55, 0xffffcc, twinkle(t, i, 0.4)))
  }
}

export const TERMINAL: Terminal<'flight', Mark> = {
  thing: CLOCK,
  beyond: morning(1),
  window: city,
  piece: server,
  heart: { back: inside, front: against },
  events: { flight: { middle: flight } },
}
