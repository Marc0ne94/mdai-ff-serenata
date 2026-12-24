import type { Paint, Terminal } from '../../engine/contract'
import { between, ramp } from '../../kit/time'
import type { Canvas, Picture } from '../../terminal/canvas'
import { BLACK, mix, MOUTH } from '../../terminal/canvas'
import { SKIN } from '../../terminal/claudes'
import { frame, inWindow } from '../../terminal/shapes'
import type { View } from '../../terminal/view'
import type { Mark } from './stage'
import { GREETS, GROWS, MOONRISE } from './stage'

// Serenata in a terminal: the same branch, along the edge of the stage. It leaves from
// the pot, or from the singer where there is no room for one, and goes up to the window;
// or, on a small stage, which has none, as far as the other side.

const [STEM, LEAF] = [0x3a9a4a, 0x66bb55]
const [ROSE, BRIGHT, DEEP] = [0xdd2255, 0xff88aa, 0x7a0b2e]

const TULIP: Picture = { rows: ['R.M.R', 'RRMRR', '.RRR.', '..S..', '.LS..', '..SL.'], colors: { R: ROSE, M: BRIGHT, S: STEM, L: LEAF } }

// ---------- the window ----------

// The city at night, and the moon that comes up on it until the rose is open: on the
// side of the window where the neighbour leaves room for it.
const city: Paint<Mark> = (c, view, { marks }) => {
  inWindow(c, view, g => {
    const { width: w, height: h } = g
    g.bands(0, h, [0x0b1030, 0x1a1844, 0x2a1d52])
    for (const [x, y] of [[0, 4], [4, 0], [w - 4, 2], [w - 1, 0]] as const) g.dot(x, y, 0x8888bb)
    const [side, highest] = w > 12 ? [1, 1] : [w - 2, 0]
    g.box(side, Math.round(between(view.t, [[MOONRISE, h], [marks.isOpen, highest]])), 2, 2, 0xfff1c2)
    ;[0.3, 0.5, 0.2, 0.45, 0.3, 0.6].forEach((high, i) => {
      const top = h - Math.round(high * h)
      g.box(3 * i, top, 3, h - top, 0x120c26)
      if (i % 2) g.dot(3 * i + 1, top + 1, 0xc79a4a)
    })
  })
  frame(c, view, 0x4a3570, 0x6b4f9a)
}

// The neighbour, up from behind the sill in his nightcap, his eyes half shut until
// the song is for him too; at the end he takes the cap off. Where the glass is low
// he is seen from the eyes up.
const CAP = ['..BBB.', '.BBBBB', 'WWWWWW']
const neighbour: Paint<Mark> = (c, view, { at, marks, farewell }) =>
  inWindow(c, view, g => {
    const { t } = view
    const face = Math.max(2, Math.min(4, g.height - 3))
    const cap = CAP.slice(Math.max(0, face + CAP.length - g.height))
    const x = g.width - 11
    const top = g.height - face + Math.round((face + cap.length) * (1 - ramp(t, at.from, at.settled - at.from)))
    const off = Math.round(between(t - farewell, [[GREETS.takes, 0], [GREETS.isOff, 2], [GREETS.returns, 2], [GREETS.isBack, 0]]))
    g.box(x, top, 6, face, SKIN)
    for (const eye of [1, 4]) g.dot(x + eye, top + 1, t >= marks.wakes ? BLACK : mix(SKIN, BLACK, 0.45))
    if (t >= farewell + GREETS.smiles) g.box(x + 2, top + 3, 2, 1, MOUTH)
    g.art(x, top - cap.length - off, cap, { B: 0x8fb4ff, W: 0xffffff })
    if (cap.length) g.dot(x + 6, top - 1 - off, 0xffffff)
    if (off) g.box(x - 1, top - 1 - off, 1, 2, SKIN)
  })

// ---------- the rose in its pot ----------

const OPEN: readonly (readonly string[])[] = [['DD', 'DD'], ['.R.', 'RDR', '.R.'], ['.RR.', 'RDPR', 'RPDR', '.RR.'], ['.RRR.', 'RRPRR', 'RPDPR', 'RRPRR', '.RRR.']]
const flower = (c: Canvas, x: number, y: number, size: number) => {
  const rows = OPEN[size] ?? []
  c.art(x - Math.floor(rows.length / 2), y - Math.floor(rows.length / 2), rows, { R: ROSE, P: BRIGHT, D: DEEP })
}

const rose: Paint<Mark> = (c, { t, H, level, at: { piece } }, { marks }) => {
  const foot = H - 2
  const tall = level === 'big' ? 9 : 5
  const grown = Math.round(tall * ramp(t, ...GROWS))
  const head = foot - 2 - grown
  c.box(piece, head, 1, grown, STEM)
  if (grown > tall / 2) c.box(piece - 2, foot - 2 - Math.round(tall / 3), 2, 1, LEAF)
  if (grown > (2 * tall) / 3) c.box(piece + 1, foot - 3 - Math.round(tall / 2), 2, 1, LEAF)
  c.box(piece - 3, foot - 2, 7, 1, 0xc6643f)
  c.box(piece - 2, foot - 1, 5, 2, 0x9c4a32)
  // From a bud to the whole flower, a size at a time: all of it as «fiore» is sung.
  if (t >= marks.buds) flower(c, piece, head - 1, Math.floor(3 * ramp(t, marks.blooms, marks.isOpen - marks.blooms)))
}

// ---------- the branch ----------

// Its way, a pixel at a time, and where on it he takes his two breaths. On the lowest
// stages it is at the very edge, not to go over the drum and the keys.
function wayOf({ W, H, at, glass, hasPiece }: View) {
  const way: [number, number][] = []
  const [from, foot, wall] = [hasPiece ? at.piece + 3 : at.singer, H - (H > 10 ? 2 : 1), Math.min(W - 2, at.keys + (glass ? glass.w / 2 + 3 : 7))]
  for (let x = from; x <= wall; x++) way.push([x, foot - (Math.sin((x - from) / 5) > 0.2 ? 1 : 0)])
  const corner = way.length
  if (glass) {
    const sill = glass.y + glass.h - 1
    for (let y = foot - 1; y >= sill; y--) way.push([wall, y])
    for (let x = wall - 1; x >= glass.x + glass.w - 3; x--) way.push([x, sill])
  }
  return { way, breaths: [Math.max(1, Math.round(at.drums - from - 12)), corner - 2] as const }
}

const branch: Paint<Mark> = (c, view, { at, marks }) => {
  const { way, breaths } = wayOf(view)
  const grown = Math.round(between(view.t, [[at.from, 0], [marks.breath, breaths[0]], [marks.again, breaths[0]], [marks.breath2, breaths[1]], [marks.climbs, breaths[1]], [marks.arrives, way.length]]))
  way.slice(0, grown).forEach(([x, y], i) => {
    c.dot(x, y, STEM)
    // A leaf every nine pixels, once the tip is past it: up the wall on either side by
    // turns, elsewhere on top.
    if (i % 9 !== 5 || grown < i + 3) return
    if (way[i + 1]?.[0] === x) c.box(i % 2 ? x - 2 : x + 1, y, 2, 1, LEAF)
    else c.box(x, y - 1, 2, 1, LEAF)
  })
  const [x, y] = way.at(-1) ?? [0, 0]
  if (view.t >= marks.arrives) flower(c, x, y - 1, view.t < marks.arrives + 0.25 ? 0 : 1)
}

export const TERMINAL: Terminal<'neighbour', Mark> = {
  thing: TULIP,
  window: city,
  piece: rose,
  heart: { middle: branch },
  events: { neighbour: { window: neighbour } },
}
