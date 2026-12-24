import type { Cast, Stage } from '../../engine/contract'
import { extra, EYES } from '../../kit/claude'
import { ORANGE } from '../../kit/colors'
import type { Pixels } from '../../kit/pixels'
import { across, becomes, box, change, clip, comes, cut, downward, drawn, during, EVER, fade, line, moments, move, outward, oval, passes, put, seenAs, shadow, STAY, through, vanishes, within } from '../../kit/svg'
import type { Point } from '../../kit/time'
import { asOnStage, BUT_THE_WINDOW, framed, GLASS, sill, SINGER } from '../../kit/where'

// The drawings of «Un altro me stesso»: the olive grove of the Lyceum and its path; one
// who stands in the rain of a cloud of his own, and the other who comes in under it; a
// low table laid for two. From then on they are shoulder to shoulder, one drawing and
// its mirror, in two wools, each with the other's along his hem: until in the end they
// make room between them.

export type Mark = 'isDry' | 'setsOff' | 'yearTurns' | 'blooms' | 'takes' | 'yearIsOver' | 'thinks' | 'eyesMeet' | 'lift' | 'drink' | 'toYou'
type Now = Cast<Mark>

// Two wools, in the light and in their folds: one not dyed, and one dyed with woad.
type Wool = { cloth: string; fold: string }
const RAW: Wool = { cloth: '#ece0c4', fold: '#c9b993' }
const WOAD: Wool = { cloth: '#6f9dc0', fold: '#4f7a9b' }
// Salt, in the light and in the shade.
const [SALTED, SHADED] = ['#ffffff', '#d3dae3']

// The outline of his cloud: its three coats are cut along it.
const CLOUD = 'M-35 0a11 11 0 0 1 -1 -20a14 14 0 0 1 20 -9a17 17 0 0 1 31 2a13 13 0 0 1 18 9a10 10 0 0 1 2 18z'
const DEFS = `<defs>
${clip('unAltroMeStessoCloud', CLOUD)}
${outward('unAltroMeStessoGloom', [[0, '#0d1220', 0.9], [0.5, '#0d1220', 0.6], [1, '#0d1220', 0]])}
${outward('unAltroMeStessoSun', [[0, '#ffd98a', 0.62], [0.45, '#ffcf78', 0.32], [1, '#ffc35c', 0]])}
${downward('unAltroMeStessoSky', [[0, '#a5c0c4'], [0.7, '#ece8cc']])}
${downward('unAltroMeStessoDusk', [[0, '#f2a552'], [0.7, '#ffe3a0']])}
${across('unAltroMeStessoDay', [[0, '#a4cf9c', 0.05], [1, '#a4cf9c', 0.36]])}
${across('unAltroMeStessoReach', [[0, '#a4cf9c', 0.3], [1, '#a4cf9c', 0]])}
${across('unAltroMeStessoLate', [[0, '#ffc24e', 0.36], [1, '#ffc655', 0.52]])}
</defs>`

// One drawing, and its mirror.
const both = (art: string) => `${art}<g transform="scale(-1 1)">${art}</g>`
// What takes some colours one after the other, each for as long.
const tinted = (art: string, colors: readonly string[], from: number, took: number) =>
  `<g fill="${colors[0]}">${change('fill', colors.map((color, i) => [from + (took * i) / (colors.length - 1), color] as const))}${art}</g>`
// From place to place: at each of its moments it goes to the next, in so many seconds.
const goes = (points: readonly Point<string>[], took: number) => points.map(([at, to], i) => move('translate', `${points[i - 1]?.[1] ?? to};${to}`, at, took, STAY)).join('')

// ---------- its moments, that the terminal tells too ----------

// The other is seen, and stops where the rain begins; the first makes room for him; he
// steps in, and is beside him.
export const comingOf = ({ heart: { from } }: Now) => ({
  isSeen: from + 0.6, stops: from + 1.05, makesRoom: from + 1.3, hasRoom: from + 1.6, stepsIn: from + 1.65, isBeside: from + 1.97,
})

// As it stops raining the cloud turns fair, and it clears, so that they dry too; then the
// cloud melts away. Each from when, and for how long.
export const clearingOf = ({ isDry }: Now['marks']) => ({ turnsFair: [isDry, 1.1], clears: [isDry + 0.3, 1.8], melts: [isDry + 1.9, 1.4] }) as const

// From when to when they walk to the table.
export const walkOf = ({ setsOff }: Now['marks']) => [setsOff, setsOff + 5.2] as const

// How much salt is left: it goes down from when they sit there to the farewell, as
// slowly as people get to know each other.
export const saltOf = ({ marks, farewell }: Now) => [[marks.yearTurns, 1], [farewell, 0.3]] as const

// Both take their cups in the same moment, and stop, for each has seen the other do it;
// then both drink.
export const cupsOf = ({ lift, drink }: Now['marks']) => ({ areUp: lift + 0.5, isSeen: lift + 0.94, sip: drink + 0.4, lower: drink + 1.5, areBack: drink + 2 })

// They make room between them, the other pushes the bowl there, and it is yours.
export const givingOf = ({ farewell }: Now) => ({ haveRoom: farewell + 0.6, pushes: farewell + 0.9, isGiven: farewell + 2.3 })

// The light turns to gold once nobody sings any more: from when, and for how long.
export const eveningOf = ({ tempo }: Now) => [tempo.outroAt, 10] as const

type Glance = 'you' | 'other' | 'down' | 'up'
// Where each of them looks, from when: at the salt as it is named, up as they think, at
// each other in between; and the one who came in turns to you on your word, before the
// first does.
export function glancesOf(now: Now): Readonly<Record<'first' | 'other', readonly Point<Glance>[]>> {
  const { heart, marks } = now
  const { isSeen, isBeside } = comingOf(now)
  const cups = cupsOf(marks)
  const asOne = [
    [marks.takes, 'down'], [marks.yearIsOver, 'other'], [marks.thinks, 'up'], [marks.eyesMeet, 'other'],
    [marks.lift, 'down'], [cups.isSeen, 'other'], [marks.drink, 'down'], [cups.areBack, 'other'],
  ] as const
  return {
    first: [[0, 'you'], [isSeen, 'other'], ...asOne, [givingOf(now).isGiven, 'you']],
    other: [[heart.from, 'other'], [isBeside, 'up'], [marks.isDry, 'other'], ...asOne, [marks.toYou, 'you']],
  }
}

// ---------- in the singer's hand ----------

// A cell to the right of the middle, so that it is clear of his crown.
export const SALT: Pixels = {
  pixels: [
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '.....W...',
    '....WWS..',
    '...WWWSS.',
    '..LLLLLLL',
    '..CCCCCDD',
    '...CCCDD.',
  ],
  colors: { W: SALTED, S: SHADED, L: '#d3a86e', C: '#9a6b40', D: '#744c2a' },
}

// ---------- the window ----------

// The hills, the field before them and the path through it; wheat, and flowers.
const HILLS = cut('M610 58Q630 42 650 50T698 42V74H610z', '#8aa5a3')
const FIELD = '<path d="M610 66Q650 58 698 65V98H610z"/>'
const PATH = cut('M630 98Q640 86 656 80Q668 75 664 70Q662 66 667 62L670 62Q667 66 670 69Q677 77 664 84Q654 90 655 98Z', '#d9c79a')
const WHEAT = drawn('M614 82v-5M619 88v-5M625 92v-5M632 88v-5M640 83v-4M628 80v-4M670 92v-5M676 88v-5M668 86v-4M680 82v-4M690 84v-4M694 88v-5M646 77v-3M676 78v-3', '#f7dd8e', 1.6)
const FLOWERS = ([[616, 92], [624, 95], [633, 90], [662, 94], [670, 88], [678, 80], [692, 78], [655, 73], [640, 76], [628, 73], [674, 73], [614, 74]] as const)
  .map(([x, y], i) => oval(x, y, 1.7, 1.7, ['#fff7ea', '#e4636a', '#f2b3c4'][i % 3]!)).join('')
// Five olive trees, each as big as it is near: the trunk, the leaves, and those of them
// that are in the light.
const TREES = [[687, 95, 1.25], [622, 84, 0.95], [650, 71, 0.5], [686, 70, 0.55], [634, 69, 0.42]] as const
const trees = (part: string) => TREES.map(([x, y, size]) => put(x, y, part, size)).join('')
const TRUNKS = trees(cut('M-2.4 0q1.4 -6 -2.6 -10l2 -1.4 2.6 5 2.4 -6 2.2 1q-3.6 6 -1.4 11.4z', '#5d4f45'))
const LEAVES = trees('<path d="M-14 -13a7 6 0 0 1 5 -8a10 7 0 0 1 17 -1a8 6 0 0 1 6 9a8 5 0 0 1 -10 3a9 5 0 0 1 -10 0a7 5 0 0 1 -8 -3z"/>')
const SILVERED = trees('<path d="M-9 -16a5 4 0 0 1 4 -5a7 5 0 0 1 11 0a5 3 0 0 1 2 4q-4 -2 -8 0t-9 1z"/>')

// A whole year, once, while the two get to know each other: green, wheat, dark leaves,
// flowers; and in the end the light is gold.
function grove(now: Now) {
  const { marks } = now
  const [turns, year] = [marks.yearTurns, marks.yearIsOver - marks.yearTurns]
  const evening = eveningOf(now)
  return (
    cut(GLASS, 'url(#unAltroMeStessoSky)') + comes(cut(GLASS, 'url(#unAltroMeStessoDusk)'), ...evening) + HILLS +
    tinted(FIELD, ['#9db36b', '#e3bd58', '#d9ae4e', '#9b7748', '#7d7a4c', '#93b85f'], turns, year) + PATH +
    seenAs(WHEAT, [[turns + 0.12 * year, 0], [turns + 0.32 * year, 1], [turns + 0.52 * year, 1], [turns + 0.72 * year, 0]]) + comes(FLOWERS, marks.blooms, 3.5) +
    TRUNKS + tinted(LEAVES, ['#6f8a70', '#7f9470', '#43573f', '#43573f', '#64805f'], turns, year) +
    tinted(SILVERED, ['#b9cbb0', '#c3cba0', '#7c8f6c', '#7c8f6c', '#b9cbb0'], turns, year) +
    comes(cut(GLASS, '#ffab3d', ' opacity=".24"'), ...evening)
  )
}

const FRAME = framed('#6e6474', 5) + sill('#a89db0')

// ---------- where they are ----------

// Under the cloud, and then at the table: each is BESIDE the middle, or a little farther
// from it, ON_STOOL, on the one that is his. Their feet are on FEET as they stand, NEAR
// us as they pass before the kithara, on SEAT once they sit.
const [CLOUD_X, TABLE, BESIDE, ON_STOOL] = [118, 392, 29, 45]
const [FEET, NEAR, SEAT] = [SINGER.feet, 222, 201]

// Past the kithara and round behind the table, and up on the stools: whatever goes with
// them goes this way.
function withThem(art: string, { marks }: Now) {
  const [setsOff, there] = walkOf(marks)
  const way = through('translate', [
    [setsOff, `${CLOUD_X} ${FEET}`], [setsOff + 1.2, `180 ${NEAR}`], [there - 1, `340 ${NEAR}`], [there, `${TABLE} 208`],
    [there + 0.16, `${TABLE} ${SEAT - 5}`], [there + 0.32, `${TABLE} ${SEAT}`],
  ])
  return `<g transform="translate(${CLOUD_X} ${FEET})">${way}${art}</g>`
}

// ---------- the light ----------

// It comes in from the grove, silver at first and gold in the end, and stops short of
// him, in the dark of his cloud. Once that is gone it reaches him too, a little of it
// goes where the two of them go, and the last falls on the place between them.
function light(now: Now) {
  const { clears } = clearingOf(now.marks)
  const evening = eveningOf(now)
  return (
    vanishes(cut(BUT_THE_WINDOW, 'url(#unAltroMeStessoDay)') + comes(cut(BUT_THE_WINDOW, 'url(#unAltroMeStessoReach)'), ...clears), ...evening) +
    comes(cut(BUT_THE_WINDOW, 'url(#unAltroMeStessoLate)'), ...evening) +
    vanishes(oval(CLOUD_X, 134, 170, 118, 'url(#unAltroMeStessoGloom)'), ...clears) +
    comes(withThem(oval(0, -34, 130, 76, 'url(#unAltroMeStessoSun)'), now), ...clears) +
    comes(oval(TABLE, 172, 44, 62, 'url(#unAltroMeStessoSun)'), givingOf(now).haveRoom, 2)
  )
}

// ---------- the table ----------

const [BEAM, CLAY, GLAZE] = ['#7a5230', '#d9713f', '#2b1c1e']
// Three legs and the top; a kylix, that is a wide cup with two handles, and the wine in
// it; a bowl, and the salt heaped in it.
const LEGS = both(line('M23 4Q18 11 26 18', BEAM, 4.4)) + drawn('M0 7V18', '#54371f', 4)
const TOP = cut('M-34 0V4A34 8.5 0 0 0 34 4V0Z', BEAM) + oval(0, 0, 34, 8.5, '#b98a55') + drawn('M-31 1A31 6.8 0 0 0 31 1', '#dcb27a', 1.1)
const KYLIX =
  drawn('M-9.5 1.4q-6.5 -2.2 -4.6 3.2M9.5 1.4q6.5 -2.2 4.6 3.2', GLAZE, 1.7) + cut('M-10.5 0Q-8 7 -1.6 7.4V11H-5.5V13.4H5.5V11H1.6V7.4Q8 7 10.5 0Z', GLAZE) +
  drawn('M-7.6 3.6Q0 8 7.6 3.6', CLAY, 1.5) + oval(0, 0, 10.5, 2, '#8c2a4c', ` stroke="${CLAY}" stroke-width="1"`)
const BOWL = cut('M-11 -8H11Q10 -1.4 5 0H-5Q-10 -1.4 -11 -8Z', '#8a5c34') + oval(0, -8, 11, 2.4, '#4a2e1a', ' stroke="#d3a86e" stroke-width="1.3"')
const HEAP = cut('M-9.4 .4Q-4.6 -10 0 -11Q4.6 -10 9.4 .4Q0 3 -9.4 .4Z', SALTED) + cut('M0 -11Q4.6 -10 9.4 .4Q5 1.8 2 1.9Q4 -5 0 -11Z', SHADED)

// A cup, the one on the right: to his lips and back; and in the end a little aside.
function cup({ marks, farewell }: Now) {
  const { lift, drink } = marks
  const { areUp, sip, lower, areBack } = cupsOf(marks)
  const [rest, up, lips, away] = ['21 -13', '25 -28', '29 -33', '27 -13']
  const drinks = through('translate', [[lift, rest], [areUp, up], [drink, up], [sip, lips], [lower, lips], [areBack, rest]])
  const makesRoom = goes([[farewell, rest], [farewell + 0.1, away]], 0.5)
  const tips = through('rotate', [[drink + 0.2, '0'], [sip + 0.1, '-18'], [lower, '-18'], [areBack - 0.2, '0']])
  const hand = during(box(-4, 6, 8, 9, ORANGE), lift, areBack)
  return `<g transform="translate(${rest})">${drinks}${makesRoom}${hand}<g>${tips}<g transform="scale(.9)">${KYLIX}</g></g></g>`
}

// There is less and less salt in it; and in the end it comes nearer to you.
function bowl(now: Now) {
  const { pushes, isGiven } = givingOf(now)
  const salt = `<g>${through('scale', saltOf(now).map(([at, left]) => [at, `1 ${left}`] as const))}${HEAP}</g>`
  return `<g>${through('translate', [[pushes, '0 0'], [isGiven, '0 4']])}<g>${through('scale', [[pushes, '1'], [isGiven, '1.55']])}${BOWL}${put(0, -7.6, salt)}</g></g>`
}

// Drawn in the stage's own units, so that those who sit down at it fit.
const table = (now: Now) => asOnStage(shadow(TABLE, 220, 34, 4) + put(TABLE, 202, LEGS + TOP + both(cup(now)) + put(0, 5, bowl(now))))

// They are behind it, and under the two who sit there: drawn with them.
const STOOL =
  shadow(0, 0, 20, 4) + line('M-13 -17L12 -1M13 -17L-12 -1', BEAM, 3.6) +
  cut('M-20 -21Q0 -16 20 -21V-17Q0 -12 -20 -17Z', '#6d4a2e') + cut('M-20 -21Q0 -16 20 -21Q0 -24 -20 -21Z', '#a5794b')
const STOOLS = put(TABLE, 207, both(put(ON_STOOL, 0, STOOL)))

// ---------- one, and another like him ----------

// Drawn as the one on the right, in cells of U: the other is to the left of column 0.
const U = 7
// Where his eyes go; and his bare arm: out, close to him, on the rim of the bowl.
const GAZES: Record<Glance, string> = { you: '0 0', other: '-.8 0', down: '-.7 .5', up: '-.5 -.6' }
const [OUT, IN, REACHING] = ['0 0', '1.5 0', '.2 4.2']
// Where he is, from the middle of the two of them: next to the other, and then apart.
const [NEXT, APART] = [`${BESIDE} 0`, `${ON_STOOL} 0`]
const LIDS = box(0.9, 0.9, 1.2, 0.6, ORANGE) + box(5.9, 0.9, 1.2, 0.6, ORANGE)

// His cloak, from the shoulder that is away from the other, and a sleeve of it; the hem
// goes along both.
const [DRAPE, SLEEVE] = ['M0 4h2v-.5h2v-.5h2v-.5h2v4.3h-8z', 'M8 2.5h1.3v3.3h-1.3z']
const cloak = ({ cloth, fold }: Wool, hem: string) =>
  cut(DRAPE, cloth) + drawn('M1.3 5.1v1.3M3.1 4.7v1.7M4.9 4.2v2.2M6.7 3.7v2.7', fold, 0.4) + drawn('M0 4.25h2.25v-.5h2v-.5h2v-.5h1.75M0 6.55h8', hem, 0.5) +
  cut(SLEEVE, fold) + cut('M8 5.4h1.3v.4h-1.3z', hem)
// In the rain it is darker, and drops jump off his head, two and then the other two.
const DAMP = cut(DRAPE + SLEEVE, '#2c3a55')
const SPLASH = ([['M1.2 -.3l-.6 -.6M4.8 -.3l.3 -.8', '1;0;1'], ['M3.1 -.3l-.3 -.8M6.8 -.3l.6 -.6', '0;1;0']] as const)
  .map(([d, seen]) => `<g>${fade(seen, 0, 0.5, EVER)}${drawn(d, '#bcd6f0', 0.25)}</g>`).join('')

type FromTo = readonly [from: number, to: number]
// The wool and the hem are his own, and so is how he comes to be beside the other one:
// his ways, from the middle of the two of them; where he looks; what his arm does; when
// he takes some steps, when he dozes, and since when he is in the rain, if not from the
// start.
type Self = {
  side: 1 | -1
  wool: Wool
  hem: string
  ways: readonly (readonly Point<string>[])[]
  glances: readonly Point<Glance>[]
  arm: readonly Point<string>[]
  steps: readonly FromTo[]
  dozes: readonly FromTo[]
  getsWet?: number
}
function self(now: Now, { side, wool, hem, ways, glances, arm, steps, dozes, getsWet }: Self) {
  const { marks, tempo } = now
  const { sip, lower } = cupsOf(marks)
  const [dries, took] = clearingOf(marks).clears
  const walks = [...steps, walkOf(marks)]
  // Half shut as he dozes, and as they drink.
  const shuts = [...dozes, [sip, lower] as const].map(([from, to]) => becomes('opacity', 1, from, to)).join('')
  const damp = getsWet ? passes(DAMP, [getsWet, 0.6], [dries, took], 0.4) : seenAs(DAMP, [[dries, 0.4], [dries + took, 0]])
  const body = extra({
    x: 0, feet: 0, u: U,
    walk: { step: tempo.beat / 2, begin: moments(...walks.map(([from]) => from)), end: moments(...walks.map(([, to]) => to)) },
    arms: `<g>${goes(arm, 0.3)}${box(-1.5, 2, 2, 1.5, ORANGE)}</g>`,
    eyes: `<g>${goes(glances.map(([at, to]) => [at, GAZES[to]]), 0.12)}${EYES}<g opacity="0">${shuts}${LIDS}</g></g>`,
    front: cloak(wool, hem) + damp + during(SPLASH, getsWet ?? 0, dries),
  })
  const moves = ways.map(way => through('translate', way)).join('')
  return withThem(`<g transform="scale(${side} 1)"><g transform="translate(${ways[0]?.[0]?.[1]})">${moves}${shadow(0, 0, 34, 4)}${body}</g></g>`, now)
}

// ---------- alone, with every other good ----------

// Three coats, the darkest in front: they turn fair, and then it thins from below, a coat
// after the other.
function cloud({ marks }: Now) {
  const { turnsFair, melts: [melts] } = clearingOf(marks)
  const coat = (at: string, rainy: string, fair: string, after: number) =>
    vanishes(tinted(`<path d="${CLOUD}" transform="translate(${at})"/>`, [rainy, fair], ...turnsFair), melts + after, 0.9)
  const coats = coat('0', '#8c98b6', '#fffdf4', 0.5) + coat('5 6', '#66718f', '#fdf0cc', 0.25) + coat('3 17', '#4a5472', '#f6d696', 0)
  return put(CLOUD_X, 112, `<g>${move('scale', '1;1.08 1;1.3 .9', melts, 1.6, STAY)}${within('unAltroMeStessoCloud', coats)}</g>`, 1.4)
}

// Threads of drops, all in one, from the cloud to the ground: whoever stands before
// them has them on his head.
const THREADS = [-49, -41, -33, -25, -18, -9, -1, 7, 16, 24, 31, 39, 46].map(x => `M${CLOUD_X + x} ${88 + ((11 * x + 550) % 23)}V${FEET}`).join('')
const rain = ({ marks }: Now) =>
  vanishes(`<g stroke="#b6d0ee" stroke-width="1.8" stroke-dasharray="8 12 5 17" fill="none">${change('stroke-dashoffset', [[0, 42], [0.5, 0]], EVER)}<path d="${THREADS}"/></g>`, marks.isDry, 0.75)
const puddle = ({ marks }: Now) => vanishes(oval(CLOUD_X, 213, 58, 6, '#a9c6e6', ' opacity=".55"') + oval(CLOUD_X, 213.6, 55, 5, '#5a7397', ' opacity=".8"'), marks.isDry + 0.5, 7)

// An oil jar with an olive branch on it, a crown of gold leaves, and some coins.
const BRANCH = drawn('M-10 -18Q0 -24 9 -23', '#5f7a58', 1) + [[-7, -19, 20], [-3, -21, -105], [0, -21.5, 30], [4, -23, -100]]
  .map(([x, y, turned]) => oval(0, 0, 1.7, 4, '#5f7a58', ` transform="translate(${x} ${y})rotate(${turned})translate(0 -3.4)"`)).join('')
const JAR =
  shadow(0, 0, 16, 4) + drawn('M-4 -43Q-14 -42 -11 -30M4 -43Q14 -42 11 -30', '#a85a3c', 2.6) + cut('M-6 0H6L4 -6H-4ZM-7 -47H7V-44H4L5 -36H-5L-4 -44H-7Z', '#a85a3c') +
  cut('M-4 -5Q-14 -13 -13.5 -25Q-13 -34 -4.5 -37H4.5Q13 -34 13.5 -25Q14 -13 4 -5Z', '#e8dab8') + cut('M4.5 -37Q13 -34 13.5 -25Q14 -13 4 -5H0Q9 -14 8.5 -25Q8 -33 1 -37Z', '#c9b48a') +
  BRANCH
const CROWN = Array.from({ length: 11 }, (_, i) =>
  oval(0, 0, 5, 2.1, i % 2 ? '#f3cd62' : '#d9a83c', ` transform="rotate(${-60 + 30 * i})translate(0 -10)rotate(${i < 5 ? 24 : -24})"`)).join('')
const COINS = ([[182, 211], [187, 208], [225, 212], [258, 211], [258, 208]] as const).map(([x, y]) => oval(x, y + 1.6, 5.5, 2.4, '#7e8794') + oval(x, y, 5.5, 2.4, '#dbe2ea')).join('')
const GOODS = put(206, 208, JAR) + shadow(239, 208, 14, 4) + put(239, 198, CROWN) + COINS

// He is used to it; he looks up when somebody comes, and makes room.
function alone(now: Now) {
  const { isSeen, makesRoom, hasRoom } = comingOf(now)
  const first = self(now, {
    side: 1, wool: RAW, hem: WOAD.cloth, glances: glancesOf(now).first,
    ways: [[[makesRoom, '0 0'], [hasRoom, NEXT]], [[now.farewell, NEXT], [givingOf(now).haveRoom, APART]]],
    arm: [[0, OUT], [makesRoom, IN]], steps: [[makesRoom, hasRoom]], dozes: [[0, isSeen]],
  })
  return { back: light(now), middle: STOOLS + puddle(now) + GOODS + rain(now) + first + cloud(now) }
}

// ---------- and it stops raining ----------

// Three strides and a stop, where the rain begins; and then in, under a rain that is
// not his. In the end it is he who stands up on his stool for whoever is listening, and
// pushes the salt their way.
function another(now: Now) {
  const { at, marks, farewell } = now
  const { stops, stepsIn, isBeside } = comingOf(now)
  const { haveRoom, isGiven } = givingOf(now)
  const [start, edge, raised] = ['156 0', '88 0', `${BESIDE} -14`]
  return {
    middle: self(now, {
      side: -1, wool: WOAD, hem: RAW.cloth, glances: glancesOf(now).other,
      ways: [
        [[at.from, start], [stops, edge], [stepsIn, edge], [isBeside, NEXT]],
        [[marks.toYou, NEXT], [marks.toYou + 0.3, raised], [farewell, raised], [haveRoom, APART]],
      ],
      arm: [[at.from, OUT], [stepsIn, IN], [haveRoom, REACHING], [isGiven, IN]],
      steps: [[at.from, stops], [stepsIn, isBeside]], dozes: [], getsWet: isBeside,
    }),
  }
}

export const STAGE: Stage<'together', Mark> = {
  defs: DEFS,
  window: grove,
  frame: FRAME,
  piece: table,
  setting: alone,
  heart: another,
  // The two who are there already make it, as they walk to the table.
  events: { together: () => ({}) },
}
