import type { Cast, Paint, Terminal } from '../../engine/contract'
import { between, ramp, softly } from '../../kit/time'
import { ALONG, flamesOf, sillOf } from '../../places/roma/where'
import type { Picture } from '../../terminal/canvas'
import { mix, MOUTH } from '../../terminal/canvas'
import { BEHIND } from '../../terminal/claudes'
import { frame, inWindow } from '../../terminal/shapes'
import type { Level, View } from '../../terminal/view'
import { along, inSteps } from '../../terminal/view'
import type { Mark } from './stage'
import { bitesOf, DUSK, goneOf, JUMP, leanAt, pineOf } from './stage'

// Carpe diem in a terminal: the same day, told by the light on the floor at every size;
// beyond the wall, on the left, the mountain and then its cloud; and where there is room
// the dial, the painted sea, and the small one on the sill with his grapes.

type Now = Cast<Mark>
type Spot = readonly [x: number, y: number]

const CUP: Picture = { rows: ['BWWWB', 'BBBBB', '.BBD.', '..B..', '..B..', '.BBD.'], colors: { B: 0xbb8833, D: 0x885522, W: 0x881133 } }

// ---------- the day ----------

// How much of it is gone, as on the stage; but here it stands still before its hours fly,
// and after. How the light leans then, in radians; and how much of it the dusk has taken.
const dayAt = (t: number, { heart: { from, settled } }: Now) => between(t, [[from, JUMP.before], [settled, JUMP.after]], softly)
const leanOf = (t: number, cast: Now) => (leanAt(dayAt(t, cast)) * Math.PI) / 180
const duskAt = (t: number, { marks: { dims } }: Now) => inSteps(6, ramp(t, dims, DUSK))

// ---------- the window ----------

// The painted sea: two rows of waves, that go against each other while he sings of them,
// and what breaks on the rocks.
const winter: Paint<Mark> = (c, view, { marks: { seaStirs, seaRests }, tempo }) => {
  const { t } = view
  const stirred = t >= seaStirs && t < seaRests ? ([1, 2, 1, 0][Math.floor((t - seaStirs) / tempo.beat) % 4] ?? 0) : 0
  inWindow(c, view, g => {
    const { width: w, height: h } = g
    g.bands(0, h - 3, [0x888899, 0xaaaaaa, 0xbbbbaa])
    for (const [i, high] of [3, 2, 4, 5, 6].entries()) g.box(w - 5 + i, h - 1 - high, 1, high + 1, i % 2 ? 0x776655 : 0x554433)
    for (const [y, wide, water, way] of [[h - 3, w - 5, 0x779999, 1], [h - 2, w - 3, 0x557788, -1]] as const) {
      g.box(0, y, wide, h - y, water)
      for (let x = 0; x < wide; x++) {
        const crest = (x + way * stirred + 6) % 5
        if (crest < 2) g.dot(x, y - crest, 0xeeeedd)
      }
    }
    g.box(w - 6, h - 2 - stirred, 1, 1 + stirred, 0xffffee)
  })
  frame(c, view, 0xc9973f)
}

// ---------- the sundial ----------

const STONE = { M: 0xeeddcc, S: 0xaa9988, P: 0xccbbaa, Q: 0x998877 }
const DIALS = {
  big: ['MMMMMMMMMMM', 'MSSSSSSSSSM', '.MSSSSSSSM.', '.MSSSSSSSM.', '..MSSSSSM..', '...MMMMM...', '....PQP....', '....PQP....', '....PQP....', '...MMMMM...'],
  middle: ['MMMMMMMMM', 'MSSSSSSSM', '.MSSSSSM.', '..MSSSM..', '...PQP...', '...PQP...', '..MMMMM..'],
}
const sundial: Paint<Mark> = (c, { t, H, level, at: { piece } }, cast) => {
  const isBig = level === 'big'
  const rows = isBig ? DIALS.big : DIALS.middle
  // Clear of the singer's arm.
  const [x, top, long] = [isBig ? piece - 2 : piece, H - rows.length, isBig ? 4 : 2.6]
  c.art(x - (isBig ? 5 : 4), top, rows, STONE)
  const lean = leanOf(t, cast)
  c.line(x, top + 1, x + long * Math.sin(lean), top + 1 + 0.85 * long * Math.cos(lean), 0x332211, 1 - duskAt(t, cast))
  c.dot(x, top, 0xbb8833)
}

// ---------- beyond the wall ----------

// What there is out there at each size: how much sea over the sill; where the sun is early
// and late; the mountain, where nobody stands before it, and how much it takes of what is
// open over the sill; and how far the crown of its cloud goes to each side. The smallest
// has no room for one: there the sky alone tells it. What goes along the wall is in shares
// of its width.
type Out = { sea: number; early: Spot; late: Spot; mountain: readonly [share: number, high: number]; crown?: number }
const OUT: Readonly<Record<Level, Out>> = {
  big: { sea: 3, early: [0.19, 5], late: [0.28, 3], mountain: [0.3125, 0.4], crown: 8 },
  middle: { sea: 2, early: [0.1, 5], late: [0.225, 3], mountain: [0.275, 0.4], crown: 5 },
  small: { sea: 1, early: [0.04, 2], late: [0.25, 2], mountain: [0.27, 0.6] },
}
// How much is open, from under the garland down to the sill; and the top of the mountain.
const openOf = (view: View) => sillOf(view) - 2
const summitOf = (view: View) => sillOf(view) - Math.round(OUT[view.level].mountain[1] * openOf(view))

const MORNING = [0x6699bb, 0x99bbbb, 0xffddaa, 0xffcc99]
const NOON = [0x3377bb, 0x5599cc, 0x99ccdd, 0xcceeee]
const [HAZE, ASH] = [0xeecc99, 0x777777]

const gulf: Paint<Mark> = (c, view, cast) => {
  const { t, W, level, at: { singer } } = view
  const { sea, early, late, mountain: [share] } = OUT[level]
  const [day, dusk, sill, top] = [dayAt(t, cast), duskAt(t, cast), sillOf(view), summitOf(view)]
  const [light, horizon] = [inSteps(5, day), sill - sea]
  c.bands(0, horizon, MORNING.map((color, i) => mix(color, NOON[i] ?? color, light)))
  c.box(0, horizon, W, sea, mix(0x88aaaa, 0x3388aa, light))
  // The sun, with its light in the sky only, and not on the sea; the middle of it, as that
  // of the mountain, is between two pixels.
  const sunX = 0.5 + Math.round(W * between(day, [[0, early[0]], [1, late[0]]]))
  const sunY = 0.5 + Math.round(between(day, [[0, early[1]], [1, late[1]]]))
  for (let y = 0; y < horizon; y++) {
    for (let x = 0; x < singer; x++) {
      const far = Math.hypot(x - sunX, y - sunY)
      if (far < 6) c.tint(x, y, 0xffeebb, far < 2 ? 1 : 0.4 * inSteps(3, 1 - far / 6))
    }
  }
  // The mountain: steep and of ashes at its top, gentle at its foot, its vines in rows. One
  // row of it would be a stain.
  const middle = Math.round(share * W) - 0.5
  if (sill - top > 1) for (let y = top; y < sill; y++) {
    const down = y - top
    const half = 1.5 + 0.9 * down + 0.25 * down ** 2
    for (let x = Math.ceil(middle - half); x <= middle + half; x++) {
      const color = !down ? 0x998877 : down > 1 && (x + y) % 3 === 0 ? 0x558844 : 0x77aa55
      c.dot(x, y, mix(HAZE, color, 0.6 + 0.4 * light))
    }
  }
  if (dusk) for (let y = 0; y < sill; y++) for (let x = 0; x < singer; x++) c.tint(x, y, ASH, 0.75 * dusk)
}

// ---------- the light in the room ----------

// The openings of the wall, each from the edge of a pilaster to the edge of the next, in
// shares of its width.
function baysOf(level: Level): readonly Spot[] {
  const { posts: [first = 0], open } = ALONG[level]
  if (level === 'big') return [[0, first - 0.03], [first + 0.035, open - 0.03]]
  return level === 'middle' ? [[first + 0.045, open - 0.04]] : [[0, open - 0.04]]
}

// The sun lays them down on the floor, hinged at the sill, and they lean away from it.
const sunlight: Paint<Mark> = (c, view, cast) => {
  const { t, W, H, floor, level } = view
  const [day, dusk, sill] = [dayAt(t, cast), duskAt(t, cast), sillOf(view)]
  const color = mix(0xffbb66, 0xffeebb, inSteps(4, day))
  const lean = Math.tan(leanOf(t, cast))
  for (let y = floor + (level === 'small' ? 1 : 2); y < H; y++) {
    for (const [from, to] of baysOf(level)) {
      const left = Math.round(from * W + lean * (y - sill))
      for (let i = 0; i < Math.round((to - from) * W); i++) c.tint(left + i, y, color, (0.8 - 0.05 * (y - floor)) * (1 - dusk))
    }
  }
}

// Without the sun the room is as dark as it is far from its lamps; not what is out there,
// between the shafts of the pilasters and under the garland, which has a dusk of its own.
const lamplight: Paint<Mark> = (c, view, cast) => {
  const { t, W, H, level } = view
  const [dusk, sill] = [duskAt(t, cast), sillOf(view)]
  if (!dusk) return
  const { posts, lamps, open } = ALONG[level]
  const [shafts, [edge = 0]] = [along(W, posts), along(W, [open])]
  const isOut = (x: number, y: number) => y > 1 && y < sill && x < edge && shafts.every(at => Math.abs(x - at) > 2)
  const [flames, high] = [along(W, lamps), flamesOf(view)]
  const gloom = (x: number, y: number) => inSteps(4, Math.min(1, ...flames.map(at => Math.hypot(x - at, y - high) / 16)))
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!isOut(x, y)) c.tint(x, y, 0x111122, 0.45 * dusk * gloom(x, y))
}

// ---------- the small one on the sill ----------

const VINE = [0x447733, 0x669944, 0x335522]
const [GRAPE, GLEAM] = [0x773388, 0x995599]
const SITS: Picture = { rows: ['OOOOOOOO', 'OOOOOOOO', 'OOOOOOOO', 'TTTOOTTT', 'BBBBBBBB', 'TFTTTTFT'], colors: { O: BEHIND, T: 0xeeddcc, F: 0xccbb99, B: 0x996633 } }
// Where each grape of a bunch is, the first to be eaten first.
const BUNCH: readonly Spot[] = [[1, 0], [-1, 0], [1, 1], [0, 0], [-1, 1], [0, 1], [0, 2]]

const small: Paint<Mark> = (c, view, cast) => {
  const { t, W, level } = view
  if (level !== 'big') return
  const { marks: { picks, hushes, returns }, tempo } = cast
  const [x, foot] = [Math.round(0.02 * W), sillOf(view)]
  const bunch = (at: number, y: number, eaten = 0) => BUNCH.slice(eaten).forEach(([dx, dy]) => c.dot(at + dx, y + dy, dx + dy === 1 ? GLEAM : GRAPE))
  for (let i = 0; i < 0.12 * W; i++) c.box(i, 2, 1, i % 3 === 1 ? 1 : 2, VINE[i % 3] ?? 0)
  // One hand goes up for a bunch, on its word, and down with it. They hang over his head,
  // or behind it where the vine is as low as that.
  const isPicked = t >= picks + 0.4
  const hangs = Math.max(2, foot - 10)
  if (!isPicked && t >= picks - 0.3) c.box(x - 1, foot - 9, 2, 6, BEHIND)
  for (const at of isPicked ? [x + 6] : [x, x + 6]) bunch(at, hangs)
  c.art(x, foot - SITS.rows.length, SITS.rows, SITS.colors)
  // A bite is one pose, about as long as his hand is away from his lap on the stage.
  const isEating = bitesOf(cast).some(at => t >= at && t < at + 1.4)
  for (const eye of [1, 6]) c.dot(x + eye, foot - 5, isEating ? mix(BEHIND, MOUTH, 0.45) : MOUTH)
  // His feet swing over the edge, but while the band is silent.
  const swing = (t < hushes || t >= returns) && Math.floor(t / tempo.bar) % 2 ? 1 : 0
  for (const [i, leg] of [0, 2, 5, 7].entries()) c.box(x + leg, foot, 1, 1 + ((i + swing) % 2), BEHIND)
  const gone = goneOf(cast)
  if (isPicked) bunch(x + 2, foot - 3, Math.floor((BUNCH.length * gone.filter(at => t >= at).length) / gone.length))
  // The other hand goes to his mouth.
  c.box(isEating ? x + 4 : x + 7, foot - (isEating ? 4 : 3), 2, 1, BEHIND)
}

// ---------- the cloud ----------

// A pixel at a time: a thread, that is a trunk as soon as it opens; and a crown much wider
// than high, round over and flat under, dirty on the side away from the sun.
const [WHITE, DIRTY, SHADE] = [0xffffee, 0xddccbb, 0xaa9988]
const pine: Paint<Mark> = (c, view, cast) => {
  const { t, W, level } = view
  const { mountain: [share], crown: far } = OUT[level]
  if (!far) return
  const { trunk, crown } = pineOf(cast)
  const tall = Math.round(openOf(view) / 3)
  const [x, high, half] = [Math.round(share * W), Math.round(tall * between(t, trunk)), Math.round(far * between(t, crown))]
  const fork = summitOf(view) - high
  c.box(x - 1, fork, 1, high, WHITE)
  if (!half) return
  c.box(x, fork, 1, high, SHADE)
  c.box(x - half + 1, fork, 2 * half - 2, 1, SHADE)
  if (half > 3 && tall > 1) for (const side of [x - 2, x + 1]) c.dot(side, fork + 1, SHADE)
  for (let i = -half; i < half; i++) {
    const out = (i + 0.5) / half
    // As high as there is room for, under the garland.
    const billow = Math.round(Math.min(fork - 2, 1 + half / 3) * Math.sqrt(1 - out ** 2))
    for (let up = 1; up <= billow; up++) c.dot(x + i, fork - up, out > 0.35 * up ? DIRTY : WHITE)
  }
}

export const TERMINAL: Terminal<'umbrellaPine', Mark> = {
  thing: CUP,
  beyond: gulf,
  window: winter,
  piece: sundial,
  setting: {
    back: (c, view, cast) => {
      lamplight(c, view, cast)
      sunlight(c, view, cast)
      small(c, view, cast)
    },
  },
  // The hours go in what is there already, as on the stage (see `dayAt`).
  heart: {},
  events: { umbrellaPine: { back: pine } },
}
