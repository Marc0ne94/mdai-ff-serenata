import { chaosAt } from '../chaos'
import type { Ambience, At, Chaos } from '../draw'
import { blocks, dropLights, extra, FONT, GOLD, HEIGHT, lap, n1, ORANGE, random, sec, WIDTH } from '../draw'
import type { Song } from '../song'
import { partsOf } from '../song'

// The Roman ambience, for the Roma album: the dining room of a house in
// Pompeii, open between its pilasters on the gulf, where Vesuvius smokes and a
// whole day goes by while a song lasts. Walls in Pompeian red over a black
// dado, with two Claudes in togas painted on them who dance in the drops,
// garlands of leaves hung in swags, pilasters of white marble and bronze oil
// lamps swinging on chains; a stone floor with a black and white mosaic along
// its edge; gold and red light, a red sign; the Claudes in a legionary's
// helmet with a red crest, playing the cornu, the tympanum and the hydraulis.
// Its chaos is the eruption: comic, and everyone is fine.

const OCHRE = '#c9973f'
const BRONZE = '#c9a24a'
const RED = '#c8372d'

const gradient = (id: string, stops: [number, string][], across = false) =>
  `<linearGradient id="${id}"${across ? '' : ' x2="0" y2="1"'}>${stops.map(([at, color]) => `<stop offset="${at}" stop-color="${color}"/>`).join('')}</linearGradient>`

const DEFS = `<defs>
${gradient('romaWall', [[0, '#3b0f0d'], [1, '#6b1d17']])}
${gradient('romaFloor', [[0, '#4a3a33'], [1, '#1e1513']])}
${gradient('romaMarble', [[0, '#a59c90'], [0.5, '#e8e0d2'], [1, '#958c80']], true)}
${gradient('romaDawn', [[0, '#4b5088'], [0.55, '#c9849c'], [1, '#ffcf9e']])}
${gradient('romaNoon', [[0, '#2f7fc4'], [1, '#bfe4ee']])}
${gradient('romaSunset', [[0, '#3d2158'], [0.45, '#a03a62'], [0.8, '#f4793f'], [1, '#ffcf7a']])}
${gradient('romaNight', [[0, '#080c28'], [1, '#2a2f66']])}
<radialGradient id="romaSun"><stop offset="0.2" stop-color="#ffe9b0" stop-opacity="0.8"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
<radialGradient id="romaBlaze"><stop offset="0" stop-color="#ff7a2a" stop-opacity="0.85"/><stop offset="1" stop-color="#ff3a1a" stop-opacity="0"/></radialGradient>
<radialGradient id="romaLamp"><stop offset="0" stop-color="#ffc06a" stop-opacity="0.55"/><stop offset="1" stop-color="#ffc06a" stop-opacity="0"/></radialGradient>
<linearGradient id="romaBeamGold" x2="0" y2="1"><stop offset="0" stop-color="#ffd27a" stop-opacity="0.5"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></linearGradient>
<linearGradient id="romaBeamRed" x2="0" y2="1"><stop offset="0" stop-color="#ff7a55" stop-opacity="0.5"/><stop offset="1" stop-color="#ff7a55" stop-opacity="0"/></linearGradient>
<pattern id="romaTeeth" width="10" height="10" patternUnits="userSpaceOnUse"><rect y="3" width="6" height="6" fill="${OCHRE}"/></pattern>
<pattern id="romaMosaic" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#e8e0d2"/><rect width="4" height="4" fill="#1a1412"/><rect x="4" y="4" width="4" height="4" fill="#1a1412"/></pattern>
</defs>`

// Where the pilasters stand and the lamps hang along the wall, clear of the
// window; the garlands hung from pilaster to lamp to pilaster; and where the
// wall opens on the gulf, from pilaster to pilaster, down to a marble sill.
const PILASTERS = [150, 470, 620, 930]
const LAMPS = [215, 800]
const SWAGS: [number, number][] = [[162, 213], [217, 458], [482, 608], [632, 798], [802, 918]]
const OPENINGS: [number, number][] = [[161, 459], [631, 919]]
const SILL = 118

// The openings as holes in a path, each side `inset` from its pilaster.
export const holes = (inset = 0) => OPENINGS.map(([a, b]) => `M${a + inset} 14V${SILL}H${b - inset}V14Z`).join('')

// The middle point of a garland's curve: the longer it is, the lower it hangs.
const slack = ([a, b]: [number, number]) => 26 + (b - a) / 14

// A point on garland `k`, from 0 at its left end to 1 at its right.
export function onSwag(k: number, t: number): [number, number] {
  const swag = SWAGS[k] ?? [0, 0]
  return [swag[0] + (swag[1] - swag[0]) * t, 16 + 2 * t * (1 - t) * (slack(swag) - 16)]
}

// ---------- the day outside ----------

// The day out there, as long as the song: noon on the first drop, the sun
// hurrying through the break before the last one, sunset with it, night on
// the outro.
export function day(song: Song) {
  const drops = partsOf(song, 'drop')
  const sunset = drops.at(-1)?.start ?? song.finaleAt
  const pause = partsOf(song, 'break').at(-1)
  return {
    noon: drops[0]?.start ?? song.finaleAt,
    leaving: pause && Math.abs(pause.end - sunset) < 0.01 ? pause.start : sunset - 2 * song.bar,
    sunset,
    night: song.outroAt,
  }
}

// An attribute that goes slowly through values, [seconds, value], from the
// start of the song to its end; a transform when `type` says which.
export function through(song: Song, attribute: string, points: readonly [number, string | number][], type = '') {
  let last = 0
  const steps = [...points, [song.duration, points.at(-1)?.[1] ?? 0] as const].map(([t, v]) => {
    last = Math.min(song.duration, Math.max(t, last))
    return [last, v] as const
  })
  const keyTimes = steps.map(([t], i) => (i === 0 ? '0' : i === steps.length - 1 ? '1' : (t / song.duration).toFixed(4))).join(';')
  return `<animate${type ? 'Transform' : ''} attributeName="${attribute}"${type && ` type="${type}"`} values="${steps.map(([, v]) => v).join(';')}" keyTimes="${keyTimes}" dur="${sec(song.duration)}" fill="freeze"/>`
}

// Something that comes on once and stays, over the seconds from `begin` to `end`.
const dawning = (begin: number, end: number) => `<animate attributeName="opacity" from="0" to="1" begin="${sec(begin)}" dur="${sec(end - begin)}" fill="freeze"/>`

// The sun's way over the gulf: up from behind the mountain's foot, high in the
// left opening at noon, clear over the crater and behind the wall in the
// afternoon, then down into the sea in the right one.
export function sunway(song: Song): [number, string][] {
  const { noon, leaving, sunset, night } = day(song)
  return [[0, '262 104'], [noon * 0.4, '264 68'], [noon, '278 48'], [(noon + leaving) / 2, '318 38'], [(noon + 2 * leaving) / 3, '396 25'], [leaving, '640 40'], [sunset, '822 60'], [night - 5, '832 84'], [night, '836 110']]
}

// The crater of Vesuvius, on the stage.
export const CRATER = [392, 47] as const

function view(song: Song) {
  const { noon, leaving, sunset, night } = day(song)
  const sky = (name: string, extra: string) => `<rect x="150" y="14" width="780" height="88" fill="url(#${name})"${extra}`
  const r = random(79)
  let stars = ''
  for (let i = 0; i < 16; i++) stars += `M${Math.round(166 + r() * 286 + (i % 2) * 470)} ${Math.round(18 + r() * 50)}h3v3h-3z`
  // Puffs of smoke one after the other: a thread at dawn, thicker and higher
  // as the song goes on.
  let puffs = ''
  for (let i = 0; i < 4; i++) {
    const loop = `dur="6s" begin="-${n1(i * 1.5)}s" repeatCount="indefinite"/>`
    puffs += `<circle r="0"><animate attributeName="r" values="2;5;7;8;0" ${loop}<animateTransform attributeName="transform" type="translate" values="0 2;2 -6;10 -12;22 -16;36 -18" ${loop}</circle>`
  }
  return (
    sky('romaDawn', '/>') +
    sky('romaNoon', ` opacity="0">${dawning(2 * song.bar, noon * 0.85)}</rect>`) +
    sky('romaSunset', ` opacity="0">${dawning(leaving, sunset + 1)}</rect>`) +
    `<g>${through(song, 'transform', sunway(song), 'translate')}<circle r="34" fill="url(#romaSun)"/>` +
    `<circle r="9.5" fill="#ffd9a0">${through(song, 'fill', [[0, '#ffd9a0'], [noon * 0.5, '#fff6d6'], [leaving, '#fff6d6'], [sunset, '#ffb04a']])}</circle></g>` +
    `<path d="M168 66h34M176 72h16M640 60h30M744 66h44M766 72h40M838 58h70M862 65h52" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.4"/>` +
    sky('romaNight', ` opacity="0">${dawning(night - 3, night + 2.5)}</rect>`) +
    `<path d="M300 32a11 11 0 1 0 9 17a9 9 0 0 1-9-17z${stars}" fill="#fff3d0" opacity="0">${dawning(night - 1, night + 3)}</path>` +
    // The smoke, then the mountain in front of where it starts, red at the top by night.
    `<g transform="translate(${CRATER.join(' ')})" fill="#d2cbd8" opacity="0.75"><g>${through(song, 'transform', [[0, '0.55 0.8'], [noon, '1 1.1'], [sunset, '1.5 1.4'], [night, '1.9 1.6']], 'scale')}${puffs}</g></g>` +
    `<path d="M158 120V102C214 97 254 86 286 73C304 66 316 61 328 65C338 69 344 70 351 66C363 60 374 54 382 47L388 49L396 48L402 46C412 57 428 73 446 82C480 97 520 102 560 104V120Z" fill="#5a4f74">` +
    `${through(song, 'fill', [[0, '#5a4f74'], [noon * 0.7, '#5d7f72'], [leaving, '#5d7f72'], [sunset + 1, '#4a2c50'], [night + 2, '#151a3c']])}</path>` +
    `<path d="M386 52C380 66 372 76 358 92M394 52C396 66 401 78 412 96M401 52C410 66 422 76 438 88M326 68C318 78 308 86 290 96M334 70C338 80 340 88 342 98" fill="none" stroke="#000" stroke-width="2.4" opacity="0.14"/>` +
    `<ellipse cx="392" cy="48" rx="9" ry="2.4" fill="#ff7a2a" opacity="0">${dawning(noon, night)}</ellipse>` +
    // Capri on the horizon, the sea, a ship that goes by between the drummer and
    // the organist, where it is seen all day.
    `<path d="M742 99L756 90L770 92L784 82L804 80L816 88L837 91L852 99Z" fill="#4c5f86" opacity="0.55"/>` +
    `<path d="M150 104H560L600 98H930V120H150Z" fill="#8a7a9a">${through(song, 'fill', [[0, '#8a7a9a'], [noon * 0.7, '#2f86b4'], [leaving, '#2f86b4'], [sunset + 1, '#7c3a5c'], [night + 2, '#121a44']])}</path>` +
    `<path d="M172 109h14M206 113h20M340 113h22M420 110h16M640 104h18M752 112h22M890 109h16" stroke="#fff" stroke-width="1.4" opacity="0.4"/>` +
    `<g>${through(song, 'transform', [[0, '818 107'], [leaving, '804 107'], [night, '790 107']], 'translate')}` +
    `<g><animateTransform attributeName="transform" type="rotate" values="-3;3;-3" dur="5s" repeatCount="indefinite"/><path d="M-22 -5H20L26 -11L22 2H-16Z" fill="#7a4424"/><path d="M1 -5V-32" stroke="#5a3a20" stroke-width="2"/><path d="M-12 -30H14Q20 -20 14 -10H-12Q-6 -20 -12 -30Z" fill="#f4ead6"/><path d="M-2 -30H5Q11 -20 5 -10H-2Q4 -20 -2 -30Z" fill="${RED}"/></g></g>`
  )
}

// ---------- the room ----------

// What shakes in the eruption: to and fro on the spot, or, for what hangs
// (`dur` 8 seconds), swinging wide, then less and less.
const quake = (at: At, type: string, values: string, dur = 0.42) =>
  `<animateTransform attributeName="transform" type="${type}" additive="sum" values="${values}" begin="${at(0.2)}" dur="${dur}s"${dur < 1 ? ' repeatDur="6.7s"' : ''}/>`

// A pilaster of marble: a slab, a capital with a scroll at each side, a
// fluted shaft, a base.
const PILASTER =
  `<g id="romaPilaster">${blocks('#d8d0c2', [-16, 16, 32, 5])}${blocks('#c5bcae', [-13, 21, 26, 7], [-15, 144, 30, 6])}` +
  `<circle cx="-12" cy="25" r="3.2" fill="#e8e0d2"/><circle cx="12" cy="25" r="3.2" fill="#e8e0d2"/><rect x="-11" y="28" width="22" height="116" fill="url(#romaMarble)"/>` +
  `<path d="M-5 30V142M0.5 30V142M6 30V142" stroke="#8a8176" stroke-width="0.8" opacity="0.6"/></g>`

// An oil lamp of bronze swinging on its chain: a ring to hold it, a spout
// where the flame flickers, its glow.
function lamp(at: At) {
  const ease = `calcMode="spline" keyTimes="0;0.5;1" keySplines="0.4 0 0.6 1;0.4 0 0.6 1" repeatCount="indefinite"/>`
  return (
    `<g id="romaLantern"><animateTransform attributeName="transform" type="rotate" values="-5;5;-5" dur="3.6s" ${ease}${quake(at, 'rotate', '0;26;-24;22;-19;15;-11;7;-4;0', 8)}` +
    `<circle cx="9" cy="36" r="36" fill="url(#romaLamp)"><animate attributeName="opacity" values="0.8;1;0.7;0.9;0.8" dur="1.8s" repeatCount="indefinite"/></circle>` +
    `<path d="M0 0V40" stroke="#8a6a2a" stroke-dasharray="2 1.5"/><path d="M-9 44Q-9 39 -2 39H5L12 42V44Q2 50 -9 44Z" fill="#b8893a"/><circle cx="-10" cy="41" r="2.6" fill="none" stroke="#b8893a" stroke-width="1.4"/>` +
    `<g transform="translate(11 42)"><g><animateTransform attributeName="transform" type="scale" values="1 1;1.1 0.88;0.92 1.12;1 1" dur="0.7s" repeatCount="indefinite"/>` +
    `<path d="M0 0C-4 -3 -2.5 -8 0 -12C2.5 -8 4 -3 0 0Z" fill="#ff8a3c"/><path d="M0 0C-2 -2 -1.2 -5 0 -7.5C1.2 -5 2 -2 0 0Z" fill="#ffe08a"/></g></g></g>`
  )
}

// A toga over a Claude, in its own cells: the cloth from the left shoulder
// down, its purple border, two folds, and laurel on the head.
const TOGA =
  `<g id="romaToga"><path d="M-0.2 2.2H2.4L8.2 4.6V7H-0.2Z" fill="#f2ead8"/><path d="M2.2 2.2H3.8L8.2 4V5.2Z" fill="#a02c58"/>` +
  `${blocks('#cfc4ae', [1.8, 3.8, 0.5, 3.2], [4.6, 5, 0.5, 2])}${blocks('#5f8f3a', [-0.2, -0.5, 8.4, 0.6])}${blocks('#8fbf55', [0.6, -1, 1.4, 0.6], [6, -1, 1.4, 0.6])}</g>`

// The astrologer's things: his hat, in a Claude's own cells, pointed, with stars
// on it, and the clay tablet where he writes how many eruptions there will be. A
// song may bring him on (see sets/meridiana.ts); the eruption does.
const HAT =
  `<g id="romaHat">${blocks('#3d3a9c', [0.4, -1.4, 7.2, 1.4], [1.4, -2.8, 5.2, 1.4], [2.4, -4.2, 3.4, 1.4], [3.4, -5.6, 2, 1.4])}${blocks('#2b2870', [-1, -0.4, 10, 1])}` +
  `${blocks(GOLD, [1.8, -1.6, 0.9, 0.9], [5, -1.9, 0.9, 0.9], [3.5, -3.5, 0.9, 0.9], [3.6, -6.9, 1.6, 1.6])}</g>`
export const tablet = (count: string) =>
  `<g font-family="${FONT}" font-weight="800" font-size="25" text-anchor="middle" fill="#3a1a10"><rect x="-37" y="-22" width="74" height="44" rx="4" fill="#dda069" stroke="#8a4a2a" stroke-width="2.5"/>` +
  `<text y="-7" font-size="13" textLength="62" lengthAdjust="spacingAndGlyphs">ERUZIONI</text>${count}</g>`

// Flakes that fall: the ash of the eruption, and the snow of a winter on the gulf.
function flakes() {
  const r = random(41)
  let some = ''
  for (let i = 0; i < 9; i++) some += `M${Math.round(r() * 114)} ${Math.round(r() * 84)}${i % 3 ? 'h4v4h-4z' : 'h6v5h-6z'}`
  return `<pattern id="romaFlakes" width="120" height="90" patternUnits="userSpaceOnUse"><path d="${some}" fill="#e4ded8"/></pattern>`
}

// Two Claudes painted on the wall, one arm up and one out: in the drops they
// come alive and dance, turning about on the beat.
function fresco(song: Song) {
  const { on, off } = dropLights(song)
  const beat = song.pulse ?? song.beat
  const step = (type: string, values: string, dur: number) =>
    `<animateTransform attributeName="transform" type="${type}" values="${values}" dur="${lap(dur)}" begin="${on}" end="${off}" calcMode="discrete" repeatCount="indefinite"/>`
  const dancer = (x: number) =>
    `<g transform="translate(${x} 115)"><g>${step('translate', '0 0;0 -3', beat)}<g>${step('scale', '1 1;-1 1', 2 * beat)}<use href="#romaPainted"/></g></g></g>`
  return `<rect x="12" y="78" width="116" height="40" fill="#1c0c0b" stroke="${OCHRE}" stroke-width="1.4"/><g opacity="0.9">${dancer(39)}${dancer(101)}<path d="M63 99H77L73 104H71L75 115H72L70 107L68 115H65L69 104H67Z" fill="${OCHRE}"/><path d="M70 98C65 94 68 90 70 85C72 90 75 94 70 98Z" fill="#ff8a3c"/></g>`
}

function room(song: Song, wall: (r: () => number) => string) {
  const at = chaosAt(song)
  // The scenery's wall draws first, as in the club.
  const window = wall(random(17))
  const curves = SWAGS.map(swag => `M${swag[0]} 16Q${(swag[0] + swag[1]) / 2} ${n1(slack(swag))} ${swag[1]} 16`).join('')
  // The heart in the picture, by rows: where each run starts, its row, its length.
  const heart = [[1, 0, 2], [4, 0, 2], [0, 1, 7], [0, 2, 7], [1, 3, 5], [2, 4, 3], [3, 5, 1]]
    .map(([x = 0, y = 0, long = 0]): [number, number, number, number] => [x * 5 - 17, y * 5 + 8, long * 5, 5])
  const painted = extra({ x: 0, feet: 0, u: 4, front: '<use href="#romaToga"/>', arms: blocks(ORANGE, [-1.6, -1.4, 1.3, 4.6], [-1.6, 2, 1.6, 1.2], [8, 2.4, 2, 1.3]) })
  return (
    `<defs>${PILASTER}${lamp(at)}${TOGA}${HAT}${flakes()}<g id="romaPainted">${painted}</g></defs>${view(song)}` +
    `<path d="M0 0H${WIDTH}V156H0Z${holes()}" fill="url(#romaWall)" fill-rule="evenodd"/>` +
    `<rect x="488" y="36" width="114" height="74" fill="#000" fill-opacity="0.14" stroke="${OCHRE}" stroke-width="1.2" stroke-opacity="0.55"/>` +
    `<rect y="120" width="${WIDTH}" height="36" fill="#160b0a" opacity="0.85"/><rect y="119" width="${WIDTH}" height="1.2" fill="${OCHRE}" opacity="0.6"/>` +
    blocks('#d8d0c2', ...OPENINGS.map(([a, b]): [number, number, number, number] => [a, SILL, b - a, 4])) +
    `<rect y="2" width="${WIDTH}" height="10" fill="url(#romaTeeth)" opacity="0.8"/><rect y="13" width="${WIDTH}" height="1.5" fill="${OCHRE}" opacity="0.6"/>` +
    fresco(song) +
    `<rect y="150" width="${WIDTH}" height="${HEIGHT - 150}" fill="url(#romaFloor)"/><rect y="150" width="${WIDTH}" height="2" fill="#8a6a4a"/>` +
    `<g>${quake(at, 'translate', '0 0;2.6 0;0 0;-2.6 0;0 0')}<rect x="-8" y="153" width="${WIDTH + 16}" height="8" fill="url(#romaMosaic)" opacity="0.5"/>${PILASTERS.map(x => `<use href="#romaPilaster" x="${x}"/>`).join('')}</g>` +
    `\n<g transform="translate(${WIDTH - 720} 0)">${window}</g>\n` +
    `<path d="${curves}" fill="none" stroke="#4f7a34" stroke-width="3.4"/><path d="${curves}" fill="none" stroke="#86b05a" stroke-width="1.2" stroke-dasharray="3 4"/>` +
    blocks(RED, ...SWAGS.flat().map((x): [number, number, number, number] => [x - 1.5, 14, 3, 5])) +
    `<use href="#romaLantern" x="${LAMPS[0]}" y="14"/><use href="#romaLantern" transform="translate(${LAMPS[1]} 14) scale(-1 1)"/>` +
    // The picture hangs, in the eruption, from the corner that stays up: it never climbs over the sign.
    `<text id="romaSign" x="16" y="24.5" font-family="Menlo, 'SF Mono', monospace" font-weight="700" font-size="11" letter-spacing="1.5" fill="#ffe2b0" filter="url(#neon)">M2V-MDO</text>` +
    `<g transform="translate(69 26)"><g>${quake(at, 'rotate', '0;12 -25 0;-11 26 0;9 -25 0;-8 26 0;8 -25 0;8 -25 0;8 -25 0;4 -25 0;0', 8)}<rect x="-25" width="51" height="46" fill="#2a100e" stroke="${OCHRE}" stroke-width="3"/>${blocks('#e0452f', ...heart)}</g></g>`
  )
}

// A legionary's helmet, in a Claude's own cells: a bronze cap over the brow,
// a guard at each cheek, and across it a centurion's crest, a red fan higher
// in the middle, lighter at its tips.
const CROWN =
  blocks(BRONZE, [-0.3, -0.7, 8.6, 0.9], [-0.3, 0.2, 0.8, 1.6], [7.5, 0.2, 0.8, 1.6]) +
  blocks(RED, [0.4, -1.7, 7.2, 1], [1.4, -2.3, 5.2, 0.6]) +
  blocks('#ff6a55', [0.4, -2, 1, 0.3], [6.6, -2, 1, 0.3], [1.4, -2.6, 5.2, 0.3])

// ---------- the eruption ----------

// Its pieces show only while it lasts.
const during = (at: At, content: string) => `<g visibility="hidden"><set attributeName="visibility" to="visible" begin="${at(0)}" dur="10s"/>${content}</g>`

// Where the lapilli that fly into the room come down: on the floor, between
// one player and the next, and clear of the red button.
const LANDINGS = [34, 108, 204, 344, 806, 988, 1050]

// The cloud opens like the umbrella pine the ancients saw in it.
const PINE =
  'M-11 6C-7 -4 -8 -8 -14 -12a13 10 0 0 1 -26 0a13 10 0 0 1 -26 -3a13 10 0 0 1 -26 -4a13 12 0 0 1 -22 -10a20 18 0 0 1 22 -24a26 22 0 0 1 44 -10a34 24 0 0 1 56 -2' +
  'a32 24 0 0 1 54 4a24 20 0 0 1 40 12a16 16 0 0 1 12 20a13 12 0 0 1 -22 10a13 10 0 0 1 -26 4a13 10 0 0 1 -26 3a13 10 0 0 1 -26 0C8 -8 7 -4 11 6Z'

// Lava over the top of the mountain, from ridge to ridge, dripping at its edge.
const LAVA =
  'M-11 0L-5 2L4 1L11 -1Q20 11 34 22v9a4 4 0 0 1 -8 0v-5a3 3 0 0 0 -6 0v15a4.5 4.5 0 0 1 -9 0v-16a3 3 0 0 0 -6 0v7a4 4 0 0 1 -8 0' +
  'v-8a3 3 0 0 0 -6 0v18a4.5 4.5 0 0 1 -9 0v-20a3 3 0 0 0 -6 0v5a4 4 0 0 1 -8 0V16Q-20 8 -11 0Z'

// Behind the band Vesuvius goes off: lava jets from the crater and runs down
// the slopes under a cloud, and lapilli fly in slow arcs out of the view, over
// the wall, to the floor. Whoever runs away in front of the band passes here
// where the singer stands, so that nobody covers him.
function eruption(at: At) {
  const [x, y] = CRATER
  const far = LANDINGS.map(to => `M${x} ${y}Q${Math.round(x + (to - x) * 0.58)} ${Math.round(-46 - Math.abs(to - x) * 0.13)} ${to} 158`)
  const near = [-64, -36, 34, 62].map(dx => `M${x} ${y}Q${Math.round(x + dx * 0.6)} ${-70 + Math.abs(dx) * 0.5} ${x + dx} ${Math.round(70 + Math.abs(dx) * 0.4)}`)
  const once = (attribute: string, values: string, keyTimes: string, begin: number, dur: number) =>
    `<animate attributeName="${attribute}" values="${values}" keyTimes="${keyTimes}" begin="${at(begin)}" dur="${dur}s"/>`
  const swell = (values: string, keyTimes: string, begin: number, dur: number) =>
    `<animateTransform attributeName="transform" type="scale" values="${values}" keyTimes="${keyTimes}" begin="${at(begin)}" dur="${dur}s"/>`
  // Lapilli are the dots of a dashed line that flows from the crater on, the
  // small ones along every arc.
  const lapilli = (arcs: string[], width: number, gap: number, color: string) =>
    `<g stroke="${color}" stroke-width="${width}" stroke-dasharray="0 ${gap}">${arcs.map(id => `<use href="#${id}"/>`).join('')}` +
    `<animate attributeName="stroke-dashoffset" from="0" to="${-gap}" begin="${at(0.6)}" dur="${sec(gap / 95)}" repeatDur="7s"/></g>`
  // Grit jumping on the floor, which trembles.
  const r = random(43)
  let grit = ''
  for (let i = 0; i < 12; i++) grit += `M${Math.round(i * 90 + r() * 75)} ${Math.round(166 + r() * 50)}h5v3h-5z`
  return during(
    at,
    `<defs><clipPath id="romaBurst"><circle cx="${x}" cy="${y}" r="0">${once('r', '0;720;720', '0;0.3;1', 0.6, 7)}</circle></clipPath>` +
      `<clipPath id="romaGap"><rect x="462" y="120" width="156" height="104"/></clipPath><path id="romaPine" d="${PINE}"/>` +
      `<g id="romaPool"><ellipse cy="159" rx="18" ry="4" fill="#ff5a1f"/><ellipse cy="159" rx="10" ry="2" fill="#ffd166"/></g>` +
      `<path id="romaArcsA" d="${far.filter((_, i) => i % 2 === 0).join('')}"/><path id="romaArcsB" d="${[...far.filter((_, i) => i % 2 === 1), ...near].join('')}"/></defs>` +
      `<circle cx="${x}" cy="${y + 4}" r="170" fill="url(#romaBlaze)" opacity="0">${once('opacity', '0;1;0.8;1;0', '0;0.14;0.4;0.65;1', 0.2, 8.6)}</circle>` +
      `<g transform="translate(${x} ${y})">` +
      `<g transform="scale(0)">${swell('0;0.5;1;1.1;1.2', '0;0.08;0.24;0.7;1', 0.4, 9.4)}` +
      `${once('opacity', '1;1;0', '0;0.68;1', 0.4, 9.4)}<use href="#romaPine" y="4" fill="#d0552c"/><use href="#romaPine" fill="#54434a"/></g>` +
      `<g transform="scale(0)" fill="#ff6a1f">${swell('0;0.5;1.25;1.25', '0;0.1;0.5;1', 0.7, 9.2)}` +
      `${once('opacity', '1;1;0', '0;0.68;1', 0.7, 9.2)}<path id="romaLava" d="${LAVA}"/><use href="#romaLava" fill="#ffd166" transform="scale(0.55 0.75)"/></g>` +
      `<g transform="scale(0)">${swell('0;1.1;1;1;0', '0;0.05;0.1;0.88;1', 0.5, 7.4)}` +
      `<animateTransform attributeName="transform" type="scale" additive="sum" values="1 0.9;1.2 1.08;0.9 1;1.1 0.86;1 0.9" begin="${at(0.5)}" dur="0.7s" repeatDur="7.4s"/>` +
      `<use href="#romaJet" transform="rotate(-34) scale(0.7)"/><use href="#romaJet" transform="rotate(34) scale(0.7)"/>` +
      `<g id="romaJet"><path d="M-10 3C-9 -16 -17 -26 -6 -52C-2 -38 1 -44 4 -58C10 -40 16 -20 10 3Z" fill="#ff6a1f"/><path d="M-5 3C-5 -10 -8 -18 -1 -36C4 -26 9 -14 5 3Z" fill="#ffd166"/></g></g></g>` +
      `<path d="${grit}" fill="#a8927c" opacity="0">${once('opacity', '0;0.8;0.8;0', '0;0.1;0.8;1', 0.2, 7.5)}` +
      `<animateTransform attributeName="transform" type="translate" values="0 0;1 -6;0 0;-1 -4;0 0" begin="${at(0.2)}" dur="0.5s" repeatDur="7.5s"/></path>` +
      `<g opacity="0">${once('opacity', '0;1;1;0', '0;0.15;0.7;1', 2.4, 7)}${LANDINGS.map(to => `<use href="#romaPool" x="${to}"/>`).join('')}</g>` +
      `<g clip-path="url(#romaBurst)" fill="none" stroke-linecap="round">${once('opacity', '1;1;0', '0;0.8;1', 0.6, 7)}` +
      `${lapilli(['romaArcsA'], 10, 62, '#ff6a1f')}${lapilli(['romaArcsB'], 7, 41, '#ff8a2a')}${lapilli(['romaArcsA', 'romaArcsB'], 4, 46, '#ffd166')}</g>` +
      `<g clip-path="url(#romaGap)"><use href="#romaRush"/></g>`,
  )
}

// In front of the band, but for the gap where the singer stands: Claudes in
// togas run for it one way and the other, screaming, their amphorae on their
// heads; a legionary Claude crosses on his chariot. Then the ash comes down
// like snow, and the astrologer looks out of the big amphora with a smile, all
// well, and puts his number right.
function stampede(at: At) {
  const runner = extra({
    x: 0, feet: 0, u: 4.6, walk: { step: 0.11, begin: at(0.8), end: at(7.4) },
    front:
      `<use href="#romaToga"/>${blocks('#1a0f14', [3.1, 1.9, 1.8, 1.3])}<path d="M2.6 -7H5.4V-6.2H4.9V-5.3C7.6 -4.8 7.6 -3 6.4 -1.9C5.8 -1.3 5.2 -1.1 5 -0.7H3C2.8 -1.1 2.2 -1.3 1.6 -1.9C0.4 -3 0.4 -4.8 3.1 -5.3V-6.2H2.6Z"/>` +
      `<path d="M0.9 -3.6H7.1M3 -6C1.2 -6.2 0.6 -5.2 1.4 -4.4M5 -6C6.8 -6.2 7.4 -5.2 6.6 -4.4" fill="none" stroke="#2a1812" stroke-width="0.6"/>`,
    arms: blocks(ORANGE, [-1.9, 2, 2, 1.3], [-1.9, -2.6, 1.2, 5], [8, 2, 1.9, 1.3], [8.7, -2.6, 1.2, 5], [-1.9, -2.6, 2.8, 1], [7.1, -2.6, 2.8, 1]),
  })
  const run = (fill: string, begin: number, dur: number, from = -60, to = 1140) =>
    `<use href="#romaRunner" fill="${fill}" transform="translate(-60 0)"><animateTransform attributeName="transform" type="translate" values="${from} 220;${to} 220" begin="${at(begin)}" dur="${dur}s"/></use>`
  const trot = (values: string, content: string) =>
    `<g><animateTransform attributeName="transform" type="translate" values="${values}" calcMode="discrete" begin="${at(4.2)}" dur="0.2s" repeatDur="4s"/>${content}</g>`
  const horse =
    trot('0.9 0;-0.9 -0.7', blocks('#f2ece0', [11.4, -3, 1.1, 3], [17.4, -3, 1.1, 3])) +
    trot('-0.9 -0.7;0.9 0', blocks('#d8cfbf', [13, -3, 1.1, 3], [16, -3, 1.1, 3])) +
    `<path d="M11 -6.4H16.8L18.4 -10L18.8 -11.3H19.6V-10.4H23V-8.2H20.2L19 -2.8H11Z" fill="#f2ece0"/>` +
    `<path d="M16.4 -6.2L18 -10.6H18.9L17.8 -5.8ZM11 -6.2L8.8 -5.6L8.4 -2.6L9.8 -3.4L11 -4.6Z" fill="#8a5a34"/>` +
    blocks('#000', [20.8, -9.9, 0.6, 0.6]) + blocks(RED, [18.9, -12.6, 2.2, 1.4], [13.4, -6.6, 1, 3.9])
  const chariot =
    `<path d="M-1.4 -8.6L-5 -7.6L-4.6 -3.4L-0.8 -2.6Z" fill="${RED}"/>` +
    `<g transform="translate(-0.4 -9.8)">${blocks(ORANGE, [0, 0, 8, 7], [8, 1.6, 1.8, 1.4])}${blocks('#000', [2, 1, 1, 1], [6.4, 1, 1, 1])}${CROWN}</g>` +
    `<path d="M9 -7.4L22.6 -8.6M8.6 -2.6H12" stroke="#3a2414" stroke-width="0.4"/><path d="M-1.6 -1.4V-3.6Q3 -3.4 5.4 -6.2H9.4Q9.8 -3 8.4 -1.4Z" fill="#a8322a" stroke="${OCHRE}" stroke-width="0.5"/>` +
    `<g transform="translate(3 -2.2)"><g><animateTransform attributeName="transform" type="rotate" from="0" to="360" begin="${at(4.2)}" dur="0.7s" repeatDur="4s"/>` +
    `<path d="M-2 0A2 2 0 1 1 2 0A2 2 0 1 1 -2 0H2M0 -2V2" fill="none" stroke="${OCHRE}" stroke-width="0.6"/></g></g>`
  const ash = (from: number, to: number) =>
    `<rect width="1100" height="270" y="-270" fill="url(#romaFlakes)"><animateTransform attributeName="transform" type="translate" values="0 ${from};-12 ${n1((from + to) / 2)};0 ${to}" begin="${at(5)}" dur="5s"/></rect>`
  // What comes out of the mouth of the amphora, and back into it: the tablet and,
  // before it, the astrologer's head, ash on his hat, looking about. He has the
  // amphora's rim under his chin, as it stays behind when the camera is close.
  const out = (begin: number, content: string) =>
    `<g transform="translate(783 172)"><g transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;0.7 1.15;1 1;1 1;0" keyTimes="0;0.1;0.15;0.88;1" begin="${at(begin)}" dur="${n1(9.9 - begin)}s"/>${content}</g></g>`
  const survivor =
    `${blocks('#8a4a2a', [-7, 0, 14, 5])}${blocks(ORANGE, [-14, -22, 28, 22])}<use href="#romaHat" transform="translate(-14 -22) scale(3.5)"/>${blocks('#e4ded8', [-18, -25, 36, 3], [-10, -30, 11, 3])}<g>${blocks('#000', [-10, -18, 4, 4], [6, -18, 4, 4], [-6, -11, 2, 2], [4, -11, 2, 2], [-4, -9, 8, 2])}` +
    `<animateTransform attributeName="transform" type="translate" values="0 0;-3 0;3 0;0 0" calcMode="discrete" begin="${at(7.1)}" dur="2.8s"/></g>`
  return during(
    at,
    `<defs><g id="romaRunner">${runner}</g><clipPath id="romaLanes"><path d="M0 120H473V224H0ZM607 120H1080V224H607Z"/></clipPath></defs>` +
      `<g clip-path="url(#romaLanes)"><g id="romaRush">${run('#b5653a', 0.8, 4.4)}${run('#e0a040', 1.5, 4.8, 1140, -60)}${run('#8f4a5a', 2.3, 5)}` +
      `<g transform="translate(-140 0)"><animateTransform attributeName="transform" type="translate" values="-140 222;1130 222" begin="${at(4.3)}" dur="3.3s"/><g transform="scale(4.4)">${trot('0 0;0 -0.5', chariot + horse)}</g></g></g></g>` +
      `<g opacity="0"><animate attributeName="opacity" values="1;1;0" keyTimes="0;0.76;1" begin="${at(5)}" dur="5s"/>${ash(0, 270)}${ash(-20, 190)}</g>` +
      out(7.6, `<path d="M0 0V-60" stroke="#8a4a2a" stroke-width="4"/><g transform="translate(0 -74)">${tablet('<text y="17">1</text>')}</g>`) + out(7.1, survivor),
  )
}

const chaos = (_: Song, at: At): Chaos => ({ sign: 'ERUZIONE!', back: eruption(at), front: stampede(at) })

export const ROMA: Ambience = {
  defs: DEFS,
  room,
  beams: ['romaBeamGold', 'romaBeamRed'],
  sign: { fill: '#fff0d8', stroke: '#d8452f' },
  crown: CROWN,
  instruments: 'romana',
  // The drummer's platform in the red of the walls, edged in ochre.
  riser: { fill: '#4a1c18', edge: OCHRE },
  chaos,
}
