import { CENTERED, CODE, NEON } from './colors'
import { box, drawn, n1, written } from './svg'
import { FLOOR, HEIGHT, SIGN, TABLET, WIDTH } from './where'

// What a place is drawn with, whichever it is: a wall and a floor, a string of lights,
// and what is written on the wall.

// ---------- the room ----------

// The wall from one side to the other, down to its foot; and the floor from there, with
// what is drawn on it, and a line where they meet.
export const wall = (fill: string) => box(0, 0, WIDTH, FLOOR, fill)
export const floor = (fill: string, edge: string, over = '', attrs = '') => box(0, FLOOR, WIDTH, HEIGHT - FLOOR, fill) + over + box(0, FLOOR, WIDTH, 2, edge, attrs)

// A string of lights along the top of the wall, in swags, a bulb every 30: its wire, and
// its bulbs, that take their colours by turns; apart, for a place that may turn them down.
export function garland(wire: string, colors: readonly string[]) {
  const [from, swag, step] = [120, 180, 30]
  const bulbs = Array.from({ length: Math.floor((WIDTH - 130 - from) / step) + 1 }, (_, i) => {
    const u = ((i * step) % swag) / swag
    return [from + i * step, 6 + 10 * (1 - (2 * u - 1) ** 2)] as const
  })
  const every = (nth: number) => bulbs.filter((_, i) => i % colors.length === nth).map(([x, y]) => `M${x} ${n1(y + 3)}h0`).join('')
  return {
    wire: drawn(`M${bulbs.map(([x, y]) => `${x} ${n1(y)}`).join('L')}`, wire, 1.2),
    bulbs: `<g stroke-width="5.2" stroke-linecap="round" opacity="0.85">${colors.map((color, nth) => `<path d="${every(nth)}" stroke="${color}"/>`).join('')}</g>`,
  }
}

// ---------- what is written ----------

// What the show is called, over the stage: from its size, its colour and its hand to a
// place's sign. In neon it is a tube in one colour, its edge in another, glowing.
const GLOWING = ' filter="url(#neon)"'
export const signed = (size: number, fill: string, attrs: string) => (text: string) => written(text, SIGN.x, SIGN.foot, size, fill, CENTERED + attrs)
export const neonSign = (fill: string, edge: string) =>
  signed(22, fill, ` font-family="${NEON}" font-weight="700" letter-spacing="4" stroke="${edge}" stroke-width="0.8"${GLOWING}`)

// The band's name, in the corner of every place; `named` writes it as a tube of neon does,
// unless `attrs` say otherwise.
export const NAME = 'M2V-MDO'
export const named = (fill: string, y = 17, attrs = GLOWING) => written(NAME, 16, y, 11, fill, `${CODE} letter-spacing="1.5"${attrs}`)

// A sentence on its tablet, whatever that is: its lines one under the other, round the
// middle there is for it, and under them whose it is. `foot` is how far under the middle
// of a line its letters stand; `whose` are the attributes of that last one.
type Hand = { font: string; fill: string; size: number; step: number; foot: number; whose: string }
export function inscribed(text: readonly string[], by: string | undefined, { font, fill, size, step, foot, whose }: Hand) {
  const first = TABLET.y - ((text.length - 1) * step + (by ? 14 : 0)) / 2 + foot
  const line = (words: string, y: number, attrs = '') => `<text x="${TABLET.x}" y="${n1(y)}"${attrs}>${words}</text>`
  return (
    `<g text-anchor="middle" font-family="${font}" fill="${fill}"><g font-weight="700" font-size="${size}">${text.map((words, i) => line(words, first + i * step)).join('')}</g>` +
    `${by ? line(by, first + (text.length - 1) * step + 19, whose) : ''}</g>`
  )
}
