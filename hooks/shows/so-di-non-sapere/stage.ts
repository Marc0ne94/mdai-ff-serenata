import type { Cast, Stage } from '../../engine/contract'
import { ORANGE } from '../../kit/colors'
import type { Pixels } from '../../kit/pixels'
import { pixelArt } from '../../kit/pixels'
import { change, comes, cut, disc, downward, drawn, during, eased, EVER, everUntil, fade, gently, inPixels, leaning, leaping, line, move, outward, put, ringed, ROUND, seenAs, SETTLING, shadow, short, STAY, through, vanishes } from '../../kit/svg'
import { clamped, ramp, softly, toward } from '../../kit/time'
import { asOnStage, BUT_THE_GLASS, framed, GLASS, HAND, sill, SPOT } from '../../kit/where'

// The drawings of So di non sapere, blue as a night and silver. One small warm light goes
// through them: it is lit between the columns of Delphi, then on an old man's lamp; he
// blows it out, and it is only a wick that glows under a thread of smoke; and in the end
// it is in the singer's hand.

export type Mark = 'delphi' | 'god' | 'shrugs' | 'sees' | 'leans' | 'follows' | 'hush' | 'asks' | 'given' | 'bows' | 'toYou'
type Now = Cast<Mark>

const [NIGHT, DEEP, SILVER] = ['#0a1236', '#040817', '#d6def5']
// The lamp: its clay, in the shade and in the light, and its soot; its flame, and the
// middle of it.
const [CLAY, BAKED, SOOT, FLAME, PALE] = ['#7c3a22', '#dd9460', '#33180f', '#ff9d45', '#ffe9b0']

// In seconds. The light of the lamp comes; then, as the old man blows, the flame goes,
// and its light after it. The dark falls, and lifts once the lamp is lit again, together
// with the lights of the place.
export const LIGHT = { comes: 1.2, flameGoes: 0.3, goes: 0.8 } as const
export const DARK = { falls: 1.4, lifts: 4 } as const

const DEFS = `<defs>
${downward('soDiNonSapereNight', [[0, NIGHT, 0.62], [0.6, '#1b2f70', 0.42], [1, NIGHT, 0.6]])}
${downward('soDiNonSapereSky', [[0, '#070d30'], [0.75, '#2f4796'], [1, '#5a74bd']])}
${downward('soDiNonSapereThread', [[0, SILVER, 0], [1, SILVER]])}
${outward('soDiNonSapereWarm', [[0, '#ffdca0', 0.85], [0.25, '#ffb55f', 0.52], [0.6, FLAME, 0.2], [1, FLAME, 0]])}
${outward('soDiNonSapereDark', [[0, DEEP, 0.34], [0.15, DEEP, 0.54], [0.35, DEEP, 0.87], [1, DEEP, 0.96]], ringed(386, 106, 500))}
</defs>`

type Dot = readonly [x: number, y: number]
// The light round a flame; and what goes as a light does, fast and then slower.
const warm = ([x, y]: Dot, r: number, attrs = '') => disc(x, y, r, 'url(#soDiNonSapereWarm)', attrs)
const gone = (art: string, from: number, took: number) => `<g>${fade('1;0', from, took, STAY + eased('.2 .4 .4 1'))}${art}</g>`

// Smoke sways, to one side and to the other, once in a turn.
const wave = (turns: number) => Math.sin(2 * Math.PI * turns)
// A curve through some points, in as few characters as it takes: the smoke of the lamp is
// drawn more than a hundred times, and a stage has a size to keep within.
function curve(points: readonly Dot[]) {
  const say = (...numbers: number[]) => numbers.map(x => short(x, 1)).join(' ')
  const pieces = points.map(([x, y], i) => {
    if (!i) return `M${say(x, y)}`
    const [ax, ay, bx, by] = leaning(points, i)
    return (i === 1 ? `C${say(ax, ay)} ` : 'S') + say(bx, by, x, y)
  })
  return pieces.join('').replaceAll(' -', '-')
}

// ---------- in the singer's hand ----------

// The one that stood by the old man: glazed dark, or it would be lost against his arm.
export const LAMP: Pixels = {
  pixels: [
    '.........',
    '.........',
    '.........',
    '.........',
    '.......F.',
    '......FF.',
    '......FGF',
    '......GYG',
    '......GYG',
    '.......K.',
    '..LL...L.',
    '..C.LLLCC',
    '..CCCCCC.',
    '...CCCC..',
    '....DD...',
  ],
  colors: { F: FLAME, G: '#ffc25e', Y: PALE, K: SOOT, L: BAKED, C: CLAY, D: '#552413' },
}

// ---------- the window ----------

// Two cliffs, each with a paler side; the ground between them, and the way up; three
// cypresses; and a small temple: its inside is behind the columns, and the altar in the
// middle of it, where the light is.
const CLIFFS =
  cut('M610 98V46L616 39L624 42L629 53L636 58L641 73L649 82V98z', '#35457f') + cut('M610 98V46L616 39L619 56L627 70L629 98z', '#4d6099') +
  cut('M698 98V31L692 27L683 32L679 45L671 51L667 66L658 74L654 98z', '#40528c') +
  cut('M683 32L679 45L671 51L667 66L658 74L655 90L668 84L676 66L682 54L686 38z', '#6278b0')
const GROUND =
  cut('M610 98V89C622 84 634 86 642 85H676C684 86 690 90 698 88V98z', '#0f183f') + drawn('M622 98L640 93.5L630 90L650 86.5', '#8ea0d4', 1, ' opacity="0.45"')
const CYPRESSES = cut('M636 86l2.6 -15 2.6 15zM630.5 89l2.2 -11 2.2 11zM679 87l2.4 -13 2.4 13z', '#0c1538')
const COLUMNS = [645, 650, 655, 660, 665, 670].map(x => `M${x} 73h2.4v10.5h-2.4z`).join('')
const TEMPLE = cut(`M642 83h33v2.6h-33zM643.4 70.4h30.2v2.8h-30.2zM642.4 70.4L658.5 63.4L674.6 70.4z${COLUMNS}`, '#dfe6fa') + cut('M647 69.4L658.5 64.8L670 69.4z', '#93a2d0')
const INSIDE = 'M645 73h27v10h-27z'
const ALTAR: Dot = [658.5, 78]
// The stars that are there from the beginning, and those that come out in the dark.
const STARS = 'M617 27h0M633 33h0M646 25h0M672 37h0M685 23h0M651 49h0'
const FAINT = 'M624 35h0M612 34h0M640 42h0M639 24h0M655 31h0M664 25h0M676 27h0M664 44h0M646 57h0M656 40h0M626 22h0M692 23.5h0M667 57h0M652 60h0'

// Delphi as he remembers it, small between its two cliffs. A light is lit in the temple
// on its name, and beats once for the god. When nobody knows it goes out, and only the
// stars are left; the longer it is dark, the more of them there are.
function delphi({ heart, marks, tempo }: Now) {
  // From the altar, up between the cliffs: a wave that goes up it once in four bars.
  const smokeOn = (bar: number) => curve(Array.from({ length: 7 }, (_, i): Dot => [ALTAR[0] + 0.8 * i * wave((i - bar) / 4), 63 - 7 * i]))
  const sways = change('d', [0, 1, 2, 3, 4].map(bar => [bar * tempo.bar, smokeOn(bar)]), everUntil(heart.from + 2) + STAY)
  const smoke = drawn(smokeOn(0), 'url(#soDiNonSapereThread)', 1.8, ' opacity="0.85"', sways + fade('.85;0', heart.from, 2))
  const light = gone(comes(cut(INSIDE, '#ffb35c') + warm(ALTAR, 21), marks.delphi, 0.9), heart.from, 1.2)
  const beat = `<g opacity="0">${fade('0;1;0', marks.god, 1.7)}${warm(ALTAR, 32)}${cut(INSIDE, PALE)}</g>`
  return (
    cut(GLASS, 'url(#soDiNonSapereSky)') + CLIFFS + smoke + GROUND + CYPRESSES + cut(INSIDE, '#111a45') + light + beat + TEMPLE +
    `<g opacity="0.8">${gone(comes(cut(GLASS, DEEP), heart.from, 2.5), marks.given, DARK.lifts)}</g>` +
    line(STARS, '#fff', 1.8) + gone(comes(line(FAINT, '#fff', 1.3), heart.from, 8), marks.given, 6)
  )
}

const FRAME = framed('#56608a', 5) + sill('#8f9abf')

// ---------- the old man ----------

// The side of one of his pixels; and his beard and his brows, white.
const PX = 3.2
const WHITE = '#e4dfd2'
const HEAD: Pixels = {
  pixels: [
    '.OOOOOOOOOOOOOOOO.',
    '.OOOOOOOOOOOOOOOO.',
    '.OOOOOOOOOOOOOOOO.',
    'WOOOOOOOOOOOOOOOOW',
    'WOOOOOOOOOOOOOOOOW',
    'WOOOOOOOOOOOOOOOOW',
    'WWOOOOOOOOOOOOOOWW',
    'WWOOOOWWWWWWOOOOWW',
    '.WWWWWWWWWWWWWWWW.',
    '..WWWWWWWWWWWWWW..',
    '...WWWwWWWWwWWW...',
    '....WWWwWWwWWW....',
    '.....WWWWWWWW.....',
    '......WWWWWW......',
    '.......WWWW.......',
    '........WW........',
  ],
  colors: { O: ORANGE, W: WHITE, w: '#bdb9b4' },
}
// One shoulder bare, and a cloak over the other.
const BODY: Pixels = {
  pixels: [
    '...OOOOOOOOOOOOOOLC...',
    '...OOOOOOOOOOOOOLCC...',
    '...OOOOOOOOOOOOLCCfC..',
    '...OOOOOOOOOOOLCCfCC..',
    '...OOOLLOOOOOLCCfCCC..',
    '....LLCCCOOOCCCCfCCC..',
    '..LLCCCCCCCCCCCfCCCC..',
    '.LLLLLLLLLLLLLLLLLLLL.',
    '.CLLLLLfCCCCCCfLLLLLC.',
    '.CCCCCfCCCPPCCCfCCCCC.',
    '.CCCCCfCCCPPCCCfCCCC..',
    '..C.OOOO.CCCCfOOOO.C..',
    '....OOOO......OOOO....',
  ],
  colors: { O: ORANGE, C: '#8a94b0', f: '#69739a', L: '#aeb8d0', P: '#5a648a' },
}
// What he sits on.
const STONE =
  cut('M-46 0L-43 -17L-35 -25L33 -27L41 -20L49 -11L51 0z', '#262d52') + cut('M-35 -25L33 -27L41 -20L14 -16L-20 -18L-43 -17z', '#4a5480') +
  drawn('M-39 -11L-35 -5M41 -13L38 -8L42 -3', '#171d3a', 1.4)

// From when to when he shrugs, when his eyes turn to the lamp, and when they rise to you.
export const gesturesOf = ({ shrugs, sees, toYou }: Now['marks']) => ({ shrugs: [shrugs + 0.2, shrugs + 1.5], turns: sees + 0.9, looksUp: toYou + 0.3 }) as const

// He looks at the temple, does not know either, sees the lamp lit, blows it out, and
// follows its smoke; he gives the lamp away, thinks, and in the end looks at you.
function oldMan({ heart: { from: blows }, marks }: Now) {
  const { shrugs: [up, down], turns, looksUp } = gesturesOf(marks)
  // His shoulders go up, and his head down between them.
  const shrug = (there: string) => [[marks.shrugs, '0 0'], [marks.shrugs + 0.7, there], [marks.shrugs + 1.3, there], [marks.shrugs + 2.1, '0 0']] as const
  const head = gently('translate', [
    ...shrug('0 1.6'),
    [marks.leans, '0 0'], [blows, '-3.4 -.4'], [blows + 0.9, '-3.4 -.4'], [blows + 2.4, '0 0'],
    [marks.follows, '0 0'], [marks.hush, '-.6 -.8'], [marks.given, '-.6 -.8'], [marks.given + 0.6, '0 0'],
    [marks.bows, '0 0'], [marks.bows + 2.5, '0 3'], [marks.toYou, '0 3'], [marks.toYou + 0.9, '0 -.6'],
  ], SETTLING)
  const looks = leaping('translate', [
    [0, '0 0'], [marks.delphi + 0.3, '1 -.6'], [marks.god + 2, '0 0'], [turns, '-1 0'],
    [marks.follows, '-1 -.6'], [marks.given + 0.4, '1 0'], [marks.bows, '0 .6'], [looksUp, '0 0'],
  ])
  const lids = leaping('scale', [[0, '1 1'], [marks.bows + 1.2, '1 .3'], [looksUp, '1 1']])
  const eyes = `<g>${looks}${put(0, -10, `<g>${lids}<path d="M-6 -2h2v2h-2zM4 -2h2v2h-2z"/></g>`)}</g>`
  const raised = leaping('translate', [[0, '0 0'], [up, '0 -1'], [down, '0 0'], [marks.follows, '0 -1'], [marks.given + 0.4, '0 0'], [looksUp, '0 -1']])
  const brows = `<g>${raised}${cut('M-6 -14h3v1h-3zM-7 -13h2v1h-2zM3 -14h3v1h-3zM5 -13h2v1h-2z', WHITE)}</g>`
  const mouth = during(cut('M-2 -8.6h3v2h-3z', '#2a1420'), marks.leans + 0.3, blows + 0.6)
  const reach = gently('translate', [[marks.given - 0.3, '0 0'], [marks.given + 0.3, '5 -1'], [marks.given + 2.4, '5 -1'], [marks.given + 3.6, '0 0']], SETTLING)
  const arms = `<g>${gently('translate', shrug('0 -2'), SETTLING)}${cut('M-12 -11h7v3h-7z', ORANGE)}<g>${reach}${cut('M2 -11h10v3h-10z', ORANGE)}</g></g>`
  return shadow(0, 0, 50, 4) + STONE + inPixels(0, 0, PX, arms + pixelArt(BODY) + put(0, -6, `<g>${head}${pixelArt(HEAD)}${mouth}${brows}${eyes}</g>`))
}

// ---------- his lamp ----------

// Where the plate it stands on is, and the end of its wick: beside his face, so that
// there is room for its smoke over it.
const PLATE: Dot = [382, 172]
const WICK: Dot = [PLATE[0] - 17, PLATE[1] - 12]

// The lamp without its flame, on a tripod of bronze; the tripod stays there when he gives
// the lamp away.
const TRIPOD = line('M0 2V44M0 16C-3 32 -9 38 -15 44M0 16C3 32 9 38 15 44', '#a8864a', 2.8) + cut('M-3 9h6v5h-6zM-2.6 27h5.2v4h-5.2zM-14 0H14L8.6 4.6H-8.6z', '#cfae6a')
const UNLIT =
  line('M11 -8.6c9 -5 12 4 2 6.4', CLAY, 3) + cut('M-7 0C-11 -1 -13 -5 -19 -7.4L-17.4 -12C-13 -11 -11 -11.4 -7 -12H9C15 -11 17 -6 13 -2.4C11 -.6 8 0 6 0z', CLAY) +
  cut('M-6 -11.6C-3.6 -14.6 7 -14.6 10 -11.6z', BAKED) + drawn('M-17 -10.6C-11 -7.6 6 -7.4 13 -7.6', BAKED, 1.6) + line('M-17 -11V-13.4', SOOT, 2.2)
const lamp = ({ marks }: Now) => put(...PLATE, TRIPOD + vanishes(UNLIT, marks.given - 0.1, 0.35))

// Drawn where they are on the stage, as the light and the smoke of the wick are.
const piece = (now: Now) => asOnStage(lamp(now) + put(441, SPOT.y, oldMan(now)))

// ---------- the light of the lamp ----------

// Its flame, from the wick up; and the old man's breath, that comes at it from the right.
const TONGUE = cut('M0 1C-6 -3 -4 -10 0 -18C4 -10 6 -3 0 1z', FLAME) + cut('M0 1C-3 -2 -2 -7 0 -12C2 -7 3 -2 0 1z', PALE)
const BREATH = line('M38 8C32 2 24 -2 14 -4M37 0C32 -5 25 -8 16 -10', SILVER, 1.5)

// It burns for a man who believes he knows, and its light widens in a circle on the wall;
// then the old man blows on it, and it leans away from him.
function lit({ at, heart: { from: blows } }: Now) {
  const [x, y] = WICK
  const circle = `<g transform="scale(0)">${move('scale', '0;1', at.from, 1.8, STAY + eased('.4 .1 .3 1'))}${warm([0, 0], 150)}</g>`
  const flame =
    `<g>${gently('rotate', [[blows - 0.15, '0'], [blows + 0.2, '-42']], SETTLING)}<g>${gently('scale', [[at.from, '0'], [at.from + 0.6, '1.12'], [at.from + 1, '1']], SETTLING)}` +
    `<g>${move('scale', '1 1;1.06 .94;.96 1.05;1 1', at.from, 1.9, EVER)}${TONGUE}</g></g></g>`
  const breath = `<g opacity="0">${fade('0;.75;0', blows - 0.25, 0.6)}<g>${move('translate', '5 2;-9 -2', blows - 0.25, 0.6)}${BREATH}</g></g>`
  return {
    back: gone(put(x, y - 6, circle), blows, LIGHT.goes),
    front: put(x, y, gone(comes(warm([0, -8], 70, ' opacity="0.4"'), at.from, LIGHT.comes) + flame, blows, LIGHT.flameGoes) + breath),
  }
}

// ---------- the night, and the dark ----------

// It is night in the room from the beginning. The dark is soft, and deepest far from the
// smoke. Neither is over the glass of the window, that has its own.
const AT_NIGHT = cut(BUT_THE_GLASS, 'url(#soDiNonSapereNight)')
const dark = ({ at, marks }: Now) => comes(gone(cut(BUT_THE_GLASS, 'url(#soDiNonSapereDark)'), marks.given, DARK.lifts), at.from, DARK.falls)

// The wick still glows, brighter as he asks, until the lamp is lit again.
function ember({ at, marks }: Now) {
  const glows = seenAs(warm([0, 0], 20), [[marks.asks, 0.7], [marks.asks + 0.5, 1]])
  return gone(comes(put(...WICK, glows + disc(0, 0, 3.6, FLAME) + disc(0, 0, 1.9, PALE)), at.from, 0.4), marks.given, 0.4)
}

// ---------- the smoke ----------

// A point it goes through, from the wick; and how far to each side of it the smoke is,
// below zero where it shows its back.
export type Knot = readonly [x: number, y: number, wide: number]
// Its points are even steps, from the wick up. For each of them, which way it goes there
// in the end, in degrees from straight up; and how wide it is.
const CURL = [
  [-16, 0.3], [-8, 2.2], [10, 2.8], [34, -0.4], [52, -5], [44, -9], [10, -9.6], [-30, -6], [-68, 0.4], [-100, 4.8], [-128, 5.4], [-152, 3.2], [-172, 0.2],
] as const
// How high over the wick it comes; and how far off it is, once it has left it.
export const TALL = 134
const GAP = 16
// How long after he blows it starts: the flame is gone by then. And how long it takes to
// thin out, once the lamp is lit again.
const STARTS = 1
export const CLEARS = 2.4

// It goes up more and more slowly for as long as he sings of what he does not know, and
// sways a little. When nobody sings any more it can go no higher, and bends, its tip
// first; and just before he asks it leaves the wick, the dot of the question mark.
export function smokeAt(t: number, { heart, marks }: Now): Knot[] {
  const from = heart.from + STARTS
  const rise = 1 - (1 - ramp(t, from, marks.hush - from)) ** 1.6
  const bend = ramp(t, marks.hush, marks.asks - marks.hush) ** 2
  const foot = GAP * softly(ramp(t, marks.asks - 1, 1))
  let [x, y] = [0, 0]
  const knots = CURL.map(([way, wide], i): Knot => {
    const up = i / (CURL.length - 1)
    const turned = softly(clamped(1.3 * bend - 0.3 * (1 - up)))
    const angle = (toward(13 * up * wave(up * rise - (t - from) / 8), way, turned) * Math.PI) / 180
    if (i) [x, y] = [x + Math.sin(angle), y - Math.cos(angle)]
    return [x, y, toward(10 * rise * up * (1 - up) * wave(up * rise - (t - from) / 11 + 0.3), wide, turned)]
  })
  const step = (TALL * rise - foot) / Math.max(...knots.map(([, y]) => -y))
  return knots.map(([x, y, wide]) => [step * x, step * y - foot, wide])
}

// A line along the smoke, `off` of the way from its middle to its hem; and what there is
// from that line to the one across from it.
const side = (knots: readonly Knot[], off: number) =>
  knots.map(([x, y, wide], i): Dot => {
    const [a, b] = [knots[Math.max(0, i - 1)]!, knots[Math.min(knots.length - 1, i + 1)]!]
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
    const far = (off * wide) / (Math.hypot(dx, dy) || 1)
    return [x - dy * far, y + dx * far]
  })
const veil = (knots: readonly Knot[], off: number) => `${curve(side(knots, off))}L${curve(side(knots, -off).reverse()).slice(1)}z`

// Three veils one over the other, thicker in the middle, with the light on one hem; and a
// thread that has come loose, and goes along with them.
function smoke(now: Now) {
  const { heart, marks } = now
  const starts = heart.from + STARTS
  // As often as it takes for it to go smoothly, which is oftener and oftener as it bends.
  const times = (many: number, from: number, to: number, ease = 1) => Array.from({ length: many }, (_, i) => toward(from, to, (i / many) ** ease))
  const all = [...times(8, starts, marks.hush), ...times(24, marks.hush, marks.asks, 0.7), marks.asks].map(t => [t, smokeAt(t, now)] as const)
  const bending = (shape: (knots: readonly Knot[]) => string, attrs: string) =>
    `<path d="${shape(smokeAt(starts, now))}" ${attrs}>${change('d', all.map(([t, knots]) => [t, shape(knots)]))}</path>`
  const veils = [1, 0.66, 0.33].map(off => bending(knots => veil(knots, off), `fill="${SILVER}" fill-opacity="0.27"`)).join('')
  const thread = (off: number, stroke: string, much: number) => bending(knots => curve(side(knots, off)), `fill="none" stroke="${stroke}" stroke-opacity="${much}"${ROUND}`)
  // It never stands quite still, and is gone as the lamp is lit again.
  const away = through('translate', [[marks.asks, '0 0'], [marks.given + CLEARS, '-3 -9']])
  return put(...WICK, gone(comes(`<g>${away}${veils}${thread(1, '#fff', 0.75)}${thread(-1.7, SILVER, 0.4)}</g>`, starts, 0.6), marks.given, CLEARS))
}

// ---------- the lamp given ----------

// Its light in the singer's hand, on the wall behind him and, over the dark, on himself.
const HELD: Dot = [HAND.x + 3 * HAND.u, HAND.y - 8.5 * HAND.u]
const onTheWall = ({ marks }: Now) => comes(warm(HELD, 150), marks.given, LIGHT.comes)
const onHimself = ({ marks }: Now) => comes(warm(HELD, 70, ' opacity="0.4"'), marks.given, 0.8)

export const STAGE: Stage<'lampLit', Mark> = {
  defs: DEFS,
  window: delphi,
  frame: FRAME,
  piece,
  setting: now => ({ back: AT_NIGHT + onTheWall(now) }),
  heart: now => ({ front: dark(now) + ember(now) + smoke(now) + onHimself(now) }),
  events: { lampLit: lit },
}
