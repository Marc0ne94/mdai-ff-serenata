import { chaosAt, climaxAt } from '../chaos'
import type { Ambience, At } from '../draw'
import { box, dropLights, extra, HEIGHT, n1, ORANGE, random, sec, WIDTH } from '../draw'
import type { Song } from '../song'

// The ancient ambience, for the Odissea album: a stone temple at night, with
// a meander frieze, Doric columns, torches that flare in the drops, and two
// statues that are not always still; golden light and a golden sign; the
// Claudes crowned with laurel, playing kithara, frame drum and aulos. Its chaos
// is Zeus on a cloud, striking the columns, and a wooden horse with a crew.

// The height of a drum of the columns.
const DRUM = 112 / 3

const DEFS = `<defs>
<linearGradient id="anticoWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17121d"/><stop offset="1" stop-color="#2c2131"/></linearGradient>
<linearGradient id="anticoFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d3242"/><stop offset="1" stop-color="#1c1621"/></linearGradient>
<linearGradient id="anticoColumn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6e6474"/><stop offset="0.5" stop-color="#9a8f9e"/><stop offset="1" stop-color="#5d5462"/></linearGradient>
<radialGradient id="anticoTorch"><stop offset="0" stop-color="#ffb35c" stop-opacity="0.55"/><stop offset="1" stop-color="#ffb35c" stop-opacity="0"/></radialGradient>
<linearGradient id="anticoBeamGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd27a" stop-opacity="0.5"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></linearGradient>
<linearGradient id="anticoBeamAmber" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a3c" stop-opacity="0.5"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></linearGradient>
<g id="anticoDrum"><rect x="-13" y="${n1(-DRUM)}" width="26" height="${n1(DRUM + 0.4)}" fill="url(#anticoColumn)"/><path d="${[1, 2, 3, 4].map(i => `M${n1(i * 5.2 - 13)} 0h0.8v${n1(-DRUM)}h-0.8z`).join('')}" fill="#4d4552" opacity="0.6"/></g>
<path id="anticoClaude" d="M0 0h8v6h-8zM0 6h1v2h-1zM2 6h1v2h-1zM5 6h1v2h-1zM7 6h1v2h-1z"/>
<path id="anticoEyes" d="M1 1h1v1h-1zM6 1h1v1h-1z"/>
<path id="anticoArms" d="M-5.8 -1.2h1.8v2.4h-1.8zM4 2h1.8v2h-1.8z"/>
<g id="anticoBolt"><path d="M 3 -16 L -9 3 L -2 3 L -6 18 L 10 -4 L 3 -4 L 9 -16 Z" fill="#ffd166" stroke="#fff6d8" stroke-width="1.5"/></g>
<pattern id="anticoKey" width="20" height="10" patternUnits="userSpaceOnUse"><path d="M 0 9 H 8 V 1 H 2 V 6 H 5 V 4 M 10 9 H 18 V 1 H 12 V 6 H 15 V 4" stroke="#b8893a" stroke-width="1.2" fill="none"/></pattern>
</defs>`

// Where the columns, the torches and the statues stand along the wall, clear of the window.
const COLUMNS = [150, 470, 620, 930]
const TORCHES = [330, 800]
const STATUES = [225, 870]

// A picture in cells of one, each row a string and each letter a colour: one
// path a colour, a run of the same letter one rectangle of it.
function pixels(rows: readonly string[], colors: Readonly<Record<string, string>>) {
  const paths: Record<string, string> = {}
  rows.forEach((row, y) => {
    for (const run of row.matchAll(/(.)\1*/g)) {
      const color = colors[run[1] ?? '']
      const w = run[0].length
      if (color) paths[color] = `${paths[color] ?? ''}M${run.index ?? 0} ${y}h${w}v1h-${w}z`
    }
  })
  return Object.entries(paths).map(([color, d]) => `<path fill="${color}" d="${d}"/>`).join('')
}

// Another Claude of the temple, a statue or a guest: the band's own body, its
// feet at `feet`, its middle at `x`, in cells of `u`; `over` is drawn over it.
export const claude = (x: number, feet: number, u: number, over: string, fill = ORANGE) =>
  `<g transform="translate(${n1(x - 4 * u)} ${n1(feet - 8 * u)}) scale(${u})" shape-rendering="crispEdges"><use href="#anticoClaude" fill="${fill}"/><use href="#anticoEyes"/>${over}</g>`

// Its arms, one up and one down, changing over every `dur` / 2: from `begin` to
// `end`, both begin lists.
export const cheer = (dur: number, begin: string, end: string, fill = ORANGE) =>
  `<g transform="translate(4 0)"><use href="#anticoArms" fill="${fill}"><animateTransform attributeName="transform" type="scale" values="1 1;-1 1" dur="${sec(dur)}" begin="${begin}" end="${end}" calcMode="discrete" repeatCount="indefinite"/></use></g>`

// What the chaos does and when, in seconds from its start: Zeus throws a bolt
// every two beats, on the beat when the chaos comes by itself, and each flies
// for one. The first to strike sets the columns wobbling, the last knocks one down.
function storm(song: Song) {
  const { beat } = song
  let t = beat - ((climaxAt(song) - song.finaleAt) % beat)
  while (t < 1.4) t += beat
  const throws = [0, 2, 4, 6].map(k => t + k * beat)
  return { throws, hit: t + beat, fall: t + 7 * beat }
}

// The columns: each its base, three drums one on the other and its capital, so
// that it can bend like jelly when Zeus strikes: every drum sways once a beat, a
// little behind the one below, less and less. The first falls flat along the
// floor, bounces, and stands up again.
function columns(song: Song) {
  const at = chaosAt(song)
  const { hit, fall } = storm(song)
  const dur = 9.5 - hit
  const n = Math.round((dur / song.beat) * 6)
  const sway = (lag: number) => {
    const values: number[] = []
    for (let i = 0; i <= n; i++) values.push(Math.round(130 * Math.min(1, (6 * i) / n) * (1 - i / n) * Math.sin(2 * Math.PI * (i / 6 - lag))) / 10)
    return `<animateTransform attributeName="transform" type="skewX" values="${values.join(';')}" dur="${sec(dur)}" begin="${at(hit)}"/>`
  }
  const drum = (lag: number, above: string) => `<g>${sway(lag)}<use href="#anticoDrum"/><g transform="translate(0 ${n1(-DRUM)})">${above}</g></g>`
  const capital = `<path d="M -16 -8 L 16 -8 L 13 0 L -13 0 Z" fill="#7b7180"/><rect x="-19" y="-14" width="38" height="6" fill="#8a8090"/>`
  const pillar = `<g id="anticoPillar"><rect x="-17" y="-6" width="34" height="6" fill="#7b7180"/><g transform="translate(0 -6)">${drum(0, drum(0.17, drum(0.34, capital)))}</g></g>`
  const topple =
    `<animateTransform attributeName="transform" type="rotate" values="0 -19 0;-90 -19 0;-82 -19 0;-90 -19 0;-90 -19 0;5 -19 0;0 -19 0" keyTimes="0;0.2;0.27;0.34;0.6;0.88;1" ` +
    `calcMode="spline" keySplines="0.6 0 1 1;0 0 0.6 1;0.4 0 1 1;0 0 1 1;0.4 0 0.3 1;0.4 0 0.6 1" dur="${sec(9.9 - fall)}" begin="${at(fall)}"/>`
  return COLUMNS.map((x, i) => `<g transform="translate(${x} 150)">${i ? `<use href="#anticoPillar"/>` : `<g>${topple}${pillar}</g>`}</g>`).join('')
}

// A torch on the wall: a bracket, a bowl, a flame that flickers, its glow. In
// the drops the flame shoots up, and its glow with it.
function torch(x: number, r: () => number, song: Song) {
  const y = 62
  const { on, off } = dropLights(song)
  const flicker = (dur: number, values: string) =>
    `<animateTransform attributeName="transform" type="scale" values="${values}" dur="${n1(dur)}s" repeatCount="indefinite"/>`
  const flare = (from: string, to: string, begin: string) =>
    `<animateTransform attributeName="transform" type="scale" from="${from}" to="${to}" dur="0.8s" begin="${begin}" fill="freeze"/>`
  return (
    `<circle cx="${x}" cy="${y - 8}" r="38" fill="url(#anticoTorch)"><animate attributeName="opacity" values="0.8;1;0.7;0.9" dur="${n1(1.4 + r() * 0.6)}s" repeatCount="indefinite"/>` +
    `<animate attributeName="r" from="38" to="58" dur="0.8s" begin="${on}" fill="freeze"/><animate attributeName="r" from="58" to="38" dur="0.8s" begin="${off}" fill="freeze"/></circle>` +
    `<rect x="${x - 1.5}" y="${y + 4}" width="3" height="16" fill="#4a3424"/><path d="M ${x - 8} ${y} L ${x + 8} ${y} L ${x + 5} ${y + 6} L ${x - 5} ${y + 6} Z" fill="#8a5a2b"/>` +
    `<g transform="translate(${x} ${y})"><g>${flare('1 1', '1.7 2.1', on)}${flare('1.7 2.1', '1 1', off)}<g>${flicker(0.5 + r() * 0.3, '1 1;1.1 0.88;0.92 1.12;1 1')}` +
    `<path d="M 0 0 C -7 -4 -4 -12 0 -20 C 4 -12 7 -4 0 0 Z" fill="#ff7b39"/><path d="M 0 0 C -4 -3 -2 -8 0 -13 C 2 -8 4 -3 0 0 Z" fill="#ffd166"/></g></g></g>`
  )
}

// A Claude of stone in its niche, its eyes shut. Now and then it opens them and
// looks around, while nobody minds it; in the drops it dances.
const STONE = '#8f8597'
function statue(song: Song) {
  const { on, off } = dropLights(song)
  const lids =
    `<path d="M0.8 0.8h1.6v1h-1.6zM5.6 0.8h1.6v1h-1.6z" fill="${STONE}"><animate attributeName="opacity" values="1;0;1;1" keyTimes="0;0.7;0.86;1" dur="9s" calcMode="discrete" repeatCount="indefinite"/>` +
    `<set attributeName="opacity" to="0" begin="${on}" end="${off}"/></path>`
  const hop = `<animateTransform attributeName="transform" type="translate" values="0 0;0 -4" dur="${sec(song.beat)}" begin="${on}" end="${off}" calcMode="discrete" repeatCount="indefinite"/>`
  return (
    `<g id="anticoStatue"><path d="M -29 0 V -42 A 29 24 0 0 1 29 -42 V 0 Z" fill="#0d0912" stroke="#6e6474" stroke-width="2.5"/>` +
    `<path d="M-23 -7h46v7h-46z" fill="#6e6474"/><path d="M-25 -8h50v2h-50z" fill="#9a8f9e"/><g>${hop}` +
    `${claude(0, -8, 4.8, `<path d="M-0.2 -0.5h8.4v0.7h-8.4z" fill="#a89db0"/>${cheer(2 * song.beat, on, off, STONE)}${lids}`, STONE)}</g></g>`
  )
}

// A bat that crosses the hall under the frieze, in the intro and again at the close.
function bat(song: Song) {
  const begins = [1.2, song.outroAt + 1.5]
  const wing = (side: 1 | -1) => `<path d="M ${side * 3} 0 L ${side * 8} -8 L ${side * 15} -9 L ${side * 24} -3 L ${side * 18} -2 L ${side * 15} 3 L ${side * 10} 0 L ${side * 6} 5 Z"/>`
  return (
    `<g transform="translate(-60 -60)"><g><animateMotion path="M 0 130 Q 120 70 270 122 T 560 132 T 840 110 T 1200 90" dur="6s" begin="${begins.map(sec).join(';')}"/>` +
    `<g fill="#7d6f92"><g><animateTransform attributeName="transform" type="scale" values="1 1;1 0.2;1 -0.7;1 0.2" dur="0.5s" begin="${begins.map(sec).join(';')}" end="${begins.map(t => sec(t + 6)).join(';')}" calcMode="discrete" repeatCount="indefinite"/>${wing(1)}${wing(-1)}</g>` +
    `<path d="M -4 -4 L -4 -10 L -1 -6 L 1 -6 L 4 -10 L 4 -4 L 3 7 L -3 7 Z" fill="#94859f"/></g>${box(-2.8, -3.5, 1.8, 1.8, '#ffd166')}${box(1, -3.5, 1.8, 1.8, '#ffd166')}</g></g>`
  )
}

function room(song: Song, wall: (r: () => number) => string) {
  const r = random(7)
  const window = wall(r)
  let blocks = ''
  for (let row = 0; row < 6; row++) {
    const y = 24 + row * 21
    blocks += box(0, y, WIDTH, 0.8, '#000', ' opacity="0.25"')
    for (let x = row % 2 ? 30 : 0; x < WIDTH; x += 60) blocks += box(x, y, 0.8, 21, '#000', ' opacity="0.2"')
  }
  const pixelHeart = [
    [1, 0], [2, 0], [4, 0], [5, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1],
    [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3],
    [2, 4], [3, 4], [4, 4], [3, 5],
  ]
    .map(([x, y]) => box(52 + (x ?? 0) * 5, 34 + (y ?? 0) * 5, 5, 5, '#d8693a'))
    .join('')
  let tiles = ''
  for (let x = 0; x < WIDTH; x += 80) tiles += box(x, 150, 0.8, HEIGHT - 150, '#000', ' opacity="0.18"')
  return (
    `<rect width="${WIDTH}" height="150" fill="url(#anticoWall)"/>${blocks}` +
    `<rect y="2" width="${WIDTH}" height="10" fill="url(#anticoKey)" opacity="0.8"/><rect y="13" width="${WIDTH}" height="1.5" fill="#b8893a" opacity="0.6"/>` +
    STATUES.map((x, i) => `<g transform="translate(${x} 93)">${i ? `<use href="#anticoStatue"/>` : statue(song)}</g>`).join('') +
    columns(song) +
    `\n<g transform="translate(${WIDTH - 720} 0)">${window}</g>\n` +
    TORCHES.map(x => torch(x, r, song)).join('') +
    `<text x="16" y="24.5" font-family="Menlo, 'SF Mono', monospace" font-weight="700" font-size="11" letter-spacing="1.5" fill="#ffe2b0" filter="url(#neon)">M2V-MDO</text>` +
    `<rect x="44" y="26" width="51" height="46" fill="#2a2030" stroke="#b8893a" stroke-width="3"/>${pixelHeart}` +
    `<rect y="150" width="${WIDTH}" height="${HEIGHT - 150}" fill="url(#anticoFloor)"/>${tiles}<rect y="150" width="${WIDTH}" height="2" fill="#7b6a80"/>` +
    bat(song)
  )
}

// ---------- the chaos ----------

// Where Zeus stands in his cloud: over the bassist, clear of the sign.
const ZEUS_X = 285
// What the bolts strike, in order: the columns, under the sign, the one that falls last.
const TARGETS = [[470, 90], [930, 84], [620, 100], [150, 74]] as const

// Zeus, a Claude with a white beard, comes in on a cloud from the left, throws his
// bolts, small and slow, at the columns, the last with his other hand, and goes up again.
function zeus(song: Song, at: At) {
  const { beat } = song
  const { throws } = storm(song)
  const puffs = (list: readonly (readonly [number, number, number])[], fill: string) =>
    `<g fill="${fill}">${list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`
  const behind =
    puffs([[-84, 72, 20], [-52, 56, 26], [52, 58, 27], [86, 74, 19]], '#75809c') +
    puffs([[-34, 62, 24], [34, 64, 24], [-68, 76, 20], [70, 78, 18]], '#98a3bf')
  const before =
    `<rect x="-88" y="78" width="176" height="17" rx="8" fill="#98a3bf"/>` +
    puffs([[-62, 80, 15], [-32, 78, 17], [2, 80, 18], [36, 78, 17], [66, 81, 14]], '#c6cfe2') +
    puffs([[-38, 74, 10], [-2, 75, 11], [32, 73, 10]], '#e2e8f4')
  // An arm, on the right or on the left: up, a bolt in its hand, and down as it throws.
  const arm = (side: 1 | -1, list: readonly number[]) => {
    const begin = list.map(t => at(t - 0.72 * beat)).join(';')
    return (
      `<g transform="translate(4 0) scale(${side} 1)"><g><animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 -3;0 1;0 0" keyTimes="0;0.25;0.6;0.75;1" dur="${sec(1.2 * beat)}" begin="${begin}"/><path d="M4 2h3v2h-3z" fill="${ORANGE}"/>` +
      `<use href="#anticoBolt" transform="translate(7 2) scale(0.17)" opacity="0"><set attributeName="opacity" to="1" dur="${sec(0.72 * beat)}" begin="${begin}"/></use></g></g>`
    )
  }
  const body =
    arm(1, throws.slice(0, 3)) + arm(-1, throws.slice(3)) + box(0, 2, 8, 4, ORANGE) +
    // His face; his hair, his brows, his beard; the golden crown.
    box(0.2, 0.4, 7.6, 2.6, ORANGE) + `<path d="M1 1.2h1v1h-1zM6 1.2h1v1h-1z"/>` +
    `<path d="M -0.8 -0.8 H 8.8 V 3 H 7.8 V 0.6 H 0.2 V 3 H -0.8 Z M 0.6 0.5 H 2.6 V 1.2 H 0.6 Z M 5.4 0.5 H 7.4 V 1.2 H 5.4 Z M 0 3 H 8 V 6 H 7 V 7.2 H 5.6 V 8.4 H 2.4 V 7.2 H 1 V 6 H 0 Z" fill="#f4f1ea"/>` +
    box(3, 3.8, 2, 1, '#1a0f14') +
    `<path d="M 0.6 -0.8 V -2.6 L 2.2 -1.6 L 4 -3 L 5.8 -1.6 L 7.4 -2.6 V -0.8 Z" fill="#ffd166"/>`
  // A bolt waits out of sight, over the stage; from the raised hand it swoops down
  // and flies to its column, where it bursts. The last is the biggest.
  const bolts = TARGETS.map(([x, y], i) => {
    const t = throws[i] ?? 0
    const last = i === 3
    const hand = ZEUS_X + (last ? -54 : 54)
    return (
      `<g transform="translate(0 -99)"><animateTransform attributeName="transform" type="translate" values="${hand} 19;${hand} 64;${x} ${y}" keyTimes="0;0.2;1" dur="${sec(beat)}" begin="${at(t)}"/>` +
      `<use href="#anticoBolt" transform="scale(${last ? 1.7 : 1.2}) rotate(${Math.round((Math.atan2(y - 64, x - hand) * 180) / Math.PI - 90)})"/></g>` +
      `<g transform="translate(${x} ${y})"><use href="#sparkle" fill="#fff3b0" transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;${last ? 6 : 4.5};0" dur="0.7s" begin="${at(t + beat)}"/></use></g>`
    )
  }).join('')
  return (
    `<g transform="translate(${ZEUS_X} 0)"><g transform="translate(-460 0)">` +
    `<animateTransform attributeName="transform" type="translate" values="-460 0;0 0;0 5;0 0;0 5;0 0;0 -130" keyTimes="0;0.13;0.32;0.5;0.68;0.88;1" calcMode="spline" keySplines="0.2 0.7 0.3 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.6 0 0.9 0.6" dur="9.9s" begin="${at(0)}"/>` +
    `${behind}<g transform="translate(-28 26) scale(7)" shape-rendering="crispEdges">${body}</g>${before}</g></g>${bolts}`
  )
}

// The dust the column raises when it hits the floor.
function dust(song: Song, at: At) {
  const begin = at(storm(song).fall + 0.45)
  const puffs = [[-62, 0, 9], [-46, -7, 10], [-24, 0, 13], [-6, -8, 9], [14, 0, 14], [34, -6, 10], [54, 0, 11], [70, -3, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')
  return (
    `<g transform="translate(64 148)"><g fill="#a69aad" opacity="0"><animate attributeName="opacity" values="0.6;0.4;0" dur="1.1s" begin="${begin}"/>` +
    `<animateTransform attributeName="transform" type="scale" values="0.4 0.3;1.1 0.9;1.3 1.1" dur="1.1s" begin="${begin}"/>${puffs}</g></g>`
  )
}

// The wooden horse, facing right: planks, a red mane, a golden bridle, the hatch
// in its belly.
const HORSE = [
  '...........W.W......',
  '..........MWWW......',
  '.........MWWWWWWW...',
  '.........MWWKWWGWWW.',
  '........MWWWWWWGWWWW',
  '........MWWWWWWGWWDW',
  '.......MWWWWWWWGWWWW',
  '.......MWWWWWW..www.',
  'MM....MWWWWWW.......',
  'MMWWWWWWWWWWW.......',
  'M.wwwwwwwwwwww......',
  'M.WWDDDDDDWWWW......',
  'M.wwDDDDDDwwww......',
  '..WWDDDDDDWWWW......',
  '..wwDDDDDDwwww......',
  '..WWW......WWW......',
  '..www......www......',
  '..WWW......WWW......',
  'BBBBBBBBBBBBBBBB....',
]
const HORSE_COLORS: Record<string, string> = { W: '#c08a4a', w: '#a8743a', D: '#2a170c', M: '#b8323c', K: '#1a1410', G: '#ffd166', B: '#6b4320' }
// Where it stops to let its crew out.
const HALT = 130

function horse(song: Song, at: At) {
  const { beat, finaleAt } = song
  const first = beat - ((climaxAt(song) - finaleAt) % beat)
  const jumps = [0, 1, 2, 3].map(k => first + (Math.ceil((2.7 - first) / beat) + k) * beat)
  // It rolls in, stops, and leaves after its crew, faster and faster; the wheels
  // turn as far as it goes.
  const roll = (type: string, value: (x: number) => string | number) =>
    `<animateTransform attributeName="transform" type="${type}" values="${[-90, HALT, HALT, 400, 1180].map(value).join(';')}" keyTimes="0;0.18;0.55;0.73;1" calcMode="spline" keySplines="0.2 0.6 0.4 1;0 0 1 1;0.33 0 0.67 0.33;0 0 1 1" dur="8.85s" begin="${at(1)}"/>`
  const wheel = `<g id="anticoWheel"><g>${roll('rotate', x => Math.round(((x + 90) / 9) * 57.3))}<circle r="9" fill="#6b4320" stroke="#3a2412" stroke-width="2"/><path d="M -8 0 H 8 M 0 -8 V 8" stroke="#c08a4a" stroke-width="2.4"/></g></g>`
  const door =
    `<g transform="translate(4 15)"><g><animateTransform attributeName="transform" type="scale" values="1 1;1 -0.8;1 -0.8;1 1" keyTimes="0;0.08;0.92;1" dur="3.9s" begin="${at(2.4)}"/>` +
    `<path d="M0 0h6v-4h-6z" fill="#a8743a"/><path d="M0 -1h6M0 -3h6" stroke="#7a4f24" stroke-width="0.3"/></g></g>`
  // It ducks where it passes the singer, whose face stays clear.
  const duck = `<animateTransform attributeName="transform" type="scale" values="1 1;1.15 0.42;1.15 0.42;0.94 1.12;1 1" keyTimes="0;0.25;0.7;0.9;1" dur="1.2s" begin="${at(7.2)}"/>`
  const steed =
    `<g transform="translate(-100 222)">${roll('translate', x => `${x} 222`)}` +
    `<g transform="translate(0 -9)"><g>${duck}<g transform="translate(-44 -104.5) scale(5.5)" shape-rendering="crispEdges">${pixels(HORSE, HORSE_COLORS)}${door}</g></g></g>` +
    `<g transform="translate(-30 -9)">${wheel}</g><use href="#anticoWheel" transform="translate(28 -9)"/></g>`
  // The crew: Claudes in crested helmets, out of the hatch one a beat, each with a
  // leap over the horse's head that lands on the next, and off to the right; the
  // last is out as the chaos ends. Each waits out of sight, over the stage.
  const run = 9.95 - (jumps[3] ?? 5)
  const leap = [0, 1, 2, 3, 4].map(i => `${HALT - 5 + i * 29} ${Math.round(186 + (32.3 * i - 120.2) * i)}`)
  const cross =
    `values="${leap.join(';')};1120 222" keyTimes="${leap.map((_, i) => ((i * beat) / 4 / run).toFixed(3)).join(';')};1" dur="${sec(run)}"`
  const crew = extra({
    x: 0, feet: 0, u: 3.6, walk: { step: 0.1, begin: at(2), end: at(9.95) },
    front: `<path d="M -0.5 0.8 V -0.8 H 8.5 V 0.8 Z M 0 0.8 V 3 H 0.8 V 0.8 Z M 7.2 0.8 V 3 H 8 V 0.8 Z" fill="#d4a24c"/><path d="M 1 -0.8 V -2.4 H 7 V -0.8 Z" fill="#e0384a"/>`,
  })
  return (
    `<defs><g id="anticoCrew">${crew}</g></defs>` +
    steed +
    jumps.map(t => `<use href="#anticoCrew" transform="translate(0 -60)"><animateTransform attributeName="transform" type="translate" ${cross} begin="${at(t)}"/></use>`).join('')
  )
}

// A laurel crown, in a Claude's own cells: leaves rising to the front on each
// side of a golden band.
const LEAF = ['#6f9a3f', '#8fbf55']
const CROWN =
  box(0, -0.25, 8, 0.25, '#c9a24a') +
  [[-0.2, -0.55], [0.9, -0.85], [2.0, -1.1]]
    .map(([x, y], i) => box(x ?? 0, y ?? 0, 1.2, 0.6, LEAF[i % 2] ?? '') + box(8 - (x ?? 0) - 1.2, y ?? 0, 1.2, 0.6, LEAF[i % 2] ?? ''))
    .join('')

export const ANTICO: Ambience = {
  defs: DEFS,
  room,
  beams: ['anticoBeamGold', 'anticoBeamAmber'],
  sign: { fill: '#ffeec2', stroke: '#d4a24c' },
  crown: CROWN,
  instruments: 'antica',
  chaos: (song, at) => ({ sign: 'PER ZEUS!', back: zeus(song, at) + dust(song, at), front: horse(song, at) }),
}
