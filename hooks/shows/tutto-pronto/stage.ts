import type { Cast, Stage } from '../../engine/contract'
import { CENTERED, CODE, GOLD, ORANGE, POSTER } from '../../kit/colors'
import type { Pixels } from '../../kit/pixels'
import type { Motion } from '../../kit/svg'
import { becomes, blocks, box, clip, comes, copy, cut, disc, drawn, during, eased, EVER, everUntil, fade, gently, IN_STEPS, line, move, outward, oval, put, rides, ringed, shadow, SOFT, STAY, through, TO_AND_FRO, until, within, written } from '../../kit/svg'
import type { Standing } from '../../kit/where'
import { ALL, footShadow, framed, GLASS, PANE, sill, SINGER } from '../../kit/where'

// Tutto pronto's drawings: the blackboard of the day, with little left to do; a desk, where
// the last of the code is written; and in front of everybody the ladybird, who comes back
// to the one who had swept her out, asleep on his broom in the light of a lamp.

export type Mark = (typeof NOTES)[number]['goes'] | 'stops' | 'sweeps' | 'nods' | 'sleeps' | 'breathes' | 'climbs' | 'isUp' | 'sits' | 'isDone'
type Now = Cast<Mark>

const [INK, OAK, OAK_EDGE] = ['#17121c', '#7a5442', '#94694f']
const [NIGHT, LAMP] = ['#07040f', '#ffb46b']

// The glass of the screen on the desk.
const SCREEN = 'M198 296H402V414H198z'

// Where he stands who sweeps up: in front, on the left. He, his broom and the ladybird
// are drawn in the cells of his body, from between his feet.
const SWEEPER: Standing = { x: 164, feet: SINGER.feet, u: 9 }
const placed = (art: string) => put(SWEEPER.x, SWEEPER.feet, art, SWEEPER.u)
// The middle of him and his broom: the dark leaves a hole there, and a lamp is lit in it.
const LAMP_X = SWEEPER.x - 16

// His breath, one to a bar, from his feet up: whoever sits on his head goes with it.
const breathing = ({ marks, tempo }: Now, art: string) =>
  `<g>${move('scale', '1 1;1 1.055;1 1', marks.breathes, tempo.bar, EVER + TO_AND_FRO)}${art}</g>`

// The ladybird is here but for her eye and her legs, which move.
const DEFS = `<defs>
${outward('canzone2Lamp', [[0, '#ffe2b8', 0.6], [0.3, LAMP, 0.32], [1, LAMP, 0]])}
${outward('canzone2Night', [[0.3, NIGHT, 0], [0.55, NIGHT, 0.8], [1, NIGHT]], ringed(LAMP_X, 160, 300))}
${clip('canzone2Screen', SCREEN)}
<g id="canzone2Bug">${line('M2 -1.9C2.3 -2.6 2.8 -2.9 3.2 -2.9M2.5 -1.6C2.9 -2 3.4 -2.2 3.8 -2', '#8f7fae', 0.22)}
${disc(1.9, -1.15, 0.95, INK, ' stroke="#5d4f78" stroke-width="0.15"')}
${cut('M-2.6 -0.4C-2.6 -2.1 -1.4 -3 -0.3 -3C1 -3 1.7 -1.8 1.7 -0.4Z', '#e8343c')}
${cut('M-2.3 -1.3C-1.8 -2.4 -1.1 -2.8 -0.3 -2.8C0.2 -2.8 0.6 -2.6 0.9 -2.3C0.2 -2.6 -1.2 -2.5 -2.3 -1.3Z', '#ff8a7d')}
${line('M-1.4 -1.2h0M-0.3 -2h0M0.6 -1.1h0', INK, 0.86)}</g>
</defs>`

// ---------- in the singer's hand ----------

export const PILLOW: Pixels = {
  pixels: [
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    'WW.....WW',
    'WWWWWWWWW',
    '.WWWWWWL.',
    '.WWWWWWL.',
    '.WWWWWLL.',
    'WWWWLLLLS',
    'LL.....SS',
  ],
  colors: { W: '#f4f1ff', L: '#d5cdf0', S: '#aea3d8' },
}

// ---------- the blackboard in the window ----------

// What is to do on the left, what is done on the right. Each note goes over at its
// moment, `by` so much in CROSSES seconds, and gets its tick there. The first of each row
// goes the farthest, in front of the other.
export const CROSSES = 0.7
export const NOTES = [
  { goes: 'note1', x: 613, y: 41, by: 64, color: GOLD },
  { goes: 'note2', x: 633, y: 41, by: 24, color: '#ff8fa3' },
  { goes: 'note3', x: 613, y: 68, by: 64, color: '#8ecbff' },
  { goes: 'note4', x: 633, y: 68, by: 24, color: '#a7e8c0' },
] as const

const CHALK = '#efe9dc'
// The line down its middle, and the writing on a note.
const DIVIDER = `<path d="M${PANE.x} 41V94" stroke="${CHALK}" stroke-width="1.6" stroke-dasharray="5 3" opacity="0.5"/>`
const SCRIBBLE = '<path d="M3.5 5.5h11M3.5 9.5h8" stroke="#000" stroke-width="1.8" stroke-opacity="0.35"/>'
function blackboard({ marks }: Now) {
  const title = (words: string, x: number) => written(words, x, 33.5, 12, CHALK, POSTER + CENTERED)
  const notes = NOTES.map(({ goes, x, y, by, color }) => {
    const flies = rides(`M0 0q${by / 2} -9 ${by} 0`, marks[goes], CROSSES, `${STAY} keyPoints="0;1" keyTimes="0;1"${eased(SOFT)}`)
    const tick = during(drawn('M4.5 15.5l3 3 6.5 -7.5', '#1c6b38', 2.8), marks[goes] + CROSSES)
    return put(x, y, `<g>${flies}${box(0, 0, 18, 22, color)}${SCRIBBLE}${tick}</g>`)
  })
  return cut(GLASS, '#1d2b33') + DIVIDER + title('DA FARE', 632.5) + title('FATTO', 677) + notes.reverse().join('')
}

const FRAME = framed(OAK) + sill(OAK_EDGE)

// ---------- the desk ----------

// What the evening still has to do, and the moment each line of it is done: the ladybird
// is out, he sleeps. It writes itself, a letter every half beat, and a line goes green as
// soon as it is done. Then the screen dims; and once all is done it sleeps too.
export const PROGRAM = [['fix', 'bug', 'sweeps'], ['sleep', '8h', 'sleeps']] as const
// Where its first letter stands, how wide each is, and how far a line is from the next.
const [CODE_X, CODE_Y, LETTER, ROW] = [205, 345, 19.57, 45]
const [BLANK, TYPED] = ['#0d1420', '#c9d1d9']

function program({ marks, tempo }: Now) {
  const lines = PROGRAM.map(([call, what, done], i) => {
    const goesGreen = becomes('fill', '#4fd67a', marks[done])
    const words = `<tspan fill="#79c0ff">${call}${goesGreen}</tspan>(<tspan fill="#ffb870">${what}${goesGreen}</tspan>)`
    return written(goesGreen + words, CODE_X, CODE_Y + i * ROW, 32.5, TYPED, CODE)
  })
  // What is not written yet is under a cover, the cursor at its edge: it stops before
  // each letter, brackets and all, and after the last.
  const edges = PROGRAM.flatMap(([call, what], i) =>
    Array.from({ length: call.length + what.length + 3 }, (_, letters) => `${CODE_X + letters * LETTER} ${CODE_Y + i * ROW}`))
  const uncovers = move('translate', edges.join(';'), tempo.beat, (edges.length * tempo.beat) / 2, STAY + IN_STEPS)
  const cover = `<g transform="translate(${CODE_X} ${CODE_Y})">${uncovers}${cut('M0 -32H220V130H-220V11H0z', BLANK)}${box(2, -25, 11, 30, TYPED)}</g>`
  const dims = fade('1;.4', marks.breathes, 1.5) + fade('.4;0', marks.isDone, 1)
  return within('canzone2Screen', `<g>${dims}${lines.join('')}${cover}</g>`)
}

function desk(now: Now) {
  const table = blocks('#553a2e', [190, 476, 13, 69], [397, 476, 13, 69]) + box(176, 463, 248, 14, OAK) + box(176, 463, 248, 4, OAK_EDGE)
  const stand = blocks('#3b3b4a', [284, 430, 32, 26], [250, 454, 100, 9])
  const screen = box(186, 284, 228, 148, '#262633', ' rx="12" stroke="#444459" stroke-width="3"') + cut(SCREEN, BLANK)
  return footShadow(135, 7, 0.3) + table + stand + screen + program(now)
}

// ---------- the ladybird ----------

// From the middle of her feet, her head to the right. Each of her walks goes from one
// moment to another, her legs by turns. If she is to stay, she folds them under her after
// the last one, and when she `sleeps` shuts her eye.
function ladybird(walks: readonly (readonly [from: number, to: number])[], sleeps?: number) {
  const steps = (values: string) => walks.map(([from, to]) => move('translate', values, from, 0.24, everUntil(to) + IN_STEPS)).join('')
  const legs = (d: string, values: string) => line(d, '#6a5a8a', 0.34, '', steps(values))
  const folds = sleeps ? move('translate', '0 0;0 .43', walks.at(-1)![1] + 0.15, 0.25, STAY) : ''
  const [open, shut] = [disc(2.2, -1.35, 0.34, '#fff'), drawn('M1.75 -1.3q.4 .45 .8 0', '#e6dcfa', 0.24)]
  const eye = sleeps ? until(open, sleeps) + during(shut, sleeps) : open
  return `${legs('M-1.5 -.6v.6M.8 -.6v.6', '0 0;.43 0')}${legs('M-.4 -.6v.6', '.43 0;0 0')}<g>${folds}${copy('canzone2Bug')}${eye}</g>`
}

// From between his feet: where she trots behind him, where she has her nose to his broom,
// where she is out of sight.
const [BEHIND, BY_HIM, OUT] = [-16.3, -14, -23]

// Her way back: along the floor to where she was, where she waits a moment and looks up
// at him; then up the broom, and over to the middle of his head. And how far she tips.
const WAITS = 0.6
export const wayBack = ({ at, marks: { climbs, isUp, sits } }: Now): readonly (readonly [t: number, x: number, y: number, tilt: number])[] => [
  [at.from, OUT, 0, 0],
  [climbs - WAITS, BY_HIM, 0, 0],
  [climbs - WAITS + 0.15, BY_HIM, 0, -14],
  [climbs, BY_HIM, 0, -14],
  [climbs + 0.4, -10.3, -1.3, -48],
  [climbs + 0.75, -8, -3.7, -67],
  [isUp, -5.9, -8.7, -67],
  [isUp + 0.3, -4.3, -8, -20],
  [sits - 0.15, -1, -8.1, -9],
]

// How long after the farewell she sleeps too: the pillow is on the shelf by then, and the
// singer back in his place.
export const DOZES = 2.1
function comesBack(now: Now) {
  const { at, marks: { climbs }, farewell } = now
  const way = wayBack(now)
  const lands = way.at(-1)![0]
  const walks = through('translate', way.map(([t, x, y]) => [t, `${x} ${y}`]))
  const tips = through('rotate', way.map(([t, , , tilt]) => [t, tilt]))
  const her = ladybird([[at.from, climbs - WAITS], [climbs, lands]], farewell + DOZES)
  return placed(breathing(now, `<g>${walks}<g>${tips}${her}</g></g>`))
}

// ---------- who sweeps up ----------

// The broom stays where he puts it down, its handle as high as his head: he holds it at
// GRIP, and falls asleep against it.
const GRIP = '-6.4 -5.1'
const BROOM =
  line('M-7.3 -3L-4.9 -8.9', '#c98a5a', 0.66) +
  cut('M-8.1 -3.4L-6.4 -2.8C-6.3 -1.9 -6.3 -0.9 -6.4 0H-11C-10.1 -0.9 -9 -2 -8.1 -3.4Z', '#f2c14e') +
  drawn('M-10 -0.1L-8 -2.6M-8.9 -0.1L-7.6 -2.3M-7.6 -0.1L-7 -2', '#c98f2b', 0.23) +
  drawn('M-8.3 -3.6L-6.3 -2.9', '#b5533c', 0.57)

// His eyes go to her until she is out; a slow blink; then his lids come down. When she
// has sat on his head a corner of his mouth goes up, and that is all he knows of it.
const OPEN = 'M-3 -7h1v1h-1zM2 -7h1v1h-1z'
const HALF = 'M-3 -6.5h1v.5h-1zM2 -6.5h1v.5h-1z'
const SHUT = 'M-3.4 -6.6h.45v.45h.9v-.45h.45v.9h-1.8zM1.6 -6.6h.45v.45h.9v-.45h.45v.9h-1.8z'
// How long he watches her go, from the push on.
export const WATCHES = 1
function face({ marks: { stops, sweeps, nods, sleeps, sits } }: Now) {
  const away = sweeps + WATCHES
  const glance = through('translate', [[stops + 0.1, '0 0'], [stops + 0.2, '-.7 .3'], [away - 0.1, '-.7 .3'], [away, '0 0']])
  const lids = ([[nods - 1, HALF], [nods - 0.75, OPEN], [nods, HALF], [sleeps, SHUT]] as const).map(([at, eyes]) => becomes('d', eyes, at))
  return `<g>${glance}<path d="${OPEN}">${lids.join('')}</path></g>${comes(cut('M-.8 -4.6h1.3v-.4h.45v.85h-1.75z', INK), sits + 0.4, 0.6)}`
}

// He trots in from out of sight, HIDDEN cells away, and she is right behind him: she
// stops with her nose to the broom, and out she goes. Then sleep takes him where he
// stands.
export const HIDDEN = -26
function sweeper(now: Now) {
  const { at, marks: { stops, sweeps, nods, sleeps }, tempo } = now
  const trots = move('translate', `${HIDDEN} 0;0 0`, at.from, stops - at.from, STAY)
  const legs = (x: number, values: string) =>
    `<g>${move('translate', values, at.from, tempo.beat / 2, everUntil(stops) + IN_STEPS)}${blocks(ORANGE, [x, -3, 1, 3], [x + 5, -3, 1, 3])}</g>`
  // He draws the broom back, gives a push, and puts it down again.
  const push = (type: Motion, rest: string, back: string, out: string) =>
    through(type, [[sweeps - 0.6, rest], [sweeps - 0.2, back], [sweeps + 0.1, out], [sweeps + 0.35, out], [sweeps + 0.8, rest]])
  const reach = push('translate', '0 0', '.6 -.6', '-1.3 0')
  const swing = push('rotate', `0 ${GRIP}`, `-20 ${GRIP}`, `28 ${GRIP}`)
  const swept = through('translate', [
    [stops, `${BEHIND} 0`], [stops + 0.3, `${BY_HIM} 0`],
    [sweeps + 0.05, `${BY_HIM} 0`], [sweeps + 0.3, '-17.3 -1'], [sweeps + 0.5, '-20.6 0'], [sweeps + 0.7, `${OUT} 0`],
  ])
  // His head drops, comes up with a start, and goes down for good, against the handle.
  const tips = ([[nods, 0], [nods + 0.35, -5], [nods + 0.55, -1], [sleeps + 1, -10.5], [sleeps + 1.45, -9]] as const)
    .map(([t, angle]) => [t, `${angle} -1.4 -2`] as const)

  const broom = `<g>${reach}<g>${swing}${BROOM}</g></g>`
  const body = `<g>${reach}${box(-7.3, -6, 5.4, 1.5, ORANGE)}</g>${blocks(ORANGE, [-4, -8, 8, 6], [3, -6, 2.5, 1.5])}${face(now)}`
  const him = `${legs(-4, '0 0;0 -.8')}${legs(-2, '0 -.8;0 0')}<g>${gently('rotate', tips)}${body}</g>`
  const her = `<g transform="translate(${BEHIND} 0)">${swept}${ladybird([[at.from, stops + 0.3]])}</g>`
  return placed(`<g transform="translate(${HIDDEN} 0)">${trots}${shadow(0, 0, 6, 0.5, 0.3)}${breathing(now, broom + him)}${her}</g>`)
}

// ---------- the dark ----------

// It comes over the room as the beams go down, but thin, so that those who play for him
// are still seen; and not where he sleeps, which has a lamp of its own.
export const DARK = 0.12
const dusk = ({ at }: Now) =>
  comes(cut(ALL, 'url(#canzone2Night)', ` opacity="${DARK}"`) + oval(LAMP_X, 172, 135, 95, 'url(#canzone2Lamp)'), at.from, at.settled - at.from)

export const STAGE: Stage<'sweeper' | 'dusk', Mark> = {
  defs: DEFS,
  window: blackboard,
  frame: FRAME,
  piece: desk,
  heart: now => ({ front: comesBack(now) }),
  events: {
    sweeper: now => ({ front: sweeper(now) }),
    dusk: now => ({ middle: dusk(now) }),
  },
}
