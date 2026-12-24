import type { Cast, Stage } from '../../engine/contract'
import { EYES } from '../../kit/claude'
import { CENTERED, GOLD, GREEN, ORANGE, WOOD } from '../../kit/colors'
import type { Pixels } from '../../kit/pixels'
import type { Motion } from '../../kit/svg'
import { across, box, clip, comes, copy, cut, disc, downward, drawn, during, eased, EVER, everUntil, fade, glow, inPixels, JOINED, leaping, line, move, outward, oval, passes, put, ringed, ROUND, SETTLING, shadow, short, sprouts, STAY, SWINGING, through, toggle, until, vanishes, within, written } from '../../kit/svg'
import { toward } from '../../kit/time'
import { ASIDE, FLOOR, fromPiece, GLASS, PANE, SIGN, WIDTH } from '../../kit/where'

// Fable's drawings: a theatre of paper, where everything is cut out with a light edge, and
// stands up from its fold or hangs by a thread: a card in the window, the wood, the book
// that opens, the castle, the end, the dragon on his stick. Only the prompt is not of
// paper, until he leaps; nor is the little one who sits in front and listens to it all.

export type Mark = 'comesIn' | 'asks' | 'waits' | 'blows' | 'isHere' | 'stepsBack' | 'crouches' | 'runs' | 'hop1' | 'hop2' | 'hop3' | 'isOver' | 'isScared' | 'burns'
type Now = Cast<Mark>

const EDGE = '#f4ead2'
const INK = '#5a4632'

// The trees, their feet at 0 0.
const TREES = {
  Fir: 'M-3 0V-10H-26L-12 -33H-20L-7 -56H-13L0 -84L13 -56H7L20 -33H12L26 -10H3V0z',
  Oak: 'M-4 0V-22C-22 -14 -36 -30 -28 -44C-36 -60 -20 -76 -6 -70C6 -84 30 -72 26 -52C38 -40 26 -16 4 -22V0z',
  Poplar: 'M-3 0V-12C-18 -14 -16 -50 0 -78C16 -50 18 -14 3 -12V0z',
}

const DEFS = `<defs>
${Object.entries(TREES).map(([kind, d]) => `<path id="fable${kind}" d="${d}"/>`).join('')}
${downward('fableNight', [[0, '#0a0e2c', 0], [1, '#30418c']])}
${downward('fableSky', [[0, '#1c2160'], [1, '#6d5bb0']])}
${downward('fableDusk', [[0, '#ff8250'], [1, '#ffd08a']])}
${across('fablePage', [[0, '#cbb684'], [0.14, '#f3e7c9'], [1, '#fbf3de']])}
${outward('fableRise', [[0.3, '#ffe2a0', 0.5], [1, '#ffd98a', 0]], ringed(0, 0, 190))}
${glow('fableGlow', GOLD, 0.6)}
${glow('fableLamp', '#a9ffd0', 0.3)}
</defs>`

// ---------- of paper ----------

// A piece cut out: the light edge the scissors leave, and a shadow on what is behind.
const edged = (edge: string, width: number) => ` stroke="${edge}" stroke-width="${width}"${JOINED} paint-order="stroke"`
const paper = (d: string, fill: string, width = 4, edge = EDGE) => `<path d="${d}" transform="translate(${width} ${width / 2})" opacity="0.3"/>${cut(d, fill, edged(edge, width))}`
// What is written on it, from the middle of its place: in the letters of a story book.
const STORYBOOK = ` font-family="Georgia, 'Times New Roman', serif" font-weight="700"${CENTERED}`
const ITALIC = ' font-style="italic"'

// It stands up from its fold, at the foot, in so many seconds: it goes a little too far,
// and comes back.
export const RISES = 0.7
function standsUp(x: number, foot: number, at: number, art: string) {
  const up = through('scale', [[at, '1 0'], [at + 0.6 * RISES, '1 1.09'], [at + 0.82 * RISES, '1 .97'], [at + RISES, '1 1']], STAY + eased('.3 0 .3 1', SWINGING, SWINGING))
  return put(x, foot, `<g transform="scale(1 0)">${up}${art}</g>`)
}

// ---------- in the singer's hand ----------

export const WAND: Pixels = {
  pixels: [
    '....Y....',
    '....Y....',
    '...YWY...',
    'YYYWWYYYY',
    '.YYWYYYY.',
    '..YYYYY..',
    '.YYYYYYY.',
    '.YY.P.YY.',
    '.Y..P..Y.',
    '....P....',
    '....P....',
    '....P....',
    '....P....',
    '....P....',
    '....P....',
  ],
  colors: { Y: GOLD, W: '#fffbe8', P: '#9a6cff' },
}

// ---------- the window ----------

// An arch in the wall, that bends from BENDS up: `r`, how far it goes from its middle, and
// `foot`, where it stands.
const BENDS = 62
const arch = (r: number, foot: number) => `M${PANE.x - r} ${foot}V${BENDS}A${r} ${r} 0 0 1 ${PANE.x + r} ${BENDS}V${foot}z`
const RIM = arch(45, 101)
const FRAME = drawn(RIM, '#000', 13, ' opacity="0.3" transform="translate(3 3)"') + drawn(RIM, EDGE, 13) + drawn(RIM, '#5b4b9e', 8)

// The two sides of the card, and two banks of clouds along the foot of the sky.
const CLOUD = paper('M-29 13C-42 12 -42 -8 -28 -8C-26 -22 -6 -25 2 -15C12 -25 31 -17 28 -4C41 -3 40 13 27 13z', '#8488a4', 3) + written('5.1', 0, 5, 23, '#eceef8', STORYBOOK)
const STAR = paper('M0 -36L12.5 -17.5L34.5 -11L20.5 7L21.5 29.5L0 22L-21.5 29.5L-20.5 7L-34.5 -11L-12.5 -17.5z', '#ffc53d') + written('5.2', 0, 8, 23, '#8a3b12', STORYBOOK)
const BANKS =
  paper('M600 104V82q9 -12 21 -5q8 -12 22 -4q12 -9 24 1q12 -9 22 3q8 -6 20 1V104z', '#4b4a9c', 2.5) +
  paper('M600 104V93q14 -11 25 -3q14 -11 28 -1q13 -9 24 0q12 -8 30 0V104z', '#8d78cc', 2.5)

// A sky of paper with a card hung in it. The wind of the song swings it, and it turns
// over: gray on this side, gold on the other.
function sky({ marks: { blows, isHere } }: Now) {
  const turns = isHere + 0.12
  const swings = through('rotate', [[blows, 0], [blows + 0.5, -9], [blows + 1.4, 8], [blows + 2.4, -7], [isHere - 0.6, 7], [turns, 0]])
  const goes = move('scale', '1 1;0 1', turns - 0.22, 0.22, STAY + eased('.5 0 1 1'))
  const shows = move('scale', '0 1;1.12 1;1 1', turns, 0.6, STAY + eased('0 0 .4 1', SWINGING))
  const card =
    until(`<g>${goes}${drawn('M0 0V34', EDGE, 1)}${put(0, 45, CLOUD, 0.9)}</g>`, turns) +
    `<g transform="scale(0 1)">${shows}${drawn('M0 0V14', EDGE, 1)}${put(0, 48, STAR, 0.92)}</g>`
  const air = cut(GLASS, 'url(#fableSky)') + comes(disc(PANE.x, 60, 58, 'url(#fableGlow)'), turns, 0.9)
  return clip('fableArch', arch(41, 98)) + within('fableArch', air + BANKS + put(PANE.x, 14, `<g>${swings}${card}</g>`))
}

// ---------- the wood ----------

// Two rows of trees on their hills, each `x`, how large, and what; the farther the
// darker, and with less of an edge. There are none behind the book, and there is room
// on the left for the castle, that will stand between the two.
export type Kind = keyof typeof TREES
export type Tree = readonly [x: number, size: number, kind: Kind]
export const FAR: readonly Tree[] = [
  [18, 1, 'Fir'], [98, 1.1, 'Fir'], [152, 0.95, 'Poplar'], [204, 1.15, 'Fir'], [316, 0.95, 'Fir'], [492, 0.95, 'Poplar'], [606, 0.9, 'Fir'], [800, 1.05, 'Fir'], [900, 0.95, 'Fir'],
]
export const NEAR: readonly Tree[] = [[-6, 1, 'Oak'], [62, 0.85, 'Oak'], [228, 0.8, 'Fir'], [842, 0.75, 'Oak'], [946, 0.7, 'Poplar'], [1076, 0.5, 'Oak']]
const row = (hills: string, trees: readonly Tree[], fill: string, edge: string, attrs = '') =>
  `<g fill="${fill}"${edged(edge, 2.5)}${attrs}>${trees.map(([x, size, kind]) => copy(`fable${kind}`, 0, 0, ` transform="translate(${x} 146)scale(${size})"`)).join('')}<path d="${hills}"/></g>`
const ROWS =
  row('M-9 152V138C90 122 160 130 260 136S420 126 540 134S760 142 860 132S1020 124 1089 134V152z', FAR, '#17214e', '#33457f') +
  row('M-9 152V144C60 136 140 138 230 143S380 138 500 143S700 147 800 142S960 137 1089 144V152z', NEAR, '#143d4d', '#4f8790', ' id="fableNear"')

// Night on the wall behind them, but for the window; and a moon hung by a thread, asleep.
const WINDOW = PANE.x + ASIDE
const night = (fill: string) =>
  cut(`M0 24H${WIDTH}V${FLOOR}H0zM${WINDOW - 53} 107V${BENDS}A53 53 0 0 1 ${WINDOW - 37} 24H${WINDOW + 37}A53 53 0 0 1 ${WINDOW + 53} ${BENDS}V107z`, fill, ' fill-rule="evenodd"')
const MOON = put(826, 60,
  drawn('M4 -43V-30', EDGE, 1) + paper('M-8 -31C18 -35 34 -18 34 2C34 23 14 36 -10 31C0 28 6 23 5 18L0 14L4 11L-1 8L5 4L-7 1C-1 -4 4 -8 4 -14C4 -22 -2 -28 -8 -31z', '#f0dda2') +
  line('M11 -5q6 5 12 1M12 -1l-3 3M17 0l0 4', INK, 2.2) + disc(19, 11, 4.5, '#eab98a'))

// While he is alone it is darker, and he is the only light there is: from when it gets so,
// and from when it is over, each for how long; and how much darker it is.
export const gloomOf = ({ heart, marks }: Now) => ({ falls: [marks.comesIn, 1.5], lifts: [heart.from + 0.8, 1] }) as const
export const GLOOM = 0.5
function wood(now: Now) {
  const { falls, lifts } = gloomOf(now)
  return night('url(#fableNight)') + ROWS + passes(night('#04051a'), falls, lifts, GLOOM) + MOON
}

// ---------- the prompt ----------

// The ground in front of everybody; and how long his leap takes.
const [FRONT, LEAPS] = [213, 0.95]

// Where his feet are at each of his seconds, and how large he is: out of the wood, and
// larger as he comes near, to the left of the book; two steps back; a run, and a leap
// that ends between the pages.
type Stop = readonly [at: number, x: number, y: number, size: number]
export function wayOf({ heart, marks: { comesIn, asks, stepsBack, runs } }: Now): Stop[] {
  const from = 344
  const leap = Array.from({ length: 9 }, (_, i): Stop => {
    const u = i / 8
    return [heart.from + LEAPS * u, toward(from, BOOK.x, u), toward(FRONT, BOOK.y, u) - 360 * u * (1 - u), 1 - 0.4 * u ** 3]
  })
  return [
    [comesIn, 213, 153, 0.55], [comesIn + 0.5, 213, 153, 0.55], [comesIn + 1.5, 232, 197, 0.85], [asks - 0.25, 326, FRONT, 1], [stepsBack, 326, FRONT, 1],
    [stepsBack + 0.45, 304, FRONT, 1], [stepsBack + 0.75, 304, FRONT, 1], [stepsBack + 1.2, 280, FRONT, 1], [runs, 280, FRONT, 1], ...leap,
  ]
}

// A window with a bar on top; and on it his face, in the green of a screen.
const SHELL = 'M-25 -56H25Q32 -56 32 -49V-19Q32 -12 25 -12H-25Q-32 -12 -32 -19V-49Q-32 -56 -25 -56z'
const body = (face: string) =>
  cut(SHELL, '#f3f1ff') + cut('M-28 -45H28V-20Q28 -16 24 -16H-24Q-28 -16 -28 -20z', '#101a2e') +
  ['#ff6b6b', '#ffc53d', '#3ecf7a'].map((color, i) => line(`M${8 * i - 24} -50.5h0`, color, 5)).join('') +
  `<g fill="none" stroke="${GREEN}" stroke-width="4.5"${ROUND}${JOINED}>${face}</g>`

// He raises his eyes to ask, and lowers them when nobody answers.
const asking = ({ marks: { asks, waits } }: Now, up: number | string, down: number | string) => [[asks, down], [asks + 0.4, up], [waits, up], [waits + 0.5, down]] as const

// His face is what is written on him: the sign of a prompt, that looks where it
// points, and a line, that is his mouth. When he is happy the sign turns up, and
// there are two.
const EYE = 'M-4.5 -7L4.5 0L-4.5 7'
function face(now: Now) {
  const { at, marks: { isHere } } = now
  const goes = through('translate', [[isHere, '-8 -30'], [isHere + 0.35, '-12 -31']])
  const turns = through('rotate', [...asking(now, -14, 0), [isHere, 0], [isHere + 0.35, -90]])
  const sign = `<g transform="translate(-8 -30)">${goes}<path d="${EYE}">${turns}</path></g>`
  const other = `<g transform="translate(12 -31)rotate(-90)"><path d="${EYE}" transform="scale(0)">${move('scale', '0;1', isHere, 0.3, STAY)}</path></g>`
  const mouth = `<path d="M3 -23H13">${move('translate', '0 0;-8 3', isHere, 0.35, STAY)}${toggle('opacity', '1;0', at.from, 1.2, isHere)}</path>`
  return `<g>${through('translate', asking(now, '4 -5', '0 0'))}${sign}${other}${mouth}</g>`
}
// The face he has in the book.
const HAPPY = '<path d="M-19 -28L-12.5 -36L-6 -28M6 -28L12.5 -36L19 -28M-5 -22H5"/><path d="M-21 -21h1M20 -21h1" stroke="#ff8fa8" stroke-width="5"/>'

// He walks whenever he is not where he was, and the last time he runs.
function leg(now: Now, x: number, swing: number) {
  const steps = wayOf(now).flatMap(([to, there], i, way) => {
    const before = way[i - 1]
    if (!before || before[1] === there || to > now.heart.from) return []
    return move('rotate', `0;${swing};0;${-swing};0`, before[0], before[0] < now.marks.runs ? 0.5 : 0.26, everUntil(to))
  })
  return put(x, -13, `<g>${steps.join('')}${drawn('M0 0V11h6', '#c9c4ee', 5, JOINED)}</g>`)
}

// All of him, in a light of his own, that goes out as he lands.
function prompt(now: Now) {
  const { at, heart, marks: { isHere, crouches, runs } } = now
  const [way, lands] = [wayOf(now), heart.from + LEAPS]
  const goes = through('translate', way.map(([t, x, y]) => [t, `${short(x, 1)} ${short(y, 1)}`]))
  const nears = through('scale', way.map(([t, , , size]) => [t, size]))
  const leans = through('rotate', [...asking(now, -8, 0), [heart.from - 0.1, 0], [heart.from + 0.2, -16], [heart.from + 0.6, 12], [lands, 0]])
  // Up for joy; down to take his run; and flat, when he lands on the page.
  const stretches = through('scale', [
    [isHere, '1 1'], [isHere + 0.15, '.95 1.12'], [isHere + 0.4, '1 1'], [crouches, '1 1'], [crouches + 0.35, '1.08 .8'], [runs - 0.1, '1.08 .8'], [runs + 0.05, '1 1'],
    [lands - 0.08, '1 1'], [lands + 0.06, '1.2 0'],
  ])
  const light = vanishes(oval(0, -22, 62, 48, 'url(#fableLamp)'), lands - 0.15, 0.25)
  const him = comes(`<g>${leans}<g>${stretches}${leg(now, -13, 26)}${leg(now, 11, -26)}${body(face(now))}</g></g>`, at.from, 0.4)
  return `<g>${goes}<g>${nears}${light}${until(shadow(0, 0, 30, 4), heart.from)}${him}</g></g>`
}

// ---------- the book ----------

// Its lectern is low, and a little to the left, for the singer not to sway over it. All is
// drawn around MIDDLE; the book stands on LEDGE, and what is in it stands up from FOLD.
// WIDE and TALL are the sides of the cover, that is on the right of the spine when shut.
const [MIDDLE, LEDGE, FOLD] = [240, 478, 466]
const [WIDE, TALL] = [172, 236]
export const BOOK = fromPiece(MIDDLE, FOLD)

const LECTERN =
  shadow(0, 546, 104, 7) + cut(`M-9 ${LEDGE}h18V524h-18z`, '#6b4524') + cut('M-64 546Q-58 526 -9 520H9Q58 526 64 546z', '#7d532c') +
  cut(`M-134 ${LEDGE + 2}H134L120 ${LEDGE + 18}H-120z`, '#8f6238') + drawn(`M-134 ${LEDGE + 3}H134`, '#c79a5e', 4)

// The cover, and what is on it; a page with some lines on it, and one with a low sun.
const cover = (from = 0) => cut(`M${from} 0V${-TALL}H${WIDE - 6}Q${WIDE} ${-TALL} ${WIDE} ${6 - TALL}V-6Q${WIDE} 0 ${WIDE - 6} 0z`, '#a8283f')
const TITLE =
  cover() + cut(`M0 0V${-TALL}H15V0z`, '#7d1a2e') + drawn(`M28 -13V${13 - TALL}H${WIDE - 13}V-13z`, GOLD, 4) + line('M58 -66q18 -16 36 0t36 0', GOLD, 5) +
  written('Fable', 94, -100, 37, GOLD, STORYBOOK + ITALIC) + copy('sparkle', 0, 0, ` transform="translate(94 -174)scale(4)" fill="${GOLD}"`)
const page = (fill: 'Page' | 'Dusk') => cut(`M0 -8V${8 - TALL}Q54 ${-TALL - 3} ${WIDE - 9} ${8 - TALL}V-9Q54 -24 0 -8z`, `url(#fable${fill})`)
const TOLD = page('Page') + drawn('M28 -204h114M28 -186h114M28 -168h84', INK, 5, ' opacity="0.3"')
const DUSK = page('Dusk') + disc(122, -194, 21, '#fff1b8')

// What turns over, from right to left, around the spine: `other` is what is on its other
// side. The edge in the air is nearer to us, and stands higher.
const ANGLES = [0, 30, 60, 90, 120, 150, 180].map(degrees => (degrees * Math.PI) / 180)
function turnsOver([from, took]: readonly [number, number], side: string, other: string) {
  const each = (type: Motion, value: (angle: number) => string) => move(type, ANGLES.map(value).join(';'), from, took, STAY)
  const narrows = each('scale', angle => `${short(Math.cos(angle), 3)} 1`)
  const rises = each('skewY', angle => short(-24 * Math.sin(angle), 1))
  return `<g>${narrows}<g>${rises}${until(side, from + took / 2)}${during(other, from + took / 2)}</g></g>`
}

// A tale stands up from the fold of the pages: a hill with its path, something at each side
// of it, some ground in front; and him on top, higher than the book.
const HILL = 'M-166 0V-22C-122 -34 -98 -80 -66 -130C-46 -166 -24 -186 0 -186S46 -166 66 -130C98 -80 122 -34 166 -22V0z'
const PATH = 'M-26 -8C60 -38 -70 -82 -4 -116S-6 -164 0 -180'
const GROUND = 'M-168 2V-14C-130 -38 -84 -34 -40 -20S60 -14 100 -28S150 -22 168 -14V2z'
type Side = readonly [x: number, foot: number, size: number, d: string, fill: string]
const tale = (at: number, [hill, ground]: readonly [string, string], sides: readonly Side[], him: string) =>
  standsUp(0, FOLD, at, paper(HILL, hill, 6) + line(PATH, ground, 11)) +
  sides.map(([x, foot, size, d, fill]) => standsUp(x, FOLD + foot, at + 0.05, `<g transform="scale(${size})">${paper(d, fill, 3)}</g>`)).join('') +
  standsUp(0, FOLD, at + 0.12, him) + standsUp(0, FOLD, at + 0.07, paper(GROUND, ground, 6))

// From the leap on he is one of its figures, cut out like the rest; and in the second tale
// he has a hat on, among the cactuses.
const FIGURE =
  cut(`${SHELL}M-18 -13h9v13h-9zM7 -13h9v13h-9z`, EDGE, ` stroke="${EDGE}" stroke-width="6"${JOINED}`) +
  drawn('M-13 -13V-1.5h6M11 -13V-1.5h6', '#a9a2dc', 5) + body(HAPPY)
const hero = (hat = '') => put(0, -180, FIGURE + hat, 2.7)
const HAT = paper('M-27 -54Q0 -47 27 -54Q22 -63 13 -60Q12 -77 0 -71Q-12 -77 -13 -60Q-22 -63 -27 -54z', '#a8622f', 2) + drawn('M-13 -61Q0 -57 13 -61', '#5a2f18', 3)
const CACTUS = 'M-7 0V-30H-14Q-26 -30 -26 -43V-56Q-26 -62 -20 -62T-14 -56V-43H-7V-80Q-7 -88 0 -88T7 -80V-54H14V-67Q14 -73 20 -73T26 -67V-54Q26 -41 14 -41H7V0z'

// When it opens, when the fable folds, when the page turns, each for how long; and from
// when each tale stands up.
export const timesOf = ({ heart, farewell }: Now) =>
  ({ opens: [heart.from + 0.15, 0.75], stands: heart.settled - 0.84, folds: [farewell + 1.15, 0.3], turns: [farewell + 1.45, 0.8], standsNext: farewell + 2.2 }) as const

// It opens on him. In the end somebody asks for more: the fable folds, the page turns,
// and another one stands up, that was under the first all along.
function book(now: Now) {
  const { hop1, hop2, hop3 } = now.marks
  const { opens, stands, folds, turns, standsNext } = timesOf(now)
  const hops = [hop1, hop2, hop3].map(t => move('translate', '0 0;0 -30;0 0;0 -20;0 0', t, 1.2)).join('')
  const first = tale(stands, ['#5fae62', '#9ccf66'], [[-110, -44, 2.7, TREES.Fir, '#2f8f6b'], [102, -36, 2.1, TREES.Oak, '#e08a3c']], `<g>${hops}${hero()}</g>`)
  const next = tale(standsNext, ['#d98a45', '#f0bd68'], [[-112, -34, 2.3, CACTUS, '#3f9a5f'], [118, -30, 1.35, CACTUS, '#3f9a5f']], hero(HAT))
  // Shut, it lies in the middle of the lectern: it slides to the right as it opens.
  const slides = move('translate', `${-WIDE / 2} ${LEDGE};0 ${LEDGE}`, ...opens, STAY + eased(SETTLING))
  const pages = put(7, 5, cover(-7)) + TOLD + turnsOver(opens, TITLE, put(5, 5, cover(-5)) + TOLD)
  return put(MIDDLE, 0,
    `${LECTERN}<g transform="translate(${-WIDE / 2} ${LEDGE})">${slides}${pages}</g>` +
    during(put(0, LEDGE, DUSK + turnsOver(turns, TOLD, page('Dusk'))) + next, folds[0] - 0.3) +
    put(0, FOLD, `<g>${move('scale', '1 1;1 0', ...folds, STAY)}${put(0, -FOLD, first)}</g>`))
}

// The light that comes out of it, warm, in rays, as far as the roof: when it does, and how
// long it takes.
export const shinesOf = ({ at }: Now) => [at.from + 0.6, 1] as const
const RAYS = [-78, -56, -34, -12, 12, 34, 56, 78].map(angle => `<path d="M0 0L-19 -190H19z" transform="rotate(${angle})"/>`).join('')
const warmth = (now: Now) => put(BOOK.x, 146, comes(`${disc(0, 0, 112, 'url(#fableGlow)')}<g fill="url(#fableRise)">${RAYS}</g>`, ...shinesOf(now)))

// ---------- happily ever after ----------

// Far away, between the two rows of trees: so its edges are as cold as theirs, and only
// its windows are lit.
const STONE = ['#2f3478', '#383e88', '#434a98'] as const
const COLD = '#8d97d8'
const tower = (x: number, half: number, high: number, fill: string) =>
  put(x, 0,
    paper(`M${-half} 0V${-high}H${half}V0z`, fill, 3, COLD) + paper(`M${-half - 7} ${-high}L0 ${-high - 2.1 * half}L${half + 7} ${-high}z`, '#7a3568', 3, COLD) +
    cut(`M-4 ${18 - high}v-7q4 -8 8 0v7z`, GOLD))
const WALLS = paper('M-74 0V-46H-62V-39H-50V-46H-38V-39H-26V-46H-14V-39H-2V-46H4V-39H16V-46H28V-39H40V-46H52V-39H64V-46H74V0z', STONE[2], 3, COLD)
const GATE = cut('M-13 0V-19Q0 -38 13 -19V0z', '#141744') + cut('M-44 -16v-8q4 -7 8 0v8zM36 -16v-8q4 -7 8 0v8z', GOLD)
const CASTLE = [
  tower(0, 15, 88, STONE[0]) + drawn('M0 -119V-134', COLD, 2) + cut('M0 -134l16 5 -16 6z', '#e58a3a'),
  tower(-54, 14, 69, STONE[1]) + tower(54, 14, 76, STONE[1]),
  WALLS + GATE,
] as const
const castle = ({ at }: Now) => CASTLE.map((layer, i) => standsUp(146, 148, at.from + 0.12 * i, layer)).join('') + copy('fableNear')

// ---------- the end, and who does not agree ----------

const CARD = 'M-76 6q7 0 7 -6H69q0 6 7 6V30q-7 0 -7 6H-69q0 -6 -7 -6z'
const BURNT = 'M-3 -4Q9 1 -2 7Q13 14 -4 21Q8 27 -3 33Q9 36 -3 42'
const ASHES =
  cut('M-60 28l6 -3 2 6zM-38 12l5 5 -7 3zM-14 32l7 -2 -1 7zM8 14l6 4 -7 3zM30 30l6 -4 2 7zM50 18l5 4 -6 3z', '#4a3a40') +
  cut('M-48 36l4 -2 1 4zM20 22l4 2 -4 3zM42 38l4 -3 1 5z', '#ff9a3c')

// When the card catches fire, and how long it takes to burn.
export const burningOf = ({ marks }: Now) => [marks.burns + 0.2, 1.2] as const

// Folded in two it comes down on its threads, and there it opens; then what is left of
// it is what the fire has not reached.
function theEnd(now: Now) {
  const { at } = now
  const [lit, took] = burningOf(now)
  const falls = move('translate', `${SIGN.x} -12;${SIGN.x} ${SIGN.foot + 5}`, at.from, 0.4, STAY + eased('.2 .6 .4 1'))
  const folded = until(paper('M-76 0H76V5H-76z', '#e2d3ac', 2), at.from + 0.5)
  const threads = `<g>${move('translate', '0 0;0 -90', lit + 0.5, 0.7, STAY)}${drawn('M-64 0V-90M64 0V-90', EDGE, 1.2)}${folded}</g>`

  // The fire goes from its right to its left.
  const burns = move('translate', '100 0;-110 0', lit, took, STAY)
  const edge = (art: string) => within('fableCard', `<g transform="translate(100 0)">${burns}${art}</g>`)
  const clips = `${clip('fableCard', CARD)}${clip('fableUnburnt', `${BURNT}H-260V-4z`, ' transform="translate(100 0)"', burns)}`
  const card = paper(CARD, '#f6ecd2') + drawn('M-63 6H63V30H-63z', '#c9756f', 1.5) + written('Fine', 0, 28, 29, '#a8323e', STORYBOOK + ITALIC)
  const charred = edge(drawn(BURNT, '#7a3a1c', 24, ` opacity="0.45"${JOINED}`) + drawn(BURNT, '#2e150e', 11))
  const opened = `${clips}${within('fableUnburnt', `${card}${charred}`)}${edge(drawn(BURNT, '#ff8a2a', 2.5))}`

  const ashes = `<g opacity="0">${fade('0;1;1;0', lit + 0.2, 1.9)}<g>${move('translate', '0 0;-10 40', lit + 0.2, 1.9, STAY)}${ASHES}</g></g>`
  return `<g>${falls}${threads}${standsUp(0, 0, at.from + 0.4, opened)}${ashes}</g>`
}

// Where he is at each of his seconds: from the right, over the little one's head and
// before the moon, to where he stops to blow; then away, under the sign, behind the book
// and the nearer trees.
export const flightOf = ({ at, marks: { burns } }: Now) =>
  [[at.from, 1190, 66], [at.from + 0.8, 772, 74], [burns + 0.95, 770, 74], [burns + 1.25, 650, 108], [burns + 1.65, 380, 112], [at.settled, -120, 86]] as const

// A puppet on a stick: his wing and his head are pieces of their own, each held by a pin.
const SCALES = { green: '#4fb86c', dark: '#2f8a52', belly: '#e4f2a0', wing: '#e58a3a' }
const pin = (y: number) => disc(0, y, 3, '#e8c35a', ' stroke="#8a6a1e"')
const eye = (x: number) => `${disc(x, -38, 9, '#fff')}<circle cx="${x + 3}" cy="-37" r="4"/>`
const TRUNK =
  paper('M-34 -2C-56 14 -74 8 -90 -8L-100 0L-104 -26L-80 -24L-85 -17C-72 -4 -58 -6 -40 -18z', SCALES.green) +
  paper('M-46 2C-46 -22 -20 -31 4 -29C32 -27 44 -12 42 6C40 24 14 32 -10 30C-34 28 -46 20 -46 2z', SCALES.green) +
  cut('M-34 14C-24 26 20 30 36 8C30 30 8 31 -10 29C-22 28 -30 22 -34 14z', SCALES.belly) + paper('M-22 26h14v15h-18zM14 26h14l2 15h-18z', SCALES.dark, 3)
const HEAD = paper('M-12 6C-6 -14 4 -28 16 -34C22 -46 42 -46 46 -34L66 -26C78 -22 78 -6 66 -4L34 -4C20 2 12 14 2 22z', SCALES.green)
const WING = paper('M0 0L-34 -30L-22 -32L-20 -44L-6 -34L4 -42L8 0z', SCALES.wing)
const JAW = paper('M0 0H34Q38 8 28 11H8Q0 9 0 0z', SCALES.dark, 3)
function dragon(now: Now) {
  const { at, marks: { burns } } = now
  const flies = through('translate', flightOf(now).map(([t, x, y]) => [t, `${x} ${y}`]))
  const leans = through('rotate', [[at.from + 0.6, 0], [burns - 0.05, -9], [burns + 0.15, 3], [burns + 0.95, 3], [burns + 1.15, 0]])
  const wing = put(-8, -20, `<g>${move('rotate', '0;-26;0', at.from, 0.6, EVER)}${WING}</g>${pin(-2)}`)
  const jaw = put(30, -5, `<g>${through('rotate', [[burns - 0.1, 0], [burns + 0.05, 20], [burns + 0.85, 20], [burns + 1, 0]])}${JAW}</g>`)
  const head = put(30, -14, HEAD + jaw + eye(22) + eye(40) + disc(62, -19, 2.4, SCALES.dark) + pin(6))
  return `<g>${flies}<g transform="scale(-1 1)">${drawn('M-4 20V160', WOOD, 4)}<g>${leans}${TRUNK}${wing}${head}</g></g></g>${copy('fableNear')}`
}

// His fire is of paper too. It is drawn apart from him, from where his mouth is then: it
// goes in front of the card, while he flies behind the band.
const FIRE =
  paper('M0 -5Q28 -19 58 -16Q50 -23 84 -22Q74 -14 120 -9Q96 -2 126 7Q92 7 90 22Q74 11 52 18Q30 8 0 6z', '#ff6a2b') +
  cut('M4 -2Q34 -10 60 -8Q74 -12 88 -7Q80 -2 98 2Q74 5 70 12Q50 5 30 8Q14 4 4 3z', '#ffd23b')
const fire = ({ marks }: Now) => put(674, 68, `<g transform="scale(0)">${move('scale', '0 .4;-1.06 1;-1 .94;-1 1;0 .3', marks.burns, 0.95, ' keyTimes="0;.25;.4;.8;1"')}${FIRE}</g>`)

// ---------- who listens ----------

// The middle of him, the top of his head, and the side of his cells.
const SEAT = { x: 930, top: 181, u: 5 } as const
// His arms, and the palms of his hands and feet.
const [ARM, PALM] = ['#b3614a', '#e9a17f']
const arm = (x: number) => box(x + 0.3, 4.6, 1.2, 2.4, ARM) + box(x, 3.5, 1.8, 1.4, PALM)
const foot = (x: number) => box(x, 6.6, 2.8, 2.2, ORANGE) + box(x + 0.4, 7, 2, 1.8, PALM)
const WIDE_EYES = '<path d="M.6 .4h1.8v2h-1.8zM5.6 .4h1.8v2h-1.8z"/><path d="M.9 .7h.6v.6h-.6zM5.9 .7h.6v.6h-.6z" fill="#fff"/>'

// Where his eyes go: down to the book; up to the window, and to the dragon that comes from
// there; up to the card.
const [TO_BOOK, TO_WINDOW, TO_CARD] = ['-.6 .3', '.6 -.6', '-.6 -.6']
// When the dragon is gone, and his fright with him.
export const goneAt = ({ marks }: Now) => marks.burns + 2

// He sits in front, his chin in his hands, and moves only his eyes: they go where the
// fable goes. At the end he puts up a hand, and asks.
function listener(now: Now) {
  const { farewell, marks: { isHere, stepsBack, isOver, isScared, burns } } = now
  const glances = leaping('translate', [
    [0, TO_BOOK], [isHere, TO_WINDOW], [stepsBack, TO_BOOK], [isOver, TO_CARD], [isOver + 2, TO_BOOK], [isScared, TO_WINDOW], [burns, TO_CARD], [goneAt(now), TO_BOOK],
  ])
  const eyes = `<g transform="translate(${TO_BOOK})">${glances}${EYES}${during(WIDE_EYES, isScared, goneAt(now))}</g>`
  const hand = `<g>${move('translate', '0 3;0 0', farewell, 0.3)}${box(8.6, -0.6, 1.4, 4, ORANGE)}${box(8.4, -2.2, 1.8, 1.8, PALM)}</g>`
  const mouth = box(3.2, 3.1, 1.6, 1.2, '#3a1a12')
  return inPixels(SEAT.x - 4 * SEAT.u, SEAT.top, SEAT.u,
    box(0, 0, 8, 7.4, ORANGE) + eyes + arm(0.4) + until(arm(5.8), farewell) + during(box(7.6, 3.4, 2.4, 1.4, ORANGE) + hand + mouth, farewell) + foot(-0.8) + foot(6))
}

// What he asks, once his hand is up: so long after the farewell begins.
export const ASKS = 0.35
const BUBBLE = 'M0 0L-2 -13H-6Q-14 -13 -14 -21V-39Q-14 -47 -6 -47H78Q86 -47 86 -39V-21Q86 -13 78 -13H12z'
const again = ({ at }: Now) => put(SEAT.x + 4, SEAT.top - 8, sprouts(paper(BUBBLE, '#fffaf0') + written('Ancora?', 36, -23, 20, INK, STORYBOOK), at.from + ASKS, 0.4))

export const STAGE: Stage<'prompt' | 'castle' | 'theEnd' | 'dragon', Mark> = {
  defs: DEFS,
  window: sky,
  frame: FRAME,
  piece: book,
  setting: now => ({ back: wood(now), front: listener(now) }),
  heart: now => ({ back: warmth(now) }),
  events: {
    prompt: now => ({ front: prompt(now) }),
    castle: now => ({ back: castle(now) }),
    theEnd: now => ({ middle: theEnd(now) }),
    dragon: now => ({ back: dragon(now), middle: fire(now) }),
  },
  farewell: now => ({ front: again(now) }),
}
