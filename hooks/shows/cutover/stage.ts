import type { Cast, Stage } from '../../engine/contract'
import { CENTERED, CODE, GOLD, GREEN, MONO } from '../../kit/colors'
import type { Pixels } from '../../kit/pixels'
import { across, becomes, box, clip, comes, copy, cut, disc, downward, drawn, during, eased, gently, glow, move, oval, passes, put, short, STAY, through, until, within, written } from '../../kit/svg'
import { FLOOR, footShadow, framed, GLASS, HEIGHT, PANE, SPOT, WALL_END } from '../../kit/where'

// Cutover's drawings: the terminal in the window, which tells how it goes; the switch
// to production; one queue of crates on a belt, as far as the gate; the words that come
// down on it once it is empty; and a shutter, with the morning behind it.

export type Mark = (typeof STEPS)[number] | 'leverFalls' | 'queueRuns' | 'bandReturns' | 'allClear' | 'queueSlows' | 'queueSpeeds' | 'beltIsEmpty' | 'liveFalls'
type Now = Cast<Mark>

const RED = '#f0484a'
const PALE = '#cfd3e6'
const STEEL = '#22252e'
const EDGE = '#4a4f5c'
const SCREEN = '#03100a'

// A crate is 40 wide and 30 high, and stands with the middle of its foot at 0 0; its
// colour is for whatever shows it to say.
const CRATE = '<path d="M-20 -30H20V0H-20z"/>' + drawn('M-19 -29H19V-1H-19zM-19 -25H19M-19 -5H19', '#000', 2, ' stroke-opacity="0.35"')
// What it is once it has been checked: its colour, what is written on it, and the light
// it gives, which is drawn apart, under all of them.
const checked = (id: string, fill: string, sign: string, light: string, strength: number) =>
  `<g id="${id}">${copy('cutoverCrate', 0, 0, ` fill="${fill}"`)}${sign}</g>` +
  oval(0, -12, 72, 82, `url(#${id}Glow)`, ` id="${id}Light"`) + glow(`${id}Glow`, light, strength)
// The shutter, from 108 to 370 along the wall: its slats, and the strip at its foot.
const SLATS =
  cut('M108 22H370V150H108z', '#0c0914') + drawn('M239 25V143', '#1f1a2e', 262, ' stroke-dasharray="8 2"') +
  drawn('M108 146.5H370', GOLD, 5, ' stroke-dasharray="12 9" opacity="0.6"')

const DEFS = `<defs>
<g id="cutoverCrate">${CRATE}</g>
${checked('cutoverRed', RED, written('RC 8', 0, -10, 13, '#2a0507', CODE + CENTERED), '#ff2f3a', 0.4)}
${checked('cutoverGreen', '#2fd673', drawn('M-9 -15l6 6 12 -13', '#04301a', 4.5), GREEN, 0.26)}
${clip('cutoverBelt', `M0 0H${WALL_END}V40H936V${FLOOR}H${WALL_END}V${HEIGHT}H0z`)}
${across('cutoverMouth', [[0, SCREEN, 0], [0.2, SCREEN]])}
${clip('cutoverLog', 'M610 38h88v30h-88z')}
${clip('cutoverDoor', 'M108 25H370V103H108zM108 112H370V150H108z')}
<g id="cutoverShutter">${SLATS}</g>
${downward('cutoverSky', [[0, '#6f86c9'], [0.4, '#f0b7b0'], [0.7, '#ffe3a3']])}
${downward('cutoverMorning', [[0, '#ffa35c', 0.45], [1, '#ffa35c', 0]])}
</defs>`

// A light comes up slowly, and goes down slowly if it does.
const alight = (art: string, from: number, to?: number) => passes(art, [from, 0.5], to === undefined ? undefined : [to, 0.3])

// ---------- in the singer's hand ----------

// A cell to the right of the middle, so that it is clear of his glasses.
export const CAN: Pixels = {
  pixels: [
    '.........',
    '.........',
    '.........',
    '.........',
    '...SSSSS.',
    '..BBBBBBB',
    '..BWBBLLB',
    '..BWBLLBB',
    '..BWLLLLB',
    '..BWBLLBB',
    '..BWLLBBB',
    '..BWLBBBB',
    '..BBBBBBB',
    '..BBBBBBB',
    '...SSSSS.',
  ],
  colors: { S: PALE, B: '#1f4fff', W: '#7f9dff', L: '#d6ff2e' },
}

// ---------- how far the queue has gone ----------

// So many crates that the end of the queue is in sight by «manca poco»; and the number on
// the first of them.
export const CRATES = 36
export const FIRST = 901
// The first seven go in one by one, each on its word; and how long one takes.
const STEPS = ['step1', 'step2', 'step3', 'step4', 'step5', 'step6', 'step7'] as const
const STEP = 0.5

// How many have gone in, at each moment that matters: those seven; then, the lever
// down, all the others, at a third of the pace between the two refrains, and as fast as
// it takes for the belt to be empty when it must.
export function gone({ marks }: Now) {
  const { queueRuns, queueSlows, queueSpeeds, beltIsEmpty } = marks
  const pace = (CRATES - STEPS.length) / (queueSlows - queueRuns + (queueSpeeds - queueSlows) / 3 + beltIsEmpty - queueSpeeds)
  const slowed = STEPS.length + pace * (queueSlows - queueRuns)
  return [
    ...STEPS.flatMap((step, i) => [[marks[step], i], [marks[step] + STEP, i + 1]] as const),
    [queueRuns, STEPS.length],
    [queueSlows, slowed],
    [queueSpeeds, slowed + (pace / 3) * (queueSpeeds - queueSlows)],
    [beltIsEmpty, CRATES],
  ] as const
}

// What moves with the queue, and by how much for each crate that goes in.
const alongWith = (now: Now, x: number, y: number) => through('translate', gone(now).map(([at, crates]) => [at, `${short(crates * x, 1)} ${short(crates * y, 1)}`] as const))

// ---------- the terminal in the window ----------

// A line of it, over what was written there before: at the top the hour, all night and in
// the morning; at the bottom how the import goes.
const says = (text: string, foot: number, size: number, fill: string) =>
  box(PANE.x - 43, foot - size + 1, 86, size + 2, SCREEN) + written(text, PANE.x, foot, size, fill, CODE + CENTERED)
export const HOURS = ['PRD · 03:00', 'PRD · 07:00'] as const
const hour = (text: string, fill: string) => says(text, 31, 11, fill)
const code = (text: string, fill: string) => says(text, 94, 12, fill)
const FAILED = code('RC 8', RED)

// In between, the log, which goes up by a line for each crate that goes in: of the
// three in sight, the last is that crate's. And the bar: a notch for each step of the
// queue, and the last for the lever.
export const notchesOf = ({ marks }: Now) => [...STEPS.map(step => marks[step]), marks.queueRuns]
function terminal(now: Now) {
  const { marks } = now
  const lines = Array.from({ length: CRATES + 3 }, (_, i) => `<tspan x="616" dy="10">DEVK900${FIRST - 3 + i} OK</tspan>`).join('')
  const log = `<text y="36" font-family="${MONO}" font-size="9" fill="#3fae6a">${lines}</text>`
  const notches = notchesOf(now).map((at, i) => box(616 + i * 9.7, 73, 8, 5, GREEN, ' opacity="0.2"', becomes('opacity', 1, at))).join('')
  return (
    cut(GLASS, SCREEN) + within('cutoverLog', `<g>${alongWith(now, 0, -10)}${log}</g>`) + notches + hour(HOURS[0], PALE) +
    code('IMPORT…', PALE) + during(code('IMPORT…', GREEN), marks.queueRuns) + during(code('RC 0 ✓', GREEN), marks.allClear)
  )
}

const FRAME = framed(STEEL)

// ---------- the switch to production ----------

// Its lever is up and its lamps are red, until the word of the song: then the lever
// falls, by itself, and once it is down the lamps are green. It never moves again.
function lever({ marks }: Now) {
  const panel =
    box(200, 283, 200, 262, '#2a2d36', ` rx="8" stroke="${EDGE}" stroke-width="4"`) + written('PRODUZIONE', 300, 318, 25, PALE, CODE + CENTERED) +
    box(286, 340, 28, 166, '#121318', ' rx="8"')
  const falls = move('rotate', '-25 300 424;155 300 424', marks.leverFalls, marks.queueRuns - marks.leverFalls, STAY + eased('.5 0 1 1'))
  const handle = drawn('M300 424V358', '#9aa0ad', 14) + disc(300, 358, 24, '#e0312e', ' stroke="#7a1110" stroke-width="3"')
  const lamps = [245, 300, 355].map(x => `<circle cx="${x}" cy="526" r="10"/>`).join('')
  return (
    footShadow(115, 6) + panel + `<g transform="rotate(-25 300 424)">${falls}${handle}</g>` + disc(300, 424, 12, '#5a5f6c') +
    `<g fill="${RED}">${becomes('fill', GREEN, marks.queueRuns)}${lamps}</g>`
  )
}

// While everything stands still there is a light on it, as on the singer, down to where
// it stands: that is where everybody is looking.
const lookHere = ({ at, marks }: Now) =>
  alight(cut(`M${SPOT.x - 9} 0H${SPOT.x + 9}L${SPOT.x + 54} ${SPOT.y}H${SPOT.x - 54}z`, 'url(#beamWhite)', ' opacity="0.7"'), at.from, marks.bandReturns)

// ---------- the queue ----------

// The crates, one every GAP, the first of them in front of the gate.
const GAP = 60
const FRONT = 896

// One queue from the first second to the last, in one piece with the tread of the belt,
// that is as long as the way they go. Its crates keep their places and change colour
// all together: brown, with their numbers; red, as everything stops; green, as it
// starts again. The red and the green ones give light, and it goes in with them.
function queue(now: Now) {
  const { heart, marks } = now
  const places = Array.from({ length: CRATES }, (_, i) => FRONT - i * GAP)
  const all = (id: string, at: readonly number[]) => at.map(x => copy(id, x)).join('')
  const tread = drawn(`M${-10 - CRATES * GAP} 4H930`, '#565c6e', 3, ' stroke-dasharray="9 11"')
  const numbers = places.map((x, i) => `<text x="${x}" y="-10">${FIRST + i}</text>`).join('')
  const brown = `<g fill="#c08a4e">${all('cutoverCrate', places)}<g${CODE}${CENTERED} font-size="14" fill="#2b1a08">${numbers}</g></g>`
  // The first ones have gone in by the time the others turn red.
  const left = places.slice(STEPS.length)
  return (
    `<g>${alongWith(now, GAP, 0)}${tread}` +
    alight(all('cutoverRedLight', left), heart.from, marks.queueRuns) + alight(all('cutoverGreenLight', left), marks.queueRuns) + until(brown, heart.from) +
    `${during(all('cutoverRed', left), heart.from, marks.queueRuns)}${during(all('cutoverGreen', left), marks.queueRuns)}</g>`
  )
}

// What stands on the belt, which runs along the wall, as far as the gate shows it.
const onBelt = (art: string) => within('cutoverBelt', put(0, 104, art))

// The belt with its queue, and the gate to production: what goes into its dark is gone.
const GATE =
  cut('M930 62h30v50h-30z', 'url(#cutoverMouth)') + cut('M926 40h39v110h-39V112h34V62h-30v12h-4z', STEEL) +
  drawn('M927 74V41h37v109M927 112v38', EDGE, 2) + written('PRD', 946, 56, 13, PALE, CODE + CENTERED)
const belt = (now: Now) => onBelt(box(0, 0, 940, 8, '#1a1c24') + queue(now) + box(0, 0, 940, 1.5, EDGE)) + GATE

// The one at the gate, refused while the queue stands still: a red one goes over it.
const refused = ({ at }: Now) => onBelt(alight(copy('cutoverRedLight', FRONT), at.from, at.to - 0.3) + copy('cutoverRed', FRONT))

// ---------- SIAMO LIVE ----------

// A word that comes down on the empty belt, all in one, a letter a crate, the first at
// `x`; the light on the wall comes up as it lands.
function landing(word: string, x: number, from: number) {
  const crates = [...word].map((letter, i) => copy('cutoverCrate', x + i * 42, 0, ` fill="${GREEN}"`) + `<text x="${x + i * 42}" y="-5.5">${letter}</text>`).join('')
  const falls = move('translate', '0 -110;0 0;0 -5;0 0', from, 0.55, `${STAY} keyTimes="0;.5;.75;1"${eased('.5 0 1 1', '0 0 .5 1', '.5 0 1 1')}`)
  return (
    alight(oval(x + (word.length - 1) * 21, -12, word.length * 21 + 50, 82, 'url(#cutoverGreenGlow)'), from + 0.27) +
    `<g transform="translate(0 -110)"${CODE}${CENTERED} font-size="26" fill="#04301a">${falls}${crates}</g>`
  )
}

// ---------- the shutter and the morning ----------

// Down all night.
const SHUTTER = copy('cutoverShutter') + drawn('M107 24H371V150H107z', '#3a3450', 3)

// It goes up, in so many seconds; the sun comes up behind the roofs, and its light
// falls in along the floor, as far as the singer. The belt stays in front of it all.
export const OPENS = 2.4
function sunrise({ at }: Now) {
  const rises = gently('translate', [[at.from, '0 0'], [at.settled, '0 -62']])
  const sun = disc(172, 150, 44, GOLD, ' opacity="0.35"') + disc(172, 150, 31, '#fff0b8')
  const roofs = cut('M108 150V106H124V98H140V108H158V103H176V109H196V90H212V106H232V100H254V109H282V96H300V107H330V101H352V108H370V150z', '#33204f')
  const windows = drawn('M116 118H366M122 130H360', GOLD, 4, ' stroke-dasharray="4 11 4 23"')
  const opens = gently('translate', [[at.from, '0 0'], [at.from + OPENS, '0 -128']])
  return (
    within('cutoverDoor', `${cut('M108 25H370V150H108z', 'url(#cutoverSky)')}<g>${rises}${sun}</g>${roofs}${windows}<g>${opens}${copy('cutoverShutter')}</g>`) +
    comes(cut('M108 152H370L580 224H64z', 'url(#cutoverMorning)'), at.from, OPENS)
  )
}

export const STAGE: Stage<'failure' | 'siamoLive' | 'dawn', Mark> = {
  defs: DEFS,
  window: terminal,
  frame: FRAME,
  piece: lever,
  setting: now => ({ back: SHUTTER + belt(now) }),
  // The queue turns red, and then green, by itself (see `queue`).
  heart: now => ({ middle: lookHere(now), window: during(FAILED, now.at.from, now.marks.queueRuns) }),
  events: {
    failure: now => ({ back: refused(now), window: FAILED }),
    siamoLive: ({ at, marks }) => ({
      back: onBelt(landing('SIAMO', 416, at.from) + landing('LIVE', 778, marks.liveFalls)),
      window: during(code('LIVE ✓', GREEN), marks.liveFalls),
    }),
    dawn: now => ({ back: sunrise(now), window: hour(HOURS[1], GOLD) }),
  },
}
