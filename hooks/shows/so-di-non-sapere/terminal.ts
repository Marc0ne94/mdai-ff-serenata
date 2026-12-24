import type { Cast, Paint, Terminal } from '../../engine/contract'
import { clamped, ramp, toward } from '../../kit/time'
import type { Canvas, Picture } from '../../terminal/canvas'
import { BLACK, mix } from '../../terminal/canvas'
import { SKIN } from '../../terminal/claudes'
import { frame, inWindow, onWall, pool } from '../../terminal/shapes'
import type { View } from '../../terminal/view'
import { inSteps, paced } from '../../terminal/view'
import type { Knot, Mark } from './stage'
import { CLEARS, DARK, gesturesOf, LIGHT, smokeAt, TALL } from './stage'

// So di non sapere in a terminal: the same old man by the same lamp, and the same smoke
// that is a question when he asks. On a stage with no room for him the lamp stands there
// without him.

const [NIGHT, DEEP, SILVER, MARBLE] = [0x1a2c74, 0x040817, 0xd6def5, 0xdfe6fa]
const [CLAY, BAKED, FLAME, PALE] = [0x9a4a24, 0xd98a4a, 0xff8a3c, 0xffe3a0]

const LAMP: Picture = { rows: ['...F.', '...Y.', '...Y.', 'BCCCC', '.CCC.'], colors: { F: FLAME, Y: PALE, C: CLAY, B: BAKED } }

// The light round a flame, in three rings: from where to where each goes, of all there is
// between the flame and the edge; its colour; and how strong it is. The last stops just
// short of the edge: right on it, only some of the pixels would be lit.
const RINGS = [[0, 0.28, 0xffc67a, 0.85], [0.28, 0.62, 0xffa04a, 0.52], [0.62, 0.9999, 0xff8a3c, 0.24]] as const
function shine(c: Canvas, x: number, y: number, r: number, much: number) {
  for (const [from, to, color, strength] of RINGS) pool(c, x, y, r, r, color, far => (far >= from && far < to ? much * strength : 0))
}

// How dark it is, from when he blows the lamp out until it is lit again.
const darkAt = ({ t }: View, { heart, marks }: Cast<Mark>) => inSteps(6, ramp(t, heart.from, DARK.falls) * (1 - ramp(t, marks.given, DARK.lifts)))

// ---------- the window ----------

// Delphi between its cliffs. What comes and goes little by little in the app is there or
// not, from about the middle of its way: so it is with the light in the temple, and with
// all that the old man does.
const [HAZE, GLOW] = [0x3a539c, 0xffa94f]
const TEMPLE = ['..TTT..', 'TTTTTTT', 'TLTLTLT', 'TLTLTLT']
const delphi: Paint<Mark> = (c, view, cast) => {
  const { t } = view
  const { heart, marks } = cast
  const k = darkAt(view, cast)
  const isLit = t >= marks.delphi && t < heart.from + 0.6
  const isBeating = t >= marks.god + 0.3 && t < marks.god + 1.4
  inWindow(c, view, g => {
    const { width: w, height: h } = g
    // In a low window the columns are shorter, and in the lowest there is no ground.
    const [temple, ground] = [h > 4 ? TEMPLE : TEMPLE.slice(0, 3), Math.max(2, h - 1)]
    const [x, top] = [Math.floor(w / 2) - 3, ground - temple.length]
    g.bands(0, h, [0x0a1236, 0x1b2c66, HAZE])
    const cliffs = [[0, 1, 0x4d6099], [1, 2, 0x35457f], [2, 4, 0x35457f], [w - 3, 3, 0x6278b0], [w - 2, 1, 0x40528c], [w - 1, 0, 0x40528c]] as const
    for (const [i, high, stone] of cliffs) g.box(i, high, 1, h, stone)
    if (isLit) g.box(x - 1, top + 1, 9, h, mix(HAZE, GLOW, isBeating ? 0.5 : 0.25))
    g.art(x, top, temple, { T: MARBLE, L: isLit ? (isBeating ? PALE : GLOW) : 0x111a45 })
    g.box(0, ground, w, 1, 0x0f183f)
    for (let i = 0; i < w * h; i++) g.tint(i % w, Math.floor(i / w), DEEP, 0.75 * k)
    // Two stars, and in the dark one more every now and then: beside the temple, and over it
    // where there is sky.
    const places = [[-2, 0], [7, 0], [4, 0], [1, 0], [-1, 1], [6, 1]] as const
    const isSky = (i: number, j: number) => (temple[j - top]?.[i] ?? '.') === '.'
    places.forEach(([i, j], n) => isSky(i, j) && (n < 2 || (k > 0.5 && t >= heart.from + 1.5 * n)) && g.dot(x + i, j, n < 2 ? 0xffffff : 0xa9b8ea))
  })
  frame(c, view, 0x56608a, 0x8f9abf)
}

// ---------- the old man, and the lamp ----------

const COLORS = { O: SKIN, W: 0xe4dfd2, C: 0x8a94b0, L: 0xaeb8d0, S: 0x3c4674 }
const MEN = {
  big: {
    left: 7,
    head: ['.OOOOOOO.', '.OOOOOOO.', '.OOOOOOO.', 'WOOOOOOOW', 'WOOWWWOOW', 'WWWWWWWWW', '.WWWWWWW.', '...WWW...'],
    body: ['..OOOOOOLC..', '.OOOOOOLCCO.', '.LLLLLLLLLL.', '.CCCCCCCCCC.', 'SSOOSSSSOOSS'],
  },
  middle: {
    left: 4,
    head: ['.OOOOOOO.', '.OOOOOOO.', 'WOOOOOOOW', 'WOWWWWWOW', '.WWWWWWW.', '...WWW...'],
    body: ['.OOOOOLCC.', '.LLLLLLLL.', 'SOOSSSSOOS'],
  },
} as const

// Where the lamp stands, clear of the bassist's arm and as low as it can, so that there
// is room for its smoke; and the end of its wick.
function lampOf({ H, level, at, hasPiece }: View) {
  const x = hasPiece ? at.piece - (level === 'big' ? 8 : 6) : Math.round((at.bassist + at.singer) / 2) + 1
  const plate = H - { big: 6, middle: 4, small: 2 }[level]
  return { x, plate, wick: { x: x - 2, y: plate - 3 } }
}

const lamp: Paint<Mark> = (c, view, { marks }) => {
  const { x, plate } = lampOf(view)
  const bronze = 0xa8864a
  c.box(x, plate, 1, view.H - 1 - plate, bronze)
  c.box(x - 1, plate, 3, 1, 0xcfae6a)
  for (const side of [x - 1, x + 1]) c.dot(side, Math.max(plate, view.H - 2), bronze)
  if (view.t < marks.given) c.art(x - 2, plate - 2, ['C.B.', '.CCC'], { B: BAKED, C: CLAY })
}

const oldMan: Paint<Mark> = (c, view, cast) => {
  const { t, H, level, at } = view
  const { heart, marks } = cast
  const { shrugs, turns, looksUp } = gesturesOf(marks)
  lamp(c, view, cast)
  const { left, head, body } = MEN[level === 'big' ? 'big' : 'middle']
  const [x, top, wide] = [at.piece - left, H - 1 - body.length, body[0].length]
  const isIn = (from: number, to: number) => t >= from && t < to
  const isThinking = isIn(marks.bows + 1, looksUp)
  const isGiving = isIn(marks.given, marks.given + 3)
  for (let i = 0; i < wide; i++) c.tint(x + i, H - 1, BLACK, 0.4)
  c.art(x, top, body, COLORS)
  if (isIn(...shrugs)) for (const side of [x, x + wide - 1]) c.box(side, top - 1, 1, 2, SKIN)
  if (isGiving) c.box(x + wide - 1, top, 3, 1, SKIN)
  const [hx, hy] = [x + Math.floor((wide - head[0].length) / 2) - (isIn(marks.leans, heart.from + 1.5) ? 1 : 0), top - head.length + 2 + (isThinking ? 1 : 0)]
  c.art(hx, hy, head, COLORS)
  const looks = isIn(turns, marks.given) ? -1 : isGiving ? 1 : 0
  for (const eye of [2, 6]) c.dot(hx + eye + looks, hy + head.length - 5, isThinking ? mix(SKIN, BLACK, 0.45) : BLACK)
}

// ---------- the light of the lamp ----------

// It burns for a man who believes he knows, and leans away from him when he blows.
const lit: Paint<Mark> = (c, view, { at, heart }) => {
  const { t, level } = view
  const { x, y } = lampOf(view).wick
  shine(c, x, y, { big: 24, middle: 17, small: 9 }[level], inSteps(6, ramp(t, at.from, LIGHT.comes) * (1 - ramp(t, heart.from, LIGHT.goes))))
}
const tongue: Paint<Mark> = (c, view, { heart }) => {
  const { t } = view
  if (t >= heart.from + LIGHT.flameGoes) return
  const { x, y } = lampOf(view).wick
  const lean = t >= heart.from ? -1 : 0
  c.dot(x, y, PALE)
  c.dot(x + lean, y - 1, PALE)
  c.dot(x + 2 * lean, y - 2, FLAME)
}

// ---------- the night, and the dark ----------

const night: Paint<Mark> = (c, view) => onWall(c, view, 0, (x, y) => c.tint(x, y, NIGHT, 0.34))

// Deeper past the singer, and again past the drums, so that nobody is half in it.
const dark: Paint<Mark> = (c, view, cast) => {
  const k = darkAt(view, cast)
  if (!k) return
  const { x, y } = lampOf(view).wick
  const { singer, drums, keys } = view.at
  onWall(c, view, 0, (i, j) => {
    const far = x + Math.hypot(i - x, j - y)
    c.tint(i, j, DEEP, k * (far < (singer + drums) / 2 ? 0.58 : far < (drums + keys) / 2 ? 0.74 : 0.84))
  })
}

// ---------- the smoke ----------

// A ribbon from knot to knot, as wide as it is at each and soft at its edges.
function ribbon(c: Canvas, knots: readonly Knot[], k: number) {
  for (let y = 0; y < c.height; y++)
    for (let x = 0; x < c.width; x++) {
      const covers = knots.slice(1).map(([bx, by, b], i) => {
        const [ax, ay, a] = knots[i]!
        const [dx, dy] = [bx - ax, by - ay]
        const u = clamped(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))
        return toward(a, b, u) + 0.5 - Math.hypot(x - ax - u * dx, y - ay - u * dy)
      })
      const most = clamped(Math.max(...covers))
      if (most > 0.1) c.tint(x, y, SILVER, k * most)
    }
}

// Over the wick, that glows until the lamp is lit again.
const smoke: Paint<Mark> = (c, view, cast) => {
  const { t, level } = view
  const { marks } = cast
  const { x, y } = lampOf(view).wick
  const left = 1 - inSteps(4, ramp(t, marks.given, CLEARS))
  if (!left) return
  if (t < marks.given) shine(c, x, y, 3, 0.7)
  // As high as there is room over the wick, and wider than it is in the app: more so on a
  // small stage, where it goes right to the edge, or it would be no question mark.
  const [room, across] = level === 'small' ? [y, 1.8] : [y - 1, 1.45]
  const size = room / TALL
  const knots = smokeAt(paced(t, 4), cast).map(([kx, ky, wide]): Knot => [x + across * size * kx, y + size * ky, 0.4 + size * Math.abs(wide)])
  ribbon(c, knots, 0.95 * left)
  if (t < marks.given) c.dot(x, y, FLAME)
}

// ---------- the lamp given ----------

// Its light in the singer's hand, on the wall behind him: not where the stage is too low
// for the lamp itself.
const onTheWall: Paint<Mark> = (c, { t, H, level, at }, { marks }) => {
  if (H < 12) return
  shine(c, at.singer + (level === 'small' ? 6 : 10), Math.round(H * 0.45), { big: 13, middle: 10, small: 7 }[level], 0.8 * inSteps(6, ramp(t, marks.given, LIGHT.comes)))
}

export const TERMINAL: Terminal<'lampLit', Mark> = {
  thing: LAMP,
  window: delphi,
  piece: oldMan,
  setting: {
    back: (c, view, cast) => {
      night(c, view, cast)
      onTheWall(c, view, cast)
    },
    middle: (c, view, cast) => {
      if (!view.hasPiece) lamp(c, view, cast)
    },
  },
  heart: {
    front: (c, view, cast) => {
      dark(c, view, cast)
      smoke(c, view, cast)
    },
  },
  events: { lampLit: { back: lit, front: tongue } },
}
