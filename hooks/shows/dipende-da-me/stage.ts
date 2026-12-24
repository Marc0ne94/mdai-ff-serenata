import type { Cast, Moment, Stage } from '../../engine/contract'
import { extra } from '../../kit/claude'
import type { Pixels } from '../../kit/pixels'
import type { Motion, Points } from '../../kit/svg'
import { change, clip, comes, copy, cut, disc, downward, during, eased, EVENLY, EVER, everUntil, fade, gently, IN_STEPS, line, moments, move, outward, put, ringed, seenAs, short, STAY, through, throughout, TO_AND_FRO, vanishes, within } from '../../kit/svg'
import type { Point } from '../../kit/time'
import { ASIDE, BUT_THE_GLASS, FOOT, footShadow, framed, GLASS, PANE, sill } from '../../kit/where'

// Dipende da me's drawings: a grey sea in the window, and the storm that goes over it;
// an owl on her column, whom no weather moves; the light of that day in the room; a
// skiff rowed into the wind, its cloak that fills, and the sea it is on; a shadow with
// horns, and whose it is. What is up to us and what is not is Epictetus's; the skiff,
// the cloak and the shadow are ours.

export type Mark =
  | 'cloudsOver' | 'firstGust' | 'secondGust' | 'thirdGust' | 'fourthGust' | 'lastGust' | 'letsGo' | 'worsens'
  | 'liftsWing' | 'shrinks' | 'goesOut' | 'calms' | 'opens' | 'shines' | 'sailsFar' | 'looksOut'
type Now = Cast<Mark>

const [CLOTH, LIT, DEEP, HEM] = ['#9c3328', '#cc5a3e', '#5e1b1a', '#f3d79f']
const [SEA, FOAM, FAR_SEA, FAR_FOAM] = ['#4b6e68', '#b3cbbf', '#2f4a49', '#6d8f87']
const [PLANK, RIM, SHADE] = ['#7a4e2c', '#c39259', '#43290f']
const [FEATHER, DARK_FEATHER, BREAST, FACE] = ['#7d5c3e', '#5d4229', '#d8c39b', '#e9dcc0']

// A wave as the Greeks painted them along a border, its crest blown forward: to the
// left, like all that the wind moves here. The next one is LONG units away.
const LONG = 64
const WAVE = 'c12.8 0 21.8-6.6 17.3-12.8c-2.6-3.7-10.9-3.3-12.2.4c-1.3-5.7 8.3-11 20.5-9.2c12.8 1.8 21.1 21.6 38.4 21.6'
// The owl, all of her, and one wing: she is made of them, and so is her shadow.
const OWL =
  'M-34-88C-40-96-46-101-53-108C-62-118-62-134-52-146C-51-132-44-122-30-114C-21-109-11-106 0-106C11-106 21-109 30-114C44-122 51-132 52-146' +
  'C62-134 62-118 53-108C46-101 40-96 34-88C43-74 46-54 40-34C34-13 20-2 0-2C-20-2-34-13-40-34C-46-54-43-74-34-88Z'
const WING = 'M2-4C-16 2-26 28-20 64C-14 62-11 57-10 52C-5 52-2 47-1 42C4 41 6 36 7 30C12 26 14 10 2-4Z'
// Where a low light falls on the wall, on the left; it goes round against the clock, so
// that it is a hole in what darkens the rest.
const PATCH = 'M166 27L158 148L396 146L402 20Z'

const DEFS = `<defs>
${downward('dipendeDaMeSky', [[0, '#a9cfd0'], [1, '#fbeec6']])}
${downward('dipendeDaMeDeep', [[0, '#7d9391'], [1, '#48605d']])}
${downward('dipendeDaMeClear', [[0, '#bfe0d2'], [1, '#4f9a94']])}
${outward('dipendeDaMeDay', [[0, '#fdf3cf', 0.8], [0.35, '#c9ead6', 0.55], [1, '#72b4ae', 0.36]], ringed(PANE.x + ASIDE, 60, 1040))}
${outward('dipendeDaMeCloth', [[0.15, DEEP], [0.45, CLOTH], [0.75, CLOTH], [0.75, LIT]], ' cx="0.9" cy="0.6" r="1"')}
${clip('dipendeDaMeLit', PATCH)}
<path id="dipendeDaMeWaves" d="M0 0${WAVE.repeat(20)}V60H0Z"/>
<path id="dipendeDaMeOwl" d="${OWL}"/>
<path id="dipendeDaMeWing" d="${WING}"/>
</defs>`

// A row of those waves: the water, and the foam along it.
const waves = (transform: string, water: string, foam: string, width: number) =>
  copy('dipendeDaMeWaves', 0, 0, ` transform="${transform}" fill="${water}" stroke="${foam}" stroke-width="${width}"`)

// Something that goes gently from one of its points to the next.
const EASY = '.4 0 .5 1'
const moving = (art: string, type: Motion, points: Points) => `<g>${gently(type, points, EASY)}${art}</g>`

// ---------- in the singer's hand ----------

export const ROLL: Pixels = {
  pixels: [
    '.........',
    '.........',
    'B.......B',
    'RPPPPPPPR',
    'RPKKPKPPR',
    'RPPPPPPPR',
    'RPKPKKKPR',
    'RPPPPPPPR',
    'RPKKKPKPR',
    'RPPPPPPPR',
    'RPKPKKPPR',
    'RPPPPPPPR',
    'B.......B',
    '.........',
    '.........',
  ],
  colors: { P: '#ead9ae', R: '#c9a866', K: '#5a3d28', B: PLANK },
}

// ---------- the window ----------

// How the weather goes, each from when and for how long: the storm comes over the sea
// and goes by, the clouds part, and there is light on the water.
export const weatherOf = ({ marks }: Pick<Now, 'marks'>) =>
  ({
    storm: [marks.worsens, marks.secondGust - marks.worsens], calm: [marks.calms, marks.opens - marks.calms],
    parting: [marks.opens, marks.shines + 1 - marks.opens], light: [marks.shines, 2.5],
  }) as const

// Two banks of cloud that meet in the middle, lighter at the top: one was there, the
// other comes up with the wind; they grow dark, and they part by themselves.
const CLOUDS = {
  first:
    cut('M596 12H668C676 20 672 30 664 32C670 42 662 50 652 50C656 58 650 64 646 66H596Z', '#7f8d8a') +
    cut('M596 12H656C664 20 658 28 650 28C652 37 644 42 636 39C632 47 620 48 615 42C609 46 601 45 596 42Z', '#96a29f'),
  second:
    cut('M712 12H640C630 20 634 30 644 32C636 40 640 50 650 50C642 56 644 64 650 66H712Z', '#8b9895') +
    cut('M712 12H652C645 20 650 28 658 28C656 36 664 42 671 39C676 47 687 47 692 41C698 45 706 44 712 40Z', '#a0aba7'),
}
// The glass above the horizon, and below it.
const [ABOVE, BELOW] = ['M610 20h88v44h-88z', 'M610 64h88v34h-88z']
function sea(now: Now) {
  const { storm, calm, parting: [opens, took], light } = weatherOf(now)
  const coast = cut('M610 64V55C617 52 626 53 632 56C641 57 648 61 656 64Z', '#6b8380') + cut('M610 64V60C626 58 640 61 650 64Z', '#54696a')
  const glints = line('M618 72h22M652 69h18M676 75h16M630 82h26M664 86h24M614 91h20', '#a9bab4', 1.2, ' opacity="0.7"')
  const clear = cut(BELOW, 'url(#dipendeDaMeClear)') + line('M651 67.5h18M646 72h30M654 76.5h16M640 81h38M650 86h24M632 91h52', '#fff6d2', 1.8)
  const rough =
    cut(GLASS, '#22312f') + waves('translate(604 84) scale(.3 .42)', '#3c5450', '#a9bdb4', 3.4) + waves('translate(596 95) scale(.36 .5)', '#48625d', '#c4d4cb', 3.2)
  return (
    cut(ABOVE, 'url(#dipendeDaMeSky)') + vanishes(cut(ABOVE, '#aeb9b4'), opens, 3) + coast +
    cut(BELOW, 'url(#dipendeDaMeDeep)') + glints + comes(clear, ...light) + farSkiff(now) +
    moving(CLOUDS.first, 'translate', [[opens, '0 0'], [opens + took, '-46 -4']]) +
    moving(CLOUDS.second, 'translate', [[0, '40 -6'], [now.marks.cloudsOver, '0 0'], [opens, '0 0'], [opens + took, '46 -4']]) +
    comes(vanishes(rough, ...calm), ...storm, 0.5)
  )
}

// Very far away, on the calm sea, somebody goes by with his cloak open, and is still
// going when the song is over.
const farSkiff = ({ marks: { sailsFar }, tempo }: Now) =>
  `<g transform="translate(717 74)">${move('translate', '717 74;651 74', sailsFar, tempo.duration - sailsFar, STAY)}` +
  `<g transform="scale(.12)">${aboard(put(0, -13, cloak() + man(ARMS.open, GAZES.away)))}</g></g>`

const FRAME = framed('#7a7c78', 5) + sill('#b4b8ae')

// ---------- the owl ----------

// An eagle owl, for the shadow needs her tufts; Athena's, the little one, has none. She
// shuts her eyes once every BLINKS bars; a gust lifts a feather of hers, and that is
// all; one wing, once; and after the last word she turns her head to the window: she
// has seen who goes by.
export const BLINKS = 2.5
function owl({ marks, tempo }: Now) {
  const column =
    cut('M250 545v-16h100v16zM262 529v-12h76v12zM270 517V404H330V517zM258 404v-12h84v12zM250 392v-14h100v14z', '#8f8f8c') +
    line('M282 512V408M296 512V408M310 512V408', '#6d6d6c', 4) + cut('M250 378h100v5h-100zM250 529h100v4h-100z', '#b9b9b0')
  const body =
    line('M-14-4v6M-7-4v6M7-4v6M14-4v6', '#d9a24a', 5) + copy('dipendeDaMeOwl', 0, 0, ` fill="${FEATHER}"`) +
    cut('M-26-50C-26-26-16-7 0-7C16-7 26-26 26-50C14-60-14-60-26-50Z', BREAST) +
    line('M-14-42l5 6 5-6M4-42l5 6 5-6M-18-30l5 6 5-6M-5-30l5 6 5-6M8-30l5 6 5-6M-10-18l5 6 5-6M0-18l5 6 5-6', FEATHER, 3)
  const wing = (attrs = '') => copy('dipendeDaMeWing', 0, 0, `${attrs} fill="${DARK_FEATHER}"`)
  const lifted = moving(wing(), 'rotate', [[marks.liftsWing, '0'], [marks.liftsWing + 0.5, '64'], [marks.shrinks, '64'], [marks.shrinks + 0.7, '0']])
  const gusts = moments(marks.firstGust, marks.secondGust, marks.thirdGust, marks.fourthGust, marks.lastGust)
  const feather = `<g>${move('rotate', '0;58;36;60;0', gusts, 1.4)}${cut('M4-6C-8 0-12 12-9 26C-1 20 6 8 4-6Z', '#a07a52')}</g>`
  const eyes = (r: number, fill: string) => disc(-18, -78, r, fill) + disc(18, -78, r, fill)
  const lids =
    `<g opacity="0">${fade('0;1;0', 0, BLINKS * tempo.bar, ` keyTimes="0;.97;1"${IN_STEPS}${EVER}`)}` +
    `${eyes(13.5, '#b09468')}${line('M-30-76q12 5 24 0M6-76q12 5 24 0', DARK_FEATHER, 3)}</g>`
  const toWindow = (art: string, far: string) => moving(art, 'translate', [[marks.looksOut, '0 0'], [marks.looksOut + 0.8, far]])
  const face = cut('M0-60C-10-54-37-60-37-79C-37-97-14-99 0-87C14-99 37-97 37-79C37-60 10-54 0-60Z', FACE)
  const head = toWindow(face + eyes(13, '#ffcf4a') + toWindow(eyes(6.5, '#1a1410'), '5 -1') + lids + cut('M-5-73L0-59L5-73Z', '#3b2b1c'), '9 0')
  const she = body + put(-32, -72, lifted) + put(-40, -58, feather) + wing(' transform="translate(32 -72) scale(-1 1)"') + head
  return footShadow(62, 6, 0.3) + column + put(FOOT.x, 378, she)
}

// ---------- the light of the day ----------

// How grey it is in the room: more as the storm grows, and less once it has gone by.
export const greyOf = ({ marks, tempo }: Pick<Now, 'marks' | 'tempo'>): Point[] => [
  [0, 0.4], [marks.worsens, 0.4], [marks.secondGust, 0.56], [marks.calms, 0.56], [marks.shines, 0.2], [tempo.duration, 0.2],
]
// When the clear light comes in at the window, and for how long: from when the clouds
// are half apart to well into the last refrain.
export const clearOf = ({ marks }: Pick<Now, 'marks'>) => [marks.shines - 3, 7] as const

// The temple is grey-green, all but the glass, and darker as the storm grows; and when
// the clouds have gone it is clear, the more the nearer to the window.
const day = (now: Now) =>
  seenAs(cut(BUT_THE_GLASS, '#2a4a46'), greyOf(now)) + comes(cut(BUT_THE_GLASS, 'url(#dipendeDaMeDay)', ' opacity="0.4"'), ...clearOf(now))

// ---------- the skiff ----------

// Where it is, from under the window to the other side of the stage. For all his rowing
// it is one place: blown in, blown back by the first gust, and a little more once the
// oar is gone. Then the same wind takes it: hardly at all while the cloak fills, faster
// and faster for some seconds, then evenly, behind the singer on «il resto» and out.
export const wayOf = ({ at, heart, marks }: Pick<Now, 'at' | 'heart' | 'marks'>): Point[] => {
  const [held, out, starts, gathers] = [986, -90, heart.from + 0.5, 3]
  const speed = (out - held) / (heart.to - starts - gathers / 2)
  return [
    [at.from, 1150], [at.settled, 1000], [marks.firstGust, 1000], [marks.firstGust + 1.1, 976], [marks.letsGo, 1002], [heart.from, held],
    ...Array.from({ length: 4 * gathers + 1 }, (_, i): Point => [starts + i / 4, held + (speed * (i / 4) ** 2) / (2 * gathers)]),
    [heart.to, out],
  ]
}

// His cloak, in the frame of his feet: the whole of it, its seams, its hem; and each of
// them as the wind has it while he rows, as he opens it, and full. Always the same
// points, so that one becomes the other.
type Cloth = { art: (d: string, fills: string) => string; flown: string; opening: string; full: string }
const CLOAK: readonly Cloth[] = [
  {
    art: (d, fills) => cut(d, 'url(#dipendeDaMeCloth)', '', fills),
    flown: 'M18-46C-6-54-32-38-70-50C-62-42-66-34-60-22C-36-12-20-26 4-8C14-20 20-34 18-46Z',
    opening: 'M48-44C26-86-20-106-62-98C-102-88-116-54-102-26C-74-28-34-24 12-4C32-10 44-26 48-44Z',
    full: 'M62-56C30-98-24-136-78-130C-132-118-156-58-136 6C-104-22-42-22 24 0C44-12 56-32 62-56Z',
  },
  {
    art: (d, fills) => line(d, DEEP, 2.4, '', fills),
    flown: 'M-18-43C-34-40-46-37-60-43M-10-33C-26-30-42-24-57-32M0-24C-14-24-32-18-52-24',
    opening: 'M-46-101C-76-82-86-54-78-27M-18-98C-50-80-60-50-54-25M8-86C-16-68-30-44-26-20',
    full: 'M-56-130C-112-102-126-54-106-13M-32-126C-76-98-90-54-78-19M0-110C-38-84-54-50-48-21',
  },
  {
    art: (d, fills) => line(d, HEM, 3, '', fills),
    flown: 'M-60-22C-36-12-20-26 4-8',
    opening: 'M-102-26C-74-28-34-24 12-4',
    full: 'M-136 6C-104-22-42-22 24 0',
  },
]
// Full from the first, or from when he opens it.
const cloak = (opens?: Moment) =>
  CLOAK.map(({ art, flown, opening, full }) => {
    if (!opens) return art(full, '')
    const { from, settled } = opens
    const shapes = [[from, flown], [from + 0.4 * (settled - from), opening], [settled, full]] as const
    return art(flown, change('d', shapes, STAY + throughout('.3 0 .4 1', shapes)))
  }).join('')

// He is in a little less light than the singer, who stands before him as he goes by.
// What he does with his arms, in his own cells: on the oar, at rest, parting, open
// wide; and his eyes: on the water, before him, on where the wind goes.
const DIMMED = '#b86c51'
const ARMS = {
  rowing: cut('M-1 3h1v1.6h-1zM8 2.8h2v1.6h-2z', DIMMED),
  resting: cut('M-1.5 2h1.5v1.5h-1.5zM8 2h1.5v1.5h-1.5z', DIMMED),
  parting: cut('M-2.2 1.7h2.2v2h-2.2zM-4 1.2h2v2h-2zM8 1.7h2.2v2h-2.2zM10 1.2h2v2h-2z', DIMMED),
  open: cut('M-2.2 1.4h2.2v2h-2.2zM-4.4 .7h2.6v2h-2.6zM-6.4 0h2.6v2h-2.6zM8 1.4h2.2v2h-2.2zM9.8 .7h2.6v2h-2.6zM11.8 0h2.6v2h-2.6z', DIMMED),
}
const GAZES = {
  down: '<path d="M2.6 3h1v.7h-1zM7 3h1v.7h-1z"/>',
  ahead: '<path d="M1 1.2h1v1h-1zM6 1.2h1v1h-1z"/>',
  away: '<path d="M.3 1h1v1h-1zM5.3 1h1v1h-1z"/>',
}
const man = (arms: string, eyes: string) => extra({ x: 0, feet: 0, u: 6, arms, eyes, skin: DIMMED })

// Whoever is in it is between its two sides, the far one all in shadow.
const EDGE = 'M-58-26C-49-17-32-13 0-13C32-13 49-17 58-26'
const aboard = (who: string) =>
  cut('M-58-26C-36-20 36-20 58-26C49-17 32-13 0-13C-32-13-49-17-58-26Z', SHADE) + who + cut(`${EDGE}C56-6 43 10 24 11H-24C-43 10-56-6-58-26Z`, PLANK) +
  line('M-57-20C-47-11-30-7 0-7C30-7 47-11 57-20', SHADE, 1.6, ' opacity="0.6"') + line(EDGE, RIM, 3.6)

// The skiff on the stage. He bends into every stroke, gains a little, and is blown back
// as much; he lets the oar go; and then the heart: he stands up, his arms part, PARTS
// seconds into it, and his cloak fills.
export const PARTS = 0.35
function skiff(now: Now) {
  const { at, heart, marks: { letsGo }, tempo } = now
  const every = 2 * tempo.beat
  // As many as there is time for: the last of them ends as he lets go.
  const strokes = Math.floor((letsGo - at.from) / every)
  const stroke = (type: Motion, values: string) => move(type, values, letsGo - strokes * every, every, ` keyTimes="0;.3;.7;1" repeatCount="${strokes}"`)
  const [parts, opens] = [heart.from + PARTS, heart.from + 0.75]
  const arms = during(ARMS.rowing, at.from, letsGo + 0.3) + during(ARMS.resting, letsGo + 0.3, parts) + during(ARMS.parting, parts, opens) + during(ARMS.open, opens)
  const eyes = during(GAZES.down, at.from, letsGo + 0.5) + during(GAZES.ahead, letsGo + 0.5, parts) + during(GAZES.away, parts)
  const bends = stroke('rotate', '10 0 -10;18 0 -10;0 0 -10;10 0 -10') + gently('rotate', [[letsGo, '10 0 -10'], [letsGo + 0.7, '0 0 -10']], EASY)
  const standsUp = gently('translate', [[heart.from, '0 -3'], [heart.from + 0.6, '0 -6'], [heart.settled, '0 -13']], EASY)
  const flaps = move('rotate', '0 4 -42;7 4 -42;-5 4 -42;0 4 -42', at.from, tempo.beat, ` repeatCount="${Math.round((heart.from - at.from) / tempo.beat)}"`)
  const breathes = move('scale', '1 1;1.03 1.02;1 1', heart.settled, tempo.bar, everUntil(heart.to))
  const he = `<g transform="translate(0 -3)">${standsUp}<g>${breathes}<g>${flaps}${cloak(heart)}</g></g><g transform="rotate(10 0 -10)">${bends}${man(arms, eyes)}</g></g>`
  const oar =
    `<g transform="translate(31 -25)">${gently('translate', [[letsGo, '31 -25'], [letsGo + 1.2, '8 34']], EASY)}` +
    `<g transform="rotate(24)">${stroke('rotate', '24;-46;44;24')}${line('M0-9V36', RIM, 3.6)}${cut('M-5 32h10l2 20h-14z', RIM)}</g></g>`
  const rocks = move('rotate', '0;-2;0;2;0', heart.settled, 2 * tempo.bar, everUntil(heart.to))
  // Gently from one place to the next while he rows, and evenly in the wind.
  const way = wayOf(now)
  const goes = through('translate', way.map(([t, x]) => [t, `${short(x, 1)} 0`]), STAY + eased(...way.slice(1).map(([t]) => (t > heart.from ? EVENLY : EASY))))
  return put(0, 207, `<g>${goes}<g>${stroke('translate', '0 0;-4 0;10 0;0 0')}<g>${rocks}${aboard(he)}${oar}</g></g></g>`)
}

// ---------- the sea it is on ----------

// How high it is: up with the wind and higher with the first gust of the reed, and down
// again as the skiff goes out.
export const swellOf = ({ at, marks: { firstGust } }: Pick<Now, 'at' | 'marks'>): Point[] =>
  [[at.from, 0], [at.settled, 1], [firstGust, 1], [firstGust + 1, 1.3], [firstGust + 2.6, 1], [at.to - 2, 1], [at.to, 0]]

// Two rows of it, and between them the skiff, and the singer on his feet before it: the
// far one all but still, the near one up and down, and going by with the wind.
function row(now: Now, y: number, high: number, drifts: string, water: string, foam: string) {
  const swells = through('scale', swellOf(now).map(([t, swell]) => [t, `1 ${short(swell)}`]))
  return put(-20, y, vanishes(`<g transform="scale(1 0)">${swells}<g>${drifts}${waves(`scale(1 ${high})`, water, foam, 2)}</g></g>`, now.at.to - 1, 1))
}
function farRow(now: Now) {
  const { at: { from, to } } = now
  return row(now, 208, 1.1, move('translate', `0 0;${-0.8 * (to - from)} 0`, from, to - from, STAY), FAR_SEA, FAR_FOAM)
}
function nearRow(now: Now) {
  const { at, tempo: { bar } } = now
  const upAndDown = move('translate', '0 0;0 4.4;0 0', at.from, bar, EVER + TO_AND_FRO)
  return `<g>${upAndDown}${row(now, 220, 0.85, move('translate', `0 0;${-LONG} 0`, 0, 2 * bar, EVER), SEA, FOAM)}</g>`
}

// ---------- the shadow ----------

// How long it takes the light to come, the shadow to come up in it, and to be larger
// with the gust.
export const [LIGHTS, RISES, GROWS] = [1, 1.2, 1.4]

// The room is dark but for a low light, from the window to the wall. A beast comes up
// there from the floor, and is larger with the gust; it lifts a wing when the owl does;
// and it is her own size, beside her, before the light goes.
const PALE = '#c6d2bd'
function horns({ at, marks: { secondGust, liftsWing, shrinks, goesOut } }: Now) {
  const dark = cut(BUT_THE_GLASS + PATCH, '#0d1517', ' opacity="0.42"')
  const light = cut('M402 20L970 40V84L396 146Z', PALE, ' opacity="0.09"') + cut(PATCH, PALE, ' opacity="0.8"')
  const sizes = [
    [at.from, '276 250', '1.1'], [at.from + RISES, '276 205', '1.2'], [secondGust, '276 205', '1.2'],
    [secondGust + GROWS, '276 220', '1.32'], [shrinks, '276 220', '1.32'], [at.settled, '360 146', '.36'],
  ] as const
  const wing = (transform: string) => copy('dipendeDaMeWing', 0, 0, ` transform="${transform}"`)
  const lifted = moving(wing('scale(1.6)'), 'rotate', [[liftsWing, '0'], [liftsWing + 0.6, '104'], [shrinks, '104'], [at.settled, '0']])
  const beast = `<g transform="skewX(-14)">${copy('dipendeDaMeOwl')}${put(-20, -70, lifted)}${wing('translate(32 -72) scale(-1 1)')}</g>`
  const large = moving(beast, 'scale', sizes.map(([t, , size]) => [t, size]))
  const there = moving(large, 'translate', sizes.map(([t, foot]) => [t, foot]))
  const onTheWall = within('dipendeDaMeLit', there, ' fill="#141a1c" opacity="0.93"')
  return comes(vanishes(dark + light + onTheWall, goesOut, at.to - goesOut), at.from, LIGHTS)
}

export const STAGE: Stage<'headwind' | 'horns', Mark> = {
  defs: DEFS,
  window: sea,
  frame: FRAME,
  piece: owl,
  setting: now => ({ back: day(now) }),
  // It is told by the skiff, which is there already: he stands up in it, and his cloak
  // fills.
  heart: () => ({}),
  events: {
    headwind: now => ({ middle: farRow(now) + skiff(now), front: nearRow(now) }),
    horns: now => ({ back: horns(now) }),
  },
}
