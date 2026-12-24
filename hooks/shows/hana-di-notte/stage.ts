import type { Cast, Stage } from '../../engine/contract'
import { extra, EYES } from '../../kit/claude'
import { CENTERED, CODE, ORANGE } from '../../kit/colors'
import type { Pixels } from '../../kit/pixels'
import { pixelArt } from '../../kit/pixels'
import { random } from '../../kit/random'
import { becomes, blocks, box, change, clip, comes, copy, cut, disc, downward, drawn, during, eased, everUntil, fade, gently, glow, inPixels, move, outward, oval, put, rides, ringed, seenAs, short, STAY, through, vanishes, within, written } from '../../kit/svg'
import { toward } from '../../kit/time'
import { ASIDE, aside, FLOOR, FOOT, footShadow, framed, GLASS, HAND, HEIGHT, inCells, SINGER, SPOT, WIDTH } from '../../kit/where'
import { RACK_WIDE, RACKS, ROLLING, ROLLS } from '../../places/datacenter/where'

// HANA di notte's drawings: the window on the city, with one office that has its light
// on; the server that works while everybody sleeps; the morning, that was behind the
// racks all night; and the data in the air.

export type Mark = 'wakes' | 'fills' | 'isFull' | 'isDone' | 'sleeps'
type Now = Cast<Mark>

const TEAL = '#2ee6c0'
const SUNLIT = '#ffe6b4'

// The sun where it stops, behind the singer's head; and how it gets there, and its
// light along the floor: slower and slower.
const SUN = { x: SINGER.x, y: 112, r: 56 } as const
const SLOWS = '.33 .3 .5 1'

const DEFS = `<defs>
${glow('hanaDiNotteLamp', '#ffcf7a', 0.3, ' cx=".48" cy=".25" r=".45"')}
${outward('hanaDiNotteHum', [[0, TEAL, 0.5], [0.4, TEAL, 0.2], [1, TEAL, 0]])}
${downward('hanaDiNotteFirst', [[0, '#0f1a3a'], [0.45, '#27305f'], [0.72, '#6a4a7c'], [0.86, '#d9808a'], [1, '#ffb98a']])}
${downward('hanaDiNotteDay', [[0, '#1f4a8a'], [0.3, '#4680bd'], [0.55, '#92bfd6'], [0.76, '#f3dfc2'], [0.9, '#ffcf9a'], [1, '#ffb884']])}
${outward('hanaDiNotteWarm', [[0, '#fff0bf'], [0.35, '#ffdf9f', 0.85], [0.7, '#ffcb8f', 0.35], [1, '#ffcb8f', 0]])}
${outward('hanaDiNotteHalo', [[0.5, '#fff6d8', 0.95], [0.72, '#fff0c4', 0.4], [1, '#ffe9b0', 0]])}
${downward('hanaDiNotteSun', [[0, '#fffef2'], [0.55, '#fff4c6'], [1, '#ffd884']])}
${outward('hanaDiNotteCloud', [[0, '#fff4d6'], [0.45, '#ffd0b0'], [1, '#c4a6c4']], ringed(SUN.x, FLOOR, 520))}
${outward('hanaDiNotteFar', [[0, '#ffd9a4'], [0.35, '#c9b7b4'], [1, '#6f96b8']], ringed(SUN.x, FLOOR, 480))}
${outward('hanaDiNotteNear', [[0, '#8a6a72'], [0.3, '#4a5676'], [1, '#22365e']], ringed(SUN.x, FLOOR, 480))}
${downward('hanaDiNotteEdge', [[0, SUNLIT, 0], [0.6, SUNLIT], [1, SUNLIT, 0.7]])}
${glow('hanaDiNotteSpark', '#c6f04a', 0.7)}
<g id="hanaDiNotteDatum">${disc(0, 0, 17, 'url(#hanaDiNotteSpark)')}${cut('M-4 -4h8v8h-8z', '#dcf76e')}${cut('M-2 -2h4v4h-4z', '#ffffe6')}</g>
</defs>`

// ---------- in the singer's hand ----------

// A cell to the right of the middle, so that it is clear of his headset.
export const CLOCK: Pixels = {
  pixels: [
    '.........',
    '.........',
    '..GG..GG.',
    '.GGG..GGG',
    '.GGDSSDGG',
    '.D.RRRR.D',
    '..RRRRRR.',
    '.RRWWWWRR',
    '.RWWKWWWR',
    '.RWWKWWWR',
    '.RWWKKKWR',
    '.RRWWWWRR',
    '..RRRRRr.',
    '..SrrrrS.',
    '.SS....SS',
  ],
  colors: { G: '#ffcf57', D: '#d58f22', R: '#e8452f', r: '#b32c22', W: '#fff6e0', K: '#2a1410', S: '#c9cfdc' },
}

// ---------- the window ----------

// The roofs of the city, low, on one side of the singer and on the other: at night they
// are seen from the window, in the morning behind the band.
const ROOFS =
  'M0 150V136H18V128H40V138H62V130H70V122H78V130H96V140H128V132H160V138H190V126H198V112L202 102L206 112V126H220V136H248V130H276V138H320V128H344V136H392V130H420V138H452V124H466V134H480V128H494V138' +
  'H586V130H598V120H612V132H630V138H664V130H700V138H756V128H780V136H822V130H838V138H884V132H908V126C908 110 938 110 938 126V132H950V138H962V74H970V66H978V138H1080V150Z'

// The house across the street, and one office in it with its light on: who works there
// lifts his eyes as the report is done, and his light is lost in the day's. In the
// window's own units; but the house goes on beyond it, as is seen in the morning.
const HOUSE = 'M624 30H720V150H624z'
const OFFICE = 'M646 42H694V76H646z'
const PANES = [[630, 10], [646, 23], [671, 23], [700, 20]].flatMap(([x, wide]) => [42, 84, 126].map(y => `M${x} ${y}h${wide}v34h-${wide}z`)).join('')
const walls = (wall: string, corner: string, panes: string) => cut(HOUSE, wall) + cut('M624 30h4V150h-4z', corner) + cut(PANES, panes)
function house(now: Now) {
  const { heart, marks: { isDone } } = now
  const light = cut(HOUSE, 'url(#hanaDiNotteLamp)') + cut(OFFICE, '#ffd083') + cut('M649 54H663L669 68H646z', '#fff2c4', ' opacity=".6"')
  const lamp = cut('M655 42h2v7h-2zM649 54l4 -5h6l4 5z', '#b8452e')
  const eyes = put(0, 0.7, move('translate', '0 .7;-.6 0', isDone, 0.3, STAY) + EYES)
  const worker = extra({ x: 677, feet: 75, u: 3.2, eyes, arms: blocks(ORANGE, [-1.5, 3.4, 1.5, 1.5], [8, 3.4, 1.5, 1.5]) })
  const desk = cut('M646 68H694V76H646z', '#6b3f26') + cut('M669 61h16v8h-16z', '#2a2f3e')
  return (
    walls('#121a30', '#1f2a48', '#1f2b4c') + seenAs(walls('#40557c', SUNLIT, '#91afc7'), daylight(now)) +
    cut(OFFICE, '#54658a') + vanishes(light, heart.from + 1, 4) + lamp + worker + desk
  )
}

// The window goes with the wall it is in, as the racks roll apart, and so does its
// frame, that the setting draws for this: the same house is out there, with the same
// light on, and all the city around it.
const goes = (art: string, { heart }: Now) => vanishes(art, heart.from, ROLLING)
const city = (now: Now) => goes(cut(GLASS, 'url(#night)') + aside(cut(ROOFS, '#0d1026'), -ASIDE) + house(now), now)
const frame = (now: Now) => goes(aside(framed('#2f3d58')), now)

// ---------- the server ----------

// How much of its memory is taken: some as she wakes up, and all of it by the time that
// is sung; in between it rises and sinks, so many bars to a breath. And how long her
// name takes to go, when she falls asleep again.
export const memory = ({ marks: { wakes, fills, isFull } }: Now) => [[wakes, 0], [wakes + 1.4, 0.5], [fills, 0.5], [isFull, 1]] as const
export const BREATH = 4
export const DOZES = 0.6

// The memory, six cells by six, and what is in it: a slow wave that goes by behind
// them, its crest in the middle as she wakes up, so that they rise and sink as if she
// breathed. In the morning the same cells are the report.
const [LEFT, TOP, ACROSS, DOWN] = [222, 350, 27, 30]
const cell = (column: number, row: number) => `M${LEFT + column * ACROSS} ${TOP + row * DOWN}h20v24h-20z`
const REPORT = [2, 3, 3, 4, 5, 6]
const CELLS = REPORT.flatMap((_, column) => REPORT.map((_, row) => cell(column, row))).join('')
const CHART = REPORT.flatMap((high, column) => Array.from({ length: high }, (_, i) => cell(column, REPORT.length - 1 - i))).join('')
const WAVE = 'M-433 50c62 0 108 -100 170 -100s108 100 170 100s108 -100 170 -100s108 100 170 100V360H-433z'

function server(now: Now) {
  const { heart, marks, tempo } = now
  // The light it gives, more as it fills, until there is another.
  const hum = vanishes(seenAs(oval(FOOT.x, 420, 360, 320, 'url(#hanaDiNotteHum)'), memory(now)), heart.from, 3, 0.3)
  const machine = footShadow(112, 7) + box(203, 255, 194, 290, '#262f42', ' rx="10" stroke="#4a5a78" stroke-width="4"') + box(217, 270, 166, 62, '#060d16', ' rx="4"')
  const says = (words: string, fill: string) => written(words, FOOT.x, 317, 44, fill, CODE + CENTERED)
  const asleep = `<g>${becomes('opacity', 0, marks.wakes)}${fade('0;1', marks.sleeps + DOZES, 1)}${says('ZZZ', '#3f8f88')}</g>`
  const awake = during(vanishes(says('HANA', '#7dffe0'), marks.sleeps, DOZES), marks.wakes)

  const rises = through('translate', memory(now).map(([at, share]) => [at, `${LEFT} ${580 - 280 * share}`]))
  const breathes = move('translate', '0 0;340 0', marks.wakes, BREATH * tempo.bar, everUntil(marks.isFull))
  const taken = within('hanaDiNotteCells', `${fade('1;0', marks.isDone, 0.8)}${put(LEFT, 580, `${rises}<g>${breathes}${cut(WAVE, TEAL)}</g>`)}`)
  const report = comes(cut(CHART, '#ffcf6e'), marks.isDone, 0.6)
  const sunlight = comes(drawn('M397 540V265Q397 255 387 255H215', SUNLIT, 6), heart.from + 1.5, 3)
  return `${hum}${machine}${asleep}${awake}${clip('hanaDiNotteCells', CELLS)}${cut(CELLS, '#131c2e')}${taken}${report}${sunlight}`
}

// ---------- the morning ----------

// How long the first light takes to come up, as the racks roll apart; and the day, that
// comes after it and is full as the sun stops.
export const FIRST_LIGHT = 1.2
export const daylight = ({ heart: { from, settled } }: Now) => [[from + 1, 0], [settled, 1]] as const
// The sun starts a little after the racks, and is at rest as he holds his last note. On
// its way up it is an ember, and then too bright to look at: he is a shape against it,
// until he moves.
export const sunrise = ({ heart: { from, settled } }: Now) => [[from + 0.6, 0], [settled, 1]] as const
export const glare = ({ heart: { from } }: Now) => [[from + 1.2, 0], [from + 3.8, 1]] as const
export const outlined = (now: Now) => [...glare(now), [now.farewell - 1.2, 1], [now.farewell, 0]] as const

// The city far away in the haze, as low as the roofs before it: nothing stands between
// the singer and the sun. And the clouds.
const FAR =
  'M0 150V126H26V118H48V128H86V112H104V124H150V116H172V126H206V108H222V122H262V114H284V124H330V110H350V120H400V126H446V112H462V104H476V120H490V134' +
  'H592V116H604V106H620V122H652V112H676V124H730V114H752V126H806V108H826V120H870V114H890V126H934V106H950V122H1000V114H1024V126H1080V150Z'
const CLOUDS =
  'M14 78Q70 71 134 77Q78 82 14 78ZM58 87Q96 83 142 87Q100 90 58 87ZM188 92Q250 85 320 91Q256 96 188 92ZM232 101Q276 97 326 101Q280 104 232 101Z' +
  'M454 80Q486 76 522 80Q488 83 454 80ZM590 74Q636 68 694 74Q640 78 590 74ZM608 85Q640 81 684 85Q644 88 608 85ZM816 83Q880 76 954 82Q886 87 816 83ZM862 93Q910 89 966 93Q912 96 862 93Z'

// First a line of light along the edge of the sky; then the day, blue over gold; and
// the sun, with the city before it.
function morning(now: Now) {
  const { from } = now.heart
  const sky = (fill: string) => box(0, 0, WIDTH, FLOOR, fill)
  const warm = (rx: number, ry: number) => oval(SUN.x, FLOOR, rx, ry, 'url(#hanaDiNotteWarm)')
  const first = comes(sky('url(#hanaDiNotteFirst)'), from, FIRST_LIGHT) + comes(warm(360, 34), from, 0.8)
  const day = seenAs(sky('url(#hanaDiNotteDay)'), daylight(now)) + comes(warm(400, 92), from + 0.9, 2.8)
  const clouds = comes(cut(CLOUDS, 'url(#hanaDiNotteCloud)', ' opacity=".9"'), from + 1.5, 2.6)

  // It comes up from where none of it is seen yet.
  const [[up]] = sunrise(now)
  const low = FLOOR + SUN.r
  const rises = gently('translate', sunrise(now).map(([at, share]) => [at, `${SUN.x} ${toward(low, SUN.y, share)}`]), SLOWS)
  const ball = (fill: string) => disc(0, 0, SUN.r, fill)
  const halo = comes(disc(0, 0, 104, 'url(#hanaDiNotteHalo)'), up, 2.4)
  const sun = put(SUN.x, low, rises + halo + comes(ball('#ffbf5a') + seenAs(ball('url(#hanaDiNotteSun)'), glare(now)), up, 0.4))
  const far = comes(cut(FAR, 'url(#hanaDiNotteFar)', ' opacity=".8"'), from + 0.3, 2)
  const near = comes(cut(ROOFS, 'url(#hanaDiNotteNear)') + aside(house(now)), from, FIRST_LIGHT)
  return first + day + clouds + sun + far + near
}

// Its light comes in between the two racks that roll apart, and on either side of them,
// along the floor to our feet; and it is on their edges.
const GAP = [RACKS[2] + ROLLS[2] + RACK_WIDE, RACKS[3] + ROLLS[3]] as const
const RAYS =
  `M${GAP[0]} ${FLOOR}H${GAP[1]}L895 ${HEIGHT}H331Z` +
  `M${RACKS[0] + RACK_WIDE} ${FLOOR}H${RACKS[1]}L42 ${HEIGHT}H0V198ZM${RACKS[4] + RACK_WIDE} ${FLOOR}H970L1080 170V199Z`
const EDGES = `M${GAP[0] - 2} 39h3V150h-3zM${GAP[1] - 1} 39h3V150h-3z`
function inside(now: Now) {
  const [[up], [rests]] = sunrise(now)
  const reaches = change('r', [[up, 0], [rests, 600]], STAY + eased(SLOWS))
  return (
    outward('hanaDiNotteFloor', [[0, '#ffe3a8', 0.95], [0.25, '#ffcf9a', 0.75], [0.6, '#c9b8b8', 0.45], [1, '#7fa8cc', 0]], ringed(SUN.x, FLOOR, 0), reaches) +
    cut(RAYS, 'url(#hanaDiNotteFloor)') + comes(cut(EDGES, 'url(#hanaDiNotteEdge)'), up + 1.8, 2)
  )
}

// Against the light the singer is a shape, his body, his arms and his four legs, and so
// is what he holds; the light is on the edges of both, drawn from his feet. They are
// where the engine has them, for nobody moves until the farewell.
const SHADE = '#521a26'
const BODY = inCells([SINGER], [0, 0, 8, 6], [-2, 2, 12, 2], [0, 6, 1, 2], [2, 6, 1, 2], [5, 6, 1, 2], [7, 6, 1, 2])
const HELD = pixelArt({ pixels: CLOCK.pixels.map(row => row.replace(/[^.]/g, 'X')), colors: { X: SHADE } })
const RIM = 'M-60 -41V-59H-46V-74H-40V-79H-34V-84H36M36 -95V-104H40V-108H48V-102M56 -102V-108H64V-104H68M60 -52V-41'
function against(now: Now) {
  const shape = `<g opacity=".35" shape-rendering="crispEdges">${cut(BODY, SHADE)}${inPixels(HAND.x, HAND.y, HAND.u, HELD)}</g>`
  return seenAs(shape + put(SINGER.x, SINGER.feet, drawn(RIM, SUNLIT, 2.4)), outlined(now))
}

// ---------- the data in the air ----------

// How long each of the data flies, and how long after the first the last one leaves.
export const FLIGHT = { takes: 3, last: 1.4 } as const

// Little squares of light, that leave the server one after the other and go across
// the room as fireflies do, over the heads, and out at the top.
function flight({ at: { from, to } }: Now) {
  const r = random(5)
  const many = 10
  const all = Array.from({ length: many }, (_, i) => {
    // By turns above and below the way they all go, so that none hides another.
    const [dx, dy, size] = [8 * r() - 4, (i % 2 ? 1 : -1) * (5 + 9 * r()), 0.75 + 0.6 * r()]
    const begin = from + (i / (many - 1)) * FLIGHT.last
    const near = (x: number, y: number) => `${short(x + dx, 0)} ${short(y + dy, 0)}`
    const way = `M${short(SPOT.x + dx, 0)} 116C${near(428, 84)} ${near(470, 92)} ${near(540, 94)}S${near(650, 50)} ${near(730, 46)}S${near(860, 84)} ${near(925, -30)}`
    const shines = fade('0;1;.75;1;.85;0', begin, FLIGHT.takes, ' keyTimes="0;.1;.35;.55;.8;1"')
    return `<g opacity="0">${shines}<g>${rides(way, begin, FLIGHT.takes, '')}${copy('hanaDiNotteDatum', 0, 0, ` transform="scale(${short(size)})"`)}</g></g>`
  }).join('')
  return `<g>${move('translate', '0 6;0 -6', from, to - from, STAY)}${all}</g>`
}

export const STAGE: Stage<'flight', Mark> = {
  defs: DEFS,
  window: city,
  frame: '',
  beyond: morning,
  piece: server,
  setting: now => ({ back: frame(now) }),
  heart: now => ({ back: inside(now), front: against(now) }),
  events: { flight: now => ({ back: flight(now) }) },
}
