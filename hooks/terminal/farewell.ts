import { BACK, COMES_UP, handsOver, PUT_DOWN, STEPS_BACK, STEPS_TO } from '../engine/farewell'
import { NAME } from '../kit/room'
import { between, ramp, toward } from '../kit/time'
import type { Canvas, Label, Picture } from './canvas'
import { mix } from './canvas'
import type { Body } from './claudes'
import { inLight } from './shapes'
import type { Staging } from './stage'
import type { View } from './view'
import { inSteps } from './view'

// How a show takes its leave in a terminal, at the same seconds as on the
// desktop: the thing the singer holds put on the album's shelf, or a sentence on
// the wall. Somebody who answers him is the show's own to paint.

// How far the singer is from his place: two steps to the shelf, and back.
const REACH = 4
export function reach({ t, level, asked: { farewell, isShelved } }: View) {
  if (!isShelved || level === 'small') return 0
  return Math.round(between(t, [[farewell, 0], [farewell + STEPS_TO, REACH], [farewell + STEPS_BACK, REACH], [farewell + BACK, 0]]))
}

// A picture that stands with the middle of its last row at `x`, `foot`; `shown`
// of its rows, from the foot up.
function stood(c: Canvas, { rows, colors }: Picture, x: number, foot: number, shown = rows.length) {
  c.art(x - Math.floor((rows[0]?.length ?? 0) / 2), foot - shown + 1, rows.slice(rows.length - shown), colors)
}

// What comes to his hand, on its word; `hand` is his fist. It goes to the shelf when the
// show ends there; on a small stage, that has none, he keeps it.
export function inHand(c: Canvas, { t, H, level, asked: { thing: { at }, farewell, isShelved } }: View, { thing }: Staging, hand: { x: number; y: number }) {
  if (t < at || (level === 'small' && H < 12)) return
  if (isShelved && level !== 'small' && t >= handsOver(farewell)) return
  // Whole, also when the hand goes up to the top of the picture.
  stood(c, thing, hand.x, Math.max(hand.y, thing.rows.length - 1), Math.ceil(thing.rows.length * ramp(t, at, 0.4)))
}

// The shelf, low in front of the drums' riser: a slot for each thing, the last to
// come nearest to the singer. The one in front of the drum stays empty, or what stood
// there would hide it: there is room for three, or where the stage is low for the last
// alone.
const SLOT = 6
export function shelf(c: Canvas, view: View, s: Body, { thing, earlier, room }: Staging) {
  const { t, W, H, level, at, asked: { farewell, isShelved } } = view
  if (!isShelved || level === 'small') return
  const left = at.singer + s.w / 2 + s.arm + 2
  const slots = Array.from({ length: level === 'big' ? 4 : 2 }, (_, i) => left + SLOT * i + 3)
  const wide = SLOT * slots.length
  const far = (x: number) => Math.abs(x - at.drums)
  // One and only one, the further from the singer when two are as near.
  const taken = slots.reduce((one, x) => (far(x) <= far(one) ? x : one))
  const free = slots.filter(x => x !== taken)
  const top = H - 3
  c.box(left, top, wide, 2, room.riser[0])
  c.box(left, top, wide, 1, room.riser[1])
  for (const x of [left + 1, left + wide - 2]) c.box(x, top + 2, 1, 1, room.riser[0])
  const things = [thing, ...[...earlier].reverse()]
  free.forEach((x, i) => {
    const one = things[i]
    if (!one || x + 2 >= W) return
    if (i) return stood(c, one, x, top - 1)
    const [from, to] = [handsOver(farewell), farewell + PUT_DOWN]
    if (t < from) return
    // Down from his hand, in a few frames.
    const k = ramp(t, from, to - from)
    stood(c, one, Math.round(toward(left, x, k)), Math.round(top - 1 - (s.body - s.armY) * (1 - k)))
  })
}

// The sentence, where the sign was: it comes up slowly and stays. Whose it is goes under
// it; after it, on a low stage; and is left out where there is no room for either.
export function sentence(c: Canvas, { t, W, H, level, at, asked }: View, s: Body, { farewell, room }: Staging): Label[] {
  if (farewell.kind !== 'line') return []
  const lit = inSteps(4, ramp(t, asked.farewell, COMES_UP))
  if (!lit) return []
  const one = farewell.text.join(' ')
  const lines = one.length + 4 <= W ? [one] : [...farewell.text]
  const free = Math.floor((H - s.legs - s.body - 3) / 2)
  // On the left there is the name of the band, but on a small stage.
  const edge = level === 'small' ? 1 : NAME.length + 2
  if (farewell.by) {
    if (free > lines.length) lines.push(farewell.by)
    else if (lines.length === 1 && one.length + farewell.by.length + 5 + edge <= W) lines[0] = `${one} · ${farewell.by}`
  }
  const wide = Math.max(...lines.map(line => line.length)) + 2
  const middle = level === 'small' ? W / 2 : at.singer + 3
  const from = Math.min(Math.max(edge, Math.round(middle - wide / 2)), Math.max(0, W - wide))
  const { color, back } = inLight(c.get(at.singer, 0), room.tablet ?? room.sign, lit)
  return lines.map((line, row) => {
    const left = Math.floor((wide - line.length) / 2)
    return { row, x: from, text: ' '.repeat(left) + line + ' '.repeat(wide - left - line.length), color: line === farewell.by ? mix(back, color, 0.75) : color, back }
  })
}
