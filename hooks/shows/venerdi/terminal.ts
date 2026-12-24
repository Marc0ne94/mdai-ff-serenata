import type { Cast, Paint, Terminal } from '../../engine/contract'
import { between, onNow, ramp } from '../../kit/time'
import { HEIGHT, WIDTH } from '../../kit/where'
import type { Canvas, Picture } from '../../terminal/canvas'
import { canvas, mix } from '../../terminal/canvas'
import { frame, inWindow, isPane, pool, stars } from '../../terminal/shapes'
import type { View } from '../../terminal/view'
import { inColumns, inRows, paced } from '../../terminal/view'
import type { Mark } from './stage'
import { AFTER, bowsAt, CATCHES, DUSK, flightOf, HORIZON, hoursOf, THICK, wayOf } from './stage'

// Venerdì in a terminal: the same office with the same sea behind it, and the wave as
// tall as there is room for, at every size; then the evening, and the fire. The clock
// is where the window is, the balloon where there is room beside the singer.

type Now = Cast<Mark>

const [WHITE, IRON] = [0xffffff, 0x333333]

const SPRITZ: Picture = { rows: ['...SS', 'WOOSS', 'WOOOW', '.OOO.', '..W..', '.WWW.'], colors: { W: 0xe8f4ff, O: 0xff6a1a, S: 0xffcc55 } }

// ---------- the clock in the window ----------

// The same hours as in the app, the day over the hour, or before it where the glass is low:
// high enough to be read over whoever plays the keys, his arms up too.
const clock: Paint<Mark> = (c, view, cast) => {
  const { t, glass } = view
  if (!glass) return
  inWindow(c, view, g => g.box(0, 0, g.width, g.height, 0x111111))
  frame(c, view, IRON)
  const middle = glass.x + glass.w / 2
  const row = glass.h < 4 ? 0 : 1
  // The wave goes over it, too: there is nothing to read then.
  if (waterAt(view, Math.round(middle) - lipOf(view, cast), 2 * row + 2) !== undefined) return
  const [day, hour] = [t < cast.marks.midnight ? 'VEN' : 'SAB', onNow(t, hoursOf(cast), '')]
  const ink = t < cast.marks.six ? 0xcccccc : 0xffb02e
  const says = (at: number, text: string, color: number) => ({ row: at, x: Math.round(middle - text.length / 2), text, color, isBehind: true })
  return glass.h < 6 ? [says(row, `${day} ${hour}`, ink)] : [says(row, day, 0x999999), says(row + 1, hour, ink)]
}

// ---------- the way of the wave ----------

// It goes by whole pixels, so that it is the same wave all the way: the column its lip is
// in, and the first one that is still dry.
const lipOf = (view: View, cast: Now) => Math.round(inColumns(view, between(view.t, wayOf(cast))))
const dryFrom = (view: View, cast: Now) => lipOf(view, cast) - Math.round(inColumns(view, THICK))

// ---------- the balloon ----------

// It sways by a column, and bows by two as the wave goes by, all at once: so it is up again
// sooner than in the app.
const SMILE = ['..YYY..', '.LYYYY.', 'YYKYKYY', 'YYYYYYY', 'YKYYYKY', '.YKKKY.', '..YYY..', '...O...']
const balloon: Paint<Mark> = (c, { t, H, level, at: { piece } }, cast) => {
  const since = t - bowsAt(cast)
  const bows = since > 0 && since < 0.9 ? 2 : 0
  const x = piece - (level === 'middle' ? 1 : 2) + (Math.floor(t / 4.5) % 2)
  c.line(x + bows, H - 7, piece, H - 4, 0xddddee)
  c.box(piece - 1, H - 3, 3, 2, 0x8a8d95)
  c.dot(piece + 2, H - 3, 0x8a8d95)
  c.art(x - 3 + bows, H - 14, SMILE, { Y: 0xffd23b, L: 0xfff3b0, K: 0x1a1a1a, O: 0xe0a800 })
}

// ---------- the office ----------

// The computer, on its desk and on the sand.
const AWAKE = ['SSSSSSSSS', 'SDDDDDDDS', 'SDWDDDWDS', 'SDWDDDWDS', 'SDDDDDDDS', 'SDDWWWDDS', 'SSSSSSSSS', '...SSS...']
const OFF = AWAKE.map(row => row.replaceAll('W', 'D'))

// Its windows: from where to where each is along the wall, and whether the lamp before it
// is still on; and how far down the glass the roofs outside begin, every four columns.
const WINDOWS = [[0.04, 0.21, true], [0.245, 0.43, false], [0.575, 0.785, true]] as const
const ROOFS = [0.3, 0.6, 0.45, 0.2, 0.7]

const office: Paint<Mark> = (c, { W, H, floor, level }) => {
  c.box(0, 0, W, floor, 0x555555)
  c.box(0, floor, W, H - floor, 0x444444)
  c.box(0, floor, W, 1, IRON)
  const [top, tall] = [level === 'small' ? 2 : 3, Math.round(floor * 0.36)]
  for (const [from, to, isOn] of WINDOWS) {
    const [left, right] = [Math.round(from * W), Math.round(to * W)]
    c.box(left - 1, top - 1, right - left + 2, tall + 2, IRON)
    for (let x = left; x < right; x++) {
      const roofs = tall * (ROOFS[Math.floor(x / 4) % ROOFS.length] ?? 0)
      for (let y = 0; y < tall; y++) c.dot(x, top + y, y > roofs ? 0x777777 : 0x999999)
    }
    c.box(Math.round((left + right) / 2), top, 1, tall, IRON)
    if (level !== 'small') c.box(left + 3, 1, right - left - 6, 1, isOn ? 0xeeeeee : 0x777777)
  }
  if (level === 'small') return
  // As high as the computer on it, at least.
  const desk = Math.max(AWAKE.length, floor - 5)
  c.box(0, desk, level === 'big' ? 17 : 9, 1, 0x999999)
  c.art(0, desk - AWAKE.length, AWAKE, { S: 0xaaaaaa, D: 0x666666, W: WHITE })
  // The papers beside it.
  if (level === 'big') for (let y = 1; y < 5; y++) c.box(11, desk - y, 5, 1, y % 2 ? 0xcccccc : 0xaaaaaa)
}

// ---------- the sea behind it ----------

// Its colours by day, from the top down, and those the night turns them into.
const [DAY, NIGHT] = [
  { sky: [0x223377, 0x554499, 0xaa66aa, 0xee8888, 0xffaa77, 0xffdd99], sea: [0x2288aa, 0x22aabb, 0x55ccbb, 0x99eedd], sand: [0xffdd99, 0xeebb88, 0xddaa77] },
  { sky: [0x110033, 0x220044, 0x331155, 0x442266, 0x553377, 0x664488], sea: [0x223366, 0x223377, 0x334488, 0x555599], sand: [0x775566, 0x664455, 0x553355] },
]
const PALM = ['..GG.GGG...', '.GGGGGGGGG.', 'GG.GDGGG.GG', 'G..GBDG...G', '..G.B.G....']
const palmOf = ({ level }: View) => ({ x: level === 'big' ? 0 : -2, y: 2 })
// Where the sun goes down, and where the fire is afterwards.
const sunOf = ({ at, hasPiece }: View) => Math.round((at.bassist + (hasPiece ? at.piece : at.singer)) / 2)

const beach: Paint<Mark> = (c, view, { marks: { sunset, switchesOff } }) => {
  const { t, W, H, floor, level } = view
  const dusk = paced(ramp(t, sunset + AFTER, DUSK), 6)
  // Whatever is of one colour by day and of another by night.
  const lit = (day: number, night: number) => mix(day, night, dusk)
  const bands = (top: number, foot: number, what: 'sky' | 'sea' | 'sand') => c.bands(top, foot, DAY[what].map((day, i) => lit(day, NIGHT[what][i] ?? day)))
  const [horizon, sun, r] = [Math.round(inRows(view, HORIZON)), sunOf(view), level === 'big' ? 3 : 2]
  bands(0, horizon, 'sky')
  if (dusk === 1) stars(c, horizon, 12, 11)
  // It goes down a row at a time; and as it touches the sea already, it reddens sooner than
  // in the app.
  const down = Math.round((2 * r + 1) * ramp(t, sunset, 3))
  c.disc(sun, horizon - r + down, r, onNow(t, [[sunset + 0.6, 0xffbb44], [sunset + 1.2, 0xff7733]], 0xffeebb))
  bands(horizon, floor, 'sea')
  bands(floor, H, 'sand')
  for (let y = horizon + 1; y < floor - 1; y += 2) c.box(sun - 2, y, 4, 1, lit(0xffeebb, 0x335588))
  // The foam, that comes and goes.
  const ebb = Math.floor(t / 3) % 2
  for (let x = 0; x < W; x++) if ((x + ebb) % 9 < 6) c.dot(x, floor - ((x + ebb) % 9 < 3 ? 1 : 0), lit(WHITE, 0x7788bb))
  if (level === 'small') return
  const palm = palmOf(view)
  c.line(palm.x + 5, palm.y + 4, palm.x + 3, floor + 1, lit(0x885533, 0x332244))
  c.art(palm.x, palm.y, PALM, { G: lit(0x33aa77, 0x114455), D: lit(0x227755, 0x113344), B: lit(0x664433, 0x332244) })
  const isOff = t >= switchesOff
  c.art(level === 'big' ? 7 : 0, floor - 7, isOff ? OFF : AWAKE, { S: lit(0xeeddcc, 0x555577), D: isOff ? 0x112244 : 0x3377ff, W: lit(WHITE, 0x8899cc) })
}

// Both on the whole wall, each on its side of the wave; but for the clock, with its frame
// and its sill, that is a pixel wider at each end.
const world: Paint<Mark> = (c, view, cast) => {
  const { W, H, glass } = view
  const edge = Math.min(W, Math.max(0, dryFrom(view, cast)))
  const sill = glass && glass.y + glass.h
  for (const [paint, from, to] of [[beach, 0, edge], [office, edge, W]] as const) {
    if (from === to) continue
    const all = canvas(W, H)
    paint(all, view, cast)
    for (let y = 0; y < H; y++) for (let x = from; x < to; x++) if (!isPane(view, x, y, y === sill ? 2 : 1)) c.dot(x, y, all.get(x, y))
  }
}

// ---------- the wave ----------

// In the units of the stage, from its lip: its back, as far as the tip; and the hollow
// under this, its top and its foot.
const TIP = 128
const BACK = [[-400, 224], [-320, 206], [-262, 156], [-206, 82], [-148, 22], [-84, 0], [10, 0], [64, 14], [100, 46], [120, 94], [TIP, 118]] as const
const HOLLOW = {
  top: [[-34, 140], [-20, 104], [0, 82], [24, 68], [56, 66], [88, 80], [112, 100], [TIP, 118]],
  foot: [[-34, 140], [-26, 172], [6, 206], [64, 224]],
} as const
// Where, at each height, its back ends and its face begins.
const FACE = [[34, 40], [48, -20], [70, -58], [116, -84], [160, -90], [200, -62], [224, -20]] as const
// The water it comes with, in front of everybody.
const SURF = [[-400, 224], [-280, 200], [-200, 190], [-30, 186], [22, 199], [96, 224]] as const

// So many columns, in those units.
const inUnits = ({ W }: View, columns: number) => (columns * WIDTH) / W

// The colour of the wave in a pixel, if it is there, so many columns from the lip: its
// foam, that ends in claws, one every other column; its face; its back, with stripes on it.
function waterAt(view: View, fromLip: number, row: number) {
  const [x, y] = [inUnits(view, fromLip), ((row + 0.5) * HEIGHT) / view.H]
  const deep = y - between(x, BACK)
  if (x > TIP || deep < 0) return undefined
  const foam = x < -210 ? 0 : x < -50 ? 20 : fromLip % 2 ? 34 : 60
  if (deep < foam) return deep < foam - 10 ? WHITE : 0xaaddee
  if (x > -34 && y > between(x, HOLLOW.top) && y < between(x, HOLLOW.foot)) return undefined
  const behind = between(y, FACE) - x
  if (behind < 0) return y < 90 ? 0x99eedd : y < 160 ? 0x44ccdd : 0x22aacc
  return Math.floor(behind / 24) % 3 === 2 ? 0x44aadd : y < 112 ? 0x2277bb : 0x115599
}

const wave: Paint<Mark> = (c, view, cast) => {
  const lip = lipOf(view, cast)
  for (let y = 0; y < view.H; y++) {
    for (let x = 0; x < view.W; x++) {
      const color = waterAt(view, x - lip, y)
      if (color !== undefined) c.dot(x, y, color)
    }
  }
}

const surf: Paint<Mark> = (c, view, cast) => {
  const lip = lipOf(view, cast)
  for (let x = 0; x < view.W; x++) {
    const top = Math.round(inRows(view, between(inUnits(view, x - lip), SURF)))
    c.dot(x, top, WHITE)
    for (let y = top + 1; y < view.H; y++) c.tint(x, y, 0x22aacc, 0.7)
  }
}

// ---------- the evening ----------

// The fire, and what it is once it has been given the ties.
const FIRES = [['.RR..', '.ROR.', 'ROYOR', 'ROYOR'], ['..RR.', '.ROR.', 'ROYOR', 'ROYOR']]
const BLAZES = [
  ['...R...', '..RR...', '..ROR..', '.RROR..', '.ROORR.', 'RROYOR.', 'ROYYYOR', 'ROYYYOR'],
  ['....R..', '...RR..', '..ROR..', '..RORR.', '.RROOR.', '.ROYORR', 'ROYYYOR', 'ROYYYOR'],
]
// Where the sun was; on a middle stage a column further from the balloon.
const fireOf = (view: View) => ({ x: sunOf(view) - (view.level === 'middle' ? 1 : 0), foot: view.H - (view.level === 'small' ? 2 : 3) })

const fire: Paint<Mark> = (c, view, { marks: { kindles, fed } }) => {
  const { t, level } = view
  if (t < kindles) return
  const { x, foot } = fireOf(view)
  const isFed = t >= fed
  // The light around it, in two rings, the inner one brighter.
  const [warm, wide] = [0.4 * paced(ramp(t, kindles, CATCHES), 4), isFed ? 5 : 3]
  pool(c, x, foot, 3 * wide, wide, 0xffaa55, far => warm * (far < 0.6 ? 1 : 0.5))
  const flames = (isFed && level !== 'small' ? BLAZES : FIRES)[Math.floor(t * 1.5) % 2]!.slice(t < kindles + CATCHES / 2 ? 2 : 0)
  c.art(x - Math.floor(flames[0]!.length / 2), foot - flames.length + 1, flames, { R: 0xff6622, O: 0xffaa33, Y: 0xffeeaa })
}

// ---------- the ties ----------

const [CORAL, YELLOW, BLUE] = [0xff6655, 0xffcc66, 0x66ccff]
const TIE = ['XXX', '.X.', '.X.', 'XXX', 'XXW', 'XWX', 'XXX', '.X.']
const tie = (c: Canvas, x: number, y: number, color: number) => c.art(Math.round(x) - 1, Math.round(y), TIE, { X: color, W: WHITE })

// Up from the first rows and over the fire, and down in it, the yellow one far from the
// balloon, that is yellow too; where there is a whole palm, one is round its neck.
const TIES = [[-3, 1, YELLOW], [2, 0, BLUE], [7, 1, CORAL]] as const
const ties: Paint<Mark> = (c, view, cast) => {
  const { at, marks: { fed } } = cast
  const { t, H, level } = view
  if (level === 'small') return
  const { x, foot } = fireOf(view)
  const [aloft, falls] = flightOf(cast)
  const [up, down] = [1 - (1 - ramp(t, at.from, aloft - at.from)) ** 2, ramp(t, falls, fed - falls) ** 2]
  if (t < fed) for (const [dx, dy, color] of TIES) tie(c, x * up + dx * (1 - down), H * (1 - up) + (foot - 5) * down + dy, color)
  const palm = palmOf(view)
  if (level === 'big') tie(c, palm.x + 4, palm.y + 4 + H * (1 - up), CORAL)
}

export const TERMINAL: Terminal<'evening' | 'ties', Mark> = {
  thing: SPRITZ,
  window: clock,
  piece: balloon,
  setting: { back: world },
  heart: { back: wave, front: surf },
  events: {
    evening: { back: fire },
    ties: { back: ties },
  },
}
