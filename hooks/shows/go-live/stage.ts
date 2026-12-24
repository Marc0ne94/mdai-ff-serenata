import type { Cast, Stage } from '../../engine/contract'
import { CENTERED, ORANGE, POSTER } from '../../kit/colors'
import type { Pixels } from '../../kit/pixels'
import { random } from '../../kit/random'
import { across, becomes, box, comes, copy, cut, disc, downward, drawn, draws, eased, EVER, everUntil, fade, gently, glow, JOINED, line, move, n1, oval, passes, put, ROUND, shadow, STAY, stretched, SWINGING, through, UNDRAWN, vanishes, written } from '../../kit/svg'
import type { Point } from '../../kit/time'
import { footShadow, framed, PANE, sill, SINGER } from '../../kit/where'

// Go-live's drawings: a traffic light over a wet road; a calendar, whose pages are turned
// one by one; three signs that hang over the band, neon on one side and painted wood on
// the other; and the lorry that goes by under them.

export type Mark = (typeof PAGES)[number] | 'ringed' | 'dev' | 'qas' | 'prd' | 'green' | 'with' | 'you'
type Now = Cast<Mark>

// Every light there is in it, and the air around one. The lorry has its own.
export const LIGHTS = { Blue: '#6f9bff', Amber: '#ffc857', Green: '#5fe38f', Red: '#ff4a3d', Warm: '#ffb868' } as const
type Light = keyof typeof LIGHTS
const air = (light: Light, x: number, y: number, rx: number, ry: number) => oval(x, y, rx, ry, `url(#canzone3${light})`)
const HEADLIGHT = '#fff3b0'

// Before the heart the lights go down, the window and the calendar with them: in so long,
// to a share of what they were.
export const HUSH = 1.4
const hushes = ({ heart }: Now, art: string, share: number) => vanishes(art, heart.from - HUSH, HUSH, share)

// A drawing of each of some things.
const all = <T>(these: readonly T[], draw: (one: T, i: number) => string) => these.map(draw).join('')

// A sign is 116 wide and 50 high, its middle at 0 0, and hangs from a nail on two
// chains: one side is dark, the other is three planks. On the stage it is somewhat larger
// (see `hung`).
const NAIL = -51
const DEFS = `<defs>
${all(Object.entries(LIGHTS), ([light, color]) => glow(`canzone3${light}`, color, 0.8))}
${line(`M-46 -25L0 ${NAIL}L46 -25`, '#8d83a6', 1.8, `${JOINED} stroke-dasharray="2.6 1.8" id="canzone3Chains"`)}
<g id="canzone3Neon">${copy('canzone3Chains')}${box(-58, -25, 116, 50, '#0b0e1f', ' rx="7"')}</g>
${downward('canzone3Pine', [[0, '#f1cd92'], [1, '#d7a562']])}
<g id="canzone3Board">${copy('canzone3Chains')}${box(-57, -24, 114, 48, 'url(#canzone3Pine)', ' rx="4" stroke="#8a5a2a" stroke-width="2.6"')}
<path d="M-55.5 -8.5H55.5M-55.5 8.5H55.5" stroke="#b98345" stroke-width="1.2" opacity="0.8"/>
<path d="M-50 -17q20 -3 44 0t52 -1M-42 0q30 3 60 0t32 0M-52 17q24 2 50 0t48 1" fill="none" stroke="#c99554" opacity="0.7"/></g>
${across('canzone3Lamp', [[0, HEADLIGHT, 0.5], [1, HEADLIGHT, 0]])}
${downward('canzone3Sky', [[0, '#0c1322'], [1, '#2b3a55']])}
${downward('canzone3Road', [[0, '#1a2233'], [1, '#070910']])}
</defs>`

// ---------- in the singer's hand ----------

// The client is on it. A cell to the right of the middle, clear of the singer's eyes.
export const PHONE: Pixels = {
  pixels: [
    '.......A.',
    '.......A.',
    '..BBBBBB.',
    '..BBBBBBB',
    '..BSSSSSB',
    '..BSKSKSB',
    '..BSSSSSB',
    '..BSSSSSB',
    '..BBBBBBB',
    '..BGBBBRB',
    '..BBBBBBB',
    '..BWBWBWB',
    '..BBBBBBB',
    '..BWBWBWB',
    '..BBBBBBB',
  ],
  colors: { A: '#a2abc6', B: '#34509f', S: '#d0f5df', K: '#1d3a4a', G: LIGHTS.Green, R: LIGHTS.Red, W: '#b9c4e4' },
}

// ---------- the traffic light in the window ----------

// How far down each of its lamps is; and all of it with none of them lit, on its wire.
const LAMPS = { Red: 33, Amber: 48, Green: 63 } as const
type Lamp = keyof typeof LAMPS
const UNLIT =
  drawn(`M606 21Q${PANE.x} 27 702 19`, '#3b4356', 1.4) +
  box(641, 23, 26, 50, '#080a11', ' rx="7" stroke="#465069" stroke-width="1.6"') +
  line(all(Object.values(LAMPS), y => `M${PANE.x} ${y}h0`), '#1d2230', 13.6)

// One of them lit; and what it gives to the air, and the wet road gives back.
const lamp = (light: Lamp) => {
  const y = LAMPS[light]
  const gloss = line(`M650.5 ${y - 3}a5 5 0 0 1 4.5 -2`, '#fff', 1.6, `${JOINED} stroke-opacity="0.85"`)
  return `${disc(PANE.x, y, 7.2, LIGHTS[light])}<g opacity="0.5">${air(light, PANE.x, y, 13, 16)}</g>${gloss}`
}
const shine = (light: Lamp) =>
  air(light, PANE.x, LAMPS[light], 50, 50) + air(light, PANE.x, 86, 15, 16) +
  line('M650 78h8M647 81h11M651 84h10M645 87h15M649 90h14M643 93h17M650 96h12', LIGHTS[light], 1.3, ' opacity="0.65"')

// The rain is three tiles, each as far from the next as they fall before they begin
// again.
const [DRIFTS, FALLS] = [-8, 39]
function rain() {
  const r = random(3)
  const drops = Array.from({ length: 20 }, (_, i) => [610 + 5.4 * i + 5 * r(), 20 + FALLS * r()] as const)
  const tiles = all([-1, 0, 1], k => all(drops, ([x, y]) => `M${n1(x + DRIFTS * k)} ${n1(y + FALLS * k)}l-1 5`))
  return `<g>${move('translate', `0 0;${DRIFTS} ${FALLS}`, 0, 1.6, EVER)}${drawn(tiles, '#c4d3ec', 0.8)}</g>`
}

// Red until everything is green. The air around the red one comes and goes like a breath;
// the green one stands still, and the rain stops with it.
function crossing(now: Now) {
  const { marks: { green }, tempo } = now
  const breath = fade('1;.55;1', 0, 2 * tempo.bar, everUntil(green))
  const changes = (before: string, after: string) => vanishes(before, green, 0.2) + comes(after, green, 0.3)
  return (
    box(610, 20, 88, 54, 'url(#canzone3Sky)') + box(610, 74, 88, 24, 'url(#canzone3Road)') +
    changes(`<g>${breath}${shine('Red')}</g>`, hushes(now, shine('Green'), 0.5)) +
    UNLIT + changes(lamp('Red'), lamp('Green')) +
    `<g opacity="0.35">${fade('.35;0', green, 5)}${rain()}</g>`
  )
}

const FRAME = framed('#3a2a55') + sill('#4a3670')

// ---------- the calendar ----------

// The lines of the song that turn a page: there are as many pages, and the day itself
// under the last, which somebody rings in red.
export const PAGES = ['four', 'three', 'two', 'one', 'go'] as const
// How long a page takes to turn, and the ring to be drawn.
export const FLIPS = 0.45
export const CIRCLES = 0.8

// A page, and what is on it: where its foot is, how large and how wide it is.
const page = (text: string | number, foot: number, size: number, wide: number) =>
  box(-79, 0, 158, 120, '#eee5d8') + written(text, 0, foot, size, '#2b2b38', POSTER + CENTERED + stretched(wide))
const EASEL = drawn('M300 402V534', '#4a3330', 7) + line('M254 402L208 543M346 402L392 543', '#7a5442', 9)
const LEDGE = line('M204 404H396', '#8f6450', 11)
const BINDING = line(all([-64, -38, -13, 13, 38, 64], x => `M${x} -7v12`), '#d9deee', 5)
const RING = 'M28 14C-18 4 -66 24 -68 60C-69 96 -26 110 12 107C54 104 76 80 69 52C62 24 26 10 -18 18'

// It stands high on its easel, so that what goes by behind it is seen under it.
function calendar(now: Now) {
  const { marks } = now
  // Turned up over the binding, each uncovers the next.
  const pages = PAGES.map((mark, i) => `<g>${move('scale', '1 1;1 0', marks[mark], FLIPS, STAY + eased('.5 0 .8 .6'))}${page(PAGES.length - i, 104.9, 122, 54)}</g>`)
  const ring = line(RING, LIGHTS.Red, 7, JOINED + UNDRAWN, draws(marks.ringed, CIRCLES))
  const sheets = put(300, 279, page('GO!', 89.1, 78, 108) + ring + pages.reverse().join('') + BINDING)
  // It goes dark with the lights: less of it shows, over a dark card.
  const card = (fill: string) => box(215, 240, 170, 162, fill, ' rx="7"')
  return `${footShadow(112, 7, 0.3)}${EASEL}${card('#3a1d18')}${hushes(now, card('#b3173f') + LEDGE + sheets, 0.4)}`
}

// ---------- the signs ----------

// What they say in neon, letter by letter, the stops a change goes through; and what was
// painted on their backs all along.
const TUBES = {
  DEV: 'M-34 -13h6c7 0 11 5 11 13s-4 13-11 13h-6z' + 'M8 -13H-8V13H8M-8 0H5' + 'M17 -13l8.5 26l8.5 -26',
  QAS:
    'M-26 -13c-6 0-9 5-9 13s3 13 9 13s9-5 9-13s-3-13-9-13zM-24 5l8 9' + 'M-9 13l9 -26l9 26M-5.5 4.5h11' +
    'M33 -9.5c-2-2.5-5-3.5-8-3.5c-5 0-8 3-8 6.5c0 8.5 17 4.5 17 13c0 4-4 6.5-9 6.5c-4 0-7-1-9-4',
  PRD: 'M-34 13v-26h9c5 0 8 3 8 7.5s-3 7.5-8 7.5h-9' + 'M-8 13v-26h9c5 0 8 3 8 7.5s-3 7.5-8 7.5h-9M1 2l8 11' + 'M18 -13h6c7 0 11 5 11 13s-4 13-11 13h-6z',
} as const
const PAINT = '#4a2411'
const BRUSHED = {
  CAFFÈ:
    'M-33 -7C-37 -13 -46 -9 -46 2C-46 13 -37 16 -32 10' + 'M-27 14C-23 6 -21 -3 -19 -11C-17 -3 -14 6 -10 14M-24 6C-20 5 -17 5 -13 6' +
    'M-3 14C-3 6 -4 -3 -3 -11C2 -11 5 -11 9 -12M-3 1C1 0 4 0 7 0' + 'M16 14C16 6 15 -3 16 -11C21 -11 24 -11 28 -12M16 1C20 0 23 0 26 0' +
    'M47 -6.5C42 -6.5 39 -7 35 -6.5C36 1 35 7 35 14C40 13 44 14 48 13M36 4C40 3 42 3 45 3M37 -17L43 -13.5',
  CON:
    'M-19 -8C-23 -14 -33 -10 -33 1C-33 13 -23 15 -18 9' + 'M0 -12C-7 -12 -9 -5 -9 1C-9 9 -6 14 0 13C7 12 9 6 8 -1C7 -8 5 -12 -2 -11' +
    'M18 14C19 5 18 -3 19 -11C24 -3 28 5 32 13C32 5 31 -3 33 -12',
  TE: 'M-41 -10C-35 -12 -30 -10 -23 -12M-32 -11C-33 -3 -32 5 -33 14' + 'M-3 -11C-8 -12 -11 -11 -15 -11C-14 -3 -16 5 -15 13C-10 12 -7 13 -2 12M-15 1C-11 0 -8 0 -5 0',
} as const

// From left to right: where each one hangs; when the lorry is under it, and the light it
// is in from then on, but production waits in amber for the traffic light; when it turns;
// and what is on its two sides.
type Sign = { x: number; reached: number; lit: readonly Point<Light>[]; turns: number; code: keyof typeof TUBES; words: keyof typeof BRUSHED }
export const signsOf = ({ heart, marks }: Now): readonly Sign[] => [
  { x: 140, reached: marks.dev, lit: [[marks.dev, 'Green']], turns: heart.from, code: 'DEV', words: 'CAFFÈ' },
  { x: 390, reached: marks.qas, lit: [[marks.qas, 'Green']], turns: marks.with, code: 'QAS', words: 'CON' },
  { x: 870, reached: marks.prd, lit: [[marks.prd, 'Amber'], [marks.green, 'Green']], turns: marks.you, code: 'PRD', words: 'TE' },
]
// How high they hang, and where on the floor their light falls.
const [HANG, POOL] = [57, 190]
const hung = (x: number, art: string) => put(x, HANG, art, 1.12)

// One turns over: it narrows to nothing, and opens on its other side.
export const TURN = 0.4
const turning = (values: string, from: number, curve: string) => move('scale', values, from, TURN / 2, STAY + eased(curve))

// The side of the work: a tube in the light of the moment, and in it a white thread.
const neons = (now: Now) =>
  all(signsOf(now), ({ x, lit, turns, code }) => {
    const tubes =
      `<g stroke="currentColor" fill="none"${ROUND}${JOINED} filter="url(#neon)">` +
      `<rect x="-53" y="-20" width="106" height="40" rx="6" stroke-width="2.4"/><path d="${TUBES[code]}" stroke-width="4.4"/></g>`
    const colored = `<g color="${LIGHTS.Blue}">${all(lit, ([at, light]) => becomes('color', LIGHTS[light], at))}${tubes}</g>`
    const thread = line(TUBES[code], '#fff', 1.3, `${JOINED} stroke-opacity="0.75"`)
    return hung(x, `<g>${turning('1 1;0 1', turns, '.6 0 .9 .5')}${copy('canzone3Neon')}${colored}${thread}</g>`)
  })

// What it gives, `far` to each side: to the wall around it, and to the floor under it.
const given = (light: Light, x: number, far: number) => `${air(light, x, HANG, far, 0.6 * far)}<g opacity="0.7">${air(light, x, POOL, 1.4 * far, 0.3 * far)}</g>`
// Each neon light is there until the next, and the last until the sign turns.
const halos = (now: Now) =>
  all(signsOf(now), ({ x, lit, turns }) => {
    const lights: readonly Point<Light>[] = [[0, 'Blue'], ...lit]
    return all(lights, ([at, light], i) => {
      const halo = given(light, x, 105)
      const next = lights[i + 1]
      const goes = next ? ([next[0], 0.4] as const) : ([turns, TURN / 2] as const)
      return i ? passes(halo, [at, 0.4], goes, 0.6) : `<g opacity="0.6">${fade('.6;0', ...goes)}${halo}</g>`
    })
  })
// The painted side gives more, little by little: with the last word the room is warm.
const warmth = (now: Now) => all(signsOf(now), ({ x, turns }) => comes(given('Warm', x, 125), turns + TURN / 2, 1.2, 0.75))

// A cup is painted beside the last word, and what is in it is hot.
const CUP =
  cut('M-11 -5H9V2C9 8 5 10 -1 10S-11 8 -11 2Z', '#fff8ec', ` stroke="${PAINT}" stroke-width="2.8"${ROUND}${JOINED}`) +
  line('M9 -3C15 -4 15 4 8 4M-15 13.5C-8 15 8 15 14 13.5', PAINT, 2.6, JOINED)
const STEAM = line('M-5 0c-4 -6 4 -10 0 -17s3 -9 1 -13M4 -1c-4 -6 4 -10 0 -16', '#fff', 2.2, JOINED)
const cup = (from: number) =>
  put(26, 3, CUP) + put(25, -5, `<g opacity="0">${fade('0;.8;0', from, 4, EVER)}${move('translate', '0 3;0 -5', from, 4, EVER)}${STEAM}</g>`)

// The other side: pale wood, painted by hand. It swings a little on its nail as it stops.
const boards = (now: Now) =>
  all(signsOf(now), ({ x, turns, words }) => {
    const opens = turns + TURN / 2
    const swings = gently('rotate', [0, 1.4, -0.8, 0.3, 0].map((angle, i) => [opens + 0.4 * i, `${angle} 0 ${NAIL}`]), SWINGING)
    const painted = line(BRUSHED[words], PAINT, 5.6, JOINED) + (words === 'TE' ? cup(opens + 0.8) : '')
    return hung(x, `<g>${swings}<g transform="scale(0 1)">${turning('0 1;1 1', opens, '.1 .5 .4 1')}${copy('canzone3Board')}${painted}</g></g>`)
  })

// ---------- the lorry ----------

// The middle of it at 0 0, on the ground: what it carries, and who drives it.
const LOAD =
  box(-68, -14, 136, 6, '#15131c') + cut('M-68 -60H14V-14H-68zM-66.5 -22H12.5', LIGHTS.Amber, ' stroke="#c98f2a" stroke-width="3"') +
  written('TR', -27, -29, 36, '#3a2410', `${POSTER}${CENTERED} letter-spacing="2"`)
const CAB =
  cut('M18 -50H42Q48 -50 51 -44L58 -30Q68 -29 68 -20V-13H18z', '#d81b4f') + cut('M23 -45H41Q45 -45 47 -41L52 -30H23z', '#bfe6ff') +
  box(26, -41, 14, 11, ORANGE) + '<path d="M29 -38h2.5v3h-2.5zM36 -38h2.5v3h-2.5z"/>' + disc(65, -20, 3.5, HEADLIGHT)

// It goes by once: under each sign as its name is sung, and slower there than in between.
function lorry(now: Now) {
  const { at } = now
  const [hidden, gone, ground] = [-76, 1160, SINGER.feet]
  const way: readonly Point[] = [[at.from, hidden], ...signsOf(now).map(({ reached, x }) => [reached, x] as const), [at.settled, gone]]
  const goes = through('translate', way.map(([t, x]) => [t, `${x} ${ground}`]), STAY + eased('.33 .33 .6 .83', '.4 .23 .6 .77', '.4 .17 .6 .83', '.4 .26 .67 .67'))
  const beam = comes(cut('M66 -24L176 -44V6L66 -15Z', 'url(#canzone3Lamp)'), at.from, 0.4)
  const spokes = `<g>${move('rotate', '0;360', at.from, 0.5, EVER)}${drawn('M-5.5 0H5.5M0 -5.5V5.5', '#d9d0e6', 2.6)}</g>`
  const wheels = all([-44, 42], x => put(x, -10, disc(0, 0, 10, '#0d0b12', ' stroke="#5a5a70" stroke-width="2"') + spokes))
  return `<g transform="translate(${hidden} ${ground})">${goes}${beam}${shadow(0, 0, 72, 5)}${LOAD}${CAB}${wheels}</g>`
}

export const STAGE: Stage<'lorry', Mark> = {
  defs: DEFS,
  window: crossing,
  frame: FRAME,
  piece: calendar,
  setting: now => ({ back: halos(now), middle: neons(now) }),
  // As the neon sides close, the painted ones open.
  heart: now => ({ back: warmth(now), middle: boards(now) }),
  events: { lorry: now => ({ middle: lorry(now) }) },
}
