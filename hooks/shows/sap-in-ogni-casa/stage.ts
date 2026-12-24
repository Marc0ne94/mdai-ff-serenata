import type { Cast, Moment, Stage } from '../../engine/contract'
import { CENTERED, CODE, FONT, GOLD } from '../../kit/colors'
import type { Pixels } from '../../kit/pixels'
import { becomes, blocks, box, change, clip, comes, copy, cut, disc, downward, drawn, during, eased, EVER, everUntil, fade, glow, line, moments, move, oval, put, shadow, short, STAY, through, until, within, written } from '../../kit/svg'
import { asOnStage, FLOOR, framed, GLASS, SPOT, WIDTH } from '../../kit/where'

// The drawings of «SAP in ogni casa»: the list of what runs at home, in the window; a
// small house in the dark that turns out to have eyes, and looks at whatever happens;
// what is brought to her, and taken away again; the dog who lands on her roof; and, in
// the end, the rest of the street, with eyes too.

export type Mark =
  | (typeof LINES)[number][1 | 2] | (typeof LOOKS)[number][0]
  | 'holdsBreath' | 'signLands' | 'runsMrp' | 'winks' | 'eyesOpen' | 'allWink'
type Now = Cast<Mark>

const BLUE = '#1e6fd9'
const APPROVED = '#2a9d5c'
const INK = '#24130f'
const STEEL = '#8f979f'
const SLATE = '#2b2f3a'

// The hand her sign and the fridge's tags are written in; and how what slides, or comes
// up, slows down.
const PRINTED = ` font-family="${FONT}" font-weight="800"${CENTERED}`
const SLOWS = STAY + eased('.3 .4 .3 1')

const DEFS = `<defs>
<g id="sapInOgniCasaSign"><path d="M-14 0v-7M14 0v-7" stroke="#6b6f7a" stroke-width="3"/>${box(-20, -31, 40, 25, BLUE, ' rx="2"')}${written('SAP', 0, -12.5, 16.5, '#fff', PRINTED)}</g>
${glow('sapInOgniCasaGlow', '#ffc266', 0.5)}
${downward('sapInOgniCasaDusk', [[0, '#a8456c', 0], [1, '#a8456c', 0.6]])}
${clip('sapInOgniCasaWall', `M0 0H${WIDTH}V${FLOOR}H0z`)}
</defs>`

// ---------- in the singer's hand ----------

// A cell to the right of the middle, so that it is clear of his flowers.
export const KEY: Pixels = {
  pixels: [
    '...GGGGG.',
    '..GLLGGGD',
    '..GL...GD',
    '..GG...GD',
    '..GG...GD',
    '..GGGGGGD',
    '...DGGGD.',
    '.....GD..',
    '.....GD..',
    '.....GD..',
    '.....GD..',
    '.....GDGG',
    '.....GD..',
    '.....GDGG',
    '.....GDDD',
  ],
  colors: { G: GOLD, L: '#fff0b8', D: '#c8922e' },
}

// ---------- the list in the window ----------

// What runs at home: each line is lit on its word, and waits until it is approved,
// closed or paid.
export const LINES = [
  ['SPESA', 'needsFood', 'approves'], ['BUCATO', 'washes', 'approves'],
  ['MUTUO', 'readsMortgage', 'monthEnds'], ['PAGHETTA', 'readsPocketMoney', 'isPaid'],
] as const

function list({ marks }: Now) {
  const bar = (fill: string) => box(0, 0, 82, 13.2, fill)
  const lines = LINES.map(([name, from, to], i) => {
    const fills = through('scale', [[marks[from], '0 1'], [marks[from] + 0.5, '.6 1'], [marks[to], '.6 1'], [marks[to] + 0.4, '1 1']])
    const words = written(name + becomes('fill', '#fff', marks[from]), 4, 11, 12.5, '#7286ad', CODE)
    return put(613, 37 + i * 15.2, `${bar('#1b294a')}<g transform="scale(0 1)">${fills}${bar(BLUE)}</g>${words}`)
  })
  return cut(GLASS, '#0f1830') + box(610, 20, 88, 15, BLUE) + written('HOME', 616, 32, 12.5, '#fff', CODE) + lines.join('')
}

// ---------- the house ----------

// Where she stands, in the stage's own units; and, from there, her shape, which is her
// sisters' too.
const HOUSE = { x: 411, foot: SPOT.y } as const
const ROOF_TOP = -122
const CHIMNEY = 'M-55 -136h13v36h-13z'
const WALLS = 'M-57 -80H57V0H-57z'
const TILES = 'M-64 -76L-48 -120H48L64 -76z'
const EDGES = 'M-57 -139h17v5h-17zM-65 -79H65v5.5H-65zM-50 -123H50v5H-50z'

// Her two windows are her eyes: half of one, which is as wide as a shutter, how tall
// they are and where they begin; the middle of each; and the pupils in them.
const [HALF, TALL, TOP] = [17, 36, -71]
const EYES_AT = { x: [-28, 28], y: TOP + TALL / 2 } as const
const windows = (edge = 0) => EYES_AT.x.map(x => `M${x - HALF - edge} ${TOP - edge}h${2 * (HALF + edge)}v${TALL + 2 * edge}h${-2 * (HALF + edge)}z`).join('')
const pupils = (dx = 0, dy = 0) => EYES_AT.x.map(x => `M${x + dx} ${EYES_AT.y + dy}h0`).join('')

// How far her eyes are turned, from -1 to 1, across and down. A look takes TURN
// seconds, and is kept until the next: at the thing first, and then at you. Twice
// they follow something: the washing, once round, and the dog as he flies.
const TURN = 0.16
const [YOU, LEFT, RIGHT, UP, LIST] = [[0, 0], [-1, 0], [1, 0], [0, -1], [1, -0.6]] as const
const LOOKS = [
  ['looksLeft', LEFT], ['looksRight', RIGHT], ['looksAtYou', YOU], ['looksUp', UP], ['smiles', YOU],
  ['seesFridge', LEFT], ['wonders', YOU], ['readsTag', LEFT], ['goesRound', 'washing'], ['readsMortgage', LIST],
  ['seesDog', LEFT], ['followsDog', 'dog'], ['asksYou', YOU], ['readsPocketMoney', LIST], ['isPaid', YOU],
  ['seesThemOff', LEFT], ['isDone', YOU], ['looksBack', LEFT], ['looksAcross', RIGHT], ['endsWithYou', YOU],
] as const

type Glance = readonly [at: number, x: number, y: number]
export function gaze(now: Now) {
  const { marks } = now
  const follows: Record<'washing' | 'dog', readonly Glance[]> = {
    washing: Array.from({ length: 9 }, (_, i) => [marks.goesRound + TURN + (TUMBLES * i) / 8, -Math.cos((i * Math.PI) / 4), -Math.sin((i * Math.PI) / 4)]),
    dog: flight(now).map(([at, x, y]) => {
      const [dx, dy] = [x - HOUSE.x, y - HOUSE.foot - EYES_AT.y]
      const far = Math.hypot(dx, dy)
      return [at + TURN, dx / far, dy / far]
    }),
  }
  return LOOKS.reduce<Glance[]>((all, [mark, look]) => {
    const [, x, y] = all.at(-1) ?? [0, ...YOU]
    return [...all, [marks[mark], x, y], ...(typeof look === 'string' ? follows[look] : [[marks[mark] + TURN, ...look] as const])]
  }, [])
}

// How far open an eye is, from 0 to 1: once and for all, but for a wink. She winks one
// of hers at a question she has heard before, and again when they all do.
const lids = (opens: number, ...winks: readonly number[]) =>
  [[opens, 0], [opens + 0.35, 1], ...winks.flatMap(at => [[at, 1], [at + 0.12, 0], [at + 0.45, 0], [at + 0.6, 1]] as const)] as const
export const herLids = ({ heart, marks }: Now, winks: boolean) => lids(heart.from, ...(winks ? [marks.winks, marks.allWink] : []))
export const theirLids = ({ marks }: Now, winks: boolean) => lids(marks.eyesOpen, ...(winks ? [marks.allWink] : []))

// She is one more shape in the dark until she opens her eyes: for a moment there is
// nothing else to see, and then there is light on all the rest of her.
export const LIT = { after: 0.5, takes: 0.6 } as const
const inTheDark = (shape: string, { heart }: Now) => cut(shape, '#1a0a15', ' opacity="0.5"', fade('.5;0', heart.from + LIT.after, LIT.takes))

// Two shutters a window, that swing out on their hinges.
function shutters(now: Now) {
  const slab = `M0 ${TOP}h${HALF}v${TALL}H0z`
  const slats = '<path d="M3 -66h11M3 -60h11M3 -54h11M3 -48h11M3 -42h11" stroke="#2a5a40" stroke-width="2.4"/>'
  const one = `<g id="sapInOgniCasaShutter">${cut(slab, '#3f7d5a')}${slats}${inTheDark(slab, now)}</g>`
  const hinges = EYES_AT.x.flatMap(eye => ([1, -1] as const).map(side => [eye, side] as const))
  return hinges.map(([eye, side], i) => {
    const swings = through('scale', herLids(now, eye > 0).map(([at, open]) => [at, `${short(1 - 1.55 * open)} 1`]))
    return `<g transform="translate(${eye - side * HALF} 0) scale(${side} 1)"><g>${swings}${i ? copy('sapInOgniCasaShutter') : one}</g></g>`
  }).join('')
}

// The smoke of the chimney is her breath: slow, a puff at a time, and held from the
// last word before the question until she smiles. From when, until when, how long each.
export const breaths = ({ marks, tempo }: Now) => [[0, marks.holdsBreath, marks.holdsBreath / 6], [marks.smiles, tempo.duration, 2 * tempo.bar]] as const
const PUFF = 'M-4 -4a4 4 0 1 0 8 0a4 4 0 1 0 -8 0zM-1 -12a5 5 0 1 0 10 0a5 5 0 1 0 -10 0zM-8 -22a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0z'
const smoke = (now: Now) =>
  breaths(now).map(([from, to, each]) => {
    const rises = fade('0;.35;0', from, each, everUntil(to)) + move('scale', '.4 .2;.8 .8;1.1 1.3', from, each, everUntil(to))
    return cut(PUFF, '#e6d3dc', ' opacity="0"', rises)
  }).join('')

// How long her sign takes to come down; and how she gives a little under what lands on
// her roof, the sign first and then the dog.
export const DROPS = 0.42
const GIVES = { takes: 0.3, by: 0.06 } as const

// The edges of her tiles, row by row; and the slot for the letters in her door, which
// is her mouth: it bends as she smiles.
const SCALLOPS = ([[-52, -109, 13], [-56, -99, 14], [-60, -89, 15]] as const).map(([x, y, many]) => `M${x} ${y}${'q4 5 8 0'.repeat(many)}`).join('')
const [SLOT, SMILE] = ['M-11 -14Q0 -14 11 -14', 'M-11 -17Q0 -6 11 -17']
const [RIDGE, TRIM] = ['#8d3d2c', '#fbf3e2']
function house(now: Now) {
  const { heart, marks } = now
  const walls = cut(CHIMNEY, '#c98f63') + cut(WALLS, '#e3bd83') + cut('M-57 -76H57v5H-57zM-57 -5H57V0H-57z', '#bd9058')
  const roof = cut(TILES, '#b0503a') + drawn(SCALLOPS, RIDGE, 2) + cut(EDGES, RIDGE)
  const smiles = change('d', [[marks.smiles, SLOT], [marks.smiles + 0.3, SMILE]])
  const door = cut('M-18 0V-19Q0 -33 18 -19V0', '#7d2f2a', ` stroke="${TRIM}" stroke-width="2.5"`) + line(SLOT, '#f6d27a', 3.8, '', smiles)
  const frames = cut(`${windows(2)}M-49 -35h42v3.5h-42zM7 -35h42v3.5h-42z`, TRIM)

  const looks = through('translate', gaze(now).map(([at, x, y]) => [at, `${short(8 * x, 1)} ${short(9 * y, 1)}`]))
  const eyes = `${cut(windows(), '#fff1c0')}<g>${looks}${line(pupils(), INK, 15)}${line(pupils(2.6, -3), '#fff', 5)}</g>`
  const comesDown = move('translate', '0 -110;0 0', marks.signLands - DROPS, DROPS, STAY + eased('.5 0 1 1'))
  const sign = put(-16, ROOF_TOP, put(0, -110, comesDown + copy('sapInOgniCasaSign')))

  const gives = move('scale', `1 1;1.03 ${1 - GIVES.by};1 1`, moments(marks.signLands, landsAt(now)), GIVES.takes)
  const body = put(-48, -139, smoke(now)) + walls + roof + door + frames + inTheDark(CHIMNEY + WALLS + TILES + EDGES, now)
  return asOnStage(put(HOUSE.x, HOUSE.foot, `${shadow(0, 0, 66, 4)}<g>${gives}${body}${during(eyes, heart.from)}${shutters(now)}${sign}</g>`))
}

// ---------- the light from her eyes ----------

// It comes out as she opens them, and half of it stays once her sign is there.
const light = ({ heart, marks }: Now) =>
  oval(HOUSE.x, 156, 140, 105, 'url(#sapInOgniCasaGlow)', ' opacity="0"', fade('0;1', heart.from + LIT.after, LIT.takes) + fade('1;.5', marks.signLands, 0.5))

// ---------- the fridge and the washing machine ----------

// Something heavy that slides in on its feet from behind the curtain, `half` of it to
// each side of its middle: it tips forward as it stops, and is down again. The two of
// them go as they came, but both at once, and at one pace.
export const SLIDES = { comes: 1, goes: 1.6 } as const
function sliding(art: string, x: number, foot: number, half: number, { from, to }: Moment) {
  const [out, there, away] = [14 - half, x, x - 200].map(at => `${at} ${foot}`)
  const comesIn = move('translate', `${out};${there}`, from, SLIDES.comes, SLOWS)
  const goesOut = move('translate', `${there};${away}`, to - SLIDES.goes, SLIDES.goes, STAY + eased('.6 0 .8 .5'))
  const tips = through('rotate', [[from + 0.75, `0 ${half} 0`], [from + 1.05, `2.5 ${half} 0`], [from + 1.35, `0 ${half} 0`]])
  return put(14 - half, foot, `${comesIn}${goesOut}${shadow(4, -1, half + 6, 4)}<g>${tips}${art}</g>`)
}

// The fridge is an old one, round at its shoulders, with a small door over a large one.
const RUBBER = '#3b3230'
const FRIDGE =
  blocks(RUBBER, [-31, -5, 9, 5], [22, -5, 9, 5]) +
  cut('M-40 -3V-97a20 20 0 0 1 20 -20H20a20 20 0 0 1 20 20V-3z', '#ddd2ba') + cut('M18 -117h2a20 20 0 0 1 20 20V-3H31V-97q0 -14 -13 -20z', '#bdb196') +
  drawn('M-40 -86H40', '#9d917a', 3) + line('M24 -103v10M24 -79v10', STEEL, 5)

// It says on its door what it is doing: what it runs; that it waits; and that somebody,
// who is not on the stage, has said yes.
function fridge({ at, marks }: Now) {
  const tag = (words: string, ink: string, fill: string, from: number) => during(box(-35, -66, 70, 21, fill, ' rx="3"') + written(words, 0, -51, 12.5, ink, PRINTED), from)
  const says = tag('MRP', '#fff', BLUE, marks.runsMrp) + tag('IN ATTESA', INK, '#f0a030', marks.readsTag) + tag('VA BENE', '#fff', APPROVED, marks.approves)
  return sliding(FRIDGE + says, 86, 213, 40, at)
}

const WASHER =
  blocks(RUBBER, [-27, -4, 8, 4], [19, -4, 8, 4]) + box(-33, -70, 66, 67, '#d8d2c5', ' rx="5"') +
  drawn('M-33 -56H33', '#aaa396', 2) + box(-27, -66, 21, 6.5, SLATE, ' rx="2"') + disc(22, -62.8, 3.8, STEEL)
const WASHING =
  cut('M-14 -14h4q2.5 2.5 5 0h4l6 5 -4 4 -2.5 -1.5v9h-10v-9l-2.5 1.5 -4 -4z', '#ff7d92') +
  cut('M8 -6h6v9l4 4q2 3 -2 4 -4 0 -7 -3l-1 -2z', GOLD) + cut('M-13 8h14l1 8h-6l-2 -2.5 -2 2.5h-6z', '#8fd0f0')

// A shirt, a sock and a pair of pants go round in the washing machine, once in so many
// seconds; and behind them its glass turns green too.
export const TUMBLES = 2.4
function washer({ at, marks }: Now) {
  const turnsGreen = change('fill', [[marks.approves, '#22395a'], [marks.approves + 0.4, APPROVED]])
  const glass = disc(0, 0, 28, STEEL) + disc(0, 0, 22, '#22395a', '', turnsGreen)
  const goesRound = move('rotate', '0;360', at.from, TUMBLES, EVER)
  return sliding(WASHER + put(0, -29.5, `${glass}<g>${goesRound}${WASHING}</g>`, 0.8), 168, 219, 33, at)
}

// ---------- the dog ----------

// He runs from START to TAKE_OFF; then, on the word, his feet go up before the bassist,
// over his head and down on the roof, faster and faster: how long he flies, and in how
// many steps his way is told.
const [START, TAKE_OFF, ROOF] = [[-10, 222], [196, 222], [HOUSE.x + 33, HOUSE.foot + ROOF_TOP]] as const
const [FLIES, STEPS] = [1.4, 14]
export const landsAt = ({ marks }: Now) => marks.followsDog + FLIES
const flight = ({ marks }: Now) =>
  Array.from({ length: STEPS + 1 }, (_, i) => {
    const u = (i / STEPS) ** 1.4
    const curve = (a: number, b: number, c: number, d: number) => (1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * b + 3 * (1 - u) * u * u * c + u ** 3 * d
    return [marks.followsDog + (FLIES * i) / STEPS, curve(TAKE_OFF[0], 196, 395, ROOF[0]), curve(TAKE_OFF[1], 40, 10, ROOF[1])] as const
  })

const [FUR, PATCH, SHADE, STRAP] = ['#eab25c', '#96552a', '#c4893f', '#4a2f22']
const HEAD =
  cut('M6 -25q0 -6 6 -6h3q5 0 6 5h3.5q3 0 3 3.2t-3 3.2h-5.5q-2 2.6 -6.5 2.6 -6.5 0 -6.5 -8z', FUR) + oval(26.5, -25, 2.5, 2, INK) + disc(16.5, -25, 1.8, INK)
const ROCKET =
  cut('M-16 -31l-6 -4v15l6 -4z', '#d9483b') + cut('M-17 -32H2q8 1 10 4.5 -2 3.5 -10 4.5H-17z', '#f7f3ea') + cut('M4 -31.7q6 1 8 4.2 -2 3.2 -8 4.2z', '#d9483b')
const FLAME = cut('M0 -5Q-14 -4 -20 0 -14 4 0 5z', '#ff8a3c') + cut('M0 -3Q-8 -2 -11 0 -8 2 0 3z', '#fff0b8')

// He has a rocket strapped to his back, and stretches his legs and gathers them as he
// runs.
const [STRETCHED, GATHERED] = ['M8 -9L16 -1M5 -9L11 0M-10 -9L-18 -1M-7 -9L-13 0', 'M8 -9L4 0M5 -9L0 -1M-10 -9L-4 0M-7 -9L-1 -1']
function running(now: Now) {
  const { at, marks } = now
  const gallops = change('d', [[at.from, STRETCHED], [at.from + 0.13, GATHERED], [at.from + 0.26, STRETCHED]], ' repeatCount="3"')
  const flickers = move('scale', '1;1.3;.9;1', marks.followsDog, 0.18, EVER)
  const flame = during(put(-22, -27.5, `<g>${flickers}${FLAME}</g>`), marks.followsDog, landsAt(now) - 0.2)
  const legs = line(STRETCHED, SHADE, 4, '', gallops)
  const tail = line('M-12 -18q-6 -3 -6 -9', PATCH, 4)
  const body = cut('M-9 -20H9V-9H-9a5.5 5.5 0 0 1 0 -11z', FUR)
  const ear = cut('M8 -30q-7 1 -9 9l5 1q4 -4 5 -8z', PATCH)
  const tilts = ([[0, 0], [0.25, -50], [0.5, -34], [0.75, 10], [0.92, 34], [1, 0]] as const).map(([share, angle]) => [marks.followsDog + FLIES * share, `${angle} 0 -15`] as const)
  return `<g>${through('rotate', tilts)}${legs}${tail}${body}${ROCKET}${line('M-6 -32v22', STRAP, 2.5)}${flame}${HEAD}${ear}</g>`
}

// He sits down where he lands, as the roof gives under him, and wags his tail once.
function sitting(now: Now) {
  const lands = landsAt(now)
  const dips = move('translate', `0 0;0 ${short(GIVES.by * (HOUSE.foot - ROOF[1]), 1)};0 0`, lands, GIVES.takes)
  const wags = move('rotate', '0;40;0', lands + 0.35, 0.5)
  const rocket = `<g transform="translate(-10 -17) rotate(-74) translate(4 27.5)">${ROCKET}</g>`
  const tail = put(-10, -3, `<g>${wags}${line('M0 0q-9 1 -14 -8', PATCH, 4)}</g>`)
  const legs = line('M7 -12L9 -1M4 -12L5 0', SHADE, 4)
  const body = cut('M-11 0q-3 -10 4 -18l6 -9 9 5q2 8 -2 14l-4 8z', FUR)
  const ear = cut('M8 -30q-5 3 -5 12l5 1q3 -5 3 -11z', PATCH)
  return `<g>${dips}${rocket}${tail}${legs}${body}${line('M-10 -13L6 -9', STRAP, 2.5)}${put(-4, -4, HEAD + ear)}</g>`
}

function dog(now: Now) {
  const goes = through('translate', [[now.at.from, ...START] as const, ...flight(now)].map(([at, x, y]) => [at, `${short(x)} ${short(y)}`]))
  return put(...START, goes + until(running(now), landsAt(now)) + during(sitting(now), landsAt(now)))
}

// ---------- the rest of the street ----------

// Her sisters behind the band, where nobody stands before their eyes: the middle of
// each, and how large it is beside her. The street goes away to the right.
const SISTERS = [[76, 0.64], [178, 0.54], [800, 0.48], [940, 0.4], [1013, 0.3]] as const

// One is drawn, and is there five times, turned towards her, before the last light of
// the day, which goes round the window. They are dark until they open their eyes, all at
// once; what they look at then is her, and in the end you.
function street(now: Now) {
  const { at, marks } = now
  const dusk = cut(`M0 60H964V104H1064V60H1080V${FLOOR}H0z`, 'url(#sapInOgniCasaDusk)')
  const lid = (eye: number) => {
    const lifts = through('scale', theirLids(now, eye > 0).map(([t, open]) => [t, `1 ${1 - open}`]))
    return put(eye, TOP, `<g>${lifts}${box(-HALF - 1, -1, 2 * HALF + 2, TALL + 2, '#2b1322')}</g>`)
  }
  const turns = through('translate', [[marks.eyesOpen, '8 0'], [marks.endsWithYou, '8 0'], [marks.endsWithYou + TURN, '0 0']])
  const eyes = `${cut(windows(), GOLD)}<g>${turns}${line(pupils(), INK, 15)}</g>${EYES_AT.x.map(lid).join('')}`
  const one = `<g id="sapInOgniCasaSister">${cut(CHIMNEY + WALLS, '#150710')}${cut(TILES, '#1d0a16')}${eyes}</g>`
  const houses = SISTERS.map(([x, k], i) => `<g transform="translate(${x} ${FLOOR}) scale(${x < HOUSE.x ? k : -k} ${k})">${i ? copy('sapInOgniCasaSister') : one}</g>`)
  const signs = SISTERS.map(([x, k]) => copy('sapInOgniCasaSign', 0, 0, ` transform="translate(${x} ${short(FLOOR + ROOF_TOP * k)}) scale(${k})"`))
  const rises = move('translate', '0 112;0 0', at.from, marks.eyesOpen - at.from - 0.05, SLOWS)
  return `${comes(dusk, at.from, 0.8)}${within('sapInOgniCasaWall', put(0, 112, rises + houses.join('') + during(signs.join(''), marks.eyesOpen)))}`
}

export const STAGE: Stage<'fridge' | 'washer' | 'dog' | 'street', Mark> = {
  defs: DEFS,
  window: list,
  frame: framed(SLATE),
  piece: house,
  heart: now => ({ middle: light(now) }),
  events: {
    fridge: now => ({ middle: fridge(now) }),
    washer: now => ({ middle: washer(now) }),
    dog: now => ({ middle: dog(now) }),
    street: now => ({ back: street(now) }),
  },
}
