import type { Cast, Stage } from '../../engine/contract'
import { MOUTH, ORANGE } from '../../kit/colors'
import type { Pixels } from '../../kit/pixels'
import { random } from '../../kit/random'
import { across, becomes, box, change, comes, copy, cut, disc, drawn, draws, glow, grow, inPixels, JOINED, leaning, line, move, n1, outward, oval, put, sprouts, STAY, through, UNDRAWN, vanishes } from '../../kit/svg'
import { FOOT, framed, GLASS } from '../../kit/where'

// Serenata's drawings: the window on the city with the neighbour in it, the rose
// in its pot, and the branch that goes from one to the other.

export type Mark = 'buds' | 'swells' | 'blooms' | 'isOpen' | 'breath' | 'again' | 'breath2' | 'climbs' | 'arrives' | 'wakes'
type Now = Cast<Mark>

const STEM = '#3a9a4a'
const LEAF = '#3fa34d'
const CLAY = '#c6643f'
const WOODWORK = '#3a2a55'

// The outline of a petal, so long and so wide, from where it is held.
const petal = (l: number, w: number) =>
  `M0 0 C ${n1(-w)} ${n1(-l * 0.2)} ${n1(-w * 1.1)} ${n1(-l * 0.85)} 0 ${n1(-l)} C ${n1(w * 1.1)} ${n1(-l * 0.85)} ${n1(w)} ${n1(-l * 0.2)} 0 0 Z`

const DEFS = `<defs>
<g id="serenataRing"><path id="serenataPetal" d="${petal(50, 34)}"/>${[72, 144, 216, 288].map(a => copy('serenataPetal', 0, 0, ` transform="rotate(${a})"`)).join('')}</g>
<g id="serenataRose">${cut('M0 0C-24 -26 -58 -30 -80 -14C-58 6 -26 10 0 0C24 -34 58 -38 80 -22C60 2 26 10 0 0', LEAF)}
${copy('serenataRing', 0, 0, ' fill="url(#serenataRed)"')}${copy('serenataRing', 0, 0, ' transform="rotate(36) scale(0.7)" fill="url(#serenataDeep)"')}
${disc(0, 0, 14, '#7a0b2e')}${drawn('M-6 1a6 6 0 1 1 12 0a9 9 0 1 1 -18 -1', '#ff8fb0', 3.5)}</g>
${glow('serenataMoon', '#fff1c2', 0.8)}
${glow('serenataGlow', '#ffc2d4', 0.9)}
${outward('serenataRed', [[0, '#7a0b2e'], [0.45, '#d81b4f'], [1, '#ff6f91']], ' cx="0.5" cy="1" r="1"')}
${outward('serenataDeep', [[0, '#5c0723'], [0.5, '#b3123f'], [1, '#ff4d78']], ' cx="0.5" cy="1" r="1"')}
${across('serenataPot', [[0, '#9c4a32'], [0.5, CLAY], [1, '#8a3f2a']])}
</defs>`

// ---------- in the singer's hand ----------

export const TULIP: Pixels = {
  pixels: [
    'R...M...R',
    'RR.MMM.RR',
    '.RRRMRRR.',
    '.RRRRRRR.',
    '..DRRRD..',
    '....S....',
    '....S....',
    '.LL.S....',
    '..LLS....',
    '....S....',
    '....S.LL.',
    '....SLL..',
    '....S....',
    '....S....',
    '....S....',
  ],
  colors: { R: '#e0245e', M: '#ff6f91', D: '#a3123c', S: STEM, L: '#4caf50' },
}

// ---------- the window ----------

// The city at night, where only the moon moves: up from behind the last tower, from
// MOONRISE until the rose is open.
export const MOONRISE = 2
function city({ marks }: Now) {
  const r = random(7)
  const stars = Array.from({ length: 9 }, () => `M${n1(614 + r() * 82)} ${n1(22 + r() * 40)}h0`).join('')
  let towers = ''
  let lit = ''
  for (const [x, top, w] of [[612, 62, 14], [628, 50, 12], [642, 70, 16], [660, 56, 12], [674, 66, 22]] as const) {
    towers += `M${x} ${top}h${w}V98h${-w}z`
    for (let y = top + 4; y < 94; y += 7) for (let at = x + 3; at < x + w - 2; at += 5) if (r() < 0.35) lit += `M${at} ${y}h2v3h-2z`
  }
  const rises = through('translate', [[MOONRISE, '0 0'], [(MOONRISE + marks.isOpen) / 2, '-3 -23'], [marks.isOpen, '-11 -45']])
  const moon = disc(0, 0, 17, 'url(#serenataMoon)') + disc(0, 0, 10.5, '#fff1c2') + cut('M-5 -3a2.4 2.4 0 1 0 0.1 0M3 2a3 3 0 1 0 0.1 0', '#e3cf94')
  return cut(GLASS, 'url(#night)') + line(stars, '#fff', 1.6, ' opacity="0.7"') + put(685, 85, `<g>${rises}${moon}</g>`) + cut(towers, '#120c26') + cut(lit, '#f7c96b', ' opacity="0.8"')
}

const FRAME = cut('M653 20h2v78h-2z', WOODWORK) + framed(WOODWORK)

// The neighbour, a head in a nightcap: up from behind the sill, his eyes half shut
// until the song is for him too. At the end a hand comes up to the cap, takes it off,
// puts it back and goes, and he smiles: each so many seconds after the farewell begins.
export const GREETS = { takes: 0.3, isOff: 0.6, returns: 1.1, smiles: 1.2, isBack: 1.4, goes: 1.6 } as const
function neighbour({ at, marks, farewell }: Now) {
  const { takes, isOff, returns, smiles, isBack, goes } = GREETS
  const greets = (...stops: readonly [number, string][]) => through('translate', stops.map(([after, where]) => [farewell + after, where] as const))
  const eye = (x: number) => `<rect x="${x}" y="-3.8" width="1" height="0.5">${becomes('y', -4.3, marks.wakes)}${becomes('height', 1, marks.wakes)}</rect>`
  const mouth = cut('M-1 -2.5h2v.8h-2z', MOUTH, '', becomes('d', 'M-1.5 -2.7h.5v.5h2v-.5h.5v.5h-.5v.5h-2v-.5h-.5z', farewell + smiles))
  const head = cut('M-4 -5.3H4V-2.4H5V-0.8H4V0H-4V-0.8H-5V-2.4H-4z', ORANGE) + eye(-3) + eye(2) + mouth
  const cap = cut('M-3 -6V-7.4H-2V-8.6H0V-9.6H5V-8.6H6.4V-4H4.8V-6.6H3V-6z', '#8fb4ff') + cut('M-3.6 -6.2h7.2v1.3h-7.2zM4.4 -4.4h2.4v2.2h-2.4z', '#fff')
  const hand = cut('M-5.6 -6.6h2.2v2h-0.6V0h-1.2v-4.6h-0.4z', ORANGE)
  return inPixels(631, 98, 4.4,
    `<g>${move('translate', '0 10;0 0', at.from, at.settled - at.from, STAY)}` +
    `<g>${greets([isOff, '0 0'], [0.8, '0 0.9'], [returns, '0 0.9'], [1.3, '0 0'])}${head}</g>` +
    `<g>${greets([takes, '0 0'], [isOff, '0 -3'], [returns, '0 -3'], [isBack, '0 0'])}${cap}</g>` +
    `<g transform="translate(0 9)">${greets([0, '0 9'], [takes, '0 0'], [isOff, '0 -3'], [returns, '0 -3'], [isBack, '0 0'], [goes, '0 9'])}${hand}</g></g>`)
}

// ---------- the rose in its pot ----------

// Its stem grows from the intro to the second line, with two leaves on the way: GROWS
// is from when, and for how long. It buds on «solo per te», and opens all along «e canto,
// e canto, per questo fiore». Then it stands still, and leaves the rest to the branch.
export const GROWS = [1, 13] as const
function rose({ marks }: Now) {
  const pot = put(FOOT.x, FOOT.y, cut('M -34 -46 L 34 -46 L 26 0 L -26 0 Z', 'url(#serenataPot)') + box(-38, -54, 76, 12, CLAY, ' rx="3"') + oval(0, -54, 34, 4, '#3a2016'))
  const stem = line('M300 491 C 288 440, 314 380, 300 302', STEM, 5, UNDRAWN, draws(...GROWS))
  const leaf = (x: number, y: number, side: 1 | -1, from: number) =>
    `<g transform="translate(${x} ${y}) scale(${side} 1)">` +
    `${sprouts(cut('M0 0 C -14 -16 -36 -18 -50 -8 C -36 4 -16 6 0 0 Z', LEAF) + drawn('M0 0 C -16 -6 -32 -8 -46 -7', '#2d6a33', 1.5), from, 1.6)}</g>`

  const sepals = [-50, 0, 50].map(a => cut('M0 0 C -5 8 -14 14 -22 13 C -14 6 -6 0 0 0 Z', STEM, ` transform="rotate(${a})"`)).join('')
  const swells = grow(marks.buds, 1.6) + move('scale', '1;1.25', marks.swells, marks.blooms - marks.swells, STAY)
  const bud =
    put(300, 302, sprouts(sepals, marks.buds, 1.4)) +
    put(300, 300, vanishes(`<g transform="scale(0)">${swells}${cut('M0 4 C -14 0 -14 -26 0 -34 C 14 -26 14 0 0 4 Z', 'url(#serenataDeep)')}</g>`, marks.blooms + 0.6, 1))

  // Three rings of petals, one inside the other, each petal a little after the last;
  // and the middle, that closes the flower as «fiore» is sung.
  const ring = (many: number, turned: number, l: number, w: number, fill: string, after: number, step: number) =>
    Array.from({ length: many }, (_, i) =>
      `<g transform="rotate(${n1(turned + (360 / many) * i)})">${cut(petal(l, w), fill, ' transform="scale(0)"', grow(marks.blooms + after + i * step, 1.3))}</g>`).join('')
  const middle = disc(0, 0, 9, '#6e0a2a') + drawn('M -4 0 a 4 4 0 1 1 8 0 a 6 6 0 1 1 -12 0', '#ff7aa0', 1.5, ' opacity="0.7"')
  const bloom =
    ring(6, 0, 50, 22, 'url(#serenataRed)', 0, 0.2) + ring(6, 30, 38, 18, 'url(#serenataDeep)', 1.3, 0.17) + ring(4, 45, 24, 12, '#a3123c', 2.4, 0.14) +
    sprouts(middle, marks.isOpen - 1.1, 1.1)
  return comes(disc(300, 295, 95, 'url(#serenataGlow)'), marks.blooms, 3, 0.55) + pot + stem + leaf(297, 442, 1, 5.5) + leaf(303, 388, -1, 9) + bud + put(300, 300, bloom)
}

// ---------- the branch ----------

// The way it goes: out of the pot, along the floor behind the singer's legs and
// the amplifier, up the wall to the sill. 'leaf' where it puts one out.
const WAY = [
  [434, 198], [450, 193], [466, 208], [540, 205, 'leaf'], [656, 211, 'leaf'], [740, 205, 'leaf'], [830, 208], [912, 194, 'leaf'], [942, 160], [950, 126, 'leaf'], [968, 111], [996, 107],
] as const
const [TIP_X, TIP_Y] = WAY.at(-1)!
// The points where it stops for the singer's two breaths: before the drums, and at the
// foot of the wall.
const STOPS = [4, 7] as const
// About how long the line of a leaf is, out and back.
const LEAF_LINE = 46

// The branch in one line, smooth through its points, and how much of it there is
// at each of them, of 1.
function drawnWay() {
  let d = `M${WAY[0].join(' ')}`
  let long = 0
  const reached = WAY.map(([x, y, leaf], i) => {
    const [fromX, fromY] = WAY[i - 1] ?? WAY[0]
    if (i > 0) d += `C${leaning(WAY, i).map(Math.round).join(' ')} ${x} ${y}`
    long += Math.hypot(x - fromX, y - fromY)
    const here = long
    if (leaf) {
      const side = i % 2 ? 1 : -1
      d += `q${8 * side} -8 ${17 * side} -13q${-7 * side} 10 ${-17 * side} 13`
      long += LEAF_LINE
    }
    return here
  })
  return { d, reached: reached.map(at => at / long) }
}

// It grows while he sings and waits while he breathes, and opens one rose, under
// the neighbour's nose.
function branch({ at, marks }: Now) {
  const { d, reached } = drawnWay()
  const [first, second] = STOPS.map(nth => 1 - (reached[nth] ?? 1)) as [number, number]
  const grows = change('stroke-dashoffset', [[at.from, 1.02], [marks.breath, first], [marks.again, first], [marks.breath2, second], [marks.climbs, second], [marks.arrives, 0]])
  return line(d, STEM, 4, JOINED + UNDRAWN, grows) + put(TIP_X, TIP_Y, copy('serenataRose', 0, 0, ' transform="scale(0)"', grow(marks.arrives, 0.6, 0.3)))
}

export const STAGE: Stage<'neighbour', Mark> = {
  defs: DEFS,
  window: city,
  frame: FRAME,
  piece: rose,
  heart: now => ({ back: branch(now) }),
  events: { neighbour: now => ({ window: neighbour(now) }) },
}
