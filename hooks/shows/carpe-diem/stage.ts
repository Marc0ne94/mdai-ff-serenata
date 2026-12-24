import type { Cast, Stage } from '../../engine/contract'
import { ORANGE } from '../../kit/colors'
import type { Pixels } from '../../kit/pixels'
import type { Motion } from '../../kit/svg'
import { across, blocks, clip, comes, copy, cut, disc, downward, drawn, eased, EVER, fade, gently, glow, IN_STEPS, line, moments, move, outward, put, ringed, shadow, short, STAY, through, TO_AND_FRO, until, vanishes, within } from '../../kit/svg'
import { toward } from '../../kit/time'
import { CENTER, FOOT, framed, GLASS, HEIGHT } from '../../kit/where'
import { LAMPS, LINTEL, OPENINGS, SILL } from '../../places/roma/where'

// Carpe diem's drawings: a cup of wine; the winter sea, painted on the wall; a sundial;
// beyond the wall a gulf and a mountain, green, under the sun of one day; the light of
// that day on the floor, and at dusk that of two lamps; a small one on the sill, with a
// bunch of grapes; and over the mountain, what Pliny saw.

export type Mark = 'picks' | 'seaStirs' | 'seaRests' | 'hushes' | 'returns' | 'dims'
type Now = Cast<Mark>
type Spot = readonly [x: number, y: number]

// The openings of the wall, each with the flame of its lamp, that hangs at its outer side;
// and where the small one sits, on the sill of the first.
const BAYS = [
  { opening: OPENINGS[0], flame: [LAMPS[0] - 11, LINTEL + 36] },
  { opening: OPENINGS[1], flame: [LAMPS[1] + 11, LINTEL + 36] },
] as const
const SEAT = 195

// The rim of the crater, from side to side.
const RIM = '337 80.5L344 76.5L353 78L363 75.5L371 79.5'

// The light that comes in, as the sun would lay it on the floor from straight ahead: the
// two openings, and in the first the shadow of who sits there. It meets the floor at NEAR
// and goes as far as FAR, faint in the air and bright on the stone.
const [NEAR, FAR] = [162, 219]
const HIS_SHADOW = `H${SEAT - 20}v48h-8v6h8v8h40v-8h8v-6h-8V${SILL}`
const LIGHT = OPENINGS.map(([from, to], i) => `M${from} ${SILL}${i ? '' : HIS_SHADOW}H${to}V${FAR}H${from}Z`).join('')
function lit(id: string, color: string, strength: number) {
  const stone = (NEAR - SILL) / (FAR - SILL)
  return downward(id, [[0, color, 0], [0.2, color, 0.16], [stone - 0.005, color, 0.1], [stone, color, strength], [1, color, 0.62 * strength]])
}

const DEFS = `<defs>
${downward('carpeDiemMorning', [[0, '#6596b6'], [0.5, '#a9c6c8'], [0.76, '#f1dcb2'], [1, '#f6cf9c']])}
${downward('carpeDiemNoon', [[0, '#2a78b8'], [0.55, '#7fb9d6'], [0.8, '#cfe6e6'], [1, '#d3e8e6']])}
${downward('carpeDiemHaze', [[0, '#f6d7a4', 0], [0.5, '#f6d7a4', 0.12], [0.85, '#f6d7a4', 0.4], [1, '#f6d7a4', 0.15]])}
${downward('carpeDiemAsh', [[0, '#5d5c64', 0.92], [0.6, '#85807e', 0.8], [1, '#9c948c', 0.62]])}
${downward('carpeDiemSea', [[0, '#4b9ab5'], [1, '#1d5a80']])}
${downward('carpeDiemMountain', [[0, '#5d8250'], [0.5, '#6b9450'], [1, '#86a453']])}
${downward('carpeDiemWhite', [[0, '#fbf6ec'], [0.6, '#ebe2d4'], [1, '#b9ae9f']])}
${downward('carpeDiemDirty', [[0, '#e6dac8'], [0.5, '#c4b6a2'], [1, '#918577']])}
${across('carpeDiemTrunk', [[0, '#fbf6ec'], [0.5, '#e2d8c9'], [1, '#a89c8d']])}
${lit('carpeDiemEarly', '#ffbe68', 0.82)}
${lit('carpeDiemLate', '#fff1c6', 0.8)}
${outward('carpeDiemHalo', [[0.2, '#fff3c4', 0.9], [1, '#ffe39a', 0]])}
${glow('carpeDiemLamp', '#ffb45c', 0.45)}
${BAYS.map(({ flame }, i) => outward(`carpeDiemGloom${i}`, [[0.05, '#17131c', 0], [1, '#17131c', 0.42]], ringed(...flame, 130))).join('\n')}
${clip('carpeDiemRim', `M150 ${LINTEL}V81L${RIM}V81H470V${LINTEL}Z`)}
<path id="carpeDiemLight" d="${LIGHT}"/>
<path id="carpeDiemLeaf" d="M0 8C-2 5 -5 6 -7 7C-6 4 -8 2 -10 0C-7 0 -6 -2 -7 -5C-4 -5 -2 -6 0 -9C2 -6 4 -5 7 -5C6 -2 7 0 10 0C8 2 6 4 7 7C5 6 2 5 0 8Z"/>
<g id="carpeDiemGrape">${disc(0, 0, 0.62, '#4a2154')}${disc(0.05, -0.05, 0.5, '#6d3577')}${disc(-0.15, -0.2, 0.17, '#c69acb')}</g>
</defs>`

// ---------- the day ----------

// How much of the day is gone when its hours begin to fly, and when they have flown: a
// minute hardly moves it, then hours go in one breath, and then it hardly moves again.
// Whatever tells the hour goes by this, on both stages.
export const JUMP = { before: 0.05, after: 0.97 }
// How the light leans, in degrees, with that share of the day gone: away from the sun.
export const leanAt = (share: number) => 54 - 69 * share
// How long the light takes to go, once the cloud is at the sun.
export const DUSK = 6.5

// Something that goes with the day, its `value` as it is with each share of it gone.
function withTheDay({ heart: { from, settled }, tempo: { duration } }: Now, type: Motion, value: (share: number) => string) {
  const [dawn, before, after, last] = [value(0), value(JUMP.before), value(JUMP.after), value(1)]
  return (
    through(type, [[0, dawn], [from, before]]) +
    gently(type, [[from, before], [settled, after]], '.55 0 .2 1') +
    through(type, [[settled, after], [duration, last]])
  )
}
// Something that is there in the morning only, or from then on, each still nearly whole
// halfway, so that nothing darkens as one takes the other's place; as long as there is a
// sun; or at dusk.
const inTheMorning = ({ heart: { from, settled } }: Now, art: string) => `<g>${fade('1;.8;0', from, settled - from)}${art}</g>`
const atNoon = ({ heart: { from, settled } }: Now, art: string) => `<g opacity="0">${fade('0;.8;1', from, settled - from)}${art}</g>`
const byDay = ({ marks: { dims } }: Now, art: string) => vanishes(art, dims, DUSK)
const atDusk = ({ marks: { dims } }: Now, art: string) => comes(art, dims, DUSK)

// A spot, as a path and a move spell it.
const spelled = ([x, y]: Spot) => `${short(x, 1)} ${short(y, 1)}`

// ---------- in the singer's hand ----------

export const CUP: Pixels = {
  pixels: [
    '.........',
    '.........',
    '.........',
    '.........',
    '.........',
    '...BBBBB.',
    '..BWWWWWB',
    '..BBWWWBB',
    '..HBBBBBD',
    '..HBBBBBD',
    '...HBBBD.',
    '....BBD..',
    '.....B...',
    '....BBD..',
    '...HBBBD.',
  ],
  colors: { B: '#c08a3a', D: '#8f6224', H: '#f0c874', W: '#8f1d3a' },
}

// ---------- the window ----------

// A painting on the wall, old enough to be cracked: the winter sea against the rocks,
// still but while he sings of it, and then it breaks on them twice.
const CLOUDS = cut(GLASS, '#b7b9b4') + cut('M610 20H698V40Q676 46 654 40T610 46Z', '#868c94') + cut('M610 50Q636 44 664 51T698 50V56Q668 58 648 55T610 57Z', '#9da2a4')
const ROCKS = cut('M660 98L664 78L670 70L675 74L680 56L688 48L693 53L698 46V98Z', '#51443c') + cut('M670 70L675 74L673 98H664ZM688 48L693 53L690 98H682Z', '#77675a')
const CRACKS = drawn('M618 98L624 84L621 72L630 60M690 24L684 34L688 42', '#6f6a62', 0.8, ' opacity=".5"')
const drop = (x: number, y: number) => `M${x} ${y}a.8 .8 0 1 0 1.6 0a.8 .8 0 1 0 -1.6 0`
const SPRAY = cut(`M-8 4C-12 1 -11 -4 -7 -4C-9 -8 -4 -11 -2 -8C-2 -12 4 -12 4 -8C8 -8 9 -4 6 -2C9 0 8 3 7 4Z${drop(-10, -8)}${drop(-4, -13)}${drop(7, -11)}`, '#eceade')

function winter({ marks: { seaStirs, seaRests } }: Now) {
  const stirs = (type: Motion, values: string) => move(type, values, seaStirs, (seaRests - seaStirs) / 2, ` repeatCount="2"${eased('.4 0 .5 1', '.5 0 .6 1')}`)
  // A row of waves, and their foam: each rises slowly, and falls at once.
  const waves = (y: number, long: number, high: number, fill: string) => {
    const rises = `c${short(0.45 * long)} 0 ${short(0.55 * long)} ${-high} ${short(0.8 * long)} ${-high}`
    const falls = `c${short(0.12 * long)} 0 ${short(0.1 * long)} ${short(0.7 * high)} ${short(0.2 * long)} ${high}`
    const crest = `M${610 - 3 * long} ${y}${(rises + falls).repeat(Math.ceil(90 / long) + 5)}`
    return cut(`${crest}V104H560Z`, fill) + drawn(crest, '#e2e4db', 1.5)
  }
  const far = `<g>${stirs('translate', '0 0;10 -2;0 0')}${waves(70, 19, 5, '#7b949a')}</g>`
  const breaks = put(664, 90, `<g>${stirs('scale', '1 1;1.5 2;1 1')}${SPRAY}</g>`)
  const near = `<g>${stirs('translate', '0 0;14 -3;0 0')}${waves(86, 26, 8, '#54717b')}</g>`
  return CLOUDS + far + ROCKS + breaks + near + CRACKS
}

// The bands painted around it.
const FRAME = framed('#c9973f') + drawn('M605.5 15.5H702.5V102.5H605.5Z', '#1c0c0b', 1.4)

// ---------- the sundial ----------

// The lines of its hours, that go out from the middle of the rim.
const HOURS = Array.from({ length: 11 }, (_, i) => {
  const angle = ((i + 1) * Math.PI) / 12
  const at = (far: number) => spelled([far * Math.cos(angle), far * Math.sin(angle)])
  return `M${at(18)}L${at(89)}`
}).join('')

// A bowl of marble on a fluted foot, drawn round the middle of its rim, a little to the
// left, clear of the singer's arm; and the shadow of its pin, that goes from one hour to
// the next as long as there is a sun.
function sundial(now: Now) {
  const foot =
    shadow(0, 245, 96, 7) + blocks('#cfc5b2', [-64, 228, 128, 17], [-54, 118, 108, 10]) + blocks('#b3a893', [-42, 128, 84, 100]) +
    drawn('M-25 130V226M-8 130V226M9 130V226M26 130V226', '#93897a', 5)
  const bowl =
    cut('M-110 -16H110V20L68 118H-68L-110 20Z', '#e2d8c4') + blocks('#f1e9d9', [-116, -24, 232, 12]) + cut('M-94 0A94 94 0 0 0 94 0Z', '#a99d88') +
    drawn(`${HOURS}M-54 0A54 54 0 0 0 54 0`, '#6f6453', 2.4)
  const tells = byDay(now, `<g>${withTheDay(now, 'rotate', share => short(-leanAt(share), 1))}${cut('M-6 0H6L3 86H-3Z', '#2b2018')}</g>`)
  const pin = cut('M-8 -14H8L4 14H-4Z', '#b8893a')
  return put(FOOT.x - 92, FOOT.y - 245, foot + bowl + tells + pin)
}

// ---------- beyond the wall ----------

const HORIZON = 95
const ISLAND = cut(`M742 ${HORIZON}L756 87L770 89L784 80L804 78L816 85L837 88L852 ${HORIZON}Z`, '#7f9fb8')
const RIPPLES = drawn('M168 104h18M206 111h22M690 103h20M860 101h24M720 111h26M770 113h18M640 107h16M900 108h14', '#cfe3e2', 1.4, ' opacity=".5"')
// The mountain is a cone cut off at the top, of ashes there and green up to them, with its
// vineyards in rows and a town at its foot, and stands where nobody is in front of it.
const CRATER = { x: 354, y: 78 }
const VINEYARDS =
  'M244 113C284 107 316 99 334 89M270 114C304 108 326 101 341 90M302 114C324 109 338 102 348 91' +
  'M360 90C368 101 384 109 406 113M368 88C380 98 398 105 428 109M376 87C392 96 414 101 456 105'
const HOUSES = [[405, 106], [410, 103], [415, 106], [420, 104], [426, 107], [431, 105], [440, 107]] as const
const MOUNTAIN =
  cut(`M208 120C256 108 310 101 ${RIM}C390 94 420 101 470 105V120Z`, 'url(#carpeDiemMountain)') +
  cut(`M${RIM}L376 84L367 82L361 85L353 82L344 85.5L338 83L331 86Z`, '#8f8c74') + drawn(VINEYARDS, '#3b6335', 1.8, ' stroke-dasharray="1.8 2.4" opacity=".75"') +
  blocks('#f0e6d2', ...HOUSES.map(([x, y]) => [x, y, 4, 3.4] as const)) + blocks('#b5533a', ...HOUSES.map(([x, y]) => [x - 0.4, y - 1.2, 4.8, 1.4] as const))
const BOAT = cut('M-20 -5H18L24 -10L20 2H-15Z', '#5a3a26') + drawn('M1 -5V-32', '#5a3a26', 2) + cut('M-12 -31H14Q20 -20 14 -10H-12Q-6 -20 -12 -31Z', '#f3e8d2')

// The gulf, in the haze of the morning and then clear: the sun climbs over it, a sail goes
// out, and at dusk it is all in ashes.
function gulf(now: Now) {
  // Of sky, or of sea, as far as the sill: the wall hides its edges.
  const expanse = (from: number, fill: string) => cut(`M150 ${from}H930V120H150Z`, `url(#carpeDiem${fill})`)
  const sunAt = (share: number) => spelled([238 + 83 * share, 82 - 43 * share ** 0.7])
  const sun = `<g>${withTheDay(now, 'translate', sunAt)}${disc(0, 0, 36, 'url(#carpeDiemHalo)')}${disc(0, 0, 7.5, '#fff6d6')}</g>`
  const sailAt = (share: number) => spelled([800 + 84 * share, 107 - 11 * share])
  const sail = `<g>${withTheDay(now, 'translate', sailAt)}<g>${withTheDay(now, 'scale', share => short(0.95 - 0.61 * share))}${BOAT}</g></g>`
  return (
    expanse(LINTEL, 'Morning') + atNoon(now, expanse(LINTEL, 'Noon')) + sun + ISLAND + expanse(HORIZON, 'Sea') + RIPPLES + MOUNTAIN +
    inTheMorning(now, expanse(LINTEL, 'Haze')) + sail + atDusk(now, expanse(LINTEL, 'Ash'))
  )
}

// ---------- the light in the room ----------

// It comes in over the sills and falls on the floor, all of it one thing, hinged at the
// sills, that leans away from the sun.
function sunlight(now: Now) {
  const sheet = (id: string) => copy('carpeDiemLight', 0, 0, ` fill="url(#carpeDiem${id})"`)
  const leans = withTheDay(now, 'skewX', share => short(leanAt(share), 1))
  return byDay(now, put(0, SILL, `<g>${leans}${put(0, -SILL, inTheMorning(now, sheet('Early')) + atNoon(now, sheet('Late')))}</g>`))
}

// What is left when the sun is gone: the two lamps, each with its half of the room, darker
// the farther it is from the flame; not the openings, that have a dusk of their own.
const lamplight = (now: Now) =>
  atDusk(now, BAYS.map(({ opening: [from, to], flame }, i) => {
    const half = `M${i * CENTER} 0h${CENTER}V${HEIGHT}h${-CENTER}Z`
    return cut(`${half}M${from} ${LINTEL}V${SILL}H${to}V${LINTEL}Z`, `url(#carpeDiemGloom${i})`) + disc(...flame, 84, 'url(#carpeDiemLamp)')
  }).join(''))

// ---------- the small one on the sill ----------

// When he goes for a grape: every two bars, but not while the band is silent.
export const bitesOf = ({ marks: { picks, hushes, returns }, tempo }: Now) =>
  Array.from({ length: 12 }, (_, i) => picks + (2 * i + 1.06) * tempo.bar).filter(t => t < hushes - tempo.bar || t > returns)
// When each of them leaves the bunch, the first to the last: his hand is there a moment
// later, and three go with the hours.
export function goneOf(now: Now) {
  const flown = (now.heart.from + now.heart.settled) / 2
  return [...bitesOf(now).map(t => t + 0.4), flown, flown, flown].sort((a, b) => a - b)
}

// He is drawn in his own cells, from the middle of the sill he sits on, and the grapes in
// them too: a bunch, the first to be eaten first, and what holds it.
const inHisCells = (x: number, y: number, art: string) => put(x, y, art, 5)
const BUNCH = [[1, 0.1], [-1, 0], [-1.4, 0.9], [0.1, 0], [1.35, 0.95], [-0.5, 0.8], [0.5, 0.9], [0.95, 1.8], [-0.95, 1.7], [0, 1.7], [0.5, 2.55], [-0.45, 2.5], [0, 3.35]] as const
const GRAPES = BUNCH.map(([x, y]) => copy('carpeDiemGrape', x, y))
const STALK = drawn('M.2 -1.4L0 -.3V3.2M-1 .3L0 .6L1 .3M-1.2 1.2L0 1.5L1.2 1.2M-.8 2L0 2.3L.8 2', '#6a7a3a', 0.32)
const TUNIC =
  cut('M-4 -2.8H-1L0 -2L1 -2.8H4V.6H-4Z', '#ece2ca') + blocks('#c9b998', [-2.6, -2, 0.3, 2.6], [1.2, -1.4, 0.3, 2], [2.8, -2.2, 0.3, 2.8]) +
  blocks('#9a6a3c', [-4, -1, 8, 0.4])

function small(now: Now) {
  const { marks: { picks, hushes, returns }, tempo } = now
  const crisp = (art: string) => `<g shape-rendering="crispEdges">${art}</g>`
  // His feet swing over the edge, but while the band is silent: they stay where they are.
  const swings = move('skewX', '9;-9;9', moments(0, returns), 2 * tempo.bar, ` end="${moments(hushes, tempo.duration)}"${EVER}${TO_AND_FRO}${STAY}`)
  const legs = `<g>${swings}${blocks(ORANGE, [-4, 0, 1, 2], [-2, 0, 1, 2], [1, 0, 1, 2], [3, 0, 1, 2])}</g>`
  // One hand goes up for the bunch on its word, and comes down with it to his lap.
  const reaches = through('scale', [[picks - 0.4, '1 1'], [picks, '1 5.4'], [picks + 0.15, '1 5.4'], [picks + 0.7, '1 1']])
  const arm = put(-4.75, -2.5, `<g>${reaches}${blocks(ORANGE, [-0.75, -1.5, 1.5, 1.5])}</g>`)
  const hangs = '-4.7 -13.8'
  const comesDown = through('translate', [[picks, hangs], [picks + 0.8, '-5.4 -3.6'], [picks + 1.1, '-2 -2.3']])
  const gone = goneOf(now)
  const left = GRAPES.map((grape, i) => until(grape, gone[i] ?? tempo.duration)).reverse().join('')
  const bunch = `<g transform="translate(${hangs})">${comesDown}${STALK}${left}</g>`
  // The other takes a grape to his mouth, and his eyes shut as he eats it.
  const [bites, long] = [moments(...bitesOf(now)), 2.1]
  const atBites = (values: string, keyTimes: string) => fade(values, bites, long, ` keyTimes="${keyTimes}"${IN_STEPS}`)
  const takes = move('translate', '0 0;-5.2 2.4;-5.2 2.4;-4.6 0;-4.6 0;0 0;0 0', bites, long, ' keyTimes="0;.18;.24;.42;.5;.72;1"')
  const taken = `<g opacity="0">${atBites('0;1;0;0', '0;.2;.5;1')}${copy('carpeDiemGrape', 3.9, -3.7)}</g>`
  const hand = `<g>${takes}${blocks(ORANGE, [4, -4, 1.5, 1.5])}${taken}</g>`
  const eyes = `<g>${atBites('1;0;1;1', '0;.5;.9;1')}${blocks('#000', [-3, -5, 1, 1], [2, -5, 1, 1])}</g>${blocks('#000', [-3, -4.6, 1, 0.3], [2, -4.6, 1, 0.3])}`
  return inHisCells(SEAT, SILL, legs + crisp(blocks(ORANGE, [-4, -6, 8, 6]) + eyes + TUNIC + arm) + bunch + crisp(hand))
}

// The vine he sits under, and a bunch that nobody picks.
const leaf = (x: number, y: number, turned: number, fill: string, size = 1) =>
  copy('carpeDiemLeaf', 0, 0, ` transform="translate(${x} ${y}) rotate(${turned}) scale(${size})" fill="${fill}"`)
const VINE =
  line('M160 40C166 24 180 20 198 22S222 20 234 26M171 27Q170 38 171.5 46', '#5b4426', 2.4) + inHisCells(193, 35, [...GRAPES].reverse().join('')) +
  leaf(165, 30, 20, '#3f6f33') + leaf(207, 27, 15, '#3f6f33') + leaf(180, 23, 10, '#5f9443', 1.15) +
  leaf(195, 21, -12, '#6b9f4a', 1.05) + leaf(222, 23, -25, '#5f9443') + leaf(237, 27, 25, '#4a7f39', 0.7)

// ---------- the cloud ----------

// What Pliny the Younger saw from across the gulf, not long after noon, and said it was
// like nothing so much as a pine: it went up on a sort of trunk, very long, and spread
// there in boughs; white here, and there blotched. It has no sound and no fire.

// How high its trunk is, of all it will be; and how far its crown has spread, to the sun
// by the time the event is at rest, and then beyond.
const TO_THE_SUN = 0.74
export function pineOf({ at: { from, settled }, farewell, tempo: { duration } }: Now) {
  const when = (share: number) => toward(from, settled, share)
  return {
    trunk: [[from, 0], [when(0.45), 1]],
    crown: [[when(0.42), 0], [when(0.6), 0.2], [when(0.8), 0.48], [settled, TO_THE_SUN], [farewell, 0.92], [duration, 1]],
  } as const
}

// A round edge, one billow after another, from each spot to the next, clockwise.
const billowing = (spots: readonly Spot[]) =>
  `M${spelled(spots.at(-1)!)}` +
  spots.map(([x, y], i) => {
    const [fromX, fromY] = spots.at(i - 1)!
    const r = short(0.6 * Math.hypot(x - fromX, y - fromY), 1)
    return `A${r} ${r} 0 0 1 ${spelled([x, y])}`
  }).join('') + 'Z'

// The trunk, from the crater up; where it opens, and the limbs from there; and the boughs
// they hold, the farthest first: the middle of each, half its width, its height, and
// whether it is white or dirty. All are cut as one cushion, round above and flat below.
const TRUNK: readonly Spot[] = [[-7, -2], [-5.2, -7], [-4.5, -12], [-4.8, -17], [-3.5, -22.5], [3.5, -22.5], [4.4, -17.5], [4.5, -12.5], [5.4, -7.5], [7, -3], [9, 3], [-9, 3]]
const FORK = 20
const LIMBS = [-1, 1].map(side => `M0 6C0 1 ${12 * side} 1 ${47 * side} -11M0 3C0 -4 ${7 * side} -6 ${17 * side} -13`).join('')
const CUSHION: readonly Spot[] = [
  [-0.93, -0.42], [-0.72, -0.76], [-0.36, -0.95], [0.05, -1], [0.44, -0.9], [0.76, -0.66], [0.95, -0.32], [1, 0],
  [0.62, 0.13], [0.2, 0.05], [-0.22, 0.12], [-0.62, 0.05], [-1, 0],
]
const BOUGHS = [
  { x: -63, y: -11, wide: 21, high: 8, fill: 'Dirty' },
  { x: 62, y: -10, wide: 20, high: 8, fill: 'White' },
  { x: 19, y: -19.5, wide: 27, high: 10, fill: 'Dirty' },
  { x: -20, y: -19.5, wide: 28, high: 10, fill: 'White' },
  { x: -36, y: -12.5, wide: 27, high: 12, fill: 'White' },
  { x: 37, y: -11.5, wide: 26, high: 12, fill: 'Dirty' },
  { x: 1, y: -14, wide: 30, high: 13, fill: 'White' },
].map(({ x, y, wide, high, fill }) => {
  const edge = billowing(CUSHION.map(([dx, dy]) => [x + dx * wide, y + dy * high] as const))
  return cut(edge, '#978b7e', ' transform="translate(0 1.3)"') + cut(edge, `url(#carpeDiem${fill})`)
}).join('')

// Up first, and thick only later. The crown is a small pine's from the start: it gets
// wider and higher as far as the sun, and then wider only. It is seen over the rim only.
function pine(now: Now) {
  const { at: { settled }, farewell } = now
  const { trunk: [[starts], [isUp]], crown } = pineOf(now)
  const rises = through('scale', [[starts, '.1 0'], [isUp, '.16 1'], [settled, '.85 1'], [farewell, '1 1']])
  const trunk = `<g transform="scale(.1 0)">${rises}${cut(billowing(TRUNK), 'url(#carpeDiemTrunk)')}</g>`
  const spreads = through('scale', crown.map(([at, wide]) => [at, `${wide} ${short(Math.min(1, wide / TO_THE_SUN))}`] as const))
  const boughs = put(0, -FORK, `<g transform="scale(0)">${spreads}${drawn(LIMBS, '#ddd2c2', 4.4)}${BOUGHS}</g>`)
  return within('carpeDiemRim', put(CRATER.x, CRATER.y, `<g>${fade('.5;1', starts, isUp - starts)}${boughs}${trunk}</g>`))
}

export const STAGE: Stage<'umbrellaPine', Mark> = {
  defs: DEFS,
  window: winter,
  frame: FRAME,
  beyond: gulf,
  piece: sundial,
  setting: now => ({ back: sunlight(now) + lamplight(now) + VINE + small(now) }),
  // The hours go in what is there already, the sun, the sail, the light on the floor and
  // the shadow of the dial, each by itself (see `withTheDay`).
  heart: () => ({}),
  events: { umbrellaPine: now => ({ back: pine(now) }) },
}
