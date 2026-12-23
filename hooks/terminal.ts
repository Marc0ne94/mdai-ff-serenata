import { AMBIENCES } from './ambiences'
import { climaxAt } from './chaos'
import { GOLD, lineAt, ORANGE, random, wordAt } from './draw'
import { lyricSpans } from './lyrics'
import { SCENERIES } from './sets'
import { hours } from './sets/venerdi'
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
// grows to before the next line gets one, and the most. Five rows show a small
// Claude from hat to feet, so there the bar gives up its own; four cut it.
const LEVELS: readonly { level: Level; columns: number; least: number; good: number; most: number }[] = [
  { level: 'big', columns: 104, least: 11, good: 11, most: 13 },
  { level: 'middle', columns: 70, least: 8, good: 8, most: 10 },
  { level: 'small', columns: 50, least: 5, good: 6, most: 7 },
  { level: 'small', columns: 50, least: 4, good: 4, most: 4 },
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

// How many rows pieces this wide take one after the other, `gap` apart, wrapped
// in `columns`.
export function rowsOf(widths: readonly number[], columns: number, gap = 0) {
  let rows = 1
  let used = 0
  for (const width of widths) {
    if (used && used + gap + width > columns) {
      rows++
      used = 0
    }
    used += (used ? gap : 0) + width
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
  const disc = (cx: number, cy: number, r: number, color: number) => {
    for (let y = -Math.ceil(r); y <= r; y++) for (let x = -Math.ceil(r); x <= r; x++) if (Math.hypot(x, y) <= r + 0.3) dot(cx + x, cy + y, color)
  }
  // From side to side, one colour under the other.
  const bands = (top: number, foot: number, colors: readonly number[]) => {
    for (let y = top; y < foot; y++) box(0, y, width, 1, colors[Math.floor(((y - top) / (foot - top)) * colors.length)] ?? BLACK)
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
  return { width, height, get, dot, tint, box, line, ring, disc, bands, art, copy: () => px.slice() }
}
type Canvas = ReturnType<typeof canvas>

// Words written over the pixels, a letter to a cell; `back` is the board they
// are on, spaces included, where they have one. Those that are on the wall
// (`isBehind`) are hidden by whatever stands before it.
type Label = { row: number; x: number; text: string; color: number; back?: number; isBehind?: boolean }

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
  // Counts the moves of the hands: one a beat, two in the drops.
  moves: number
  part: Part
  isDrop: boolean
  // How much of a drop's own light is on, from 0 to 1.
  heat: number
  // The last ten seconds of the last drop, when everything happens at once:
  // how long they have lasted, in steps of a fifth of a second, and how long
  // they still have to.
  wild: Wild | null
  bassAt: number
  drumsAt: number
  bandEnd: number
  end: number
  // Where each one stands, from the left.
  at: Spots
}
type Spots = { bassist: number; singer: number; drums: number; keys: number; prop: number }

function spotsOf(W: number, level: Level): Spots {
  const at = (bassist: number, singer: number, drums: number, keys: number, prop: number) => {
    const [a, b, d, k, p] = along(W, [bassist, singer, drums, keys, prop])
    return { bassist: a ?? 0, singer: b ?? 0, drums: d ?? 0, keys: k ?? 0, prop: p ?? 0 }
  }
  if (level === 'big') return at(0.215, 0.5, 0.7, 0.89, 0.365)
  return level === 'middle' ? at(0.165, 0.5, 0.71, 0.895, 0.33) : at(0.13, 0.4, 0.64, 0.87, 0)
}

function momentOf(song: Song, t: number, size: Fit): Moment {
  const sections = sectionsOf(song)
  const end = sections.at(-1)?.end ?? song.duration
  const section = sections.find(s => t >= s.start && t < s.end)
  const part = section?.part ?? (t < end ? 'intro' : 'outro')
  const climax = climaxAt(song)
  const level = levelOf(size)
  const H = 2 * size.stage
  const isDrop = part === 'drop'
  // The song's own beat, also in the songs that play in double time: a frame
  // every tenth of a second would lose the faster one. In the two rock songs, the fastest, two beats are one.
  const beats = t / (song.beat < 0.45 ? 2 * song.beat : song.beat)
  return {
    song,
    t,
    level,
    W: size.columns,
    H,
    floor: H - (H <= 8 ? 2 : { big: 7, middle: 5, small: 3 }[level]),
    beats,
    moves: Math.floor(isDrop ? 2 * beats : beats),
    part,
    isDrop,
    heat: Math.round(4 * Math.max(0, ...partsOf(song, 'drop').map(({ start, end }) => Math.min(ramp(t, start, 0.5), 1 - ramp(t, end, 0.8))))) / 4,
    wild: isDrop && t >= climax ? { past: paced(t - climax, 5), left: (section?.end ?? t) - t } : null,
    bassAt: song.bassAt ?? 2 * song.bar,
    drumsAt: song.drumsAt ?? 6 * song.bar,
    bandEnd: end - song.bar,
    end,
    at: spotsOf(size.columns, level),
  }
}

// How bright the `i`th of many little lights is: up and down in a few steps,
// each at its own moment, `slow` seconds a step. Whatever changes on a stage is
// written to the terminal anew, so things here move in steps, and seldom.
const twinkle = (t: number, i: number, slow = 1) => [0.3, 0.65, 1, 0.65][Math.floor(t / slow + i * 2.7) % 4] ?? 1
// Large light, that never jumps: from 0 to 1 in two steps, and back in two.
const swell = (steps: number) => [0, 0.5, 1, 0.5][Math.floor(steps) % 4] ?? 0
// The time, as it goes for what moves `rate` times a second.
const paced = (t: number, rate: number) => Math.floor(t * rate) / rate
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
  instruments: 'band' | 'antica' | 'romana' | 'opera'
  // The colours that shoot up as a drop begins; what is shouted in it, and in the chaos.
  sparks: readonly number[]
  shouts: readonly string[]
  cries: readonly string[]
  // What hangs and stands along the wall.
  room: (c: Canvas, m: Moment) => void
  // What a Claude wears: `x`, `y` the top left of its body, `s` its size.
  hat?: (c: Canvas, x: number, y: number, s: Body) => void
}

// A string of lights in swags along the top.
function garland(c: Canvas, { t, W }: Moment, wire: number, bulbs: readonly number[]) {
  const swag = 20
  for (let x = 0; x < W; x++) {
    const u = (x % swag) / swag
    const y = Math.round(3 * (1 - (2 * u - 1) ** 2))
    c.dot(x, y, wire)
    if (x % 5 === 2) {
      const i = (x - 2) / 5
      c.dot(x, y + 1, mix(wire, bulbs[i % bulbs.length] ?? wire, twinkle(t, i)))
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
  for (let j = -4; j <= 3; j++) for (let i = -5; i <= 5; i++) if (Math.hypot(i, j * 1.2) < 5) c.tint(x + i, y + j, 0xffb35c, 0.14)
  const lean = Math.floor(t * 2.5 + seed * 7) % 3
  c.dot(x, y, 0xffd166)
  c.dot(x, y - 1, 0xffd166)
  c.dot(x + (lean === 1 ? 1 : lean === 2 ? -1 : 0), y - 2, 0xff7b39)
}

function column(c: Canvas, x: number, top: number, floor: number, stone: number, shade: number) {
  c.box(x - 3, top, 7, 1, stone)
  for (let y = top + 1; y < floor - 1; y++) for (let i = -2; i <= 2; i++) c.dot(x + i, y, i === -2 || i === 2 ? shade : i === 0 ? mix(stone, shade, 0.4) : stone)
  c.box(x - 3, floor - 1, 7, 1, shade)
}

// A rack of servers, its lights blinking.
function rack(c: Canvas, t: number, x: number, top: number, floor: number, r: () => number) {
  c.box(x - 5, top, 11, floor - top, 0x2a3850)
  c.box(x - 4, top + 1, 9, floor - top - 1, 0x0f1726)
  for (let y = top + 2; y < floor; y += 2) {
    c.box(x - 3, y, 4, 1, 0x26334b)
    for (const i of [1, 3]) {
      const color = r() < 0.65 ? 0x2ee6c0 : r() < 0.5 ? 0xffd166 : 0x4f8dff
      c.dot(x + i, y, mix(0x0f1726, color, twinkle(t, r() * 9, 2)))
    }
  }
}

// The opera's own colours: the gilding and its shade; the velvet, from the
// bottom of a fold to its top; the powder of the wigs and its shade.
const [GILT, OLD_GILT] = [0xdda844, 0x885522]
const VELVET = [0x4a0a18, 0x8a1426, 0xb01c34] as const
const [POWDER, ASH] = [0xf4f1ea, 0xbbb4cc]

// A powdered wig: high over the head, and in rolls of curls down its sides, as
// far as the arms.
function wig(c: Canvas, x: number, y: number, s: Body) {
  const [roll, high] = s.w > 12 ? [2, 3] : s.w > 8 ? [2, 2] : [1, 1]
  for (let j = 1; j <= high; j++) c.box(x + j - 1, y - j, s.w + 2 - 2 * j, 1, POWDER)
  // The smallest has it down on its forehead: on a low stage there is no room above.
  if (high === 1) c.box(x, y, s.w, 1, POWDER)
  for (const i of [s.w / 4, s.w / 2, (3 * s.w) / 4 - 1]) c.dot(x + i, y - 1, ASH)
  for (const side of [x - roll, x + s.w]) for (let j = -1; j < s.armY - 1; j++) c.box(side, y + j, roll, 1, j % 2 ? POWDER : ASH)
}

// A box of the house, and the Claude who has it for the evening, over the
// parapet of velvet: hands in the air in the drops and for the last applause.
function loge(c: Canvas, m: Moment, x: number, y: number, i: 0 | 1) {
  const isCheering = m.isDrop || m.t > m.song.outroAt + 9 * m.song.beat
  c.box(x, y, 12, 12, GILT)
  c.box(x + 1, y + 1, 10, 5, 0x1a0508)
  claude(c, SMALL, x + 6, y + 11, BACK, { lift: 0, hands: isCheering ? ((Math.floor(m.beats) + i) % 2 ? 1 : -1) : undefined, isBlinking: blinks(m.t, 1.7 * i + 0.6) }, wig)
  for (const j of [0, 1, 2]) for (const side of [x + 1 + j, x + 10 - j]) c.box(side, y + 1, 1, 3 - j, VELVET[2 - j] ?? 0)
  c.box(x, y + 6, 12, 1, GILT)
  c.box(x, y + 7, 12, 5, VELVET[1])
  for (const k of [1, 5, 9]) c.box(x + k, y + 8, 2, 2, OLD_GILT)
}

// The chandelier, over the bassist: its candles light up a moment before the
// drums come in, and when everything happens it swings on its chain.
const CHANDELIER = {
  colors: { G: GILT, D: OLD_GILT, W: 0xfff1c4 },
  middle: ['......D......', '......G......', '.F..F.G.F..F.', '.W..W.G.W..W.', '.G..G.G.G..G.', '.GG.GGGGG.GG.', '..GGG.G.GGG..', '...W.GGG.W...', '......W......'],
  small: ['....D....', 'F.F.G.F.F', 'W.W.G.W.W', 'GGG.G.GGG', '..GGGGG..', '....W....'],
}
function chandelier(c: Canvas, m: Moment) {
  const hook = Math.round(0.24 * m.W)
  const art = m.level === 'big' ? CHANDELIER.middle : CHANDELIER.small
  const swing = m.wild ? Math.sin(2.6 * m.wild.past) * Math.min(1, m.wild.past, m.wild.left / 2) : 0
  const x = Math.round(hook + 9 * swing)
  const lit = Math.round(3 * ramp(m.t, m.drumsAt - 3, 1)) / 3
  for (let j = -6; j <= 10; j++) for (let i = -9; i <= 9; i++) if (Math.hypot(i, j - 2) < 9) c.tint(x + i, j, 0xffcc77, 0.18 * lit)
  c.line(hook, 0, x, 1, OLD_GILT)
  c.art(x - ((art[0]?.length ?? 0) >> 1), 0, art, { ...CHANDELIER.colors, F: mix(0x553322, 0xffee99, lit) })
}

// The pelmet along the top, in swags; on a low stage only its braid.
function pelmet(c: Canvas, { W, level }: Moment) {
  const swag = level === 'big' ? 12 : 10
  for (let x = 0; x < W; x++) {
    const deep = level === 'small' ? 0 : 1 + Math.round(1.4 * (1 - ((2 * (x % swag)) / (swag - 1) - 1) ** 2))
    c.box(x, 0, 1, deep, VELVET[x % 3] ?? 0)
    c.dot(x, deep, GILT)
  }
}

// The house round the stage: the pelmet and the gold arch under it; on
// a large stage the walls outside the arch, with a box each; the footlights.
function theatre(c: Canvas, m: Moment) {
  const { W, H, floor, level } = m
  const isBig = level === 'big'
  const wall = isBig ? 12 : 0
  for (const x of [0, W - wall]) c.box(x, 0, wall, floor, 0x330a1a)
  if (level !== 'small') {
    for (const x of [wall, W - wall - 2]) {
      c.box(x, 0, 2, floor, GILT)
      for (let y = 4; y < floor - 1; y += 3) c.box(x, y, 2, 1, OLD_GILT)
    }
    chandelier(c, m)
  }
  pelmet(c, m)
  if (isBig) {
    loge(c, m, 0, 13, 0)
    loge(c, m, W - 12, H - 25, 1)
  }
  for (let x = 4; x < W; x += 8) {
    c.box(x - 1, H - 1, 3, 1, OLD_GILT)
    for (const i of [-1, 0, 1]) c.tint(x + i, H - 2, 0xffe9a8, i ? 0.35 : 1)
  }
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
  // Rows of servers under the cables that feed them.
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
        rack(c, t, x, 3, floor, r)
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
      const t = paced(m.t, 3)
      for (let i = 0; i < Math.round(m.W / 16); i++) {
        const [x, slow, from, sway] = [r() * m.W, 7 + r() * 5, r(), 1 + r() * 2]
        c.dot(x + sway * Math.sin(t * 1.3 + from * 6), ((t / slow + from) % 1) * (m.H + 2) - 1, i % 3 ? 0xe0315e : 0xff8fb0)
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
    cries: ['GIÙ IL MURO!', 'POM!'],
    room: (c, { t, W, H, floor, beats, drumsAt, isDrop, song }) => {
      const isOn = t >= drumsAt && t < song.outroAt + 1
      for (let x = 0; x < W; x++) {
        c.dot(x, 0, 0x34323f)
        if (x % 4 < 2) c.dot(x, 1, 0x26242f)
        // The lamps light one after the other, a step to the beat; so do the lights low on the wall.
        if (x % 8 < 2) c.dot(x, 2, mix(0x1a1824, NEONS[Math.floor(x / 8) % 3] ?? 0, isOn && Math.floor(x / 8) % 4 === Math.floor(beats) % 4 ? 1 : 0.25))
        if (x % 3 === 1) c.dot(x, floor - 1, mix(0x180c2a, NEONS[Math.floor(x / 3) % 3] ?? 0, isOn && Math.floor(x / 3) % 8 === Math.floor(beats) % 8 ? 1 : 0.22))
      }
      for (let y = floor + 2; y < H; y += 2) c.box(0, y, W, 1, 0x440055)
      if (!isDrop) return
      // The lasers turn with the beat, a step each.
      const sweep = [-0.2, 0, 0.2, 0][Math.floor(beats) % 4] ?? 0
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
  // The opera house: velvet and gold, a powdered wig on every head.
  teatro: {
    wall: [0x220011, 0x331111, 0x441122],
    floor: [0x664433, 0x553322, 0x331111],
    edge: 0xaa7733,
    beams: [0xffd98a, 0xff8fa0],
    sign: 0xffb84a,
    heart: 0xe0245e,
    riser: [0x5a1222, 0xd9a441],
    curtain: [VELVET[0], VELVET[2]],
    instruments: 'opera',
    sparks: [0xffd166, 0xfff1c4, 0xff5c6f],
    shouts: ['BRAVO!', 'BRAVI!', 'BIS!'],
    cries: ['BIS!', "L'ELEFANTE!"],
    room: theatre,
    hat: wig,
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

// How a Claude moves at this moment: up and down with the beat from when it
// plays, a jump in the drops, or the song's own move there (a dance, a nod, a bow of
// the head). `off` puts it on the other beats.
function moveOf(m: Moment, s: Body, from: number, off: 0 | 1, feet: number): Pose {
  // When all is played they take a bow, less of one behind an instrument that
  // would hide the face, and look up again for the curtain.
  if (m.t >= m.end) return { lift: 0, bow: m.t > m.end + 1.5 ? 0 : off ? 1 : s.w > 8 ? 3 : 2 }
  if (m.t < from || m.t >= m.bandEnd) return { lift: 0 }
  const beat = Math.floor(m.beats)
  const u = m.beats - beat
  const isOn = u < 0.5
  // By turns, a beat each: when one is up its neighbours are down.
  if (!m.isDrop) return { lift: beat % 2 === off ? 1 : 0 }
  // Not out of the picture: there is a hat on that head.
  const high = Math.min({ 8: 2, 12: 3, 16: 4 }[s.w] ?? 2, Math.max(1, feet - s.legs - s.body - 1))
  if (m.song.headbang) return { lift: 0, bow: isOn ? high : 0 }
  if (m.song.nod) return { lift: isOn ? 0 : 1, lean: isOn ? (beat % 2 ? 1 : -1) * (s.w > 8 ? 2 : 1) : 0 }
  // Two by two, a beat each; all together at the end.
  const isUp = m.wild || m.song.dance || beat % 2 === off
  return { lift: isUp ? Math.round(high * ([0.6, 1, 0.6, 0][Math.floor(4 * u)] ?? 0)) : 0, side: m.song.dance && !isOn ? (beat % 2 ? 1 : -1) : 0 }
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
// The double bass, taller than the one who plays it, on its pin.
const CONTRABASS = {
  colors: { N: 0xb87a3c, K: 0x221111, B: 0x5a2210, L: 0xc8661e, H: 0xee9944, F: 0x994411 },
  small: ['.NN...', '..NK..', '..NK..', '..NK..', '..NK..', '.BNKB.', 'BHNKLB', '.BNKB.', 'BHNKLB', 'BHLLLB', 'BLLLLB', '.BBBB.'],
  middle: [
    '..NNN.....', '..N.NN....', '....NK....', '....NK....', '....NK....', '....NK....', '....NK....', '....NK....', '...BNKB...', '..BHNKLB..',
    '.BHLNKLLB.', '..BLNKLB..', '..BLNKLB..', '.BHLNKLLB.', 'BHLFNKFLLB', 'BHLFLLFLLB', 'BLLLKKLLLB', '.BBLLLLBB.', '..BBBBBB..',
  ],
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
// A kettledrum of copper: its skin, the brass round it, the light on its side.
const KETTLEDRUM = {
  colors: { S: 0xddcca0, G: GILT, L: 0xf0a060, C: 0xb8622e, D: 0x6e3216, K: 0x2a1410 },
  small: ['.SSSS.', 'GGGGGG', 'CLCCCD', '.CCCD.', '.K..K.'],
  middle: ['.SSSSSSS.', 'GGGGGGGGG', 'CLLCCCCCD', 'CLCCCCCDD', '.CCCCCDD.', '..CCDDD..', '..K...K..'],
}

// The harpsichord, white and gold on curved legs, its keys the colours of a
// piano's turned round; and its lid, open behind it, a sky painted inside.
const HARPSICHORD = {
  colors: { W: POWDER, A: ASH, G: GILT, K: 0x2a1418, B: 0x7fa8dd, C: 0xffd8e0 },
  small: ['WWWWWWWWWWWWWW', 'GKWKWKKGWWCCWG', 'AAAAAAAAAAAAAA', '.G.....G....G.', 'G......G.....G'],
  middle: [
    'WWWWWWWWWWWWWWWWWWWWWW', 'GKKWKKWKWKKWKGWWCCWWGW', 'WGGGGGGGGGGGGGGGCCGGGW', 'AAAAAAAAAAAAAAAAAAAAAA', '..GG......GG......GG..', '...G......G.......G...', '..GG......GG......GG..',
  ],
  lids: { small: ['..GGGG', '.GBBCG', '.GBCBG', 'GBBBG.', 'GGGGG.'], middle: ['...GGGGGGGG', '..GBBBBBBBG', '..GBBCCBBBG', '.GBBCCCCBG.', '.GBBBBBBBG.', 'GBBBBCCBG..', 'GGGGGGGGG..'] },
}

type Player = { c: Canvas; m: Moment; place: Place; s: Body; cx: number; feet: number }

// On the left: the bass, the kithara, the round horn or the double bass.
function bassist({ c, m, place, s, cx, feet }: Player) {
  const isBig = s.w > 8
  const pose = moveOf(m, s, m.bassAt, 0, feet)
  const isPlaying = m.t >= m.bassAt && m.t < m.bandEnd
  const strum = isPlaying ? m.moves % 2 : 0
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
  if (place.instruments === 'opera') {
    // It stands on the floor beside its player: a hand on the neck, the other
    // drives the bow to and fro.
    const art = isBig ? CONTRABASS.middle : CONTRABASS.small
    const [left, bow] = [x - (isBig ? 8 : 5), feet - (isBig ? 6 : 4)]
    c.art(left, feet - art.length, art, CONTRABASS.colors)
    c.dot(left + (isBig ? 4 : 2), feet, CONTRABASS.colors.K)
    c.box(left + (isBig ? 3 : 1), y + s.armY + 1 - strum, isBig ? 5 : 4, s.arm - 1, BACK)
    c.box(left - 1 + 2 * strum, bow, isBig ? 12 : 8, 1, 0xf0e0b8)
    c.box(left + (isBig ? 10 : 6) + 2 * strum, bow - 1, s.arm - 1, s.arm - 1, BACK)
    return
  }
  c.art(x - (isBig ? 3 : 2), y, isBig ? BASS.middle : BASS.small, BASS.colors)
  c.box(x - (isBig ? 2 : 1), y + (isBig ? 6 : 4) + strum, 2, isBig ? 2 : 1, BACK)
  c.box(x + s.w, y + (isBig ? 2 : 1), s.arm, s.arm, BACK)
}

// At the back, on a riser: the drum, a stick or a hand up at a time, and a
// cymbal at each side, which rings as a drop begins; or two kettledrums.
function drummer({ c, m, place, s, cx, feet }: Player) {
  const isBig = s.w > 8
  const half = isBig ? 12 : 9
  const [face, edge] = place.riser
  const isPlaying = m.t >= m.drumsAt && m.t < m.song.outroAt
  const hand = isPlaying ? (m.moves % 2 ? 1 : -1) : 0
  const floor = m.H - { big: 4, middle: 3, small: 2 }[m.level]
  if (floor > feet) {
    c.box(cx - half, feet, 2 * half, floor - feet, face)
    c.box(cx - half, feet, 2 * half, 1, edge)
  }
  const pose = moveOf(m, s, m.drumsAt, 0, feet)
  const high = isBig ? 2 : 1
  const { x, top } = claude(c, s, cx, feet, BACK, { ...pose, arms: [high * hand, -high * hand], isBlinking: blinks(m.t, 2.1) }, place.hat)
  const y = top + (pose.bow ?? 0) + s.armY
  if (place.instruments === 'opera') {
    // One at each side, a mallet for each: down on the skin, then up again.
    const art = isBig ? KETTLEDRUM.middle : KETTLEDRUM.small
    for (const [i, up] of [hand, -hand].entries()) {
      const left = Math.round(cx) + (i ? half - (art[0]?.length ?? 0) : -half)
      const tip = i ? left + (isBig ? 4 : 2) : left + (isBig ? 4 : 3)
      const skin = feet - art.length
      c.art(left, skin, art, { ...KETTLEDRUM.colors, S: up < 0 ? 0xffffff : KETTLEDRUM.colors.S })
      const [hx, hy] = [i ? x + s.w + s.arm - 1 : x - s.arm, y - high * up]
      c.line(hx, hy, tip, skin - 1 - (up > 0 ? 2 * high + 1 : 0), 0xefd9a7)
      c.box(tip, skin - 1 - (up > 0 ? 2 * high + 1 : 0), isBig ? 2 : 1, isBig ? 2 : 1, POWDER)
    }
    return
  }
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
  const boom = isPlaying && Math.floor(m.beats) % 2
  const colors = DRUM_COLORS[place.instruments]
  c.art(Math.round(cx) - (isBig ? 5 : 4), feet - drum.length, drum, boom ? { ...colors, R: mix(colors.R, 0xffffff, 0.35) } : colors)
}

// On the right: the keyboard, the double pipe, the water organ or the harpsichord.
function keyboardist({ c, m, place, s, cx, feet }: Player) {
  const isBig = s.w > 8
  const isPlaying = m.t >= 0.2 && m.t < m.bandEnd
  const step = isPlaying ? m.moves : 0
  const pose = moveOf(m, s, 0.2, 1, feet)
  if (place.instruments === 'opera') {
    const [art, lid] = isBig ? [HARPSICHORD.middle, HARPSICHORD.lids.middle] : [HARPSICHORD.small, HARPSICHORD.lids.small]
    const wide = art[0]?.length ?? 0
    const [left, keys] = [Math.round(cx - wide / 2), feet - art.length]
    c.art(left + wide - (lid[0]?.length ?? 0), keys - lid.length, lid, HARPSICHORD.colors)
    // The one who plays it sits at its left end, a hand at a time on the keys.
    const seat = left + s.w / 2 + 1
    claude(c, s, seat, feet, BACK, { ...pose, arms: [null, null], isBlinking: blinks(m.t, 3.2) }, place.hat)
    c.art(left, keys, art, HARPSICHORD.colors)
    const hand = s.arm - 1
    if (isPlaying) c.dot(left + 1 + ((step * 3) % (s.w - 2)), keys + 1, place.sign)
    c.box(left + 1 + (step % 3), keys - hand + (step % 2), hand + 1, hand, BACK)
    c.box(seat + 1 - (step % 2), keys - hand + 1 - (step % 2), hand + 1, hand, BACK)
    return
  }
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
  const pose = moveOf(m, s, m.bassAt, 1, feet)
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
// it in the drops.
function prop(c: Canvas, m: Moment, place: Place, cx: number, feet: number) {
  const { rows, colors } = thingOf(m.song.scenery)
  const wide = rows[0]?.length ?? 0
  const isRose = m.song.scenery === 'rosa'
  const shown = Math.ceil(rows.length * (isRose ? 0.25 + 0.75 * ramp(m.t, 0, m.song.bloomAt) : ramp(m.t, m.bassAt, 1.2)))
  const x = Math.round(cx - wide / 2)
  const hop = !isRose && m.isDrop && m.moves % 2 ? 1 : 0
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
  const since = m.wild ? m.wild.past : paced(m.t - (starts.filter(at => m.t >= at).at(-1) ?? Infinity), 6)
  if (since < 0 || (!m.wild && since > 2.4)) return
  const r = random(41)
  const many = Math.round(m.W / (m.wild ? 6 : 3))
  for (let i = 0; i < many; i++) {
    const [late, wide, high, long] = [r(), r(), r(), 1.3 + r() * 0.7]
    const u = since - late * (m.wild ? 2 : 0.4)
    if (u < 0 || (!m.wild && u > long)) continue
    const k = (u % long) / long
    const x = i % 2 ? 0.27 * m.W + (wide - 0.4) * 0.34 * m.W * k : 0.8 * m.W + (wide - 0.6) * 0.34 * m.W * k
    const y = m.H - (0.6 + 0.6 * high) * m.H * 4 * k * (1 - k)
    // As tall as a cell, and right on it: it is seen, and it is one to write.
    c.box(x, 2 * Math.floor(y / 2), 1, 2, colors[i % colors.length] ?? 0)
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
// first one's place, `wear` draws what each has on, from the top left of its body;
// `feet` where they stand, for those who are seen whole.
function parade(c: Canvas, m: Moment, x: number, many: number, wear: (x: number, y: number, i: number) => void, feet = m.H + (m.level === 'small' ? 5 : 3)) {
  if (m.H <= 10) return
  for (let i = many - 1; i >= 0; i--) {
    const isUp = (2 * m.beats + i) % 2 < 1
    claude(c, SMALL, 6 * Math.round(x / 6) - 14 * i, feet, i % 2 ? BACK : SKIN, { lift: isUp ? 1 : 0, hands: isUp ? 1 : -1 }, (_, hx, hy) => wear(hx, hy, i))
  }
}

// Something that rises over the floor, waves running along it: its colour and
// its crest's, `k` how much of what is in it is hidden.
function flood(c: Canvas, { t, W, H }: Moment, deep: number, body: number, crest: number, k: number) {
  if (deep < 0.5) return
  const drift = 3 * paced(t, 2)
  for (let x = 0; x < W; x++) {
    const top = Math.round(H - deep + 0.8 * Math.sin(x * 0.35 - drift))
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
const BURST: Picture = {
  rows: ['Y....Y....Y', '.YY..Y..YY.', '..YYYYYYY..', '..YYWWWYY..', 'YYYWWWWWYYY', '..YYWWWYY..', '..YYYYYYY..', '.YY..Y..YY.', 'Y....Y....Y'],
  colors: { Y: 0xffe45e, W: 0xffffff },
}
// An elephant with its best cloth on and its trunk in the air, and its legs in
// the two steps of a run; where the saddle is, and how low one sits there.
const ELEPHANT = {
  colors: { G: 0x8f9bb8, S: 0x66708e, E: 0x75809f, K: BLACK, T: 0xfff6dd, R: 0xb01c34, Y: 0xffcc44, P: 0xe8e4f0 },
  middle: {
    saddle: 8,
    sits: 5,
    rows: [
      '........................GG.', '.......................GGG.', '...............GGGGG...GG..', '...............GGGGGG..GG..', '...GGYYYYYYYGEEEEGGGGG.GG..', '..GGGRRRRRRRGEEEEEGKGGGGG..',
      '.GGGGRYRRRYRGEEEEEGGGGGG...', '.GGGGRRRRRRRGEEEEEGGGGG....', 'G.GGGRYRRRYRGGEEESGGTTT....', 'G.GGGYYYYYYYGGGESSGG..TT...', 'G.GGGGGGGGGGGGGGGGG........', '..GGGGGGGGGGGGGGGG.........',
    ],
    steps: [['..GGGG.SSS.SSS.GGGG........', '.GGGG...SS..SS..GGGG.......', 'PPP......PP.PP....PPP......'], ['...GGGGSSS.SSSGGGG.........', '....GGGSS...SSGGG..........', '.....PPPP...PPPP...........']],
  },
  small: {
    saddle: 6,
    sits: 4,
    rows: ['.................GG', '...........GGGG.GG.', '...GYYYYYGEEEGGGGG.', '..GGRYRYRGEEEGKGG..', '.GGGRRRRRGEEEGGG...', 'G.GGYYYYYGGEGGTT...', 'G.GGGGGGGGGGGG.T...', '..GGGGGGGGGGG......'],
    steps: [['.GGG.SS.SS.GGG.....', '.GG...S..S..GGG....', 'PP....P..P....PP...'], ['..GGGSS.SSGGG......', '...GG.S.S.GG.......', '...PP.P.P.PP.......']],
  },
}
const LITTLE_HEART: Picture = { rows: ['HH.HH', 'HHHHH', '.HHH.', '..H..'], colors: { H: 0xff5c93 } }

// The ten seconds when everything happens, others in every place: in pixels,
// what the desktop's stage does. What goes by passes behind the singer, whose
// face is never covered; only what rises from the floor comes over the singer
// too. All of it has gone by the time the drop ends.
type Layer = 'on the wall' | 'behind the band' | 'behind the singer' | 'over all'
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
    // Its mirrors in rows, one in a few catching the light as it turns, the side away from it in the shade.
    c.box(cx, 0, 1, cy - r, 0x8a84b0)
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        if (Math.hypot(x, y) > r + 0.4) continue
        const glint = (Math.floor(wild.past * 2.5) + x + 3 * y + 5 * r) % 7 === 0
        c.dot(cx + x, cy + y, glint ? 0xffffff : x + y > r / 2 ? 0x6a61a8 : y % 2 ? 0x9a92d4 : 0xc4bdf2)
      }
    }
  },
  // The alarm, its red lamps swelling and fading by turns along the wall, a
  // second each way, and the coolant floods the room, a rubber duck on it.
  datacenter: (c, m, wild, layer) => {
    const deep = (m.level === 'small' ? 0.3 : 0.36) * m.H * during(wild, 0.4, 1.6)
    if (layer === 'over all') flood(c, m, deep, 0x1fa79a, 0xd6fff6, 0.55)
    if (layer === 'behind the singer' && m.level !== 'small') {
      const x = Math.round(gone(wild) * (m.W + 9)) - 9
      c.art(x, Math.round(m.H - deep - 4 + 0.8 * Math.sin(m.t * 2)), DUCK.rows, DUCK.colors)
    }
    if (layer !== 'on the wall') return
    for (const [i, x] of along(m.W, [0.13, 0.33, 0.62, 0.79, 0.97]).entries()) {
      const lit = swell(2 * (wild.past + i))
      const glow = (0.2 + 0.5 * lit) * during(wild, 0)
      for (let y = 0; y < m.floor; y++) for (let far = -9; far <= 9; far++) c.tint(x + far, y, 0xff2a2a, glow * Math.max(0, 1 - Math.hypot(far, 1.3 * y) / 10))
      c.box(x - 1, 0, 3, 2, mix(0x882222, 0xff6655, lit))
    }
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
      for (const x of lampsOf(m)) blaze(c, paced(m.t, 3), x, m.floor + 1, 1.1 * m.floor * during(wild, 0))
      return
    }
    const r = random(53)
    for (let i = 0; i < m.W / 6; i++) {
      const [x, slow, from] = [r() * m.W, 2.6 + r() * 2, r() * 3]
      const up = (wild.past - from) / slow
      if (up > 0 && wild.left > slow * (1 - (up % 1))) c.art(Math.round(x + 2 * Math.sin(up * 7 + i)), Math.round(m.H - (up % 1) * (m.H + 5)), LITTLE_HEART.rows, LITTLE_HEART.colors)
    }
  },
  // A wrecking ball on its chain, a Claude in a hard hat riding it, swings from
  // one wall to the other, and there is a burst where it hits.
  rave: (c, m, wild, layer) => {
    if (layer !== 'behind the singer' || m.level === 'small') return
    const r = m.level === 'big' ? 4 : 3
    const swings = Math.max(0, wild.past - 0.6) / 1.8
    const x = Math.round(m.W * (0.5 - 0.41 * Math.cos(Math.PI * swings)))
    const y = Math.round(m.floor - r + 1 - (m.floor + 4) * (1 - during(wild, 0, 0.8)))
    const side = Math.round(swings) % 2 ? 1 : -1
    if (swings > 0.5 && wild.left > 1 && Math.abs(swings - Math.round(swings)) < 0.14) c.art(x + side * r - 5, y - 4, BURST.rows, BURST.colors)
    c.line(x + (m.W / 2 - x) * 0.12, 0, x, y - r, 0x9a94b4)
    c.disc(x, y, r, 0x4a4560)
    for (let i = -r; i <= r; i++) for (const j of [0, 1]) c.dot(x + i, y + j, (i + j + 2 * r) % 4 < 2 ? 0xffe45e : 0x17141c)
    c.dot(x - 1, y - r + 1, 0x8f89ac)
    claude(c, SMALL, x, y - r + 1, SKIN, { lift: 0, hands: 1 }, (_, hx, hy) => {
      c.box(hx - 1, hy - 1, 10, 1, 0xffd23b)
      c.box(hx + 1, hy - 2, 6, 1, 0xffd23b)
    })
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
    const past = paced(wild.past, 2.5)
    for (let i = 0; i < m.W / 3; i++) {
      const [x, slow, from] = [r() * m.W, 3.5 + r() * 2, r()]
      if (past > from * 2) c.tint(x + Math.sin(past + i), ((past / slow + from) % 1) * m.H, 0xb8aca8, 0.8 * during(wild, 0))
    }
  },
  // A soprano in a horned helmet holds her high note, a thread of light as far as
  // the wall; and an elephant that runs from it takes her along on its back.
  teatro: (c, m, { past }, layer) => {
    if (m.level === 'small') return
    const { x: stand, top } = plinthOf(m)
    const { rows, steps, saddle, sits } = m.level === 'big' ? ELEPHANT.middle : ELEPHANT.small
    const run = ramp(past, 2.4, 4.6)
    const stride = Math.floor(5 * past) % 2
    const [x, y] = [Math.round((m.W + 27) * run) - 27, m.H - 1 - rows.length - 3 - stride]
    const isGone = x + saddle >= stand
    if (layer === 'behind the band' && !isGone) {
      // It climbs over the heads and trembles there, up to the other side.
      for (let i = stand; i < stand + (m.W - stand) * ramp(past, 0.4, 0.8); i++) {
        const high = Math.max(5, top - 5 - (i - stand) / 3) + Math.round(1.6 * Math.sin(0.4 * i - 6 * past))
        for (const [j, color] of [0xffcc44, 0xffffff, 0xffcc44].entries()) c.dot(i, high + j - 1, color)
      }
    }
    if (layer !== 'behind the singer' || run === 1) return
    if (!isGone) plinth(c, m)
    claude(c, SMALL, isGone ? x + saddle : stand, isGone ? y + sits : top - landing(past, 0, top), SKIN, { lift: 0, hands: stride ? 1 : -1, mouth: 1 }, horned)
    c.art(x, y, [...rows, ...(steps[stride] ?? [])], ELEPHANT.colors)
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

function lights(c: Canvas, m: Moment, place: Place) {
  const { at } = m
  const wide = { big: 15, middle: 10, small: 7 }[m.level]
  const out = 1 - ramp(m.t, m.song.outroAt + 1, 2)
  const light = (from: number) => out * ramp(m.t, from, 1.5) * (0.14 + 0.16 * m.heat)
  beam(c, m, at.bassist, 2, wide, place.beams[0], light(m.bassAt))
  beam(c, m, at.keys, 2, wide, place.beams[1], light(m.drumsAt))
  beam(c, m, at.singer, 3, wide * 1.2, 0xfff6d8, 0.2 * ramp(m.t, m.bassAt - 0.8, 1.5))
}

// The crowd of the rave at both edges, Claudes too, seen from behind: arms up,
// jumping by turns, the stage's light along the top of them, a glow stick each.
const FAN = ['L........L', 'X.LLLLLL.X', 'XXXXXXXXXX', '..XXXXXX..', '..XXXXXX..', '..XXXXXX..', '..X.XX.X..']
function crowd(c: Canvas, m: Moment) {
  if (m.level === 'small') return
  const isOn = m.t >= m.drumsAt && m.t < m.song.outroAt + 1
  const many = m.level === 'big' ? 2 : 1
  for (let i = 0; i < 2 * many; i++) {
    const isLeft = i < many
    const x = isLeft ? 11 * i : m.W - 10 - 11 * (i - many)
    const y = m.H - 6 + (i % 2) - (isOn && (m.moves + i) % 2 ? (m.isDrop ? 2 : 1) : 0)
    c.art(x, y, FAN, { X: 0x6a3a3a, L: 0xd08060 })
    c.box(isLeft ? x + 9 : x, y - 3, 1, 3, NEONS[i % 3] ?? GREEN)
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
// is on it, then its closing words. The cloth hangs still and only its edge
// goes by, a gold braid along it: a cloth that slid would be all to write anew,
// time after time. Answers how much of each side it covers.
function curtain(c: Canvas, { song, t, end }: Moment, place: Place) {
  const soft = (u: number) => u * u * (3 - 2 * u)
  const shut = t < end ? 1 - soft(ramp(t, 1.3, 1.5)) : soft(ramp(t, end + 1.7, 1.2))
  const edge = Math.ceil((shut * c.width) / 2)
  if (!edge) return 0
  const [fold, cloth] = place.curtain
  const isLit = lettering(SCENERIES[song.scenery].neon[t < end ? 0 : 1], c.width, c.height)
  for (let i = 0; i < edge; i++) {
    const color = shut < 1 && i === edge - 1 ? BRONZE : mix(fold, cloth, [0, 0.5, 1, 1, 0.6, 0.2][i % 6] ?? 0)
    for (const x of [i, c.width - 1 - i]) {
      for (let y = 0; y < c.height; y++) {
        const isHem = c.height > 10 && y === c.height - 1
        c.dot(x, y, isLit(x, y) ? hex(GOLD) : isHem ? BRONZE : isLit(x - 1, y - 1) ? fold : color)
      }
    }
  }
  return edge
}

// ---------- what each song brings ----------

// What a song puts behind the band, in the story its words tell: it draws on the
// bare wall, and has the album's `room` put its own things before it, or not at
// all. Nearly all of it stands still, and what stands still costs nothing.
type World = (c: Canvas, m: Moment, room: () => void) => Label[] | void

// A board that hangs over the band, its middle at `x`.
const board = (x: number, row: number, text: string, color: number, back: number): Label => ({ row, x: Math.round(x - text.length / 2) - 1, text: ` ${text} `, color, back })

// The board of a clock, which reads the last of its hours to have come: between
// the bassist and the singer, or over the keyboard where the prop is as high.
function clockOf({ t, W, level }: Moment, hours: readonly (readonly [number | undefined, string])[], color: number, back: number): Label[] {
  const text = hours.findLast(([from]) => from !== undefined && t >= from)?.[1] ?? ''
  return level === 'small' ? [] : [board((level === 'big' ? 0.31 : 0.885) * W, 1, text, color, back)]
}

// Words written on the wall one after the other, each in its colour, `shown`
// letters of them.
type Words = readonly (readonly [string, number])[]
function written(row: number, x: number, words: Words, shown = Infinity): Label[] {
  let at = 0
  return words.map(([text, color]) => {
    const from = at
    at += text.length
    return { row, x: x + from, text: text.slice(0, Math.max(0, shown - from)), color, isBehind: true }
  })
}

// A letter in pixels, its top left at `x`, `y`, each of them `kx` wide and `ky` high.
function letter(c: Canvas, x: number, y: number, char: string, color: number, kx = 1, ky = 1) {
  const wide = widthOf(char)
  rowsOfLetter(char).forEach((bits, j) => {
    for (let i = 0; i < wide; i++) if ((bits >> (wide - 1 - i)) & 1) c.box(x + kx * i, y + ky * j, kx, ky, color)
  })
}

// A hill, lit on its left side: its top at `cx`, `top`, its foot `wide` to each side.
function hill(c: Canvas, cx: number, top: number, foot: number, wide: number, color: number, shade: number) {
  for (let y = top; y < foot; y++) {
    const half = Math.round(1 + ((y - top) / (foot - top)) * (wide - 1))
    for (let x = -half; x <= half; x++) c.dot(cx + x, y, x < half * 0.25 ? color : shade)
  }
}

function stars(c: Canvas, foot: number, many: number, seed: number) {
  const r = random(seed)
  for (let i = 0; i < many; i++) c.dot(r() * c.width, 1 + r() * (foot - 2), r() < 0.3 ? 0xeeeeff : 0x7777aa)
}

// The city along the wall, its windows lit where `lamp` gives a colour.
function city(c: Canvas, foot: number, tall: number, color: number, lamp: () => number | undefined) {
  const r = random(23)
  for (let x = 0; x < c.width;) {
    const [wide, high] = [5 + 2 * Math.floor(r() * 3), Math.round(tall * (0.45 + 0.55 * r()))]
    c.box(x, foot - high, wide, high, r() < 0.5 ? color : mix(color, 0xffffff, 0.08))
    for (let y = foot - high + 1; y < foot - 1; y += 2) {
      for (let k = x + 1; k < x + wide - 1; k += 2) {
        const light = lamp()
        if (light !== undefined) c.dot(k, y, light)
      }
    }
    x += wide
  }
}

const HOUSE: Picture = {
  rows: ['....R....', '...RRR...', '..RRRRR..', '.RRRRRRR.', 'RRRRRRRRR', '.BBBBBBB.', '.BLLBLLB.', '.BLLBLLB.', '.BBBBBBB.', '.BBBDDBB.', '.BBBDDBB.'],
  colors: { R: 0x1e6fd9, B: 0x5a4580, D: 0x2a1a33 },
}
const PALM: Picture = {
  rows: ['..GGG.GGG..', '.GGGGGGGGG.', 'GGG.GGG.GGG', 'G..G.B.G..G', '.....B.....', '....B......', '....B......', '....B......', '...B.......', '...B.......', '...B.......'],
  colors: { G: 0x2f7a4a, B: 0x6a4030 },
}
const TRUCK: Picture = { rows: ['YYYYYYYY....', 'YYYYYYYYRRR.', 'YYYYYYYYRCCR', 'YYYYYYYYRRRR', 'RRRRRRRRRRRR', '.KK....KKK..'], colors: { Y: 0xffcc44, R: 0xcc3344, C: 0xaaddff, K: 0x111118 } }
const SHIP: Picture = { rows: ['...WW...', '...WWW..', '...WWWW.', 'B..BB..B', 'BBBBBBBB', '.BBBBBB.'], colors: { W: 0xeeddcc, B: 0x5a3320 } }

// The code on the wall, a line for each one sung before the refrain, and where
// it stands: clear of the heads.
const [NAME, CALL, SIGNS, VALUE] = [0x79c0ff, 0xd2a8ff, 0xaab0b8, 0x7ee787]
const CODE: readonly { row: number; at: number; words: Words }[] = [
  { row: 0, at: 0.125, words: [['tutto', NAME], ['.pronto', CALL], [' = ', SIGNS], ['vero;', VALUE]] },
  { row: 1, at: 0.125, words: [['codice', NAME], ['.pulisci', CALL], ['();', SIGNS]] },
  { row: 0, at: 0.79, words: [['amico', NAME], ['.riposa', CALL], ['();', SIGNS]] },
  { row: 1, at: 0.79, words: [['canto', CALL], ['(', SIGNS], ['te', NAME], [');', SIGNS]] },
]
// The day over the gulf, hour by hour: the sky's colours from the top, then the sea's.
const DAY: readonly (readonly [number, number, number, number])[] = [
  [0x554477, 0x996688, 0xdd9988, 0x556688],
  [0x3377bb, 0x5599cc, 0x88bbdd, 0x336699],
  [0x4488bb, 0x77aacc, 0xccccaa, 0x3377aa],
  [0x553366, 0xaa4466, 0xee8855, 0x774466],
  [0x111133, 0x222244, 0x333355, 0x1a2244],
]

// ---------- a night at the opera ----------

// When a word of the song is sung; never, for one it has not.
const cue = (song: Song, word: string, nth = 0) => wordAt(song, word, nth) ?? Infinity
// Of things that come one after the other, each with its moment, the last to have come.
const latest = <T>(t: number, things: readonly (readonly [number, T])[]) => things.findLast(([from]) => t >= from)

const WOOD = [0x553322, 0x886644, 0xbb9966] as const
const [PAPER, INK] = [0xf2e3bd, 0x5a1222]

// A set: a painted cloth as wide as the stage, behind the band.
type Cloth = (c: Canvas, m: Moment) => void

// How far from each edge the arch opens.
const ARCH = { big: 14, middle: 2, small: 0 }
// Where there is sky to see on the right, between the drummer and the keyboard.
const gapOf = ({ at }: Moment) => Math.round((at.drums + at.keys) / 2)

// A moon of cardboard on two strings, asleep.
function moon(c: Canvas, m: Moment) {
  const [x, y, r] = [gapOf(m), m.H > 22 ? 5 : 4, { big: 4, middle: 3, small: 2 }[m.level]]
  for (const side of [1 - r, r - 1]) c.line(x + side, 0, x + side, y, 0x777799, 0.7)
  c.disc(x, y, r, 0xffeebb)
  for (const side of [-1, 1]) c.box(x + side * (r - 2) - (side > 0 ? 0 : r - 3), y - 1, Math.max(1, r - 2), 1, 0x996644)
  c.box(x - 1, y + r - 2, r > 2 ? 3 : 1, 1, 0xdd8855)
}

// The first set: a night in a garden, cypresses cut out of cardboard.
const garden: Cloth = (c, m) => {
  const { W, floor } = m
  c.bands(0, floor, [0x111133, 0x112244, 0x223366])
  stars(c, floor, W / 5, 17)
  for (let i = 0; 9 * i < W; i++) hill(c, 9 * i + 4, Math.round(floor * ([0.45, 0.62, 0.35, 0.7][i % 4] ?? 0)), floor, 3, 0x336666, 0x224455)
  moon(c, m)
}

// The sun of the refrains, all gold behind the singer, its points cut out like a
// crown's; its rays go as far as the arch, and turn like a machine of the opera's
// as long as there is music.
const glory: Cloth = (c, { W, floor, level, at, beats, song }) => {
  const [cy, r] = [Math.round(0.55 * floor), { big: 11, middle: 8, small: 5 }[level]]
  const wheel = Math.floor(2 * Math.min(beats, song.outroAt / song.beat)) / 4
  for (let y = 0; y < floor; y++) {
    for (let x = 0; x < W; x++) {
      const [far, turn] = [Math.hypot(x - at.singer, y - cy), (Math.atan2(y - cy, x - at.singer) / Math.PI + 1) * 12 + wheel]
      const point = r + 5 * (1 - Math.abs(2 * (turn % 1) - 1))
      c.dot(x, y, far < r ? 0xffcc44 : far < point ? 0xdd8833 : Math.floor(turn) % 2 ? 0x225599 : 0x3377bb)
    }
  }
}

// Behind the scenes: the flats from the back, canvas on bare wood, and over them
// the dark and its ropes.
const flats: Cloth = (c, { W, floor }) => {
  c.box(0, 0, W, floor, 0x221511)
  const top = Math.max(2, floor - 11)
  for (let x = 5; x < W; x += 11) c.line(x, 0, x, top, WOOD[1], 0.5)
  for (let x = -6; x < W; x += 22) {
    c.box(x, top, 21, floor - top, 0x665544)
    c.line(x + 1, floor - 1, x + 19, top + 1, WOOD[0])
    c.line(x + 1, top + 1, x + 19, floor - 1, WOOD[0])
    for (const y of [top, floor - 1]) c.box(x, y, 21, 1, WOOD[2])
    for (const side of [x, x + 19]) c.box(side, top, 2, floor - top, WOOD[1])
  }
}

// The slow air: the deepest night, its stars on strings, each swaying a little.
const heaven: Cloth = (c, m) => {
  const { t, W, floor } = m
  c.bands(0, floor, [0x000022, 0x111144, 0x222255])
  for (let i = 0; 6 * i < W; i++) {
    const [x, y] = [6 * i + 2 + (Math.floor(t / 1.6 + i * 0.37) % 2), Math.round(floor * ([0.3, 0.42, 0.24, 0.6, 0.36][i % 5] ?? 0))]
    c.line(x, 0, x, y - 2, 0x6677aa, 0.3)
    c.art(x - 1, y - 1, ['.G.', 'GWG', '.G.'], { G: 0xddaa44, W: 0xffffcc })
  }
  moon(c, m)
}

// Hangs the set of the moment; the one before it goes up and shows it.
function set(c: Canvas, m: Moment) {
  const { song, t, W, floor } = m
  const sets: [number, Cloth][] = [
    [-9, garden], [cue(song, 'opus! opus!'), glory], [cue(song, 'dietro'), flats], [cue(song, 'sul cartellone'), heaven], [cue(song, 'opus! opus!', 1), glory],
  ]
  const [from, cloth] = latest(t, sets) ?? [0, garden]
  const [, before] = latest(from - 0.1, sets) ?? []
  const hem = Math.round(floor * (1 - ramp(t, from, 1.2)))
  cloth(c, m)
  if (!before || !hem) return
  const under = c.copy()
  before(c, m)
  for (let i = hem * W; i < floor * W; i++) c.dot(i % W, Math.floor(i / W), under[i] ?? 0)
  c.box(0, hem, W, 1, GILT)
}

// A hat folded out of a sheet of paper, on whoever works behind the scenes.
const paperHat = (c: Canvas, x: number, y: number) => [10, 6, 2].forEach((wide, j) => c.box(x + 4 - wide / 2, y - 1 - j, wide, 1, j ? 0xf4f1e4 : 0xccc6b0))

// The curtain of the house, before the band: under its hem there are only feet.
// It goes up as the words say so; and in the end that ends three times it starts
// to fall in each silence, by mistake, and the next chord hurls it up again. The
// stagehand, who wants silence in the house, is taken up by it, every time; the
// last, he stays there.
function velvet(c: Canvas, m: Moment): Label[] {
  const { song, t, W, H, level } = m
  const [side, down] = [ARCH[level], standing(H, level).feet - (level === 'big' ? 2 : 1)]
  const late = (beat: number) => song.outroAt + beat * song.beat
  // Its moves: when each starts, how long it takes, where it leaves the hem.
  const opens = wordAt(song, 'si alza') ?? (song.bassAt ?? 2 * song.bar) - 0.5
  const moves = [[opens, 1.2, -12], [late(2.3), 1.2, 0.7 * down], [late(4), 0.3, 0], [late(5.3), 1.2, 0.7 * down], [late(7), 0.3, 0]] as const
  const hem = Math.round(moves.reduce((y, [from, dur, to]) => y + (to - y) * ramp(t, from, dur), down))
  for (let x = side; x < W - side; x++) {
    c.box(x, 0, 1, hem, mix(VELVET[0], VELVET[1], [0, 0.4, 0.8, 1, 0.8, 0.4][x % 6] ?? 0))
    c.dot(x, hem - 2, GILT)
    if (x % 2) c.dot(x, hem - 1, OLD_GILT)
  }
  if (level === 'big') c.box(W - side, 0, 2, hem, GILT)
  pelmet(c, m)
  const feet = Math.min(H - 1, hem + 10)
  if (feet < 0 || level === 'small') return []
  const [isFirst, isCalling, beat] = [t < song.outroAt, t > cue(song, 'silenzio'), Math.floor(m.beats) % 2]
  const x = isFirst ? plinthOf(m).x : gapOf(m) + beat
  claude(c, SMALL, x, feet, SKIN, { lift: 0, hands: isCalling ? (beat ? 1 : -1) : undefined, isBlinking: blinks(t, 0.7) }, paperHat)
  return isCalling && hem === down ? [board(x - 1, Math.floor((feet - 13) / 2), 'SILENZIO!', INK, PAPER)] : []
}

// Where the opera's pieces stand, left of the singer, clear of an arm in the air:
// their middle, the floor there, and the top of the pedestal.
function plinthOf({ H, level, at }: Moment) {
  const { front, back, feet } = standing(H, level)
  const x = Math.round(at.singer - (front.w + back.w) / 2) - { big: 3, middle: 4, small: 2 }[level]
  const high = Math.max(0, Math.min(5, feet - back.w - 3))
  return { x, s: back, feet, top: feet - high }
}

function plinth(c: Canvas, m: Moment) {
  const { x, s, feet, top } = plinthOf(m)
  const half = s.w / 2 + 1
  c.box(x - half, top, 2 * half, feet - top, 0x776f88)
  c.box(x - half, top, 2 * half, 1, 0xccc6d8)
  c.box(x + half - 2, top + 1, 2, feet - top - 1, 0x555066)
}

// A Claude in marble, with a crown: its head, and the rest of it.
const STATUE = {
  colors: { M: 0xeeeaf2, S: 0xaaa4bb, K: 0x332d44, C: 0xffcc44, D: 0xbb8822 },
  small: { head: ['C.CDDC.C', 'MMMMMMMS', 'MKMMMMKS', 'MMMMMMMS', 'MMMKKMMS'], rest: ['MMMMMMMMMMSS', 'MMMMMMMMMMSS', '..M.M..M.S..', '..M.M..M.S..'] },
  middle: {
    head: ['C..C.CC.C..C', 'CCDCCDDCCDCC', 'MMMMMMMMMMMS', 'MMKMMMMMMKMS', 'MMKMMMMMMKMS', 'MMMMMMMMMMMS', 'MMMMKKKKMMMS', 'MMMMMMMMMMMS'],
    rest: ['MMMMMMMMMMMMMMSS', 'MMMMMMMMMMMMMMSS', '..MMMMMMMMMMMS..', '..MM.MM..MM.MS..', '..MM.MM..MM.MS..', '..MM.MM..MM.MS..'],
  },
}
const crown = (c: Canvas, x: number, y: number, s: Body) => {
  const art = s.w > 8 ? STATUE.middle.head.slice(0, 2) : STATUE.small.head.slice(0, 1)
  c.art(x, y - art.length, art, STATUE.colors)
}

// The statue on its pedestal, and what is written there: the masterpiece, the
// «capolavoro», loses its «capo» with the head, which rolls to its feet. «Da
// capo» is "from the head": three times it is put back, upside down, back to
// front, and right. It comes off again as everybody bows. In the refrains the
// statue is alive, and dances.
function statue(c: Canvas, m: Moment): Label[] {
  const { song, t, H, end } = m
  const { x, s, feet, top } = plinthOf(m)
  const at = (word: string, nth?: number) => cue(song, word, nth)
  const [from, way] = latest(t, [
    [at('lavoro', 1), 'off'], [at('da capo'), 'upside down'], [at('da capo', 1), 'back to front'], [at('da capo', 2), 'on'],
    [at('da capo', 3), 'upside down'], [at('da capo', 4), 'on'], [end + 0.3, 'off'],
  ]) ?? [0, 'on']
  plinth(c, m)
  if (m.isDrop && way === 'on') {
    claude(c, s, x, top, STATUE.colors.M, moveOf(m, s, 0, 1, top), crown)
    return []
  }
  const { colors, [s.w > 8 ? 'middle' : 'small']: { head, rest } } = STATUE
  const [left, neck, since, isOff] = [x - s.w / 2, top - rest.length - head.length, t - from, way === 'off']
  // It wobbles on the first half of the word, falls on the rest, and hops where it lands.
  const wobble = t >= at('capolavoro') && t < at('lavoro', 1) ? (Math.floor(5 * t) % 2 ? 1 : -1) : 0
  const down = isOff ? ramp(since, 0, 0.55) : 0
  const hop = since > (isOff ? 0.55 : 0) && since < (isOff ? 0.9 : 0.25) ? 2 : 0
  c.art(left - 2, top - rest.length, rest, colors)
  c.art(
    left + wobble - Math.round((s.w / 2 + 1) * down), Math.round(neck + (H - head.length - neck) * down * down) - hop,
    way === 'upside down' ? [...head].reverse() : head, way === 'back to front' ? { ...colors, K: colors.M } : colors,
  )
  if (t < song.finaleAt) sculptor(c, m)

  const [, name] = latest(t, [
    [at('lavoro'), 'LAVORO'], [at('non sempre'), 'CAPOLAVORO'], [at('lavoro', 1), 'LAVORO'], [at('da capo', 2), 'CAPOLAVORO'], [end + 0.3, 'LAVORO'],
  ]) ?? [0, 'OPUS']
  // In the middle, clear of the head on the floor and of the singer's microphone.
  const plate = { row: Math.floor((feet - 1) / 2), x: Math.min(x - (way === 'on' ? Math.round(name.length / 2) : 1), x + s.w / 2 - name.length), text: name, color: INK, back: 0xffcc66 }
  if (isOff || since > 1.5) return [plate]
  return [plate, board(left - 3.5, Math.floor(neck / 2) + 2, way === 'on' ? 'SÌ!' : 'NO!', 0xffffff, way === 'on' ? 0x228844 : 0xaa2233)]
}

// Whoever is at work at the piece on the pedestal, where there is room for one
// more at its left: a step nearer to it, or back to have a look.
function worker(c: Canvas, m: Moment, isNear: boolean, pose: Partial<Pose>, tool: (x: number, y: number) => void) {
  const { x, s } = plinthOf(m)
  if (m.level !== 'big' && x - s.w - 8 < m.at.bassist) return
  claude(c, SMALL, x - s.w / 2 - (isNear ? 6 : 9), m.H - 1, SKIN, { lift: 0, ...pose }, (_, hx, hy) => {
    paperHat(c, hx, hy)
    tool(hx, hy)
  })
}

// A mallet in one of a small Claude's hands, on its left or its right: up, or
// down on something, that splinters.
function mallet(c: Canvas, x: number, y: number, side: -1 | 1, isDown: boolean) {
  const [hand, head] = [side < 0 ? x : x + 7, y + (isDown ? 4 : -3)]
  c.line(hand, y + 3, hand + 2 * side, isDown ? head : head + 2, WOOD[1])
  c.box(hand + 2 * side - 1, head, 3, 2, 0x8890aa)
  if (isDown) for (const i of [-3, 3]) c.dot(hand + 2 * side + i, y + 3, 0xffffff)
}

// The sculptor gives it a blow to a beat; then, hands in the air.
function sculptor(c: Canvas, m: Moment) {
  const isLost = m.t >= cue(m.song, 'capolavoro')
  const isNear = !isLost && Math.floor(m.beats) % 8 < 6
  const isUp = Math.floor(m.beats) % 2 === 1
  worker(c, m, isNear, isLost ? { hands: isUp ? 1 : -1 } : { arms: [0, isNear && isUp ? 2 : 0] }, (x, y) => isNear && mallet(c, x, y, 1, !isUp))
}

// How far over its place something still is that falls there at `from`: down in a
// quarter of a second, and a little hop.
const landing = (t: number, from: number, high: number) => (t < from + 0.25 ? Math.round(high * (1 - ramp(t, from, 0.25) ** 2)) : t < from + 0.4 ? 1 : 0)

// Letters of gold as wide and as tall as asked, a dark edge all round them, so
// that they are read over anything. A word falls to its place all together at
// `from`; what has a moment for each letter then hops, a letter at a time.
function poster(c: Canvas, { t, moves }: Moment, from: number | readonly number[], x: number, y: number, text: string, kx: number, ky: number, gap = kx) {
  let left = x
  for (const [i, char] of [...text].entries()) {
    const at = typeof from === 'number' ? from : from[i] ?? Infinity
    const hop = at !== from && t > at + 1.7 && moves % 6 === 2 * i ? 1 : 0
    const top = y - hop - landing(t, at, y + 5 * ky)
    if (t >= at) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [0, 0]] as const) letter(c, left + dx, top + dy, char, dx || dy ? 0x441111 : hex(GOLD), kx, ky)
    left += kx * widthOf(char) + gap
  }
}

// The song's number, each figure on its syllable, up against the singer: large
// where it hides no more than half of the bassist.
function figures(c: Canvas, m: Moment) {
  const { song, t, level, at } = m
  const n = [0, 1, 2].findLast(k => t >= cue(song, 'cinque', k)) ?? 0
  const { front, back, feet } = standing(m.H, level)
  const right = at.singer - front.w / 2 - back.arm - 1
  const kx = right - 16 >= at.bassist ? 2 : 1
  const ky = Math.max(1, Math.min(kx + 1, Math.floor((feet - 2) / 5)))
  poster(c, m, ['cinque', 'punto', 'sei'].map(word => cue(song, word, n)), right - 7 * kx - 2, feet - 5 * ky, '5.6', kx, ky, 1)
}

// Heads that come up along the front of the stage from `from` to `to`, one here
// one there in `spread` seconds: with a `mouth` it is the choir, in its wigs.
function heads(c: Canvas, m: Moment, from: number, to: number, spread: number, mouth?: number) {
  const { t, W, H, at, level } = m
  if (t < from || t > to + 1) return
  const r = random(61)
  for (let x = 5, i = 0; x < W; x += 10, i++) {
    const up = Math.min(ramp(t, from + spread * r(), 0.25), 1 - ramp(t, to + 0.3 * r(), 0.25))
    if (!up || Math.abs(x - at.singer) < 12) continue
    const isChoir = mouth !== undefined
    const hop = isChoir && (m.moves + i) % 2 ? 1 : 0
    claude(c, SMALL, x, H + 9 - hop - Math.round((level === 'small' ? 4 : 6) * up), i % 2 ? BACK : SKIN, { lift: 0, mouth, isBlinking: blinks(t, 1.1 * i) }, isChoir ? wig : i % 3 ? undefined : paperHat)
  }
}

// The helmet of a soprano of the old school, horns, and the braids under it.
const HELMET: Picture = {
  rows: ['H..........H', 'HH........HH', '.HH.LLLL.HH.', '..HSSSSSSH..', '..SSSGGSSS..', '............', '.Y........Y.', '.Y........Y.', '.Y........Y.', '.R........R.'],
  colors: { H: 0xfff6dd, L: 0xeef0f8, S: 0x9aa0b8, G: 0xffcc44, Y: 0xffcc44, R: 0xee3355 },
}
const horned = (c: Canvas, x: number, y: number) => c.art(x - 2, y - 5, HELMET.rows, HELMET.colors)

// Who sews, who puts together, who rehearses, who sings: each trade's word, how
// it stands, and what it has in its hands, down or up.
const TRADES: readonly (readonly [string, Partial<Pose>, (c: Canvas, x: number, y: number, isDown: boolean) => void])[] = [
  ['cuce', { arms: [1, 0] }, (c, x, y, isDown) => {
    const k = isDown ? 4 : 0
    c.line(x + 4, y + 5, x - 2, y + k, 0xff5566)
    c.box(x + 1, y + 5, 8, 3, VELVET[2])
    c.line(x - 2, y - 3 + k, x - 2, y + 1 + k, 0xffffff)
  }],
  ['monta', { arms: [1, 0] }, (c, x, y, isDown) => {
    paperHat(c, x, y)
    c.box(x - 2, y + 6, 11, 2, WOOD[2])
    mallet(c, x, y, -1, isDown)
  }],
  // A ruff, and a skull to talk to.
  ['prova', { arms: [2, 0] }, (c, x, y, isDown) => {
    c.box(x - 1, y + 4, 10, 1, 0xffffff)
    c.art(x - 4, Math.max(0, y - 4) + (isDown ? 1 : 0), ['.WWW.', 'WKWKW', 'WWWWW', '.W.W.'], { W: 0xf4f1e4, K: BLACK })
  }],
  ['canta', { hands: 1, mouth: 1 }, horned],
]
// Each comes up on its word, at work in a booth of bare wood with its name on it:
// four in a row on a large stage, otherwise one in the place of the other.
function trades(c: Canvas, m: Moment): Label[] {
  const { song, t, W, H, level } = m
  const spots = level === 'big' ? along(W, [0.165, 0.33, 0.675, 0.825]) : [plinthOf(m).x]
  return TRADES.filter(([word]) => t >= cue(song, word)).slice(-spots.length).map(([word, pose, wear], i) => {
    const x = spots[i] ?? 0
    const top = H - 11 + Math.round(11 * (1 - ramp(t, cue(song, word), 0.2)))
    c.box(x - 7, top, 14, 11, WOOD[1])
    c.box(x - 6, top + 1, 12, 10, 0x221511)
    claude(c, SMALL, x, top + 9, SKIN, { lift: 0, ...pose }, (_, hx, hy) => wear(c, hx, hy, Math.floor(2 * m.beats) % 2 === 1))
    return board(x, H / 2 - 1, word.toUpperCase(), INK, 0xffcc66)
  })
}

// The playbill of the evening; and as the words say whose the opera is, somebody
// comes with a brush and pastes another name over the author's: yours.
function playbill(c: Canvas, m: Moment): Label[] {
  const { song, t, level } = m
  const { x, feet } = plinthOf(m)
  const isYours = t >= cue(song, 'tua')
  const top = Math.max(1, feet - (level === 'big' ? 17 : 12))
  for (const side of [-5, 4]) c.box(x + side, feet - 2, 1, 2, WOOD[1])
  c.box(x - 7, top, 14, feet - 2 - top, GILT)
  c.box(x - 6, top + 1, 12, feet - 4 - top, PAPER)
  const row = Math.ceil((top + 1) / 2)
  const last = Math.floor((feet - 4) / 2) - (level === 'big' ? 1 : 0)
  if (last - row > 2) c.art(x - 3, 2 * row + (last - row > 3 ? 3 : 2), LITTLE_HEART.rows, { H: 0xcc2244 })
  if (t >= cue(song, "ma l'opera")) {
    const up = Math.floor(2 * m.beats) % 2 ? 2 : 0
    worker(c, m, !isYours || up > 0, { arms: [0, up] }, (hx, hy) => {
      c.line(hx + 9, hy + 3 - up, hx + 11, hy - 1 - up, WOOD[2])
      c.box(hx + 10, hy - 3 - up, 3, 2, 0xffffff)
    })
  }
  return [
    { row, x: x - 4, text: 'OPUS 5.6', color: INK, back: PAPER },
    { row: last, x: x - 5, ...(isYours ? { text: '  DI TE  ', color: 0xffffff, back: 0xcc2244 } : { text: 'DI CLAUDE', color: INK, back: PAPER }) },
  ]
}

// The conductor from behind, down in the pit before the drums: a ribbon on his
// wig, black tails, both hands in the air and a baton that beats time for
// everybody. Behind the scenes he is not seen; when all is played he turns round
// and bows.
function conductor(c: Canvas, m: Moment) {
  const { song, t, H, at, level, end } = m
  if (level === 'small' || (t >= cue(song, 'dietro') && t < cue(song, 'sul cartellone'))) return
  if (t >= end) {
    claude(c, SMALL, at.drums, H + 2, SKIN, { lift: 0, bow: t < end + 1.5 ? 2 : 0 }, wig)
    return
  }
  // Three taps, as they are heard, and then the time.
  const up = (t < 6 * song.beat ? Math.max(0, Math.floor(8 * (m.beats - 5.5)) + 1) : m.moves) % 2
  claude(c, SMALL, at.drums, H + 2, 0x2a2230, { lift: 0, hands: up ? 1 : -1 }, (_, x, y) => {
    c.art(x, y - 2, ['.WWWWWW.', 'WWWWWWWW', 'WAWWWWAW', 'WAWWWWAW', 'WWWWWWWW', '.WRRRRW.', '...WW...', '...WW...'], { W: POWDER, A: ASH, R: 0xcc2244 })
    c.box(x - 3, y - 2 + up, 2, 1, SKIN)
    c.box(x + 9, y - 1 - up, 2, 1, SKIN)
    c.line(x + 11, y - 1 - up, x + 14, y - 1 - 4 * up, 0xffffff)
  })
}

// The cannon of the overtures, where a large stage has room for it: rolled in at
// the end of the slow air, a shot on every bar of the last refrain, and with the
// last chord a bunch of flowers.
const CANNON: Picture = {
  rows: ['.........HKK.', '.......HKKKKK', '.....HKKKKKK.', '...HKKKKKK...', '.HKKKWWWW....', 'KKKKWDWWDW...', '.KKKWWGGWW...', '..KKWWGGWW...', 'TTTTWDWWDW...', '.....WWWW....'],
  colors: { K: 0x33334a, H: 0x8888a4, W: 0xaa7744, D: 0x4a2f16, G: GILT, T: 0x7a4f24 },
}
function cannon(c: Canvas, m: Moment): Label[] {
  const { song, t, W, H, bandEnd } = m
  const start = partsOf(song, 'drop').at(-1)?.start ?? Infinity
  if (m.level !== 'big' || t < start - 3) return []
  const isLast = t >= bandEnd
  const since = isLast ? t - bandEnd : m.isDrop ? (t - start) % song.bar : Infinity
  const [x, y] = [W - Math.round((W - gapOf(m) - 1) * ramp(t, start - 3, 2)) - (since < 0.25 ? 1 : 0), H - 1 - CANNON.rows.length]
  const [mx, my] = [x + 13, y - 1]
  c.art(x, y, CANNON.rows, CANNON.colors)
  // A flash, then the smoke goes up in three puffs, the smallest the first to vanish.
  if (since < 0.25) for (const [r, color] of [[2.5, 0xff8844], [1.5, 0xffdd66]] as const) c.disc(mx, my, r, color)
  else for (const [i, r] of [2.5, 2, 1.5].entries()) if (since < 1.4 - 0.3 * i) c.disc(mx + 2 * i, my - 2 * i - 3 * since, r, i % 2 ? 0xbbb4cc : 0xddd8e8)
  if (isLast && since > 0.3) c.art(mx - 5, my - 4, ['...YY', 'PP.YYRR', 'PP.G.RR', '.G.G.G', '..GGG', '...G'], { P: 0xff6f91, Y: 0xffdd66, R: 0xee3355, G: 0x559944 })
  return since < 0.9 && !isLast ? [board(mx + 2, Math.floor((H - 5) / 2), 'BUM!', 0xffcc66, 0xc8102e)] : []
}

// «Su il sipario, amici miei!»: four in tutus go by, arm in arm, and come back
// the other way in the last refrain.
function ballet(c: Canvas, m: Moment) {
  const { song, t, W, H } = m
  for (const n of [0, 1]) {
    const u = ramp(t, cue(song, 'su il sipario', n), 2 * song.bar)
    if (u <= 0 || u >= 1) continue
    const wear = (x: number, y: number) => c.art(x - 2, y - 1, ['....RRRR', '', '', '', '', '.PPPPPPPPPP', 'WWWWWWWWWWWW'], { R: 0xff6f91, P: 0xffaacc, W: 0xffdde8 })
    parade(c, m, (W + 62) * (n ? 1 - u : u) - 8, 4, wear, H - 1)
  }
}

// «SEI TU!»: "six", and "it is you": the two words as tall as there is room for,
// one at each side of the singer, and an arrow that points at whoever is reading, at
// the prompt under the stage.
function closing(c: Canvas, m: Moment) {
  const { song, t, W, H, at, level } = m
  const [wall, near, you] = [ARCH[level], standing(H, level).front.w / 2 + 2, cue(song, 'tu!')]
  const ky = Math.max(1, Math.min(3, Math.floor((H - 6) / 5)))
  const kx = Math.max(1, Math.min(3, 2 * ky, Math.floor((at.singer - near - wall - 2) / 11)))
  const [middle, top] = [Math.round((at.singer + near + W - wall) / 2), Math.max(1, H - 5 * ky - 6)]
  poster(c, m, cue(song, 'sei', 2), Math.round((wall + at.singer - near - 11 * kx) / 2), top, 'SEI', kx, ky)
  poster(c, m, you, middle - Math.round(4.5 * kx), top, 'TU!', kx, ky)
  if (t < you) return
  const [tip, tall] = [H - 1 - (Math.floor(m.beats) % 2), Math.min(5, H - top - 5 * ky - 1)]
  for (const [color, wide] of [[0x441111, 1], [0xff5566, 0]] as const) for (let j = 0; j < tall; j++) c.box(middle - j - wide, tip - j, 2 * j + 1 + 2 * wide, 1, color)
}

// Roses for everybody when it is all over: thrown from the house, they stay
// where they fall.
function roses(c: Canvas, { song, t, W, H }: Moment) {
  const r = random(37)
  for (let i = 0; i < W / 8; i++) {
    const [x, late, foot] = [r() * W, 3 * r(), H - 2 - Math.floor(4 * r())]
    const u = ramp(t, song.outroAt + 9 * song.beat + late, 0.8)
    if (u) c.art(Math.round(x + 8 * (1 - u)), Math.round(foot + (6 - 60 * u) * (1 - u)), ['RR...', 'RRGGG'], { R: i % 2 ? 0xee3355 : 0xff6f91, G: 0x559944 })
  }
}

// Somebody up in a box thinks at each silence that it is over, and says so; and
// when it is, the whole house does.
function applause({ song, t, W, H, level }: Moment): Label[] {
  const beat = (t - song.outroAt) / song.beat
  const [, text] = latest(beat, [[2.6, 'BRAVI!'], [4, 'OPS…'], [5.2, ''], [5.6, 'BRAVI!'], [7, 'OPS…'], [8, ''], [9.2, Math.floor(beat) % 2 ? 'BRAVI!' : 'BIS! BIS!']]) ?? []
  return text && level !== 'small' ? [board(W - 2 - text.length / 2, level === 'big' ? Math.floor((H - 16) / 2) : 2, text, INK, PAPER)] : []
}

// What the opera has before the band: the piece of the moment beside the singer,
// the curtain, the ballet; before them the conductor in his pit, the cannon, the
// heads along the front, and the roses.
function opera(c: Canvas, m: Moment): Label[] {
  const { song, t } = m
  const at = (word: string, nth?: number) => cue(song, word, nth)
  const pieces: [number, ((c: Canvas, m: Moment) => Label[] | void) | null][] = [
    [at('mi chiamo') - 1, statue], [at('cinque'), figures], [at('dietro'), trades], [at('sul cartellone'), playbill],
    [at('opus! opus!', 1), statue], [at('cinque', 1), figures], [at('da capo', 3), statue], [climaxAt(song), null],
    [at('cinque', 2), figures], [at('sei', 2), closing], [song.outroAt + 4 * song.beat, statue],
  ]
  const [, piece] = latest(t, pieces) ?? []
  const labels = [...piece?.(c, m) ?? [], ...velvet(c, m)]
  ballet(c, m)
  if (piece !== closing) conductor(c, m)
  labels.push(...cannon(c, m), ...applause(m))
  heads(c, m, at('siamo'), at('cuce') - 0.7, 1.6)
  for (const [n, { start, end }] of partsOf(song, 'drop').entries()) heads(c, m, start - 0.4, Math.min(at('cinque', n), end) - 0.4, 0.2, mouthAt(song, t))
  roses(c, m)
  return labels
}

const WORLDS: Record<SceneryId, World> = {
  // In the garland's place a climbing rose: it grows along the wall while the
  // song asks, and blooms with the refrain, a flower after the other.
  rosa: (c, { t, W, song, level }) => {
    const grown = W * (0.2 + 0.8 * ramp(paced(t, 2), 3, song.finaleAt - 5))
    const at = (x: number) => (level === 'small' ? 1 : 3) + Math.round(1.6 * Math.sin(x * 0.27))
    for (let x = 0; x < grown; x++) {
      c.dot(x, at(x), 0x3f8f45)
      if (x % 4 === 1) c.box(x, at(x) + (x % 8 === 1 ? 1 : -1), 2, 1, 0x6fb055)
    }
    for (let i = 0; 11 * i + 7 < grown; i++) {
      const [x, y] = [11 * i + 7, at(11 * i + 7)]
      if (t < song.finaleAt + 0.12 * i) c.box(x, y - 1, 2, 2, 0xb3123f)
      else c.art(x - 2, y - 2, ['.RRR.', 'RRPRR', 'RPPPR', 'RRPRR', '.RRR.'], { R: 0xdd2255, P: 0xff88aa })
    }
  },
  // The code is written on the wall as it is sung; with the refrain it is all green.
  codice: (_c, { t, W, song, level }, room) => {
    if (level === 'small') return room()
    const isDone = t >= song.finaleAt
    return CODE.flatMap(({ row, at, words }, i) => {
      const long = words.reduce((sum, [text]) => sum + text.length, 0)
      const line: Words = isDone ? [...words.map(([text]) => [text, GREEN] as const), [' ✓', GREEN]] : words
      return written(row, Math.round(at * W), line, isDone ? long + 2 : Math.floor(9 * (t - (song.lines[i]?.start ?? 0))))
    })
  },
  // The way to production: each stop lights up as the song gets there, and the
  // truck that takes it all there goes by.
  golive: (c, { t, W, H, level, song }, room) => {
    room()
    const leaves = lineAt(song, 'dev') ?? Infinity
    c.art(Math.round(ramp(paced(t, 7), leaves, 7) * (W + 12)) - 12, H - 7, TRUCK.rows, TRUCK.colors)
    if (level === 'small') return
    const stops: [string, number][] = [['DEV', leaves], ['QAS', wordAt(song, 'qas') ?? 0], ['PRD', song.finaleAt]]
    return along(W, [0.15, 0.3, 0.815]).map((x, i) => {
      const [name, at] = stops[i] ?? ['', 0]
      return board(x, 1, name, t >= at ? 0x001a08 : 0x8888aa, t >= at ? GREEN : 0x222233)
    })
  },
  // A wall of question marks, hearts at the last refrain; the books it has
  // read; and what each player answers.
  domanda: (c, { t, W, H, floor, level, song, at }, room) => {
    if (level === 'small') return room()
    const last = partsOf(song, 'drop').at(-1)?.start ?? 0
    const r = random(19)
    // Clear of the name in the corner.
    const marks = Array.from({ length: Math.floor(W / 2) - 5 }, (_, i): Label => {
      const [row, x, k] = [Math.floor((r() * floor) / 2), 10 + 2 * i, r()]
      return t > last + 0.02 * i
        ? { row, x, text: '♥', color: mix(0x552244, 0xff5c93, k), isBehind: true }
        : { row, x, text: '?', color: mix(0x44307a, 0xb79aff, k), isBehind: true }
    })
    ;[0xcc4466, 0x44aa77, 0xddaa44, 0x4477bb, 0x8855bb].forEach((color, i) => t > 8 + 0.7 * i && c.box(2 + ((i * 3) % 4), H - 2 - i, 9 - (i % 3), 1, color))
    const answers: [string, string, number][] = [['numero', '42', at.bassist], ['segnale', '▂▄▆', at.drums], ['errore', '!', at.keys]]
    const isSaid = (word: string) => [0, 1].some(nth => {
      const from = wordAt(song, word, nth)
      return from !== undefined && t >= from && t < from + 3
    })
    return [...marks, ...answers.filter(([word]) => isSaid(word)).map(([, text, x]) => board(x, 0, text, BLACK, 0xffffff))]
  },
  // The data that fly, one and zero, down between the racks under a thin moon;
  // in the refrain they are all there is.
  hana: (c, { t, W, floor, level, at, isDrop }, room) => {
    if (!isDrop) room()
    const [x, r] = [at.singer - (level === 'small' ? 9 : 14), level === 'small' ? 3 : 4]
    c.disc(x, 4, r, 0xddddbb)
    c.disc(x + 2, 3, r - 1, 0x112233)
    if (level === 'small') return
    const places = isDrop ? Array.from({ length: Math.floor(W / 4) }, (_, i) => 4 * i + 1) : along(W, [0.115, 0.205, 0.245, 0.625, 0.745, 0.845, 0.99])
    return places.flatMap((x, k) => Array.from({ length: Math.floor(floor / 2) }, (_, row): Label => {
      const past = (Math.floor(2 * t) + 5 * k + 9 - row) % (isDrop ? 6 : 9)
      return { row, x, text: (row * 7 + k * 3) % 5 < 2 ? '0' : '1', color: mix(0x112233, 0x55ffcc, [1, 0.7, 0.45, 0.25][past] ?? 0), isBehind: true }
    }).filter(({ color }) => color !== 0x112233))
  },
  // The city out of a window as wide as the wall, its lights out one by one as
  // it falls asleep; two racks work on among the houses, and the day comes with
  // the last words.
  turno: (c, m) => {
    const { t, W, floor, level, song, bassAt } = m
    const dawn = Math.round(6 * ramp(t, song.outroAt - 4, 9)) / 6
    c.bands(0, floor, [0x1a1a44, 0x2a2a66, 0x443a77, 0x554488].map((color, i) => mix(color, [0x6677aa, 0xaa88aa, 0xee9988, 0xffbb88][i] ?? 0, dawn)))
    if (dawn < 0.5) stars(c, floor, W / 6, 3)
    c.disc(Math.round(0.39 * W), 4, level === 'small' ? 2 : 3, mix(0xeeeecc, 0xffbb88, dawn))
    const r = random(31)
    city(c, floor, 0.7 * floor, mix(0x11152b, 0x445070, dawn), () => (bassAt + r() * (song.finaleAt + 25) > t || r() < 0.05 ? 0xffcc66 : undefined))
    const leds = random(7)
    for (const x of along(W, [0.3, 0.79])) rack(c, t, x, Math.round(0.45 * floor), floor, leds)
    return clockOf(m, [
      [0, '22:00'], [lineAt(song, 'luce'), '00:00'], [wordAt(song, 'due'), '02:00'], [wordAt(song, 'tre'), '03:00'],
      [partsOf(song, 'break')[0]?.start, '04:00'], [partsOf(song, 'drop')[1]?.start, '05:00'], [song.outroAt, '07:00'],
    ], 0xff6655, 0x1a0a0a)
  },
  // The sea the colour of wine, up to the columns' feet; the sun goes down on it
  // and a ship sails home.
  tempio: (c, { t, W, H, floor, level, at, end }, room) => {
    const far = floor - 3
    c.bands(0, far, [0x221133, 0x332255, 0x553366, 0x774477])
    c.disc(at.singer, far - 11 + Math.round((11 * t) / end), level === 'big' ? 11 : 8, 0xffbb66)
    c.bands(far, H, [0x773355, 0x662244, 0x551133, 0x441133])
    c.art(Math.round((W + 16) * ramp(paced(t, 2.5), 3, end - 8)) - 10, far - 4, SHIP.rows, SHIP.colors)
    room()
    c.bands(floor, H, [0x662244, 0x551133, 0x441133])
    const drift = Math.floor(1.5 * t)
    for (let y = far; y < H; y += 2) for (let x = 0; x < W; x++) if ((x + (y % 4 ? drift : -drift) + 5 * y + 4 * W) % 11 < 4) c.dot(x, y, y < floor ? 0xaa5577 : 0x994466)
  },
  // The wind and the rain, that do not depend on us; at the refrain they give
  // way to a rainbow.
  stoa: (c, { t, W, floor, level, song }, room) => {
    const clear = Math.round(4 * ramp(t, song.finaleAt, 0.8)) / 4
    c.bands(0, floor, [0x222233, 0x222a44, 0x333a55].map((color, i) => mix(color, [0x4477aa, 0x6699bb, 0x99bbcc][i] ?? 0, clear)))
    if (clear === 1) {
      const [cx, rx, ry] = [W / 2, 0.42 * W, floor - 1]
      ;[0xdd4455, 0xee8844, 0xeecc55, 0x55aa66, 0x4477cc].forEach((color, k) => {
        for (let x = 0; x < W; x++) {
          const u = 1 - ((x - cx) / (rx - 1.6 * k)) ** 2
          if (u > 0) for (const y of [0, 1]) if (t > song.finaleAt + 0.8 + (1.5 * x) / W) c.dot(x, floor + y - Math.sqrt(u) * (ry - k), color)
        }
      })
    }
    room()
    if (clear) return
    const r = random(13)
    for (let i = 0; i < W / 14; i++) c.art(Math.round(14 * i + 4 * r()) - 3, 1 + (i % 2), CLOUD.rows, { C: 0x777b99, D: 0x4a5072 })
    if (level === 'small') return
    const rows = Math.floor(floor / 2)
    return Array.from({ length: Math.round(W / 4) }, (_, i): Label => {
      const [x, row] = [Math.floor(r() * W), (Math.floor(5 * t) + Math.floor(20 * r())) % (rows + 1)]
      return { row: 2 + row, x: x - row, text: '/', color: i % 3 ? 0x6677aa : 0xaabbdd, isBehind: true }
    })
  },
  // Two peaks with the moon between them, and the vapours that creep over the floor.
  delfi: (c, { t, W, H, floor, at, isDrop }, room) => {
    c.bands(0, floor, [0x111133, 0x222255, 0x443366])
    stars(c, floor, W / 6, 9)
    c.disc(at.prop + 3, 4, 3, 0xddddbb)
    hill(c, Math.round(0.29 * W), 3, floor, 0.17 * W, 0x55507a, 0x3a3560)
    hill(c, Math.round(0.8 * W), 2, floor, 0.17 * W, 0x55507a, 0x332f58)
    room()
    const drift = Math.floor(1.5 * t)
    for (let y = floor + 1; y < H; y += 2) for (let x = 0; x < W; x++) if ((x + (y % 4 === 1 ? drift : -drift) + 9 * y + 4 * W) % 23 < 14) c.tint(x, y, isDrop ? 0xffdd99 : 0xccbbee, 0.3)
  },
  // The garden of the Lyceum; and when the song says who a friend is, the two
  // players at the sides have one each, another themselves who does what they do.
  liceo: (c, m, room) => {
    const { t, W, H, floor, level, at, song } = m
    c.bands(0, floor, [0x335577, 0x558899, 0x99aa88])
    for (let i = 0; 13 * i < W; i++) hill(c, 13 * i + 6, i % 2 ? 4 : 2, floor, 3, 0x336644, 0x224433)
    c.box(0, floor - 2, W, 2, 0x3a6a44)
    room()
    const from = lineAt(song, 'altro me') ?? 0
    if (t < from) return
    const near = Math.round(ramp(paced(t, 6), from, 1) * { big: 9, middle: 6, small: 4 }[level])
    const { back, feet } = standing(H, level)
    claude(c, back, at.bassist + near, feet, 0xd8b89c, moveOf(m, back, m.bassAt, 0, feet), PLACES.antico.hat)
    claude(c, back, at.keys + near, feet, 0xd8b89c, moveOf(m, back, 0.2, 1, feet), PLACES.antico.hat)
  },
  // The three stars, each lit as it is named, a heart as large as the wall
  // around the singer, and candles along the front.
  principio: (c, { t, W, H, floor, level, song, at, beats, isDrop }, room) => {
    c.bands(0, floor, [0x1a0a2a, 0x2a1133, 0x441a3a])
    stars(c, floor, W / 5, 21)
    room()
    const wide = level === 'big' ? 3 : 2
    if (t >= song.finaleAt) {
      const color = mix(0x881a44, 0xaa2255, isDrop ? swell(2 * beats) : 0)
      const k = Math.round(4 * ramp(t, song.finaleAt, 0.6)) / 4
      const [left, high] = [at.singer - 7 * wide, 6 * wide]
      for (let y = 0; y < high; y++) for (let x = 0; x < 14 * wide; x++) if (HEART[Math.floor(y / wide)]?.[Math.floor(x / (2 * wide))] === 'H') c.tint(left + x, y - 1, color, k)
    }
    for (let x = 4; x < W && level !== 'small'; x += 9) {
      if (t < 0.4 + 0.04 * x) continue
      c.box(x, H - 2, 1, 2, 0xddccbb)
      c.dot(x, H - 3, Math.floor(2 * t + x) % 5 ? 0xffcc55 : 0xff8844)
    }
    const names: [string, number][] = [['mav', 0.295], ['m2v', 0.625], ['m4v', 0.8]]
    return names.flatMap(([name, place]) => {
      const from = wordAt(song, name) ?? Infinity
      if (t < from) return []
      const x = Math.round(place * W)
      const k = 1 - 0.6 * ramp(t, from, 1.5)
      c.line(x - 3, 2, x + 3, 2, 0xffeeaa, 0.5 + 0.5 * k)
      c.line(x, 0, x, 5, 0xffeeaa, 0.5 + 0.5 * k)
      c.box(x - 1, 1, 3, 3, 0xffffff)
      return level === 'small' ? [] : [{ row: 3, x: x - 1, text: name.toUpperCase(), color: 0xffddee }]
    })
  },
  // The wall as an equalizer, and over the keyboard the battery, that fills up
  // refrain by refrain, over the brim too.
  batteria: (c, { t, W, floor, level, beats, isDrop, song, bassAt }, room) => {
    room()
    const isQuiet = t < bassAt || t >= song.outroAt
    const r = random(Math.floor(beats / (isDrop ? 1 : 2)))
    for (let x = 1; x < W - 3; x += 5) {
      const high = isQuiet ? 1 : Math.round((isDrop ? 0.85 : 0.5) * (floor - 3) * (0.3 + 0.7 * r()))
      const color = x < W / 2 ? mix(GREEN, CYAN, (2 * x) / W) : mix(CYAN, MAGENTA, (2 * x) / W - 1)
      c.box(x, floor - 1 - high, 4, high, mix(BLACK, color, 0.3))
      c.box(x, floor - 2 - high, 4, 1, mix(BLACK, color, 0.8))
    }
    if (level === 'small') return
    const drops = partsOf(song, 'drop')
    const isOver = t >= (drops.at(-1)?.start ?? Infinity)
    const full = Math.min(5, Math.floor(1 + (4 * t) / (drops[0]?.start ?? t)))
    const [x, back] = [Math.round(0.885 * W) - 7, isOver ? 0xffdd44 : full < 3 ? 0xee7733 : GREEN]
    c.box(x - 1, 1, 14, 4, 0xccccdd)
    c.box(x + 13, 2, 1, 2, 0xccccdd)
    const text = `${isOver ? 200 : 20 * full}%`.padStart(8).padEnd(12)
    const cells = Math.round((12 * full) / 5)
    return [
      { row: 1, x, text: text.slice(0, cells), color: BLACK, back, isBehind: true },
      { row: 1, x: x + cells, text: text.slice(cells), color: 0xffffff, back: 0x222233, isBehind: true },
    ]
  },
  // The transports on their belt, one by one into production: stuck and red in
  // the breaks, green in the drops; and how late it is.
  cutover: (c, m, room) => {
    room()
    const { t, W, floor, part, isDrop, beats, song } = m
    const row = Math.floor((floor - 5) / 2)
    c.box(0, 2 * row + 4, W, 1, 0x555566)
    const isStuck = part === 'break'
    const way = isStuck ? 0 : Math.floor(beats) * (isDrop ? 2 : 1)
    const isDone = isDrop || t >= song.outroAt
    const [box, tape] = isDone ? [0x22884a, 0xccffdd] : isStuck ? [0x882233, 0xffccd0] : [0x885a33, 0xffe0aa]
    const crates = Array.from({ length: Math.ceil(W / 11) + 1 }, (_, i): Label => {
      const x = 11 * i + (way % 11) - 11
      c.box(x, 2 * row, 7, 4, box)
      return { row: row + 1, x: x + 2, text: isDone ? ' ✓ ' : isStuck ? 'RC8' : String(901 + ((((i - Math.floor(way / 11)) % 9) + 9) % 9)), color: tape, isBehind: true }
    })
    const [night, late] = partsOf(song, 'break')
    const [first, second] = partsOf(song, 'drop')
    return crates.concat(clockOf(m, [
      [0, '03:00'], [night?.start, '03:59'], [first?.start, '04:00'], [late?.start, '05:30'], [second?.start, '06:00'], [wordAt(song, 'buongiorno'), '07:00'],
    ], 0xff5555, 0x1a0808))
  },
  // The clock of a Friday afternoon, half past five as it is sung, and as it
  // strikes six the wall is gone: a beach, palms, the sun behind the singer.
  venerdi: (c, m, room) => {
    const { t, W, H, floor, level, song, at, part } = m
    const free = song.finaleAt
    if (t < free) {
      room()
      const count = ['tre', 'due', 'uno'].findLastIndex(word => t >= (wordAt(song, word) ?? Infinity))
      if (part === 'break' && count >= 0) {
        for (const x of along(W, [0.13, 0.335, 0.785])) letter(c, x, level === 'small' ? 1 : 4, String(3 - count), MAGENTA)
      }
      return clockOf(m, hours(song), 0xffaa44, 0x1a1008)
    }
    const sea = floor - 3
    c.bands(0, sea, [0x332266, 0x552d80, 0x884090, 0xbb5588])
    c.disc(at.singer, sea - 3, level === 'big' ? 13 : level === 'middle' ? 10 : 6, 0xffcc44)
    c.bands(sea, floor, [0x2277aa, 0x3399bb])
    c.bands(floor, H, [0xccaa77, 0xbb9966, 0xaa8855])
    const drift = Math.floor(1.5 * t)
    for (let x = 0; x < W; x++) if ((x + drift) % 12 < 5) c.dot(x, floor - 1, 0xddeeff)
    for (const x of along(W, [0.31, 0.79])) c.art(x - 5, Math.max(0, floor - 11), PALM.rows, PALM.colors)
    // Out of the dark of the room, not all of a sudden.
    const dusk = 1 - Math.round(4 * ramp(t, free - 0.1, 0.7)) / 4
    if (dusk) for (let y = 0; y < H; y++) c.line(0, y, W - 1, y, BLACK, dusk)
    return clockOf(m, [[free, '18:00'], [partsOf(song, 'drop').at(-1)?.start, 'WEEKEND!']], 0x001a08, GREEN)
  },
  // The night of the fable, and with the first refrain the castle comes up out
  // of it, flags on its towers.
  favola: (c, { t, W, floor, level, song, moves }, room) => {
    c.bands(0, floor, [0x000011, 0x110a2a, 0x221144])
    stars(c, floor, W / 4, 8)
    room()
    const down = floor - Math.round(floor * ramp(t, song.finaleAt - 0.2, 1))
    if (down === floor) return
    const stone = 0x5a4f99
    for (let x = 0; x < W; x++) c.box(x, floor + down - 5 - (x % 6 < 3 ? 1 : 0), 1, 6, stone)
    for (const [i, x] of along(W, [0.14, 0.33, 0.61, 0.79, 0.98]).entries()) {
      const [half, top] = [i % 2 ? 5 : 4, down + (level === 'small' ? 3 : 6) - (i % 2)]
      c.box(x - half, top, 2 * half, floor - top, mix(stone, 0xffffff, 0.2))
      c.box(x + half - 2, top, 2, floor - top, stone)
      for (let k = 0; k <= 4; k++) c.box(x - half - 1 + k, top - 1 - k, 2 * (half + 1 - k), 1, k % 2 ? 0xdd3a99 : 0xbb2a80)
      c.box(x - 1, top + 2, 2, 2, 0xffcc55)
      c.box(x, top - 7, 1, 2, 0xaaaacc)
      c.box(x + 1, top - 7 + ((moves + i) % 2), 3, 1, GREEN)
    }
    c.box(0, floor, W, 1, PLACES.rave.edge)
  },
  // The gulf seen between the columns, Vesuvius smoking over it, and a whole day
  // that goes by.
  meridiana: (c, { t, W, floor, end }, room) => {
    const at = Math.min(3.99, (4 * t) / end)
    const [from, to] = [DAY[Math.floor(at)], DAY[Math.floor(at) + 1]]
    const hour = (i: number) => mix(from?.[i] ?? 0, to?.[i] ?? 0, Math.round(4 * (at % 1)) / 4)
    const shore = floor - 4
    c.bands(0, shore, [hour(0), hour(1), hour(2)])
    const u = paced(t, 1) / (0.86 * end)
    if (u < 1) c.disc(0.12 * W + 0.8 * W * u, shore - (shore - 3) * Math.sin(Math.PI * u), 2, 0xffee99)
    c.bands(shore, floor, [hour(3), mix(hour(3), BLACK, 0.2)])
    const [green, shade] = [mix(0x668866, hour(0), 0.35), mix(0x446655, hour(0), 0.45)]
    hill(c, Math.round(0.36 * W), 3, shore, 0.16 * W, green, shade)
    hill(c, Math.round(0.78 * W), 4, shore, 0.12 * W, green, shade)
    c.box(Math.round(0.36 * W) - 1, 2, 3, 1, 0xbbaaaa)
    c.box(Math.round(0.36 * W) + 1, 1, 4, 1, 0x998899)
    room()
  },
  // A window as wide as the wall that shows a window that shows a window: one
  // more at every refrain, all of them the same desk.
  scrivania: (c, { t, W, floor, song, at, moves, isDrop, level }, room) => {
    room()
    const many = t < (lineAt(song, 'accendo') ?? 0) ? 0 : 1 + partsOf(song, 'drop').filter(d => t >= d.start).length + (isDrop ? 1 : 0)
    return Array.from({ length: Math.min(4, many) }, (_, k): Label[] => {
      const half = Math.round(0.37 * W * 0.68 ** k)
      const [x, row] = [at.singer - half, k + (level === 'small' ? 0 : 1)]
      const isLit = isDrop && moves % 4 === k
      c.box(x, 2 * row, 2 * half, floor - 2 * row - k, isLit ? 0x77ccff : 0x4466bb)
      c.box(x + 1, 2 * row + 2, 2 * half - 2, floor - 2 * row - k - 3, [0x111a3a, 0x16224a, 0x1c2c5c, 0x24386e][k] ?? 0)
      return level === 'small' ? [] : written(row, x + 1, [['♥ ', 0xffaacc], ['scrivania', isLit ? BLACK : 0xffffff]])
    }).flat()
  },
  // A street of houses behind the band: one after the other the lights come on
  // in them, as SAP gets there.
  casa: (c, { t, W, floor, level, song, moves, isDrop }, room) => {
    room()
    const many = Math.ceil(W / 11)
    const top = floor - HOUSE.rows.length
    // First those that are seen between one player and the next.
    const order = [3, 8, 1, 6, 10, 4, 0, 9, 11, 5, 2, 12, 7].filter(i => i < many)
    return Array.from({ length: many }, (_, i): Label[] => {
      const isLit = t > 6 + (order.indexOf(i) / many) * (song.outroAt - 14)
      const hop = isDrop && isLit && (moves + i) % 4 === 0 ? 2 : 0
      c.art(11 * i, top - hop, HOUSE.rows, { ...HOUSE.colors, L: isLit ? 0xffcc66 : 0x2a1a3a, ...(isLit ? {} : { R: 0x44447a, B: 0x443a66 }) })
      return isLit && level !== 'small' ? written(Math.floor((top - hop + 3) / 2), 11 * i + 3, [['SAP', 0xffffff]]) : []
    }).flat()
  },
  // A night at the opera: the curtain goes up on a painted night; the refrains
  // have a sun, the work behind the scenes its bare wood, the slow air its stars.
  sipario: (c, m, room) => {
    set(c, m)
    room()
  },
}

// What some songs have before the band, beside the singer, instead of a thing on a box.
const BESIDE: Partial<Record<SceneryId, (c: Canvas, m: Moment) => Label[]>> = { sipario: opera }

// ---------- the stage ----------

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

// How big the band is and where its feet are: the singer's, then the others',
// who stand a step behind, and how much higher the drummer is.
function standing(H: number, level: Level) {
  const { front, back } = { big: { front: LARGE, back: MIDDLE }, middle: { front: MIDDLE, back: SMALL }, small: { front: SMALL, back: SMALL } }[level]
  // In four rows their feet are out of the picture, so there is room to hop.
  const foot = H <= 8 ? H + 1 : H - 1
  const feet = H <= 10 ? foot : H - { big: 4, middle: 3, small: 2 }[level]
  return { front, back, foot, feet, riser: level === 'small' ? (H > 10 ? 1 : 0) : H > 22 ? 4 : 3 }
}

const HEART = ['.HH.HH.', 'HHHHHHH', 'HHHHHHH', '.HHHHH.', '..HHH..', '...H...']

function stage(m: Moment) {
  const { song, t, W, H, floor, level } = m
  const c = canvas(W, H)
  const place = PLACES[ambienceOf(song)]
  c.bands(0, floor, place.wall.map((color, i) => mix(color, place.beams[i % 2] ?? 0, 0.14 * m.heat)))
  c.bands(floor, H, place.floor)
  c.box(0, floor, W, 1, place.edge)
  const boards = WORLDS[song.scenery](c, m, () => place.room(c, m)) ?? []
  const { at } = m
  lights(c, m, place)
  const chaos = (layer: Layer) => m.wild && CHAOS[ambienceOf(song)](c, m, m.wild, layer)
  chaos('on the wall')
  // Whatever is drawn from here on stands before the words on the wall.
  const wall = c.copy()
  if (level === 'big') {
    c.box(1, 3, 11, 10, mix(place.heart, BLACK, 0.7))
    c.box(2, 4, 9, 8, 0x140c1c)
    c.art(3, 5, HEART, { H: mix(place.heart, 0xffffff, Math.floor(m.beats) % 2 ? 0.25 : 0) })
  }
  sparks(c, m, place.sparks)
  if (m.wild) rain(c, m, m.wild)
  chaos('behind the band')

  const { front, back, foot, feet, riser } = standing(H, level)
  const player = { c, m, place, s: back, feet }
  drummer({ ...player, cx: at.drums, feet: feet - riser })
  bassist({ ...player, cx: at.bassist })
  keyboardist({ ...player, cx: at.keys })
  const beside = BESIDE[song.scenery]
  if (beside) boards.push(...beside(c, m))
  else if (level === 'big' || (level === 'middle' && W >= 78)) prop(c, m, place, at.prop, H - 1)
  chaos('behind the singer')
  singer({ ...player, s: front, cx: at.singer, feet: foot })
  if (ambienceOf(song) === 'rave') crowd(c, m)
  chaos('over all')

  // The notes fly behind the sign, which lights up with the song and changes as it closes.
  const labels = [...boards, ...notes(m, at.singer)]
  const [open, close] = SCENERIES[song.scenery].neon
  const isClosing = t >= song.outroAt + 1
  const text = ` ${m.wild ? wildSign(song) : isClosing ? close : open} `
  const lit = isClosing ? ramp(t, song.outroAt + 1, 0.8) : ramp(t, 0.2, 1) * (1 - ramp(t, song.outroAt + 0.4, 0.6))
  if (level !== 'small' || H > 12) labels.push({ row: level === 'big' && H > 22 ? 1 : 0, x: at.singer - Math.floor(text.length / 2), text, color: mix(BOARD, place.sign, lit), back: BOARD })
  if (level !== 'small') labels.push({ row: 0, x: 1, text: 'M2V-MDO', color: place.sign, back: BOARD })
  // Nobody shouts over a board, nor right beside it.
  const isOver = (a: Label, b: Label) => a.row === b.row && a.x <= b.x + b.text.length && b.x <= a.x + a.text.length
  labels.push(...shouts(m, place).filter(shout => !boards.some(sign => (sign.back !== undefined || !sign.isBehind) && isOver(sign, shout))))
  const edge = curtain(c, m, place)

  return { c, wall, labels: edge ? labels.filter(({ x, text }) => x >= edge && x + text.length <= W - edge) : labels }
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

const UPPER = 0x2580
const LOWER = 0x2584
const SPACE = 0x20
// The terminal's own colour, the shortest there is to write: a cell with no
// character in it has that for its letters.
const NONE = 0x1000000
// How bright a colour looks, near enough.
const light = (color: number) => 2 * ((color >> 16) & 255) + 4 * ((color >> 8) & 255) + (color & 255)

// A frame: for each cell, row by row, its character and its two colours, as a
// Raster takes them.
export type Frame = { columns: number; rows: number; cells: Uint32Array }

export function frameAt(song: Song, second: number, size: Fit): Frame {
  const { columns, rows } = size
  const t = Math.min(Math.max(0, second), song.duration)
  const cells = new Uint32Array(3 * columns * rows)
  const put = (x: number, row: number, code: number, color: number, back: number) => {
    if (x < 0 || x >= columns || row < 0 || row >= rows) return
    cells.set([code, color === NONE ? NONE : shown(color), shown(back)], 3 * (row * columns + x))
  }
  if (size.stage) {
    const { c, wall, labels } = stage(momentOf(song, t, size))
    for (let row = 0; row < size.stage; row++) {
      for (let x = 0; x < columns; x++) {
        // The brighter of the two is always the letter's, so along a shape's edge,
        // above it or below, a colour is written once for many cells.
        const [top, bottom] = [shown(c.get(x, 2 * row)), shown(c.get(x, 2 * row + 1))]
        if (top === bottom) put(x, row, SPACE, NONE, top)
        else if (light(top) > light(bottom)) put(x, row, UPPER, top, bottom)
        else put(x, row, LOWER, bottom, top)
      }
    }
    for (const { row, x, text, color, back, isBehind } of labels) {
      if (row < 0 || row >= size.stage) continue
      ;[...text].forEach((char, i) => {
        if (x + i < 0 || x + i >= columns || (char === ' ' && back === undefined)) return
        const [top, bottom] = [c.get(x + i, 2 * row), c.get(x + i, 2 * row + 1)]
        const at = 2 * row * columns + x + i
        if (isBehind && (wall[at] !== top || wall[at + columns] !== bottom)) return
        put(x + i, row, char.charCodeAt(0), color, back ?? mix(top, bottom, 0.5))
      })
    }
  }
  const write = (row: number, letters: Letter[], from: number, played = 0) => {
    for (let x = 0; x < columns; x++) put(x, row, SPACE, NONE, x < played ? PLAYED : STRIP)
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
