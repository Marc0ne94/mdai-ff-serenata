import type { Cast, Paint, Terminal } from '../../engine/contract'
import { between, ramp, toward } from '../../kit/time'
import type { Canvas, Label, Picture } from '../../terminal/canvas'
import { BLACK, BRASS, colorAt, GOLD, hex, mirrored, mix } from '../../terminal/canvas'
import { claude, mouthAt, SKIN, SMALL } from '../../terminal/claudes'
import { frame, inWindow } from '../../terminal/shapes'
import type { Level, View } from '../../terminal/view'
import { inSteps } from '../../terminal/view'
import type { Mark } from './stage'
import { CELLS, DARKER, HARD, heats, hides, LAGS, lightsUp, NIGHT, opens, paceOf, reddens, rises, roomComes, shines, shuts, shutsAt, STEPS, turned, wayOf, work } from './stage'

// The desk in a terminal: on its screen there is a small picture of him at his desk,
// and the view falls into it and comes out on the same stage. Where there is no room for
// a desk the screen stands on the floor. On the left wall, but not on a small stage, there
// are the fan, the trail of windows, and the other one in the last of them.

const [CASE, EDGE, PALE, INSIDE] = [0x2a2e3a, 0x4a5163, 0xdfe4f0, 0x0b1020]
const [PLANK, SHADE] = [0xa9683f, 0x6b3f28]

const MOUSE: Picture = { rows: ['..CCC', '..C.P', 'LLWLL', 'LLWLL', 'LLLLL', '.LLL.'], colors: { C: 0x98a1b6, L: 0xeef0f6, W: 0x3f8ff0, P: GOLD } }

// The colour of the heat, at a second.
const heatOf = (t: number, cast: Cast<Mark>) => colorAt(t, heats(cast).flat())
// Whether the view is falling: the stage has no letters then, as they would not grow.
const isFalling = (t: number, { heart }: Cast<Mark>) => t >= heart.from && t < heart.settled

// ---------- the window ----------

const hearts: Paint<Mark> = (c, view, cast) => {
  if (!view.glass) return
  const { t, glass: { x, w } } = view
  const [cells, color] = [between(t, work(cast)), heatOf(t, cast)]
  inWindow(c, view, g => {
    g.box(0, 0, w, g.height, INSIDE)
    for (let i = 0; 2 * i < w; i++) {
      const tall = Math.round(((g.height - 1) * Math.max(0, cells - (LAGS[i] ?? 0))) / CELLS)
      g.box(2 * i, g.height - tall, 1, tall, color)
    }
  })
  frame(c, view, CASE, EDGE)
  if (isFalling(t, cast)) return
  const full: Label[] = cells > CELLS && t < cast.tempo.outroAt ? [{ row: 0, x: x + w - 4, text: '100%', color: hex(HARD), back: INSIDE }] : []
  return [{ row: 0, x, text: 'CPU'.padEnd(w), color: 0x7fd4ff, back: INSIDE }, ...full]
}

// ---------- the desk ----------

// What is on the screen, in as many pixels as it has: a brighter wall, he, and his desk
// with a screen on it, and in that somebody of his colour. He opens his mouth (M) when
// the singer does, where there is room for one, and smiles (M and N) when he does.
const PICTURES: Record<Level, readonly string[]> = {
  big: ['WWWWWPGSGP', 'WDDDDOKOKO', 'WDWODNOOON', 'WDDDDONMNO', 'TTTTTOOOOO', 'FTFTFOFOFO'],
  middle: ['WWWPGSGP', 'DDDOKOKO', 'DODNOOON', 'TTTONMNO', 'TFTOFOFO'],
  small: ['WWWPSP', 'DDDKOK', 'DODNNN', 'TTTOFO'],
}
const LIPS = 0x6e3a26
const INK = { W: 0x5a4a9c, F: 0x3c2f6e, D: 0x1c2030, T: PLANK, O: 0xd9805e, K: BLACK, G: 0x4f9a4a, P: 0xff6f91, S: 0xfff3f6 }

// The glass of the screen, beside the singer: no nearer, or his hand would be over it. On
// a small stage it is over that hand, and so low that the bassist's eyes are above it: on
// the lowest the glass is down to the edge, and the foot of its frame out of sight.
const PLACES = { big: [23, 12], middle: [18, 11], small: [13, 5] } as const
function displayOf({ H, level, at: { bassist, singer } }: View) {
  const picture = PICTURES[level]
  const [left, up] = PLACES[level]
  const x = level === 'small' ? Math.min(singer - 11, Math.max(singer - left, bassist + 4)) : singer - left
  return { x, y: Math.max(4, H - up), w: picture[0]?.length ?? 0, h: picture.length, picture }
}

// It lights up on a blue night, that goes up and leaves the picture.
function screen(c: Canvas, view: View, cast: Cast<Mark>) {
  const { t, song } = view
  const { x, y, w, h, picture } = displayOf(view)
  c.box(x - 1, y - 1, w + 2, h + 2, EDGE)
  c.box(x, y, w, h, 0x0a0b12)
  const mouth = t >= view.smiles ? { M: LIPS, N: LIPS } : { M: mouthAt(song, t) ? BLACK : INK.O, N: INK.O }
  if (t >= cast.marks.roomShows) c.art(x, y, picture, { ...INK, ...mouth })
  const night = Math.round(h * (1 - between(t, rises(cast))))
  const lit = ramp(t, ...lightsUp(cast))
  for (let i = 0; i < w * night; i++) c.tint(x + (i % w), y + Math.floor(i / w), mix(0x122a6a, 0x5a9be6, Math.floor(i / w) / (h - 1)), lit)
}

// A screen shines by itself, so it is painted over the lights of the place: the one on
// the wall, and the one beside the singer too, where there is no room for its desk.
const screens: Paint<Mark> = (c, view, cast) => {
  if (!view.hasPiece && view.level !== 'small') screen(c, view, cast)
  return hearts(c, view, cast)
}

const desk: Paint<Mark> = (c, view, cast) => {
  const { t } = view
  const { marks } = cast
  const { x, y, w, h } = displayOf(view)
  const top = y + h + 2
  screen(c, view, cast)
  c.box(x + w / 2 - 1, top - 1, 2, 1, CASE)
  if (t < marks.mouseIsTaken) c.box(x + w - 1, top - 1, 2, 1, PALE)
  c.box(x - 4, top, w + 6, 1, PLANK)
  for (const leg of [x - 3, x + w]) c.box(leg, top + 1, 1, 2, SHADE)
  // Under it the computer; at its end the lamp.
  c.box(x + w - 5, top + 1, 4, 2, CASE)
  c.box(x + w - 4, top + 1, 2, 2, heatOf(t, cast))
  c.box(x - 3, top - 4, 1, 4, 0xc7ccd8)
  c.box(x - 4, top - 6, 2, 1, BRASS)
  c.box(x - 4, top - 5, 3, 1, BRASS)
  if (t >= marks.lampLights) c.box(x - 3, top - 4, 2, 1, 0xfff3c4)
}

// The night in the room, but not in the window, that is painted over it; and the light
// of the screen on the wall behind it, and as far as five pixels under its glass.
const night: Paint<Mark> = (c, { W, H }) => {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) c.tint(x, y, hex(NIGHT), DARKER)
}
const halo: Paint<Mark> = (c, view, cast) => {
  const k = inSteps(8, shines(cast).reduce((from, [at, to, took]) => toward(from, to, ramp(view.t, at, took)), 0))
  const { x, y, w, h } = displayOf(view)
  for (let j = y - 6; j < y + h + 5; j++) {
    for (let i = x - 8; i < x + w + 8; i++) {
      const far = Math.hypot((i + 0.5 - x - w / 2) / (w / 2 + 8), (j + 0.5 - y - h / 2) / (h / 2 + 6))
      if (far < 1) c.tint(i, j, 0x6db4ff, k * (far < 0.75 ? 0.34 : 0.17))
    }
  }
}

// ---------- the fall ----------

// Around the stage: the folds of its drapes, and the dark before it.
const [FOLDS, DARK] = [[0x4a0a18, 0x661122, 0x771428], 0x1a0a16]
// The colour of a square of the stage, `size` wide: the one there is most of in it, so
// that what is small is sharp; but the black of the eyes counts for three, or no face
// would have any.
function seen(px: Uint32Array, { W, H }: View, x: number, y: number, size: number) {
  const n = Math.max(1, Math.ceil(size))
  const many = new Map<number, number>()
  for (let i = 0; i < n * n; i++) {
    const [cx, cy] = [Math.floor(x + (((i % n) + 0.5) * size) / n), Math.floor(y + ((Math.floor(i / n) + 0.5) * size) / n)]
    const color = cy >= H ? DARK : cx < 0 || cx >= W || cy < 0 ? (FOLDS[Math.abs(cx) % 3] ?? DARK) : (px[cy * W + cx] ?? DARK)
    many.set(color, (many.get(color) ?? 0) + (color === BLACK ? 3 : 1))
  }
  return [...many].reduce((most, one) => (one[1] > most[1] ? one : most))[0]
}

// The stage gets larger, until the frame of the screen is out of sight; and so does
// what is in the glass, at first the picture and soon the stage as it would be there,
// until it is as large as the stage: and then it is the stage.
const fall: Paint<Mark> = (c, view, { at: { from, settled } }) => {
  const { W, H, t, at: { singer } } = view
  const { x, y, w, h } = displayOf(view)
  const px = c.copy()
  // In the glass there is the stage from before the desk to his face, down to its edge.
  // How much smaller it is there; the one point that is in the same place on both; and
  // how many times larger the frame has to be to be out of sight: its foot may already be.
  const small = w / (singer + 8 - (x - 7))
  const [ax, ay] = [(x - small * (x - 7)) / (1 - small), (y + h - small * H) / (1 - small)]
  const near = 1.25 * Math.max(ax / (ax - x), (W - ax) / (x + w - ax), ay / (ay - y), (H - ay) / (y + h - ay) || 1)
  const deep = paceOf(ramp(t, from, settled - from))
  const [outer, inner] = [near ** deep, small ** (1 - deep)]
  for (let i = 0; i < W * H; i++) {
    const [cx, cy] = [i % W, Math.floor(i / W)]
    const [sx, sy] = [ax + (cx + 0.5 - ax) / outer, ay + (cy + 0.5 - ay) / outer]
    const isInside = deep > 0.2 && sx >= x && sx < x + w && sy >= y && sy < y + h
    c.dot(cx, cy, isInside ? seen(px, view, ax + (cx - ax) / inner, ay + (cy - ay) / inner, 1 / inner) : seen(px, view, sx, sy, 0))
  }
}

// ---------- the fan ----------

// The computer's own, its ring green while it sings and red when it screams; on a
// smaller stage it is high up, where the bassist hides less of it.
const fan: Paint<Mark> = (c, view, cast) => {
  const { t, level, H } = view
  if (level === 'small') return
  const [cx, cy, wide] = level === 'big' ? [9, H - 15, 6] : [7, 7, 5]
  const r = wide * between(t, [...opens(cast), ...shuts(cast)])
  const [turns, ring] = [between(t, turned(cast)), colorAt(t, reddens(cast))]
  for (let y = -wide; y <= wide; y++) {
    for (let x = -wide; x <= wide; x++) {
      const far = Math.hypot(x, y)
      if (far > r + 0.3) continue
      const blade = ((((Math.atan2(y, x) / (2 * Math.PI) - turns) * 5 + far * 0.12) % 1) + 1) % 1
      c.dot(cx + x, cy + y, far > r - 0.8 ? ring : far < 1.2 ? 0x76829f : blade < 0.55 ? 0x4c5c84 : 0x0a0d15)
    }
  }
}

// ---------- a hundred windows ----------

// The window that is left: its place, and its pane, under the bar.
const windowOf = ({ level }: View) => (level === 'big' ? { x: 3, y: 4, w: 15, h: 12 } : { x: 0, y: 2, w: 13, h: 11 })
const inPane = (c: Canvas, view: View, paint: (g: Canvas) => void) => {
  const { x, y, w, h } = windowOf(view)
  inWindow(c, { ...view, glass: { x: x + 1, y: y + 2, w: w - 2, h: h - 3 } }, paint)
}

// A trail of copies, half as many as on the stage, of which only the side with the red
// button shows; they shut from the oldest on, and the window fades into a room, in a
// colder light.
const [NAVY, BAR, RED, BLANK] = [0x2c3a5c, 0xeef2fa, 0xe23b44, 0xc4cfe4]
const windows: Paint<Mark> = (c, view, cast) => {
  const { t, level } = view
  if (level === 'small') return
  const { at } = cast
  const { x, y, w, h } = windowOf(view)
  const [long, drop] = level === 'big' ? [26, 5] : [18, 3]
  const last = Math.floor((STEPS / 2) * ramp(t, at.from, at.settled - at.from)) * 2
  for (let i = 0; i <= last; i += 2) {
    if (i < STEPS && t >= shutsAt(cast, i)) continue
    const [right, below] = wayOf(i / STEPS)
    const [left, top] = [x + Math.round(long * right), y + Math.round(drop * below)]
    c.box(left, top, w, h, NAVY)
    c.box(left, top, w - 2, 2, BAR)
    c.box(left + w - 2, top, 1, 2, RED)
    c.box(left + 1, top + 2, w - 2, h - 3, BLANK)
  }
  const cold = ramp(t, ...roomComes(cast))
  if (cold) inPane(c, view, g => g.bands(0, g.height, [0x10143a, 0x1a2052, 0x2b3372].map(color => mix(BLANK, color, cold))))
  if (last < STEPS) return
  c.dot(x + 1, y + 1, SKIN)
  c.box(x + 3, y + 1, 4, 1, 0xa7b2c8)
  c.dot(x + w - 4, y + 1, NAVY)
  return [
    { row: y / 2, x: x + w - 6, text: '-', color: NAVY, back: BAR, isBehind: true },
    { row: y / 2, x: x + w - 2, text: '×', color: 0xffffff, back: RED, isBehind: true },
  ]
}

// ---------- the other me ----------

// Whoever is in there comes up from behind a desk, and goes down again; he sways in
// time while he plays. All of it is painted from the top left of his head: on his other
// side there is room for a hand, over the bassist who stands before the window.
const HIM = 0xb57783
const overThere = (paint: (g: Canvas, x: number, y: number, view: View, cast: Cast<Mark>) => void): Paint<Mark> => (c, view, cast) => {
  if (view.level === 'small') return
  const { t } = view
  const { marks, tempo } = cast
  const under = Math.round(8 * between(t, hides(cast)))
  const side = t >= marks.plays ? Math.floor((t - marks.plays) / (2 * tempo.beat)) % 2 : 0
  inPane(c, view, g => {
    paint(g, g.width - 11 + side, g.height - 7 + under, view, cast)
    g.box(0, g.height - 1, g.width, 1, 0x5a62a8)
  })
}

// He has the singer's own face, in a colder light. He puts up a hand, and smiles.
const otherMe = overThere((g, x, y, { t }, { marks }) => {
  const [isWaving, isPlaying] = [t >= marks.greets && t < marks.plays, t >= marks.plays]
  claude(g, SMALL, x + 4, y + 8, HIM, { lift: 0, arms: [0, isWaving ? null : 0], gaze: 'you', isSmiling: isWaving, mouth: isPlaying ? 0.3 : 0 }, (hat, left, top) =>
    hat.art(left, top - 1, ['VLLSLLLV'], { V: 0xa78bff, L: 0x3f8f8f, S: 0xeaf0ff }),
  )
  if (!isWaving) return
  // Clear of his head; and it goes from side to side.
  g.box(x + 8, y + 4, 2, 1, HIM)
  g.box(x + 9, y + 1, 2, 3, HIM)
  g.box(x + 9 - (Math.floor((t - marks.greets) * 4) % 2), y - 1, 2, 2, HIM)
})

// In the verse that nobody sings he plays along with the bassist on a small guitar, the
// other way round, as in a mirror; but where the bassist's head would hide it, just as
// the bassist does.
const GUITAR = ['SS..........', '............', '..NN........', '....NNGG.GG.', '......GNGGG.']
const littleGuitar = overThere((g, x, y, { t, level }, { marks, tempo }) => {
  const isWide = level === 'big'
  const rows = isWide ? GUITAR : mirrored(GUITAR)
  g.art(isWide ? x - 2 : x - 1, y + 1, rows, { S: 0xeaf0ff, N: 0x1a2440, G: 0x2fb3c4 })
  g.box(isWide ? x + 6 : x + 1, y + 4 + (Math.floor((t - marks.plays) / tempo.beat) % 2), 2, 1, HIM)
})

export const TERMINAL: Terminal<'fanScreams' | 'hundredWindows' | 'meOverThere' | 'soloForTwo', Mark> = {
  thing: MOUSE,
  piece: desk,
  setting: {
    back: (c, view, cast) => {
      night(c, view, cast)
      halo(c, view, cast)
    },
    middle: screens,
    front: (c, view, cast) => {
      if (view.level === 'small') screen(c, view, cast)
    },
  },
  heart: { front: fall },
  hidesSign: ({ t }, cast) => isFalling(t, cast),
  events: {
    fanScreams: { back: fan },
    hundredWindows: { back: windows },
    meOverThere: { back: otherMe },
    soloForTwo: { back: littleGuitar },
  },
}
