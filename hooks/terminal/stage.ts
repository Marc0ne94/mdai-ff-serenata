import type { Asked } from '../engine/asked'
import { isFree } from '../engine/asked'
import type { Closing, Farewell, Paints, Players, Room } from '../engine/contract'
import { NAME } from '../kit/room'
import { ramp, toward } from '../kit/time'
import type { Canvas, Label, Picture } from './canvas'
import { BLACK, canvas, GOLD, mix } from './canvas'
import type { Body } from './claudes'
import { singer, standing } from './claudes'
import { curtain } from './curtain'
import { inHand, reach, sentence, shelf } from './farewell'
import { inLight } from './shapes'
import type { View } from './view'
import { hasSign, isTall } from './view'

// The stage in a terminal, back to front as on the desktop: the place with what is
// seen from it, the lights, the band, what the show puts there, the singer.

// ---------- what it is told ----------

// A show, ready for the terminal: what it asks of everybody, and its paintings,
// each answering the words that go over it.
export type Painter = (c: Canvas, view: View) => readonly Label[]
export type Plane = keyof Paints
export type Performance = {
  asked: Asked
  sign: readonly [string, string?]
  farewell: Farewell
  closing: Closing | undefined
  thing: Picture
  // The wall and what is seen from there, the place's own things among it.
  wall: (c: Canvas, view: View, room: Room) => readonly Label[]
  piece: Painter
  scenes: (plane: Plane) => Painter
  hidesSign: (view: View) => boolean
}

// What a song is staged with: hooks/screen.ts finds it and hands it over, so that
// nothing here asks whose place, whose band or whose show it is.
export type Staging = Performance & {
  room: Room
  isAncient: boolean
  players: Players
  // What the earlier shows left on the place's shelf, first to last.
  earlier: readonly Picture[]
}

// ---------- the light ----------

// A cone of light from above, its middle at `cx`, `narrow` to each side at its top and
// `wide` at its foot; `k` of its colour at the top, and less and less on the way down.
function beam(c: Canvas, view: View, cx: number, narrow: number, wide: number, color: number, k: number) {
  if (k < 0.02) return
  for (let y = 0; y < view.H; y++) {
    const u = y / view.H
    const half = toward(narrow, wide, u)
    // In steps, so a terminal has few colours to tell apart.
    const light = (Math.round(k * 12) / 12) * (1 - 0.25 * Math.floor(u * 4) * 0.9)
    for (let x = Math.ceil(cx - half); x <= cx + half; x++) c.tint(x, y, color, light)
  }
}

// The two side beams, as bright as the show leaves them, and more in the refrains
// of a party; the singer's own stays up when the others go down.
function lights(c: Canvas, view: View, room: Room) {
  const { at, t, bassAt, drumsAt, spotAt } = view
  const wide = { big: 15, middle: 10, small: 7 }[view.level]
  const side = (from: number) => view.light * ramp(t, from, 1.5) * (0.17 + 0.12 * view.heat)
  if (room.beams) {
    beam(c, view, at.bassist, 2, wide, room.beams[0], side(bassAt))
    beam(c, view, at.keys, 2, wide, room.beams[1], side(drumsAt))
  }
  beam(c, view, at.singer, 3, wide * 1.2, 0xfff6d8, 0.2 * view.spot * ramp(t, spotAt, 1.5))
}

// ---------- what is written over it ----------

// With less light than this on it a board is not seen, nor what is written on it.
const DIM = 0.1

// The sign over the stage: the song's own words, and in the closing bars others or none.
// On a tall stage it hangs a row down, but not over a curtain's pelmet. Where there is less
// room it ends before the hand with what it holds, if that comes so high: while they dance,
// and on a low stage.
function sign(c: Canvas, view: View, { sign: [first, last], room }: Staging): Label[] {
  const { t, H, level, at, glow, closes, asked: { dance, signOut } } = view
  if (!hasSign(view)) return []
  const isLast = last !== undefined && t >= closes
  const text = isLast ? last : first
  const lit = glow * (isLast ? ramp(t, closes, 0.8) : ramp(t, 0.2, 1) * (1 - ramp(t, signOut, 0.6)))
  if (lit < DIM) return []
  const words = ` ${text} `
  const middle = at.singer - Math.floor(words.length / 2)
  const isByHand = level !== 'big' && (dance || H <= 16)
  const x = isByHand ? Math.min(middle, at.singer + 3 - words.length) : middle
  const row = isTall(view) && !room.curtain ? 1 : 0
  return [{ row, x, text: words, ...inLight(c.get(at.singer, 2 * row), room.sign, lit) }]
}

// The name of the band, in the corner.
const name = (c: Canvas, { level, glow }: View, room: Room): Label[] =>
  level === 'small' || glow < DIM ? [] : [{ row: 0, x: 1, text: NAME, ...inLight(c.get(1, 0), room.name, glow) }]

// A note rises from beside the singer's head as each line starts, on one side and
// on the other in turn, or on the side of his free hand once the other holds the thing;
// none while the image the show is about comes and settles.
function notes({ song, t, level, H, at, asked }: View, s: Body, room: Room): Label[] {
  if (level === 'small') return []
  const from = Math.floor((H - 1 - s.body - s.legs) / 2) + 1
  return song.lines.flatMap(({ start }, i) => {
    const u = (t - start) / 2
    if (u < 0 || u >= 1 || !isFree(start, asked)) return []
    const side = i % 2 || start + 2 > asked.thing.at ? -1 : 1
    const x = at.singer + side * (s.w / 2 + 2 + Math.round(2 * u)) - (side < 0 ? 1 : 0)
    return [{ row: from - Math.floor(u * (from + 1)), x, text: i % 2 ? '♫' : '♪', color: mix(GOLD, room.wall[1] ?? BLACK, Math.max(0, u * 1.6 - 0.8)) }]
  })
}

// ---------- the stage ----------

export function stage(view: View, staging: Staging) {
  const { W, H, floor, level, at } = view
  const { room, players, isAncient } = staging
  const c = canvas(W, H)
  c.bands(0, floor, room.wall)
  c.bands(floor, H, room.floor)
  c.box(0, floor, W, 1, room.edge)
  const labels = [...staging.wall(c, view, room), ...staging.scenes('back')(c, view)]
  lights(c, view, room)
  // Whatever is drawn from here on stands before the words on the wall.
  const wall = c.copy()

  const { front, back, foot, feet, riser } = standing(H, level)
  const player = { c, view, room, s: back, feet }
  players.drums({ ...player, cx: at.drums, feet: feet - riser })
  players.bass({ ...player, cx: at.bassist })
  players.keys({ ...player, cx: at.keys })
  shelf(c, view, front, staging)
  labels.push(...staging.scenes('middle')(c, view))
  if (view.hasPiece) labels.push(...staging.piece(c, view))
  const hand = singer({ ...player, s: front, cx: at.singer + reach(view), feet: foot }, isAncient)
  inHand(c, view, staging, hand)
  room.front?.(c, view)
  labels.push(...staging.scenes('front')(c, view))

  // The notes go behind what the show has written, the board that is on and its frame.
  const isHidden = ({ row, x }: Label) => labels.some(words => Math.abs(words.row - row) < 2 && x >= words.x - 4 && x < words.x + words.text.length + 4)
  if (!isAncient) labels.unshift(...notes(view, front, room).filter(note => !isHidden(note)))
  labels.push(...sentence(c, view, front, staging))
  if (!staging.hidesSign(view)) labels.push(...sign(c, view, staging), ...name(c, view, room))
  const isDown = curtain(c, view, staging)

  return { c, wall, labels: isDown ? [] : labels }
}
