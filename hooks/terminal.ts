import { AMBIENCES } from './ambiences'
import { climaxAt } from './chaos'
import { GOLD, ORANGE, random } from './draw'
import { lyricSpans } from './lyrics'
import { SCENERIES } from './sets'
import type { AmbienceId, Line, Part, SceneryId, Song } from './song'
import { ambienceOf, partsOf, sectionsOf } from './song'

// The band in a terminal: the stage in square pixels, two to a cell (a half
// block in two colours), under it the words as they are sung and the song
// itself as a bar. A frame is a pure function of the song, the second and the
// room it has: nothing here keeps time, nothing runs. register.tsx repaints it.

// ---------- how big ----------

type Level = 'big' | 'middle' | 'small'

// The room the show takes, in cells: the stage's rows (none: only the words),
// whether the song's bar and the next line show too, and all its rows.
export type Fit = { columns: number; stage: number; hasBar: boolean; hasNext: boolean; rows: number }

// Each size of the stage: the columns it needs, the fewest rows, the rows it
// grows to before the next line gets one, and the most.
const LEVELS: readonly { level: Level; columns: number; least: number; good: number; most: number }[] = [
  { level: 'big', columns: 104, least: 11, good: 11, most: 13 },
  { level: 'middle', columns: 70, least: 8, good: 8, most: 10 },
  { level: 'small', columns: 50, least: 4, good: 6, most: 7 },
]
const WIDEST = 140

// What fits in `columns` by `maxRows`: the words first, then the biggest stage
// there is room for (if it `hasStage`), the bar, the next line; or nothing.
export function fit(columns: number, maxRows: number, hasStage = true): Fit | null {
  const width = Math.min(WIDEST, Math.floor(columns))
  let room = Math.floor(maxRows) - 1
  if (width < 24 || room < 0) return null
  const take = (rows: number) => {
    const taken = Math.min(rows, room)
    room -= taken
    return taken
  }
  const size = hasStage ? LEVELS.find(l => width >= l.columns && room >= l.least) : undefined
  let stage = size ? take(size.least) : 0
  const hasBar = take(1) > 0
  if (size) stage += take(size.good - size.least)
  const hasNext = take(1) > 0
  if (size) stage += take(size.most - size.good)

  return { columns: width, stage, hasBar, hasNext, rows: 1 + stage + (hasBar ? 1 : 0) + (hasNext ? 1 : 0) }
}

// How many rows pieces this wide take one after the other, wrapped in `columns`.
export function rowsOf(widths: readonly number[], columns: number) {
  let rows = 1
  let used = 0
  for (const width of widths) {
    if (used && used + width > columns) {
      rows++
      used = 0
    }
    used += width
  }
  return rows
}

const levelOf = ({ columns, stage }: Fit) => LEVELS.find(l => columns >= l.columns && stage >= l.least)?.level ?? 'small'

// ---------- pixels ----------

const BLACK = 0x000000
const hexes = new Map<string, number>()
function hex(color: string) {
  let value = hexes.get(color)
  if (value === undefined) {
    const digits = color.slice(1)
    value = parseInt(digits.length === 3 ? [...digits].map(d => d + d).join('') : digits, 16)
    hexes.set(color, value)
  }
  return value
}

// From one colour to another, `k` of the way.
const blend = (a: number, b: number, k: number) => Math.round(a + (b - a) * k)
const mix = (from: number, to: number, k: number) =>
  (blend((from >> 16) & 255, (to >> 16) & 255, k) << 16) | (blend((from >> 8) & 255, (to >> 8) & 255, k) << 8) | blend(from & 255, to & 255, k)

// The nearest colour a Raster shows: Claude Code paints sixteen steps to a
// channel. Taken here, a frame is what is seen, and one that looks like the
// last is the same.
const STEPS = Uint8Array.from({ length: 256 }, (_, value) => 17 * Math.round(value / 17))
const step = (value: number) => STEPS[value & 255] ?? 0
const shown = (color: number) => (step(color >> 16) << 16) | (step(color >> 8) << 8) | step(color)

function canvas(width: number, height: number) {
  const px = new Uint32Array(width * height)
  const get = (x: number, y: number) => px[y * width + x] ?? 0
  const dot = (x: number, y: number, color: number) => {
    const [cx, cy] = [Math.round(x), Math.round(y)]
    if (cx >= 0 && cx < width && cy >= 0 && cy < height) px[cy * width + cx] = color
  }
  // Lets what is under it through: `k` of the colour.
  const tint = (x: number, y: number, color: number, k: number) => {
    const [cx, cy] = [Math.round(x), Math.round(y)]
    if (cx >= 0 && cx < width && cy >= 0 && cy < height) px[cy * width + cx] = mix(get(cx, cy), color, k)
  }
  const box = (x: number, y: number, w: number, h: number, color: number) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, color)
  }
  const line = (x1: number, y1: number, x2: number, y2: number, color: number, k = 1) => {
    const steps = Math.max(1, Math.round(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))))
    for (let i = 0; i <= steps; i++) tint(x1 + ((x2 - x1) * i) / steps, y1 + ((y2 - y1) * i) / steps, color, k)
  }
  const ring = (cx: number, cy: number, r: number, color: number) => {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) {
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) if (Math.abs(Math.hypot(x - cx, y - cy) - r) < 0.5) dot(x, y, color)
    }
  }
  // Rows of letters, each a colour; '.' lets what is behind show.
  const art = (x: number, y: number, rows: readonly string[], colors: Readonly<Record<string, number>>) => {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const color = colors[row[i] ?? '.']
        if (color !== undefined) dot(x + i, y + j, color)
      }
    })
  }
  return { width, height, get, dot, tint, box, line, ring, art }
}
type Canvas = ReturnType<typeof canvas>

// Words written over the pixels, a letter to a cell; `back` is the board they
// are on, spaces included, where they have one.
type Label = { row: number; x: number; text: string; color: number; back?: number }

// ---------- the moment ----------

type Wild = { past: number; left: number }
type Moment = {
  song: Song
  t: number
  level: Level
  W: number
  H: number
  // Where the wall ends and the floor begins.
  floor: number
  // The beats played so far, the running one's fraction included.
  beats: number
  part: Part
  isDrop: boolean
  // The last ten seconds of the last drop, when everything happens at once:
  // how long they have lasted, and how long they still have to.
  wild: Wild | null
  bassAt: number
  drumsAt: number
  bandEnd: number
  end: number
}

function momentOf(song: Song, t: number, size: Fit): Moment {
  const sections = sectionsOf(song)
  const end = sections.at(-1)?.end ?? song.duration
  const section = sections.find(s => t >= s.start && t < s.end)
  const part = section?.part ?? (t < end ? 'intro' : 'outro')
  const climax = climaxAt(song)
  const level = levelOf(size)
  const H = 2 * size.stage
  return {
    song,
    t,
    level,
    W: size.columns,
    H,
    floor: H - (H <= 8 ? 2 : { big: 7, middle: 5, small: 3 }[level]),
    // The song's own beat, also in the songs that play in double time: a
    // frame every tenth of a second would lose the faster one.
    beats: t / song.beat,
    part,
    isDrop: part === 'drop',
    wild: part === 'drop' && t >= climax ? { past: t - climax, left: (section?.end ?? t) - t } : null,
    bassAt: song.bassAt ?? 2 * song.bar,
    drumsAt: song.drumsAt ?? 6 * song.bar,
    bandEnd: end - song.bar,
    end,
  }
}

// From 0 to 1 and back in `period` seconds, softly: light never flashes here.
const swell = (t: number, period: number, from = 0) => 0.5 - 0.5 * Math.cos(2 * Math.PI * (t / period + from))
const ramp = (t: number, from: number, dur: number) => Math.min(1, Math.max(0, (t - from) / dur))

// ---------- the places, an album each ----------

const LEAVES = [0x6f9a3f, 0x8fbf55]
const BRONZE = 0xc9a24a
const GREEN = 0x39ff88
const MAGENTA = 0xff3fd8
const CYAN = 0x3fe0ff
const NEONS = [GREEN, MAGENTA, CYAN]

type Place = {
  // The wall and the floor in bands, from the top down.
  wall: readonly number[]
  floor: readonly number[]
  edge: number
  beams: readonly [number, number]
  sign: number
  heart: number
  riser: readonly [number, number]
  // The curtain's cloth, in its folds and between them.
  curtain: readonly [number, number]
  instruments: 'band' | 'antica' | 'romana'
  // The colours that shoot up as a drop begins; what is shouted in it, and in the chaos.
  sparks: readonly number[]
  shouts: readonly string[]
  cries: readonly string[]
  // What hangs and stands along the wall.
  room: (c: Canvas, m: Moment) => void
  // What a Claude wears: `x`, `y` the top left of its body, `s` its size.
  hat?: (c: Canvas, x: number, y: number, s: Body) => void
}

// A string of lights in swags along the top, each glowing at its own pace.
function garland(c: Canvas, { t, W }: Moment, wire: number, bulbs: readonly number[]) {
  const swag = 20
  for (let x = 0; x < W; x++) {
    const u = (x % swag) / swag
    const y = Math.round(3 * (1 - (2 * u - 1) ** 2))
    c.dot(x, y, wire)
    if (x % 5 === 2) {
      const i = (x - 2) / 5
      c.dot(x, y + 1, mix(wire, bulbs[i % bulbs.length] ?? wire, 0.35 + 0.65 * swell(t, 2 + (i % 4) * 0.5, (i * 0.37) % 1)))
    }
  }
}

// Where things stand along the wall, clear of the singer and of the sign; and
// the columns and the lamps, clear of the heart too, where its picture hangs.
const along = (W: number, places: readonly number[]) => places.map(p => Math.round(p * W))
const columnsOf = ({ W, level }: Moment) => along(W, level === 'big' ? [0.135, 0.615, 0.97] : [0.035, 0.28, 0.615, 0.97])
const lampsOf = ({ W, level }: Moment) => along(W, level === 'big' ? [0.315, 0.815] : [0.1, 0.79])

// A flame that flickers, and the warm air around it.
function flame(c: Canvas, t: number, x: number, y: number, seed: number) {
  const glow = 0.1 + 0.06 * swell(t, 1.7, seed)
  for (let j = -4; j <= 3; j++) for (let i = -5; i <= 5; i++) if (Math.hypot(i, j * 1.2) < 5) c.tint(x + i, y + j, 0xffb35c, glow)
  const lean = Math.floor(t * 5 + seed * 7) % 3
  c.dot(x, y, 0xffd166)
  c.dot(x, y - 1, 0xffd166)
  c.dot(x + (lean === 1 ? 1 : lean === 2 ? -1 : 0), y - 2, 0xff7b39)
}

function column(c: Canvas, x: number, top: number, floor: number, stone: number, shade: number) {
  c.box(x - 3, top, 7, 1, stone)
  for (let y = top + 1; y < floor - 1; y++) for (let i = -2; i <= 2; i++) c.dot(x + i, y, i === -2 || i === 2 ? shade : i === 0 ? mix(stone, shade, 0.4) : stone)
  c.box(x - 3, floor - 1, 7, 1, shade)
}

const PLACES: Record<AmbienceId, Place> = {
  club: {
    wall: [0x111122, 0x221133, 0x221144],
    floor: [0x332255, 0x221144, 0x221133],
    edge: 0x664499,
    beams: [0xa78bfa, 0xf472b6],
    sign: 0xff8fd8,
    heart: 0xe0245e,
    riser: [0x3a2757, 0x7a55b0],
    curtain: [0x440a3a, 0x8c1f66],
    instruments: 'band',
    sparks: [0xffd166, 0xff6f91, 0xa78bfa, 0x7dd3fc],
    shouts: ['BRAVI!', 'BIS!', 'ANCORA!'],
    cries: ['TUTTI IN PISTA!', 'CONGA!'],
    room: (c, m) => garland(c, m, 0x3a2a55, [0xffd166, 0xff6f91, 0xa78bfa, 0x7dd3fc]),
  },
  // Racks of servers, their lights blinking each at its own pace.
  datacenter: {
    wall: [0x111122, 0x112233, 0x112244],
    floor: [0x223344, 0x112233],
    edge: 0x229988,
    beams: [0x2ee6c0, 0x4f8dff],
    sign: 0x5ff0d0,
    heart: 0xe0245e,
    riser: [0x2c3850, 0x5a6c90],
    curtain: [0x0c2a3a, 0x1d6470],
    instruments: 'band',
    sparks: [0x2ee6c0, 0x4f8dff, 0xffd166],
    shouts: ['COMMIT!', 'TUTTO VERDE!', 'SAVEPOINT!'],
    cries: ['AIUTO!', 'GLU GLU!'],
    room: (c, { t, W, floor, level }) => {
      const r = random(7)
      c.box(0, 0, W, 1, 0x1f2b42)
      for (const x of along(W, [level === 'big' ? 0.155 : 0.03, 0.3, 0.6, 0.79, 0.95])) {
        c.line(x - 2, 0, x - 2, 2, 0x2ee6c0, 0.6)
        c.line(x + 2, 0, x + 2, 2, 0x4f8dff, 0.6)
        c.box(x - 5, 3, 11, floor - 3, 0x2a3850)
        c.box(x - 4, 4, 9, floor - 4, 0x0f1726)
        for (let y = 5; y < floor; y += 2) {
          c.box(x - 3, y, 4, 1, 0x26334b)
          for (let i = 0; i < 2; i++) {
            const color = r() < 0.65 ? 0x2ee6c0 : r() < 0.5 ? 0xffd166 : 0x4f8dff
            c.dot(x + 1 + 2 * i, y, mix(0x0f1726, color, 0.2 + 0.8 * swell(t, 0.9 + r() * 1.6, r())))
          }
        }
      }
    },
    // An operator's headset.
    hat: (c, x, y, s) => {
      c.box(x + 1, y - 1, s.w - 2, 1, 0x6a7690)
      for (const side of [x - 1, x + s.w]) c.box(side, y + s.eyeY - 1, 1, s.eyeH + 1, 0x2ee6c0)
    },
  },
  // A temple at night: the meander, the columns, the torches.
  antico: {
    wall: [0x111122, 0x221122, 0x222233, 0x332233],
    floor: [0x443344, 0x332233, 0x221122],
    edge: 0x776688,
    beams: [0xffd27a, 0xff9a3c],
    sign: 0xffdf9a,
    heart: 0xd8693a,
    riser: [0x3a3040, 0x7b6a80],
    curtain: [0x4a2414, 0x96562a],
    instruments: 'antica',
    sparks: [0xffd166, 0xff9a3c, 0xffeec2],
    shouts: ['EVVIVA!', 'ANCORA!', 'BRAVI!'],
    cries: ['FULMINI!', 'UN CAVALLO?!'],
    room: (c, m) => {
      const { t, W, floor } = m
      for (let x = 0; x < W; x++) {
        if (x % 4 !== 3) c.dot(x, 0, 0x8a6a30)
        if (x % 4 === 0 || x % 4 === 2) c.dot(x, 1, 0x8a6a30)
      }
      for (const x of columnsOf(m)) column(c, x, 3, floor, 0x8d8292, 0x5d5462)
      for (const [i, x] of lampsOf(m).entries()) {
        const y = Math.round(floor * 0.4)
        c.box(x - 1, y + 1, 3, 1, 0x8a5a2b)
        c.box(x, y + 2, 1, 3, 0x4a3424)
        flame(c, t, x, y, i * 0.4)
      }
    },
    // A laurel crown, open in the middle.
    hat: (c, x, y, s) => {
      for (let i = 0; i < s.w; i++) if (Math.abs(i - (s.w - 1) / 2) > 1) c.dot(x + i, y - 1, LEAVES[i % 2] ?? 0)
      if (s.w > 8) for (const i of [1, 3, s.w - 4, s.w - 2]) c.dot(x + i, y - 2, LEAVES[1] ?? 0)
      c.box(x + s.w / 2 - 1, y - 1, 2, 1, BRONZE)
    },
  },
  // The Serenata's own evening: warm lights, rose petals drifting down.
  serata: {
    wall: [0x220011, 0x221122, 0x331122, 0x441133],
    floor: [0x551144, 0x441133, 0x220022],
    edge: 0x883355,
    beams: [0xff7aa2, 0xffc06a],
    sign: 0xff86ae,
    heart: 0xff4f86,
    riser: [0x451831, 0x8f3459],
    curtain: [0x5a0a1e, 0xa81c3c],
    instruments: 'band',
    sparks: [0xff4f86, 0xff8fb0, 0xfff3f6],
    shouts: ['♥ ♥ ♥', 'ANCORA!', 'BACIO!'],
    cries: ['CHE SERATA!', '♥ ♥ ♥'],
    room: (c, m) => {
      for (let y = 7; y < m.floor; y += 5) for (let x = (y % 2) * 5 + 2; x < m.W; x += 10) c.tint(x, y, 0x8a3560, 0.4)
      garland(c, m, 0x4a1a34, [0xffd38a, 0xff9ab8])
      const r = random(11)
      for (let i = 0; i < Math.round(m.W / 9); i++) {
        const [x, slow, from, sway] = [r() * m.W, 7 + r() * 5, r(), 1 + r() * 2]
        const y = ((m.t / slow + from) % 1) * (m.H + 2) - 1
        c.dot(x + sway * Math.sin(m.t * 1.3 + from * 6), y, i % 3 ? 0xe0315e : 0xff8fb0)
      }
    },
    // A crown of little flowers.
    hat: (c, x, y, s) => {
      c.box(x, y - 1, s.w, 1, 0x4f9a4a)
      const wide = s.w > 8 ? 2 : 1
      ;[0, (s.w - wide) / 2, s.w - wide].forEach((i, k) => c.box(x + i, y - wide, wide, wide, k === 1 ? 0xfff3f6 : 0xff6f91))
    },
  },
  // A warehouse at night: the truss and its lamps, a strip of light on the
  // beat, the floor's neon lines, lasers in the drops.
  rave: {
    wall: [0x000011, 0x110011, 0x110022],
    floor: [0x220033, 0x110022, 0x000011],
    edge: 0xaa2288,
    beams: [GREEN, MAGENTA],
    sign: 0xff7de6,
    heart: MAGENTA,
    riser: [0x1c1828, GREEN],
    curtain: [0x1a0c30, 0x43206e],
    instruments: 'band',
    sparks: [GREEN, MAGENTA, CYAN],
    shouts: ['POM!', 'SU LE MANI!', 'ANCORA!'],
    cries: ['UN UFO?!', 'POM!'],
    room: (c, { t, W, H, floor, beats, drumsAt, isDrop, song }) => {
      const isOn = t >= drumsAt && t < song.outroAt + 1
      for (let x = 0; x < W; x++) {
        c.dot(x, 0, 0x34323f)
        if (x % 4 < 2) c.dot(x, 1, 0x26242f)
        // The lamps light one after the other, a step to the beat; so do the lights low on the wall.
        if (x % 8 < 2) c.dot(x, 2, mix(0x1a1824, NEONS[Math.floor(x / 8) % 3] ?? 0, isOn && Math.floor(x / 8) % 4 === Math.floor(beats) % 4 ? 1 : 0.25))
        if (x % 3 === 1) c.dot(x, floor - 1, mix(0x180c2a, NEONS[Math.floor(x / 3) % 3] ?? 0, isOn && Math.floor(x / 3) % 8 === Math.floor(2 * beats) % 8 ? 1 : 0.22))
      }
      for (let y = floor + 2; y < H; y += 2) c.box(0, y, W, 1, 0x440055)
      if (!isDrop) return
      const sweep = Math.sin((2 * Math.PI * t) / (8 * song.beat)) * 0.22
      for (const [side, x, color] of [[1, 0.1 * W, GREEN], [-1, 0.9 * W, MAGENTA]] as const) {
        for (let i = 0; i < 3; i++) {
          const angle = 0.42 + i * 0.36 + side * sweep
          c.line(x, 3, x + side * 2 * W * Math.cos(angle), 3 + 2 * W * Math.sin(angle), color, 0.4)
        }
      }
    },
    // Dark glasses, a glint on each lens.
    hat: (c, x, y, s) => {
      const lens = Math.round(s.w * 0.38)
      const tall = s.eyeH + (s.w > 8 ? 1 : 0)
      c.box(x, y + s.eyeY, s.w, 1, 0x0b0a12)
      for (const [i, left] of [0, s.w - lens].entries()) {
        c.box(x + left, y + s.eyeY, lens, tall, 0x0b0a12)
        c.box(x + left + 1 - (i && s.w <= 8 ? 1 : 0), y + s.eyeY, s.w > 8 ? 2 : 1, 1, 0x9ffcff)
      }
    },
  },
  // The dining room of a house in Pompeii: red walls over a black dado,
  // pilasters of marble, garlands, lamps, a mosaic along the floor.
  roma: {
    wall: [0x441111, 0x551111, 0x662211],
    floor: [0x554433, 0x443322, 0x221111],
    edge: 0x997755,
    beams: [0xffd27a, 0xff7a55],
    sign: 0xffc46a,
    heart: 0xe0452f,
    riser: [0x4a1c18, BRONZE],
    curtain: [0x5a120c, 0xa82e1c],
    instruments: 'romana',
    sparks: [0xff5533, 0xff9944, 0xffd166],
    shouts: ['AVE!', 'EVVIVA!', 'BIS!'],
    cries: ['CHE BOTTO!', 'SCAPPA!'],
    room: (c, m) => {
      const { t, W, floor } = m
      c.box(0, floor - 4, W, 4, 0x1c0e0c)
      c.box(0, floor - 5, W, 1, 0x8a6530)
      for (let x = 0; x < W; x++) {
        if (x % 4 < 2) c.dot(x, 0, 0xc9973f)
        c.dot(x, floor + 1, x % 2 ? 0x8f877c : 0x2a201c)
      }
      const [posts, lamps] = [columnsOf(m), lampsOf(m)]
      const hooks = m.level === 'big' ? [...posts, ...lamps].sort((a, b) => a - b) : posts
      hooks.forEach((x, i) => {
        const next = hooks[i + 1] ?? x
        for (let k = x; k < next; k++) c.dot(k, 2 + Math.round(3 * (1 - ((2 * (k - x)) / (next - x) - 1) ** 2)), k % 3 ? 0x5d8a3e : 0x86b05a)
      })
      for (const x of posts) column(c, x, 2, floor, 0xd8d0c2, 0x958c80)
      for (const [i, x] of lamps.entries()) {
        const y = Math.round(floor * 0.42)
        c.line(x, 1, x, y, 0x8a6a2a)
        c.box(x - 2, y + 1, 5, 1, BRONZE)
        flame(c, t, x, y, i * 0.4)
      }
    },
    // A legionary's helmet and its red crest.
    hat: (c, x, y, s) => {
      c.box(x, y - 1, s.w, s.w > 8 ? 2 : 1, BRONZE)
      for (const side of [x, x + s.w - 1]) c.box(side, y, 1, s.eyeY + s.eyeH, BRONZE)
      c.box(x + 1, y - 2, s.w - 2, 1, 0xd8452f)
      if (s.w > 8) c.box(x + 2, y - 3, s.w - 4, 1, 0xff6a55)
    },
  },
}

// ---------- the Claudes ----------

// A Claude in pixels, at each size it is drawn: the band's own body, 8 cells
// by 8, at one, one and a half, and two pixels a cell.
type Body = { w: number; body: number; legs: number; legX: readonly number[]; legW: number; eyeX: readonly number[]; eyeW: number; eyeH: number; eyeY: number; arm: number; armY: number; mouthY: number; mouthW: number }
const SMALL: Body = { w: 8, body: 6, legs: 2, legX: [0, 2, 5, 7], legW: 1, eyeX: [1, 6], eyeW: 1, eyeH: 1, eyeY: 1, arm: 2, armY: 2, mouthY: 3, mouthW: 2 }
const MIDDLE: Body = { w: 12, body: 9, legs: 3, legX: [0, 3, 7, 10], legW: 2, eyeX: [2, 9], eyeW: 1, eyeH: 2, eyeY: 2, arm: 3, armY: 3, mouthY: 5, mouthW: 4 }
const LARGE: Body = { w: 16, body: 12, legs: 4, legX: [0, 4, 10, 14], legW: 2, eyeX: [2, 12], eyeW: 2, eyeH: 2, eyeY: 2, arm: 4, armY: 4, mouthY: 6, mouthW: 4 }

const SKIN = hex(ORANGE)
// The band stands a step behind the singer, in a little less light.
const BACK = mix(SKIN, BLACK, 0.14)
const DARK = 0x1a0f14

type Pose = {
  lift: number
  // How far it bows its head, and how far it tips it to a side.
  bow?: number
  lean?: number
  side?: number
  // Each arm's height over where it rests; an arm left out is behind an instrument.
  arms?: readonly [number | null, number | null]
  // Both arms up in the air, over the head, waving to a side or the other.
  hands?: -1 | 1
  isBlinking?: boolean
  mouth?: number
  isSmiling?: boolean
}

// Draws a Claude, its middle at `cx`, its feet on `feet`; answers the top left
// of its body where it stands, before it bows.
function claude(c: Canvas, s: Body, cx: number, feet: number, color: number, pose: Pose, hat?: Place['hat']) {
  const { lift, bow = 0, lean = 0, side = 0, arms = [0, 0] } = pose
  const x = Math.round(cx - s.w / 2) + side
  const hip = feet - lift - s.legs
  const top = hip - s.body
  const head = top + bow
  for (let i = 0; i < s.w; i++) c.tint(x - side + i, feet, BLACK, 0.4)
  for (const lx of s.legX) c.box(x + lx, hip, s.legW, s.legs, color)
  const neck = Math.round(s.body * 0.6)
  c.box(x, head + neck, s.w, s.body - bow - neck, color)
  c.box(x + lean, head, s.w, neck, color)
  arms.forEach((up, i) => {
    if (up === null) return
    if (!pose.hands) c.box(lean + (i ? x + s.w : x - s.arm), head + s.armY - up, s.arm, s.arm, color)
    else {
      const wide = s.arm - (s.arm > 2 ? 1 : 0)
      const left = lean + (i ? x + s.w : x - wide)
      const up = i === (pose.hands > 0 ? 1 : 0) ? s.arm : s.arm - 1
      c.box(left, head, wide, s.armY + 1, color)
      c.box(left + (i ? 1 : -1), head - up, wide, up, color)
    }
  })
  for (const ex of s.eyeX) c.box(x + lean + ex, head + s.eyeY + (pose.isBlinking ? s.eyeH - 1 : 0), s.eyeW, pose.isBlinking ? 1 : s.eyeH, pose.isBlinking ? mix(color, BLACK, 0.45) : BLACK)
  const mx = x + lean + (s.w - s.mouthW) / 2
  const open = Math.ceil((pose.mouth ?? 0) * (s.mouthW - 1))
  if (pose.isSmiling) {
    c.box(mx, head + s.mouthY + 1, s.mouthW, 1, DARK)
    c.dot(mx - 1, head + s.mouthY, DARK)
    c.dot(mx + s.mouthW, head + s.mouthY, DARK)
  } else if (open) c.box(mx, head + s.mouthY, s.mouthW, open, DARK)
  hat?.(c, x + lean, head, s)

  return { x, top }
}

// How far the singer's mouth is open, 0 to 1: wide as a syllable starts, less
// as it is held, shut for its last instant, so each one is seen.
export function mouthAt(song: Song, t: number) {
  for (const line of song.lines) {
    if (t < line.start || t >= line.end) continue
    const syl = line.syls.find(s => t >= s.start && t < s.end)
    if (!syl) return 0
    const u = (t - syl.start) / (syl.end - syl.start)
    return u > 0.82 ? 0 : (u < 0.55 ? 0.35 + 0.65 * syl.open : 0.2 + 0.4 * syl.open)
  }
  return 0
}

// How a Claude moves at this moment: a hop on the beat from when it plays, a
// jump in the drops, or the song's own move there (a dance, a nod, a bow of
// the head). `off` puts it on the other half of the beat.
function moveOf(m: Moment, s: Body, from: number, off: 0 | 1, feet: number): Pose {
  // When all is played they take a bow, less of one behind an instrument that
  // would hide the face, and look up again for the curtain.
  if (m.t >= m.end) return { lift: 0, bow: m.t > m.end + 1.5 ? 0 : off ? 1 : s.w > 8 ? 3 : 2 }
  if (m.t < from || m.t >= m.bandEnd) return { lift: 0 }
  const beat = Math.floor(m.beats)
  const u = m.beats - beat
  const isOn = u < 0.5
  if (!m.isDrop) return { lift: isOn === !off ? 1 : 0 }
  // Not out of the picture: there is a hat on that head.
  const high = Math.min({ 8: 2, 12: 3, 16: 4 }[s.w] ?? 2, Math.max(1, feet - s.legs - s.body - 1))
  if (m.song.headbang) return { lift: 0, bow: isOn ? high : 0 }
  if (m.song.nod) return { lift: isOn ? 0 : 1, lean: isOn ? (beat % 2 ? 1 : -1) * (s.w > 8 ? 2 : 1) : 0 }
  // Two by two, a beat each; all together at the end.
  const isUp = m.wild || m.song.dance || beat % 2 === off
  return { lift: isUp ? Math.round(high * 4 * u * (1 - u)) : isOn ? 1 : 0, side: m.song.dance && !isOn ? (beat % 2 ? 1 : -1) : 0 }
}

const blinks = (t: number, from: number) => (t + from) % 4.3 > 4.15

// ---------- the instruments ----------

// The bass, its neck up to the right.
const BASS = {
  colors: { P: 0x7c4dbd, L: 0xa67fe0, D: 0x1d1424, N: 0x4a3440, H: 0xb99aea },
  small: ['.............HH', '...........NN..', '.........NN....', '.......NN......', '.PPP.NN........', '.PLLPPP........', '.PLDLPP........', '..PPPP.........'],
  middle: [
    '....................HH', '..................NNH.', '................NN....', '..............NN......', '............NN........',
    '..PPP.....NN..........', '.PLLLP..NN............', '.PLLLPPNN.............', '.PLDLLPPP.............', '.PPLDLLPP.............', '..PPPPPP..............',
  ],
}
// The kithara, the lyre with a box.
const LYRE = {
  colors: { B: BRONZE, S: 0xefe6d2, W: 0xa8743a, D: 0x7a4f24 },
  small: ['BBBBBB', 'B.SS.B', 'B.SS.B', 'B.SS.B', 'WWWWWW', 'WDDDDW', '.WWWW.'],
  middle: ['BBBBBBBBB', '.B.....B.', '.B.S.S.B.', '.B.S.S.B.', '.B.S.S.B.', '.B.S.S.B.', '.WWWWWWW.', '.WDDDDDW.', '.WDDDDDW.', '..WWWWW..'],
}
const DRUM = {
  small: ['.RRRRR.', 'RWHWHWR', 'RWHHHWR', 'RWWHWWR', '.RRRRR.'],
  middle: ['..RRRRR..', '.RWWWWWR.', 'RWWHWHWWR', 'RWWHHHWWR', 'RWWWHWWWR', '.RWWWWWR.', '..RRRRR..'],
}
const DRUM_COLORS = {
  band: { R: 0xc2185b, W: 0xf1e6f7, H: 0xff6f91 },
  antica: { R: 0xa8743a, W: 0xefe0c0, H: 0xd8693a },
  romana: { R: 0x9c6b2a, W: 0xefe0c0, H: 0xd8452f },
}

type Player = { c: Canvas; m: Moment; place: Place; s: Body; cx: number; feet: number }

// On the left: the bass, the kithara or the round horn.
function bassist({ c, m, place, s, cx, feet }: Player) {
  const isBig = s.w > 8
  const pose = moveOf(m, s, m.bassAt, 0, feet)
  const isPlaying = m.t >= m.bassAt && m.t < m.bandEnd
  const strum = isPlaying && Math.floor(2 * m.beats) % 2 ? 1 : 0
  const { x, top } = claude(c, s, cx, feet, BACK, { ...pose, arms: [null, null], isBlinking: blinks(m.t, 1.3) }, place.hat)
  const y = top + (pose.bow ?? 0)
  if (place.instruments === 'romana') {
    // The cornu, a hoop of bronze around the player, its bell over the shoulder.
    const r = isBig ? 8 : 5.5
    c.ring(x + s.w / 2 - 0.5, y + s.body * 0.45, r, BRONZE)
    const bell = isPlaying && m.isDrop && m.beats % 1 < 0.5 ? 1 : 0
    for (let i = 0; i < 3 + bell; i++) c.box(x + s.w + i, y - 1 - i, 1, 2 + i, i > 1 ? 0xe6c36a : BRONZE)
    c.box(x - 1, y + s.armY + 1, s.arm, s.arm, BACK)
    c.box(x + s.w - s.arm + 1, y + s.armY + 1, s.arm, s.arm, BACK)
    return
  }
  if (place.instruments === 'antica') {
    const art = isBig ? LYRE.middle : LYRE.small
    c.art(x - (isBig ? 7 : 5), y, art, LYRE.colors)
    c.box(x - 1, y + s.armY + 1 + strum, s.arm, s.arm - 1, BACK)
    c.box(x + s.w, y + s.armY, s.arm, s.arm, BACK)
    return
  }
  c.art(x - (isBig ? 3 : 2), y, isBig ? BASS.middle : BASS.small, BASS.colors)
  c.box(x - (isBig ? 2 : 1), y + (isBig ? 6 : 4) + strum, 2, isBig ? 2 : 1, BACK)
  c.box(x + s.w, y + (isBig ? 2 : 1), s.arm, s.arm, BACK)
}

// At the back, on a riser: the drum, a stick or a hand up at a time, and a
// cymbal at each side, which rings as a drop begins.
function drummer({ c, m, place, s, cx, feet }: Player) {
  const isBig = s.w > 8
  const half = isBig ? 12 : 9
  const [face, edge] = place.riser
  const isPlaying = m.t >= m.drumsAt && m.t < m.song.outroAt
  const hand = isPlaying ? (Math.floor(2 * m.beats) % 2 ? 1 : -1) : 0
  const floor = m.H - { big: 4, middle: 3, small: 2 }[m.level]
  if (floor > feet) {
    c.box(cx - half, feet, 2 * half, floor - feet, face)
    c.box(cx - half, feet, 2 * half, 1, edge)
  }
  const pose = moveOf(m, s, m.drumsAt, 1, feet)
  const high = isBig ? 2 : 1
  const { x, top } = claude(c, s, cx, feet, BACK, { ...pose, arms: [high * hand, -high * hand], isBlinking: blinks(m.t, 2.1) }, place.hat)
  const y = top + (pose.bow ?? 0) + s.armY
  if (place.instruments === 'band') {
    for (const [i, up] of [high * hand, -high * hand].entries()) {
      const hx = i ? x + s.w + s.arm - 1 : x - s.arm
      c.line(hx, y - up, hx + (i ? 2 : -2) * high, y - up - 2 * high, 0xefd9a7)
    }
  }
  const crash = sectionsOf(m.song).some(d => d.part === 'drop' && m.t >= d.start && m.t < d.start + 0.7)
  for (const side of [-1, 1]) {
    const sx = Math.round(cx) + side * (half - 2) - (side > 0 ? 1 : 0)
    const sy = feet - (isBig ? 8 : 5) - (side > 0 ? 1 : 0)
    c.box(sx, sy, 1, feet - sy, 0x6c6c7a)
    const tip = crash && Math.floor(m.t * 9) % 2 ? 1 : 0
    const metal = place.instruments === 'band' ? 0xf0c75e : BRONZE
    for (let i = -2; i <= 2; i++) if (isBig || Math.abs(i) < 2) c.dot(sx + i, sy + (tip ? Math.sign(i) : 0), metal)
  }
  const drum = isBig ? DRUM.middle : DRUM.small
  const boom = isPlaying && m.beats % 1 < 0.4
  const colors = DRUM_COLORS[place.instruments]
  c.art(Math.round(cx) - (isBig ? 5 : 4), feet - drum.length, drum, boom ? { ...colors, R: mix(colors.R, 0xffffff, 0.35) } : colors)
}

// On the right: the keyboard, the double pipe or the water organ.
function keyboardist({ c, m, place, s, cx, feet }: Player) {
  const isBig = s.w > 8
  const isPlaying = m.t >= 0.2 && m.t < m.bandEnd
  const step = isPlaying ? Math.floor(2 * m.beats) : 0
  const pose = moveOf(m, s, 0.2, 1, feet)
  const { x, top } = claude(c, s, cx, feet, BACK, { ...pose, arms: [null, null], isBlinking: blinks(m.t, 3.2) }, place.hat)
  if (place.instruments === 'antica') {
    // The aulos: two pipes from one mouth, the fingers moving on each.
    const y = top + (pose.bow ?? 0)
    const [mx, my] = [x + s.w / 2, y + s.mouthY]
    const long = isBig ? 6 : 4
    c.line(mx - 1, my, mx - 1 - long, my + long, BRONZE)
    c.line(mx, my, mx + long, my + long, BRONZE)
    c.box(mx - 1, my, 2, 1, 0x7a4f24)
    c.box(mx - long + (step % 2), my + long - 3, 2, 2, BACK)
    c.box(mx + long - 3 - (step % 2), my + long - 3, 2, 2, BACK)
    return
  }
  const wide = isBig ? 20 : 14
  const left = Math.round(cx - wide / 2)
  const board = feet - (isBig ? 6 : 4)
  if (place.instruments === 'romana') {
    // The hydraulis: bronze pipes, the tallest first, over a wooden chest.
    const pipes = isBig ? 13 : 9
    for (let i = 0; i < pipes; i++) {
      const tall = (isBig ? 9 : 6) - Math.round(i * 0.45) + (isPlaying && i === (step * 5) % pipes ? 1 : 0)
      c.box(left + (wide - pipes) / 2 + i, board - tall + 1, 1, tall, i % 2 ? 0x9a7630 : 0xdcb65a)
    }
    c.box(left, board + 1, wide, isBig ? 2 : 1, 0xa8743a)
    c.box(left + 2, board + (isBig ? 3 : 2), wide - 4, isBig ? 3 : 2, 0x7a4f24)
    c.box(cx - 2, board + (isBig ? 4 : 2), 4, 1, BRONZE)
    c.box(left - 1, board - (step % 2), 3, 2, BACK)
    c.box(left + wide - 2, board - 1 + (step % 2), 3, 2, BACK)
    return
  }
  // A key lights up under the fingers, a different one each time.
  c.box(left, board, wide, isBig ? 3 : 2, 0x1b1b22)
  for (let i = 1; i < wide - 1; i++) c.dot(left + i, board + 1, i % 3 === 0 ? 0x6a6a76 : 0xf4f1ea)
  if (isPlaying) c.box(left + 1 + ((step * 5) % (wide - 3)), board + 1, 2, 1, place.sign)
  if (isBig) {
    c.line(left + 3, feet - 1, left + wide - 4, board + 3, 0x55556a)
    c.line(left + wide - 4, feet - 1, left + 3, board + 3, 0x55556a)
  } else for (const leg of [left + 1, left + wide - 2]) c.box(leg, board + 2, 1, feet - board - 2, 0x55556a)
  const hand = isBig ? 3 : 2
  c.box(cx - s.w / 2, board - hand + (step % 2), hand, hand, BACK)
  c.box(cx + s.w / 2 - hand, board - hand + 1 - (step % 2), hand, hand, BACK)
}

// In front, in the light: the singer, hands up in the drops, at the microphone.
function singer({ c, m, place, s, cx, feet }: Player) {
  const { song, t } = m
  const pose = moveOf(m, s, m.bassAt, 0, feet)
  const beat = Math.floor(m.beats)
  const isIn = t >= m.bassAt && t < song.outroAt + 1
  const up = s.w > 8 ? 2 : 1
  const wave = isIn ? (beat % 2 ? up : 0) : 0
  const arms: [number, number] = isIn ? [wave, up - wave] : [0, 0]
  const isWaving = m.isDrop || t > m.end + 1.5
  // The head's bow is enough to look at in the songs that have one: there the hands stay up.
  const hands = song.headbang || beat % 2 ? 1 : -1
  claude(c, s, cx, feet, SKIN, { ...pose, arms, hands: isWaving ? hands : undefined, isBlinking: blinks(t, 0), mouth: mouthAt(song, t), isSmiling: t >= song.outroAt + 2 }, place.hat)
  // It goes down with a head that bows, or it would be over an eye.
  const x = Math.round(cx - s.w / 2) + (s.w > 8 ? 1 : -1)
  const y = feet - s.legs - s.body + s.mouthY + (pose.bow ?? 0)
  c.line(x, y + 1, x - 1, feet - 1, 0x4a4a57)
  c.box(x - 1, y - 1, s.w > 8 ? 3 : 2, 2, 0x2b2b33)
  c.dot(x, y - 1, 0xb8b8c6)
}

// ---------- the song's own thing ----------

// What the stage puts in the singer's hand, pixel by pixel, without its margins.
const things = new Map<string, { rows: string[]; colors: Record<string, number> }>()
function thingOf(scenery: SceneryId) {
  const known = things.get(scenery)
  if (known) return known
  const { pixels, colors } = SCENERIES[scenery].gadget
  const rows = pixels.filter(row => /[^.]/.test(row))
  const left = Math.min(...rows.map(row => row.search(/[^.]/)))
  const right = Math.max(...rows.map(row => row.length - [...row].reverse().join('').search(/[^.]/)))
  const thing = { rows: rows.map(row => row.slice(left, right)), colors: Object.fromEntries(Object.entries(colors).map(([k, v]) => [k, hex(v)])) }
  things.set(scenery, thing)
  return thing
}

// It stands beside the singer: a rose grows in its pot until it blooms, any
// other thing comes up on a little box as the band comes in, and the box bounces
// it on the beat.
function prop(c: Canvas, m: Moment, place: Place, cx: number, feet: number) {
  const { rows, colors } = thingOf(m.song.scenery)
  const wide = rows[0]?.length ?? 0
  const isRose = m.song.scenery === 'rosa'
  const shown = Math.ceil(rows.length * (isRose ? 0.25 + 0.75 * ramp(m.t, 0, m.song.bloomAt) : ramp(m.t, m.bassAt, 1.2)))
  const x = Math.round(cx - wide / 2)
  const hop = !isRose && m.t > m.bassAt + 1.2 && m.t < m.bandEnd && m.beats % 1 >= 0.5 ? 1 : 0
  const base = feet - 3
  // The rose shows its foot first, the rest its head.
  const part = isRose ? rows.slice(rows.length - shown) : rows.slice(0, shown)
  c.art(x, base - shown - hop + (isRose ? 1 : 0), part, colors)
  if (isRose) {
    const head = shown >= rows.length ? 0 : 1
    if (head) c.box(cx - 1, base - shown, 2, 2, 0xb3123f)
    c.box(cx - 3, base, 6, 1, 0xc6643f)
    c.box(cx - 2, base + 1, 4, 2, 0x9c4a32)
  } else {
    c.box(cx - 5, base - hop, 10, 3 + hop, place.riser[0])
    c.box(cx - 5, base - hop, 10, 1, place.riser[1])
  }
}

// In the chaos it rains things behind the band, each one bouncing once on the
// floor: the song's own, by turns with roses on a love song's evening.
function rain(c: Canvas, m: Moment, wild: Wild) {
  const r = random(29)
  const many = Math.round(m.W / 7)
  for (let i = 0; i < many; i++) {
    const [at, place, spin] = [(i / many) * 8, r(), r()]
    const { rows, colors } = thingOf(isLove(m.song) && i % 2 ? 'rosa' : m.song.scenery)
    const [wide, tall] = [rows[0]?.length ?? 0, rows.length]
    const u = wild.past - at
    if (u < 0 || u > 2.6) continue
    // Down in a second, up again a little, then through the floor.
    const ground = m.H - tall - 3
    const y = u < 1 ? -tall + (ground + tall) * u * u : ground - 20 * (u - 1) * (0.9 - (u - 1))
    c.art(Math.round(place * (m.W - wide) + (spin - 0.5) * 8 * u), Math.round(y), rows, colors)
  }
}

// Two jets of sparks from the floor, one at each side: a burst as every drop
// begins, then without end in the last ten seconds.
function sparks(c: Canvas, m: Moment, colors: readonly number[]) {
  const starts = partsOf(m.song, 'drop').map(d => d.start)
  const since = m.wild ? m.wild.past : m.t - (starts.filter(at => m.t >= at).at(-1) ?? Infinity)
  if (since < 0 || (!m.wild && since > 2.4)) return
  const r = random(41)
  const many = Math.round(m.W / 1.5)
  for (let i = 0; i < many; i++) {
    const [late, wide, high, long] = [r(), r(), r(), 1.3 + r() * 0.7]
    const u = since - late * (m.wild ? 2 : 0.4)
    if (u < 0 || (!m.wild && u > long)) continue
    const k = (u % long) / long
    const x = i % 2 ? 0.27 * m.W + (wide - 0.4) * 0.34 * m.W * k : 0.8 * m.W + (wide - 0.6) * 0.34 * m.W * k
    const y = m.H - (0.6 + 0.6 * high) * m.H * 4 * k * (1 - k)
    c.dot(x, y, colors[i % colors.length] ?? 0)
  }
}

// ---------- the chaos ----------

// A picture in pixels: its rows, and the colour of each letter.
type Picture = { rows: readonly string[]; colors: Readonly<Record<string, number>> }

const isLove = (song: Song) => song.collection === 'mdo' && !song.headbang

// Where there is room on the wall, between the bassist and the singer.
const clearing = ({ W, level }: Moment) => Math.round((level === 'big' ? 0.335 : 0.29) * W)
// From 0 to 1 in `dur` seconds, from `from` on, and back to 0 as the chaos ends.
const during = ({ past, left }: Wild, from: number, dur = 1) => Math.min(ramp(past, from, dur), ramp(left, 0, dur))
// How much of the chaos has gone by, from 0 to 1.
const gone = ({ past, left }: Wild) => past / (past + left)

// Small Claudes who go by along the front of the stage, seen to the waist, one
// behind the other and hopping in turn, their hands in the air; `x` is the
// first one's place, `wear` draws what each has on, from the top left of its body.
function parade(c: Canvas, m: Moment, x: number, many: number, wear: (x: number, y: number, i: number) => void) {
  if (m.H <= 10) return
  for (let i = many - 1; i >= 0; i--) {
    const isUp = (2 * m.beats + i) % 2 < 1
    claude(c, SMALL, x - 14 * i, m.H + (m.level === 'small' ? 5 : 3), i % 2 ? BACK : SKIN, { lift: isUp ? 1 : 0, hands: isUp ? 1 : -1 }, (_, hx, hy) => wear(hx, hy, i))
  }
}

// Something that rises over the floor, waves running along it: its colour and
// its crest's, `k` how much of what is in it is hidden.
function flood(c: Canvas, { t, W, H }: Moment, deep: number, body: number, crest: number, k: number) {
  if (deep < 0.5) return
  for (let x = 0; x < W; x++) {
    const top = Math.round(H - deep + 0.8 * Math.sin(x * 0.35 - t * 3))
    for (let y = top; y < H; y++) c.tint(x, y, y === top ? crest : body, y === top ? 0.9 : k)
  }
}

// A flame as tall as the wall, its tongues licking up slowly.
function blaze(c: Canvas, t: number, cx: number, foot: number, tall: number) {
  for (let i = -4; i <= 4; i++) {
    const high = tall * (1 - (i / 5) ** 2) * (0.7 + 0.18 * Math.sin(5 * t + i * 1.9 + cx) + 0.12 * Math.sin(3.1 * t - i * 1.3))
    for (let j = 0; j < high; j++) c.dot(cx + i, foot - j, j < 0.35 * high ? 0xfff0a8 : j < 0.7 * high ? 0xffa02e : 0xe5432b)
  }
}

// A bolt of lightning, thin, from the ceiling down on what it strikes.
function bolt(c: Canvas, x: number, foot: number) {
  for (let y = 0; y < foot; y++) {
    const at = x + ((y + 1) % 6 < 3 ? y % 3 : 2 - (y % 3)) * 1.5 - 1
    c.box(at, y, 2, 1, 0xfff3b0)
    c.dot(at + 2, y, 0xffb52e)
  }
}

const DUCK: Picture = {
  rows: ['....YYY..', '....YKYOO', 'Y...YYYO.', 'YYYYYYY..', '.YYWWYY..', '..YYYYY..'],
  colors: { Y: 0xffd93d, K: BLACK, O: 0xff8c2e, W: 0xe8a81e },
}
const CLOUD: Picture = { rows: ['..CCC...CCC..', 'CCCCCCCCCCCCC', '.DDDDDDDDDDD.'], colors: { C: 0xf2eefb, D: 0xb4acc8 } }
// The wooden horse, on wheels: somebody looks out of its belly.
const HORSE: Picture = {
  rows: [
    '...........W..W..', '..........MWWWW..', '..........MWKWWW.', '.........MWWWWWWW', '.........MWWWW.WW', '........MWWWW....', '.WWWWWWWWWWWW....',
    'MWWHHHHHWWWWW....', 'M.WHEHEHWWWWW....', 'M.WWWWWWWWWWW....', '..WW.......WW....', '..WW.......WW....', '.BBBBBBBBBBBBBB..', '..OO........OO...',
  ],
  colors: { W: 0xb9824a, M: 0xd8452f, K: BLACK, H: 0x2a1a10, E: 0xffffff, B: 0x7a4f24, O: 0x4a2f16 },
}
const SAUCER: Picture = {
  rows: ['....GGGGGGG....', '...GGOOOOOGG...', '...GGKOOOKGG...', '.MMMMMMMMMMMMM.', 'MMYMMYMMMYMMYMM', '...LLLLLLLLL...'],
  colors: { G: 0x7fd4ff, O: SKIN, K: BLACK, M: 0x9aa0c4, Y: 0xffe45e, L: 0x5c6290 },
}
const LITTLE_HEART: Picture = { rows: ['HH.HH', 'HHHHH', '.HHH.', '..H..'], colors: { H: 0xff5c93 } }

// The ten seconds when everything happens, others in every place: in pixels,
// what the desktop's stage does. What goes by passes behind the singer, whose
// face is never covered; only what rises from the floor comes over the singer
// too. All of it has gone by the time the drop ends.
type Layer = 'behind the band' | 'behind the singer' | 'over all'
const CHAOS: Record<AmbienceId, (c: Canvas, m: Moment, wild: Wild, layer: Layer) => void> = {
  // A ball of mirrors comes down and its light wheels round the room; a conga goes by.
  club: (c, m, wild, layer) => {
    if (layer === 'behind the singer') {
      parade(c, m, Math.round(gone(wild) * (m.W + 86) - 6), 6, (x, y, i) => {
        const color = PLACES.club.sparks[i % 4] ?? 0
        c.box(x + 2, y - 1, 4, 1, color)
        c.box(x + 3, y - 3, 2, 2, color)
      })
    }
    if (layer !== 'behind the band') return
    const on = during(wild, 0)
    const [cx, r] = [Math.round((m.level === 'big' ? 0.315 : 0.27) * m.W), m.level === 'small' ? 2 : 4]
    const cy = r - (2 * r + 2) * (1 - on)
    for (let i = 0; i < 28; i++) {
      const [angle, ring] = [i * 2.4 + wild.past * 0.5, 0.12 + (i % 7) * 0.09]
      const [x, y] = [m.W * (0.5 + ring * Math.cos(angle)), m.floor * (0.5 + 1.1 * ring * Math.sin(angle))]
      for (const side of [0, 1]) c.tint(x + side, y, [0xffffff, 0xff9ad5, 0x9fe8ff][i % 3] ?? 0, 0.6 * on)
    }
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        if (Math.hypot(x, y) > r + 0.4) continue
        const tile = (Math.floor((x + r + wild.past * 4) / 2) + Math.floor((y + r) / 2)) % 3
        c.dot(cx + x, cy + y, mix([0xffffff, 0xa79fe0, 0x6a61a8][tile] ?? 0, 0x2b2350, x > r / 2 ? 0.4 : 0))
      }
    }
  },
  // The alarm, a red that breathes slowly, and the coolant floods the room, a rubber duck on it.
  datacenter: (c, m, wild, layer) => {
    const deep = (m.level === 'small' ? 0.3 : 0.36) * m.H * during(wild, 0.4, 1.6)
    if (layer === 'over all') flood(c, m, deep, 0x1fa79a, 0xd6fff6, 0.55)
    if (layer === 'behind the singer' && m.level !== 'small') {
      const x = Math.round(gone(wild) * (m.W + 9)) - 9
      c.art(x, Math.round(m.H - deep - 4 + 0.8 * Math.sin(m.t * 2)), DUCK.rows, DUCK.colors)
    }
    if (layer !== 'behind the band') return
    const red = Math.round(8 * during(wild, 0) * swell(wild.past, 2)) / 24
    for (let y = 0; y < m.floor; y++) for (let x = 0; x < m.W; x++) c.tint(x, y, 0xe5232b, red)
  },
  // Zeus on his cloud throws a bolt every other beat; a wooden horse rolls by,
  // under him or, on a stage too low for both, when he has gone.
  antico: (c, m, wild, layer) => {
    if (m.level === 'small' || layer === 'over all') return
    const isLow = m.level === 'middle'
    const stop = clearing(m)
    const x = Math.round(stop - (stop + 10) * (1 - Math.min(during(wild, 0), isLow ? 1 - ramp(wild.past, 4.4, 0.8) : 1)))
    const throws = m.beats / 2
    const isThrowing = x === stop && throws % 1 < 0.35
    if (layer === 'behind the band') {
      const aims = columnsOf(m)
      if (isThrowing) bolt(c, aims[Math.floor(throws) % aims.length] ?? 0, m.floor - 2)
      return
    }
    claude(c, SMALL, x, 11, SKIN, { lift: 0, hands: isThrowing ? 1 : -1 }, (_, hx, hy) => {
      c.box(hx, hy - 1, 8, 1, 0xffd166)
      for (const i of [0, 3, 6]) c.box(hx + i, hy - 2, i === 3 ? 2 : 1 + i / 6, 1, 0xffd166)
      c.box(hx, hy + 3, 8, 2, 0xf7f3ff)
      c.box(hx + 1, hy + 5, 6, 1, 0xf7f3ff)
      c.box(hx + 3, hy + 3, 2, 1, DARK)
    })
    c.art(x - 6, 9, CLOUD.rows, CLOUD.colors)
    const at = isLow ? ramp(wild.past, 5, 4.5) : ramp(wild.past, 2, 6.5)
    if (at > 0 && at < 1) c.art(Math.round((m.W + 17) * at) - 17, m.H - HORSE.rows.length, HORSE.rows, HORSE.colors)
  },
  // A love song's evening fills with hearts; a rock song's burners go all the way up.
  serata: (c, m, wild, layer) => {
    if (layer !== 'behind the band') return
    if (!isLove(m.song)) {
      for (const x of lampsOf(m)) blaze(c, m.t, x, m.floor + 1, 1.1 * m.floor * during(wild, 0))
      return
    }
    const r = random(53)
    for (let i = 0; i < m.W / 6; i++) {
      const [x, slow, from] = [r() * m.W, 2.6 + r() * 2, r() * 3]
      const up = (wild.past - from) / slow
      if (up > 0 && wild.left > slow * (1 - (up % 1))) c.art(Math.round(x + 2 * Math.sin(up * 7 + i)), Math.round(m.H - (up % 1) * (m.H + 5)), LITTLE_HEART.rows, LITTLE_HEART.colors)
    }
  },
  // A flying saucer takes a Claude of the crowd away, and brings it back on the other side.
  rave: (c, m, wild, layer) => {
    if (layer !== 'behind the singer' || m.level === 'small') return
    const isBack = wild.past >= 5
    const past = wild.past - (isBack ? 5 : 0)
    const stop = isBack ? Math.round(0.77 * m.W) : clearing(m)
    const x = Math.round(stop + (m.W + 9 - stop) * ramp(past, 4, 0.9) ** 2)
    const y = Math.round(1 - 8 * (1 - ramp(past, 0.1, 0.8)))
    const light = Math.min(ramp(past, 0.9, 0.4), 1 - ramp(past, 3.6, 0.4))
    if (light > 0) {
      for (let j = y + 6; j < m.H; j++) for (let i = -Math.floor(3 + (j - y) / 5); i <= 3 + (j - y) / 5; i++) c.tint(x + i, j, 0xc8ffe8, 0.4 * light)
      const up = ramp(past, 1.2, 2.2)
      claude(c, SMALL, x, m.H + 8, SKIN, { lift: Math.round((isBack ? 1 - up : up) * (m.H - y)), hands: Math.floor(4 * past) % 2 ? 1 : -1 })
    }
    c.art(x - 7, y, SAUCER.rows, SAUCER.colors)
  },
  // The volcano: ash like snow, and people in togas who run from the lava.
  roma: (c, m, wild, layer) => {
    if (layer === 'over all') {
      flood(c, m, 0.24 * m.H * during(wild, 0.4, 2), 0xf2541b, 0xffd75e, 0.85)
      parade(c, m, Math.round(((3 * gone(wild)) % 1) * (m.W + 72)) - 6, 5, (x, y) => {
        c.box(x, y - 1, 8, 1, LEAVES[1] ?? 0)
        c.box(x, y + 3, 8, 3, 0xf1e9dc)
        c.line(x + 1, y + 3, x + 3, y + 5, 0x9c2348)
      })
    }
    if (layer !== 'behind the band') return
    const r = random(59)
    for (let i = 0; i < m.W / 2; i++) {
      const [x, slow, from] = [r() * m.W, 2.5 + r() * 2, r()]
      if (wild.past > from * 2) c.tint(x + Math.sin(wild.past + i), ((wild.past / slow + from) % 1) * m.H, 0xb8aca8, 0.8 * during(wild, 0))
    }
  },
}

// ---------- the light ----------

// A cone of light from above, stronger at its top; it comes and goes slowly.
function beam(c: Canvas, m: Moment, cx: number, narrow: number, wide: number, color: number, k: number) {
  if (k < 0.02) return
  for (let y = 0; y < m.H; y++) {
    const u = y / m.H
    const half = narrow + (wide - narrow) * u
    // In steps, so a terminal has few colours to tell apart.
    const light = (Math.round(k * 12) / 12) * (1 - 0.25 * Math.floor(u * 4) * 0.9)
    for (let x = Math.ceil(cx - half); x <= cx + half; x++) c.tint(x, y, color, light)
  }
}

function lights(c: Canvas, m: Moment, place: Place, at: Spots) {
  const slow = Math.max(2.4, 4 * m.song.beat)
  const drop = m.isDrop ? 1 : 0
  const wide = { big: 15, middle: 10, small: 7 }[m.level]
  const out = 1 - ramp(m.t, m.song.outroAt + 1, 2)
  const light = (from: number, turn: number) => out * ramp(m.t, from, 1.5) * (drop ? 0.12 + 0.24 * swell(m.t, slow, turn) : 0.14)
  beam(c, m, at.bassist, 2, wide, place.beams[0], light(m.bassAt, 0))
  beam(c, m, at.keys, 2, wide, place.beams[1], light(m.drumsAt, 0.5))
  beam(c, m, at.singer, 3, wide * 1.2, 0xfff6d8, 0.2 * ramp(m.t, m.bassAt - 0.8, 1.5))
}

// The crowd of the rave at both edges, Claudes too, seen from behind: arms up,
// jumping on the beat, the stage's light along the top of them, a glow stick each.
const FAN = ['LL........LL', 'XX........XX', 'XX.LLLLLL.XX', 'XXXXXXXXXXXX', '.XXXXXXXXXX.', ...Array.from({ length: 6 }, () => '..XXXXXXXX..')]
function crowd(c: Canvas, m: Moment) {
  if (m.level === 'small') return
  const isOn = m.t >= m.drumsAt && m.t < m.song.outroAt + 1
  const many = m.level === 'big' ? 2 : 1
  // Where there is less room they stand half out of the picture, clear of the instruments.
  const out = m.level === 'big' ? 0 : 5
  for (let i = 0; i < 2 * many; i++) {
    const k = i % many
    const x = i < many ? k * 12 - out : m.W - 12 - k * 12 + out
    const u = (m.beats + (i % 2) * 0.5) % 1
    const up = isOn ? Math.round((m.wild ? 3 : 1.6) * 4 * u * (1 - u)) : 0
    const y = m.H - 6 + k - up
    c.art(x, y, FAN, { X: k ? 0x3a2a58 : 0x4a366e, L: k ? 0x9a5a5c : 0xc7765e })
    c.box(i < many ? x + (out ? 11 : 0) : x + (out ? 0 : 11), y - 3, 1, 3, NEONS[i % 3] ?? GREEN)
  }
}

// ---------- the curtain ----------

// Big letters, five pixels high and as wide as they need: their rows from the
// top, each a digit in base 32 whose bits are its pixels.
const LETTERS: Readonly<Record<string, string>> = {
  A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', J: '11152', K: '55655', L: '44447', M: 'hrlhh',
  N: '9db99', O: '75557', P: '65644', Q: '25563', R: '65655', S: '34216', T: '72222', U: '55557', V: '55552', W: 'hhlrh', X: '55255', Y: '55222', Z: '71247',
  0: '25552', 1: '26227', 2: '61247', 3: '61216', 4: '55711', 5: '74616', 6: '34757', 7: '71122', 8: '75757', 9: '75716',
  ' ': '20000', '.': '00001', ',': '00012', '!': '11101', '?': '61202', "'": '11000', '-': '00300', '%': '51245', '/': '11244', '›': '42124', '✓': '01520', '♥': 'avve4',
}
const rowsOfLetter = (char: string) => [...(LETTERS[char.normalize('NFD')[0] ?? ''] ?? '0')].map(digit => parseInt(digit, 32))
const widthOf = (char: string) => 32 - Math.clz32(Math.max(...rowsOfLetter(char)))

// A text in big letters in the middle of the stage, on one line or on two, as
// large as there is room for, up to twice as high as wide or as wide as high:
// whether a pixel is lit. Where it does not fit, none is.
function lettering(text: string, W: number, H: number) {
  const wideOf = (line: string) => [...line].reduce((sum, char) => sum + widthOf(char) + 1, -1)
  // An accent stands over its letter.
  const over = text === text.normalize('NFD') ? 0 : 3
  const widest = (lines: string[]) => Math.max(...lines.map(wideOf))
  const tallOf = (lines: string[]) => 6 * lines.length - 1 + over
  const scaleOf = (lines: string[]): [number, number] => {
    const kx = Math.min(3, Math.floor((W - 2) / widest(lines)))
    const ky = Math.min(3, Math.floor((H > 8 ? H - 3 : H) / tallOf(lines)))
    return [Math.min(kx, 2 * ky), Math.min(ky, 2 * kx)]
  }
  const areaOf = (lines: string[]) => scaleOf(lines).reduce((x, y) => x * y)
  const halves = [...text.matchAll(/ /g)].map(({ index }) => [text.slice(0, index), text.slice(index + 1)])
  const lines = [[text], ...halves].reduce((best, next) => {
    const more = areaOf(next) - areaOf(best)
    return more > 0 || (!more && best.length > 1 && widest(next) < widest(best)) ? next : best
  })
  const [kx, ky] = scaleOf(lines)
  const lit = new Set<number>()
  lines.forEach((line, row) => {
    let left = Math.floor((W - kx * wideOf(line)) / 2)
    const top = Math.floor((H - ky * tallOf(lines)) / 2) + ky * (over + 6 * row)
    const fill = (x: number, y: number) => {
      for (let j = 0; j < ky; j++) for (let i = 0; i < kx; i++) lit.add((top + ky * y + j) * W + left + kx * x + i)
    }
    for (const char of line) {
      const wide = widthOf(char)
      rowsOfLetter(char).forEach((bits, y) => {
        for (let x = 0; x < wide; x++) if (char !== ' ' && (bits >> (wide - 1 - x)) & 1) fill(x, y)
      })
      if (char.normalize('NFD').length > 1) for (const i of [0, 1]) fill(i, i - 3)
      left += kx * (wide + 1)
    }
  })
  return (x: number, y: number) => lit.has(y * W + x)
}

// The curtain opens on the first bars and closes after the bow: the song's name
// is on it, then its closing words, and they part with the cloth. Answers how
// much of each side it covers.
function curtain(c: Canvas, { song, t, end }: Moment, place: Place) {
  const soft = (u: number) => u * u * (3 - 2 * u)
  const shut = t < end ? 1 - soft(ramp(t, 1.3, 1.5)) : soft(ramp(t, end + 1.7, 1.2))
  const edge = Math.ceil((shut * c.width) / 2)
  if (!edge) return 0
  const [fold, cloth] = place.curtain
  const isLit = lettering(SCENERIES[song.scenery].neon[t < end ? 0 : 1], c.width, c.height)
  for (let x = 0; x < edge; x++) {
    const from = x + Math.floor(c.width / 2) - edge
    const color = mix(fold, cloth, [0, 0.5, 1, 1, 0.6, 0.2][from % 6] ?? 0)
    for (let y = 0; y < c.height; y++) {
      const isHem = c.height > 8 && y === c.height - 1
      for (const [at, u] of [[x, from], [c.width - 1 - x, c.width - 1 - from]] as const) c.dot(at, y, isLit(u, y) ? hex(GOLD) : isHem ? BRONZE : isLit(u - 1, y - 1) ? fold : color)
    }
  }
  return edge
}

// ---------- the stage ----------

type Spots = { bassist: number; singer: number; drums: number; keys: number; prop: number }
function spotsOf({ W, level }: Moment): Spots {
  const at = (bassist: number, singer: number, drums: number, keys: number, prop: number) => {
    const [a, b, d, k, p] = along(W, [bassist, singer, drums, keys, prop])
    return { bassist: a ?? 0, singer: b ?? 0, drums: d ?? 0, keys: k ?? 0, prop: p ?? 0 }
  }
  if (level === 'big') return at(0.215, 0.5, 0.7, 0.89, 0.365)
  return level === 'middle' ? at(0.165, 0.5, 0.71, 0.895, 0.33) : at(0.13, 0.4, 0.64, 0.87, 0)
}

const BOARD = 0x110011

// What the sign says while everything happens: as on the desktop's stage,
// whose drawing is asked for it once a song.
const signs = new Map<string, string>()
function wildSign(song: Song) {
  let sign = signs.get(song.id)
  if (sign === undefined) {
    sign = AMBIENCES[ambienceOf(song)].chaos?.(song, () => '0s').sign ?? 'CHE CASINO!'
    signs.set(song.id, sign)
  }
  return sign
}

// In the drops somebody shouts at every other bar, now on a side, now on the other.
function shouts({ song, t, W, level, isDrop, wild }: Moment, place: Place): Label[] {
  const bars = t / song.bar
  if (!isDrop || level === 'small' || Math.floor(bars) % 2 || bars % 1 > 0.6) return []
  const turn = Math.floor(bars / 2)
  const words = wild ? place.cries : place.shouts
  const text = ` ${words[turn % words.length] ?? ''} `
  const x = Math.round((turn % 2 ? 0.8 : level === 'big' ? 0.2 : 0.15) * W - text.length / 2)
  return [{ row: 1, x, text, color: BOARD, back: place.sign }]
}

const HEART = ['.HH.HH.', 'HHHHHHH', 'HHHHHHH', '.HHHHH.', '..HHH..', '...H...']

function stage(m: Moment) {
  const { song, t, W, H, floor, level } = m
  const c = canvas(W, H)
  const place = PLACES[ambienceOf(song)]
  const band = (colors: readonly number[], u: number) => colors[Math.floor(u * colors.length)] ?? BLACK
  for (let y = 0; y < H; y++) c.box(0, y, W, 1, y < floor ? band(place.wall, y / floor) : y === floor ? place.edge : band(place.floor, (y - floor) / (H - floor)))
  place.room(c, m)
  const at = spotsOf(m)
  if (level === 'big') {
    c.box(1, 3, 11, 10, mix(place.heart, BLACK, 0.7))
    c.box(2, 4, 9, 8, 0x140c1c)
    c.art(3, 5, HEART, { H: mix(place.heart, 0xffffff, 0.25 * swell(t, 2 * song.beat)) })
  }
  lights(c, m, place, at)
  sparks(c, m, place.sparks)
  const chaos = (layer: Layer) => m.wild && CHAOS[ambienceOf(song)](c, m, m.wild, layer)
  if (m.wild) rain(c, m, m.wild)
  chaos('behind the band')

  const size = level === 'big' ? MIDDLE : SMALL
  // In four rows their feet are out of the picture, so there is room to hop.
  const front = H <= 8 ? H + 1 : H - 1
  const feet = H <= 10 ? front : H - { big: 4, middle: 3, small: 2 }[level]
  const riser = level === 'small' ? (H > 10 ? 1 : 0) : H > 22 ? 4 : 3
  const player = { c, m, place, s: size, feet }
  drummer({ ...player, cx: at.drums, feet: feet - riser })
  bassist({ ...player, cx: at.bassist })
  keyboardist({ ...player, cx: at.keys })
  if (level === 'big' || (level === 'middle' && W >= 78)) prop(c, m, place, at.prop, H - 1)
  chaos('behind the singer')
  singer({ ...player, s: level === 'big' ? LARGE : level === 'middle' ? MIDDLE : SMALL, cx: at.singer, feet: front })
  if (ambienceOf(song) === 'rave') crowd(c, m)
  chaos('over all')

  // The notes fly behind the sign, which lights up with the song and changes as it closes.
  const labels = notes(m, at.singer)
  const [open, close] = SCENERIES[song.scenery].neon
  const isClosing = t >= song.outroAt + 1
  const text = ` ${m.wild ? wildSign(song) : isClosing ? close : open} `
  const lit = isClosing ? ramp(t, song.outroAt + 1, 0.8) : ramp(t, 0.2, 1) * (1 - ramp(t, song.outroAt + 0.4, 0.6))
  if (level !== 'small' || H > 12) labels.push({ row: level === 'big' && H > 22 ? 1 : 0, x: at.singer - Math.floor(text.length / 2), text, color: mix(BOARD, place.sign, lit), back: BOARD })
  if (level !== 'small') labels.push({ row: 0, x: 1, text: 'M2V-MDO', color: place.sign, back: BOARD })
  labels.push(...shouts(m, place))
  const edge = curtain(c, m, place)

  return { c, labels: edge ? labels.filter(({ x, text }) => x >= edge && x + text.length <= W - edge) : labels }
}

// Notes fly up from the singer while a line is sung, one on each side.
function notes({ song, t, level, H }: Moment, cx: number): Label[] {
  if (level === 'small') return []
  const s = level === 'big' ? LARGE : MIDDLE
  const from = Math.floor((H - 1 - s.body - s.legs) / 2) + 1
  const out: Label[] = []
  for (const line of song.lines) {
    for (const [i, begin] of [line.start, (line.start + line.end) / 2].entries()) {
      const u = (t - begin) / 2
      if (u < 0 || u >= 1) continue
      const side = i ? -1 : 1
      out.push({
        row: from - Math.floor(u * (from + 1)),
        x: cx + side * (s.w / 2 + 2 + Math.round(2 * u + Math.sin(u * 9))) - (side < 0 ? 1 : 0),
        text: i ? '♫' : '♪',
        color: mix(hex(GOLD), PLACES[ambienceOf(song)].wall[1] ?? BLACK, Math.max(0, u * 1.6 - 0.8)),
      })
    }
  }
  return out
}

// ---------- the words and the bar ----------

const STRIP = 0x111122
const PLAYED = 0x332255
const DIM = 0xb9aed6
const FAINT = 0x7a6fa0
const SUNG = hex(GOLD)

type Letter = { text: string; color: number }
const plain = (text: string, color: number): Letter[] => [...text].map(char => ({ text: char, color }))

// A line's letters, the sung ones gold; where it is longer than the row, the
// part being sung, cut between words.
function sungLine(line: Line, t: number, columns: number): Letter[] {
  const letters: Letter[] = []
  let now = 0
  for (const syl of line.syls) {
    const isSung = t >= syl.start
    if (isSung) now = letters.length
    letters.push(...plain(syl.text, isSung ? SUNG : DIM))
  }
  while (letters.at(-1)?.text === ' ') letters.pop()
  let from = 0
  while (letters.length - from > columns) {
    let to = from + columns
    while (to > from && letters[to]?.text !== ' ') to--
    if (to === from) to = from + columns
    if (now < to) return letters.slice(from, to)
    from = to + (letters[to]?.text === ' ' ? 1 : 0)
  }
  return letters.slice(from)
}

const wordsOf = (line: Line) => line.syls.map(s => s.text).join('').trim()
const cut = (text: string, most: number) => (text.length <= most ? text : `${text.slice(0, Math.max(0, most - 1)).trimEnd()}…`)
const clock = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`

// The line on the strip and the one after it, as the desktop's subtitles show
// them: the title while no line is on.
function wordsAt(song: Song, t: number, columns: number): [Letter[], Letter[]] {
  const spans = lyricSpans(song)
  const i = spans.findIndex(({ show, hide }) => t >= show && t < hide)
  const line = song.lines[i]
  const after = i >= 0 ? i + 1 : spans.findIndex(({ show }) => show > t)
  const next = song.lines[after]
  return [
    line ? sungLine(line, t, columns) : plain(cut(`♪ ${song.title} ♪`, columns), FAINT),
    next && after >= 0 && next.start - t < 6 ? plain(cut(wordsOf(next), columns), FAINT) : [],
  ]
}

// The song as a bar: its title, how loud each moment of it is (a drop stands
// tall), gold as far as it has played, and the time.
const LOUD: Record<Part, number> = { intro: 0.2, verse: 0.45, break: 0.25, drop: 0.9, outro: 0.25 }
const HEIGHTS = '▁▂▃▄▅▆▇█'
export function barAt(song: Song, t: number, columns: number): Letter[] {
  const title = plain(` ♪ ${cut(song.title, Math.floor(columns / 3))} `, 0xf1e6f7)
  const time = plain(` ${clock(Math.min(t, song.duration))} / ${clock(song.duration)} `, DIM)
  const many = Math.max(0, columns - title.length - time.length)
  const sections = sectionsOf(song)
  const r = random(song.lines.length * 97 + Math.round(song.duration))
  const accent = PLACES[ambienceOf(song)].sign
  const wave = Array.from({ length: many }, (_, i): Letter => {
    const at = ((i + 0.5) / many) * song.duration
    const part = sections.find(s => at >= s.start && at < s.end)?.part ?? 'outro'
    const loud = Math.min(1, Math.max(0, LOUD[part] + (r() - 0.5) * 0.4))
    const color = part === 'drop' ? accent : SUNG
    return { text: HEIGHTS[Math.round(loud * 7)] ?? '▁', color: at <= t ? color : mix(STRIP, color, 0.3) }
  })

  return [...title, ...wave, ...time].slice(0, columns)
}

// ---------- the frame ----------

const HALF = 0x2580
const SPACE = 0x20

// A frame: for each cell, row by row, its character and its two colours, as a
// Raster takes them.
export type Frame = { columns: number; rows: number; cells: Uint32Array }

export function frameAt(song: Song, second: number, size: Fit): Frame {
  const { columns, rows } = size
  const t = Math.min(Math.max(0, second), song.duration)
  const cells = new Uint32Array(3 * columns * rows)
  const put = (x: number, row: number, code: number, color: number, back: number) => {
    if (x < 0 || x >= columns || row < 0 || row >= rows) return
    cells.set([code, shown(color), shown(back)], 3 * (row * columns + x))
  }
  if (size.stage) {
    const { c, labels } = stage(momentOf(song, t, size))
    for (let row = 0; row < size.stage; row++) {
      for (let x = 0; x < columns; x++) {
        const [top, bottom] = [c.get(x, 2 * row), c.get(x, 2 * row + 1)]
        if (shown(top) === shown(bottom)) put(x, row, SPACE, top, top)
        else put(x, row, HALF, top, bottom)
      }
    }
    for (const { row, x, text, color, back } of labels) {
      if (row < 0 || row >= size.stage) continue
      ;[...text].forEach((char, i) => {
        if (x + i < 0 || x + i >= columns || (char === ' ' && back === undefined)) return
        put(x + i, row, char.charCodeAt(0), color, back ?? mix(c.get(x + i, 2 * row), c.get(x + i, 2 * row + 1), 0.5))
      })
    }
  }
  const write = (row: number, letters: Letter[], from: number, played = 0) => {
    for (let x = 0; x < columns; x++) put(x, row, SPACE, STRIP, x < played ? PLAYED : STRIP)
    letters.forEach(({ text, color }, i) => text !== ' ' && put(from + i, row, text.charCodeAt(0), color, from + i < played ? PLAYED : STRIP))
  }
  const [now, next] = wordsAt(song, t, columns)
  const middle = (letters: Letter[]) => Math.floor((columns - letters.length) / 2)
  // With no row for the bar, the words' own row fills up as the song goes.
  write(size.stage, now, middle(now), size.hasBar ? 0 : Math.round((columns * t) / song.duration))
  if (size.hasNext) write(size.stage + 1, next, middle(next))
  if (size.hasBar) write(rows - 1, barAt(song, t, columns), 0)

  return { columns, rows, cells }
}

// The cells as a Raster takes them: little-endian words in base64.
export function encode({ cells }: Frame): string {
  const bytes = new Uint8Array(cells.length * 4)
  const view = new DataView(bytes.buffer)
  cells.forEach((word, i) => view.setUint32(i * 4, word, true))
  let text = ''
  for (let i = 0; i < bytes.length; i += 8190) text += String.fromCharCode(...bytes.subarray(i, i + 8190))

  return btoa(text)
}

// The frame as bare text, a row to a line.
export function textOf({ columns, rows, cells }: Frame): string {
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: columns }, (_, x) => String.fromCharCode(cells[3 * (row * columns + x)] ?? SPACE)).join(''),
  ).join('\n')
}
