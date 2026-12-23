import { chaosAt } from '../chaos'
import type { Ambience, At } from '../draw'
import { beatOf, box, dropLights, extra, GOLD, HEIGHT, lap, lineAt, n1, random, sec, shift, WIDTH, wordAt } from '../draw'
import type { Song } from '../song'
import { partsOf } from '../song'

// The data-center ambience, for the HANA album: a server room at night, racks
// along the walls with their lights blinking, cable trays above, a raised floor
// of tiles; blue and teal light, a teal sign; the Claudes in operator headsets,
// playing the band's own instruments. The racks light up one after the other when
// the words switch HANA on, and turn into an equalizer in the drops; in the first
// verse an operator goes by with a trolley; and when the night is over the racks
// in the middle roll apart: the wall is a morning sky, and the sun comes up
// between them, behind the singer.

const TEAL = '#2ee6c0'

// The lit fronts of a rack's servers, from one to another.
const fronts = (from: number, to: number) => Array.from({ length: to - from }, (_, k) => `M4 ${9.5 + 9 * (from + k)}H52`).join('')

const DEFS = `<defs>
<linearGradient id="datacenterWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1220"/><stop offset="1" stop-color="#16213a"/></linearGradient>
<linearGradient id="datacenterFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e2a40"/><stop offset="1" stop-color="#0e1524"/></linearGradient>
<linearGradient id="datacenterBeamTeal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2ee6c0" stop-opacity="0.45"/><stop offset="1" stop-color="#2ee6c0" stop-opacity="0"/></linearGradient>
<linearGradient id="datacenterBeamBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f8dff" stop-opacity="0.45"/><stop offset="1" stop-color="#4f8dff" stop-opacity="0"/></linearGradient>
<linearGradient id="datacenterSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b4796"/><stop offset="0.3" stop-color="#5c63b4"/><stop offset="0.65" stop-color="#dd8c9c"/><stop offset="1" stop-color="#ffc27a"/></linearGradient>
<linearGradient id="datacenterShine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb26b" stop-opacity="0.55"/><stop offset="1" stop-color="#ffb26b" stop-opacity="0"/></linearGradient>
<radialGradient id="datacenterSun"><stop offset="0.5" stop-color="#ffe9a8" stop-opacity="0.9"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
<linearGradient id="datacenterAlarm"><stop offset="0" stop-color="#ff4d4d" stop-opacity="0.75"/><stop offset="1" stop-color="#ff4d4d" stop-opacity="0"/></linearGradient>
<linearGradient id="datacenterCoolant" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fd9c6"/><stop offset="1" stop-color="#0f7f92"/></linearGradient>
<g id="datacenterFrame"><rect width="56" height="112" rx="2" fill="#111a2b" stroke="#2a3850" stroke-width="2"/><path d="M28 6V105" stroke="#1c2638" stroke-width="48" stroke-dasharray="7 2"/><path d="M16 8V105" stroke="#2c3a52" stroke-width="20" stroke-dasharray="1 8"/></g>
<g id="datacenterBars" stroke-width="7" stroke-dasharray="10.5 2"><path d="${fronts(0, 2)}" stroke="#ff6f91"/><path d="${fronts(2, 5)}" stroke="${GOLD}"/><path d="${fronts(5, 11)}" stroke="${TEAL}"/></g>
<path id="datacenterWave" d="M-140 0q35 -10 70 0${'t70 0'.repeat(19)}V100H-140Z"/>
<path id="datacenterFoam" d="M-50 8C-60 -2 -44 -10 -38 -5C-34 -16 -18 -14 -14 -7C-8 -18 10 -17 13 -8C20 -16 36 -13 36 -5C46 -9 58 0 50 8Z" fill="#effffb"/>
<g id="datacenterRing" fill="none" stroke-width="13"><path d="M-46 -2A46 13 0 0 0 46 -2" stroke="#fff" stroke-linecap="round"/><path d="M-46 -2A46 13 0 0 0 46 -2" stroke="#e5484d" stroke-dasharray="17 17"/></g>
<g id="datacenterBubble"><circle r="9" fill="#9ff5e4" fill-opacity="0.2" stroke="#d9fff4" stroke-width="1.6"/><path d="M-5 -2A6 6 0 0 1 -1 -5.5" stroke="#fff" stroke-width="2" fill="none"/></g>
</defs>`

// Rows of pixels, `u` wide each, one path for each color, a run of them at a time.
function pixels(rows: readonly string[], colors: Readonly<Record<string, string>>, u: number) {
  return Object.entries(colors)
    .map(([c, fill]) => {
      const runs = rows.flatMap((row, y) => [...row.matchAll(new RegExp(`${c}+`, 'g'))].map(m => `M${m.index * u} ${y * u}h${m[0].length * u}v${u}h-${m[0].length * u}z`))
      return `<path d="${runs.join('')}" fill="${fill}"/>`
    })
    .join('')
}

const HEART = ['.HH.HH.', 'HHHHHHH', 'HHHHHHH', '.HHHHH.', '..HHH..', '...H...']

// Where the racks stand along the wall, clear of the window and the heart, and
// how far each rolls aside for the sun.
const RACKS = [130, 330, 470, 610, 760]
const ASIDE = [0, 0, -74, 80, 0]


// When the night is over: at the line that sings of the dawn, or in the outro.
const dawnAt = (song: Song) => lineAt(song, 'alba') ?? song.outroAt

// When the words switch HANA on, or start its shift; undefined in a song that says neither.
const onAt = (song: Song) => wordAt(song, 'accesa') ?? wordAt(song, 'comincia')

// How a rack dances while the alarm lasts: a jump on every beat, to one side
// and to the other, leaning as it goes; `side` is the one it starts with.
function dance(song: Song, at: At, side: 1 | -1, content: string) {
  const dur = 2 * beatOf(song)
  const when = `begin="${at(0)}" dur="${sec(dur)}" repeatCount="${Math.floor(7.7 / dur)}"`
  return (
    `<g><animateTransform attributeName="transform" type="translate" values="0 0;${side * 9} -15;0 0;${-side * 9} -15;0 0" ${when}/>` +
    `<g><animateTransform attributeName="transform" type="rotate" values="0 28 112;${side * 8} 28 112;0 28 112;${-side * 8} 28 112;0 28 112" ${when}/>${content}</g></g>`
  )
}

// A rack: a dark cabinet of servers. Its lights blink in five groups, each at
// its own pace, so a wall of them costs little; in the drops its front is four
// bars that jump on the beat and sink again. Awake in the alarm it has a face,
// and a tick when all is well; its bars stand still then, or they would flicker
// as it jumps.
function rack(song: Song, id: string, side: 1 | -1, at: At, r: () => number) {
  const beat = beatOf(song)
  const { on, off } = dropLights(song)
  const groups = [TEAL, TEAL, TEAL, GOLD, '#4f8dff'].map(color => ({ color, lights: '' }))
  for (let k = 0; k < 33; k++) {
    const group = groups[r() < 0.7 ? Math.floor(r() * 3) : r() < 0.5 ? 3 : 4]
    if (group) group.lights += `M${37 + (k % 3) * 5} ${8 + 9 * Math.floor(k / 3)}h3v3h-3z`
  }
  const lights = groups
    .map(g => `<path d="${g.lights}" fill="${g.color}"><animate attributeName="opacity" values="1;0.2;1" dur="${n1(0.7 + r() * 1.6)}s" repeatCount="indefinite"/></path>`)
    .join('')
  // What covers each bar from above: little on the beat, much just before it.
  let covers = ''
  for (let i = 0; i < 4; i++) {
    const tops = Array.from({ length: 4 }, () => 9 * Math.floor(r() * 6))
    const low = (k: number) => Math.min(89, (tops[k % 4] ?? 0) + 36)
    covers +=
      `<rect x="${3.5 + i * 12.5}" y="6" width="12.5" height="98" fill="#111a2b" opacity="0.9">` +
      `<animate attributeName="height" values="${low(3)};${tops.map((top, k) => `${top};${low(k)}`).join(';')}" keyTimes="0;.05;.25;.3;.5;.55;.75;.8;1" dur="${lap(4 * beat)}" begin="${on}" end="${off}" repeatCount="indefinite"/></rect>`
  }
  const bars =
    `<g opacity="0"><animate attributeName="opacity" to="1" begin="${on}" dur="0.5s" fill="freeze"/><animate attributeName="opacity" to="0" begin="${off}" dur="0.6s" fill="freeze"/>` +
    `<use href="#datacenterBars"/>${covers}</g>`
  const shown = (from: number, dur: number, content: string) =>
    `<g visibility="hidden"><set attributeName="visibility" to="visible" begin="${at(from)}" dur="${sec(dur)}"/>${content}</g>`
  let chest = ''
  for (let i = 0; i < 4; i++) {
    const top = 54 + 9 * Math.floor(r() * 4)
    chest += box(4 + i * 12, top, 12, 104 - top, i % 2 ? '#2ad6b3' : TEAL)
  }
  const face =
    box(3, 5, 50, 100, '#0b1220') + chest + box(9, 13, 15, 17, '#fff') + box(32, 13, 15, 17, '#fff') +
    `<g>${shift('0 0;5 0', 2 * beat, 0, song.duration)}${box(11, 18, 8, 9, '#000')}${box(34, 18, 8, 9, '#000')}</g>` + box(20, 36, 16, 7, '#ff6f91')
  const tick = box(3, 5, 50, 100, '#0b2a1c') + `<path d="M12 57l12 14l21 -33" stroke="#4ade80" stroke-width="9" fill="none"/>`
  return `<g id="${id}">${dance(song, at, side, `<use href="#datacenterFrame"/>${lights}${bars}${shown(0, 7.8, face)}${shown(7.8, 2.1, tick)}`)}</g>`
}

// The words that switch HANA on: the light runs along the racks from the left,
// stays a moment and runs off. It is on the wall, so it is out while they dance.
function wave(song: Song, at: At) {
  const on = onAt(song)
  if (on === undefined) return ''
  return (
    `<clipPath id="datacenterWaveClip"><rect y="38" width="${WIDTH}" height="112" transform="translate(${-WIDTH})"><animateTransform attributeName="transform" type="translate" values="${-WIDTH};0;0;${WIDTH}" keyTimes="0;.35;.65;1" begin="${sec(on)}" dur="3s"/></rect></clipPath>` +
    `<g clip-path="url(#datacenterWaveClip)"><set attributeName="visibility" to="hidden" begin="${at(0)}" dur="9.9s"/><path d="${RACKS.map(x => `M${x + 3} 43h50v100h-50z`).join('')}" fill="#111a2b"/>` +
    `${RACKS.map(x => `<use href="#datacenterBars" x="${x}" y="38"/>`).join('')}</g>`
  )
}

// The morning: a sky over the whole wall, the city against it, and the sun
// coming up with its rays turning slowly.
function morning(song: Song) {
  const from = sec(dawnAt(song))
  const rays = Array.from({ length: 12 }, (_, k) => {
    const end = (a: number) => `${Math.round(640 * Math.cos(a))} ${Math.round(640 * Math.sin(a))}`
    return `M0 0L${end((k * Math.PI) / 6 - 0.1)}L${end((k * Math.PI) / 6 + 0.1)}Z`
  }).join('')
  const cloud = (x: number, y: number, dx: number, size: number) =>
    `<g><animateTransform attributeName="transform" type="translate" values="0 0;${dx} 0" begin="${from}" dur="16s" fill="freeze"/><use href="#datacenterFoam" transform="translate(${x} ${y}) scale(${size})" opacity="0.75"/></g>`
  return (
    `<g opacity="0"><animate attributeName="opacity" to="1" begin="${from}" dur="4s" fill="freeze"/>` +
    `<rect width="${WIDTH}" height="150" fill="url(#datacenterSky)"/>` +
    `<g transform="translate(540 126)"><g><animateTransform attributeName="transform" type="rotate" values="0;90" begin="${from}" dur="30s" fill="freeze"/><path d="${rays}" fill="#fff3cf" opacity="0.24"/></g>` +
    `<g transform="translate(0 120)"><animateTransform attributeName="transform" type="translate" values="0 120;0 0" begin="${from}" dur="6s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".2 .7 .3 1"/><circle r="92" fill="url(#datacenterSun)"/><circle r="58" fill="#ffe7a3"/></g></g>` +
    cloud(250, 62, 34, 0.9) + cloud(890, 58, -40, 1) +
    `<path d="M0 150V118H34V104H62V122H96V92H122V126H190V108H214V84H240V116H276V98H306V128H392V112H420V150ZM688 150V120H716V102H742V126H822V96H846V110H880V88H906V122H948V104H974V128H1016V98H1044V116H1080V150Z" fill="#4a3f6b" opacity="0.8"/></g>`
  )
}

// An operator going by along the wall, behind the band, with a trolley of
// boxes, from the middle of the first verse. Its feet are where the wall meets
// the floor, so the riser hides them.
function operator(song: Song) {
  const [verse] = partsOf(song, 'verse')
  if (!verse) return ''
  const from = (verse.start + verse.end) / 2
  const wheel = (x: number) => `<circle cx="${x}" cy="-4" r="4" fill="#dfe7f5"/><circle cx="${x}" cy="-4" r="1.5" fill="#1c2638"/>`
  const boxes = box(28, -20, 38, 12, '#4f8dff') + box(31, -32, 30, 12, '#2ec4a0') + box(36, -42, 18, 10, GOLD) + box(43, -20, 6, 12, '#fff') + box(43, -32, 6, 12, '#fff')
  return (
    `<g transform="translate(-100 150)"><animateTransform attributeName="transform" type="translate" values="-100 150;1140 150" dur="11s" begin="${sec(from)}"/>` +
    box(17, -25, 7, 2.5, '#8a97ad') + box(22, -25, 2.5, 20, '#8a97ad') + box(22, -8, 48, 3.5, '#8a97ad') + wheel(29) + wheel(63) +
    `<g>${shift('0 0;0 -1.5', 0.5, from, from + 11)}${boxes}</g>` +
    extra({ x: 0, feet: 0, u: 4, walk: { step: 0.25, begin: sec(from), end: sec(from + 11) }, front: box(-0.4, -0.6, 8.8, 0.9, GOLD) + box(1, -1.7, 6, 1.2, GOLD) }) +
    `</g>`
  )
}

function room(song: Song, wall: (r: () => number) => string) {
  const r = random(7)
  const window = wall(r)
  const at = chaosAt(song)
  // The cables hanging from the tray down to each rack; they come off while it dances.
  const cables =
    `<g id="datacenterCables" stroke-width="1.4" fill="none" opacity="0.7"><set attributeName="visibility" to="hidden" begin="${at(0)}" dur="7.8s"/>` +
    [TEAL, '#4f8dff', GOLD].map((color, i) => `<path d="M${12 + i * 14} -16q4 8 0 16" stroke="${color}"/>`).join('') + `</g>`
  const racks = RACKS.map((x, i) => {
    const aside = ASIDE[i]
    return (
      `<g transform="translate(${x} 38)"><g>` +
      (aside ? `<animateTransform attributeName="transform" type="translate" values="0 0;${aside} 0" begin="${sec(dawnAt(song))}" dur="2.4s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".4 0 .2 1"/>` : '') +
      `<use href="#datacenterCables"/><use href="#datacenterRack${i % 2 ? 'B' : 'A'}"/></g></g>`
    )
  }).join('')
  return (
    `<defs>${rack(song, 'datacenterRackA', 1, at, r)}${rack(song, 'datacenterRackB', -1, at, r)}${cables}</defs>` +
    `<rect width="${WIDTH}" height="150" fill="url(#datacenterWall)"/>${morning(song)}` +
    `<rect y="14" width="${WIDTH}" height="8" fill="#1a2438"/><rect y="21" width="${WIDTH}" height="1.5" fill="#2a3850"/>` +
    racks + wave(song, at) +
    `\n<g transform="translate(${WIDTH - 720} 0)">${window}</g>\n` +
    `<text x="16" y="12" font-family="Menlo, 'SF Mono', monospace" font-weight="700" font-size="11" letter-spacing="1.5" fill="#bff7ea" filter="url(#neon)">M2V-MDO</text>` +
    `<rect x="44" y="26" width="51" height="46" fill="#111a2b" stroke="#2a3850" stroke-width="3"/><g transform="translate(52 34)">${pixels(HEART, { H: '#d81b4f' }, 5)}</g>` +
    `<rect y="150" width="${WIDTH}" height="${HEIGHT - 150}" fill="url(#datacenterFloor)"/>` +
    // The raised floor: tiles, some of them perforated.
    `<g stroke="#4f8dff" opacity="0.18"><path d="M0 187H${WIDTH}" stroke-width="74" stroke-dasharray=".8 59.2"/><path d="M0 186.4H${WIDTH}" stroke-width=".8"/></g>` +
    `<path d="M42 161.5H${WIDTH}M42 169.5H${WIDTH}M42 177.5H${WIDTH}" stroke="#000" stroke-width="3" stroke-dasharray="3 6 3 6 3 6 3 210" opacity="0.3"/><rect y="150" width="${WIDTH}" height="2" fill="${TEAL}" opacity="0.6"/>` +
    `<rect y="150" width="${WIDTH}" height="74" fill="url(#datacenterShine)" opacity="0"><animate attributeName="opacity" to="1" begin="${sec(dawnAt(song))}" dur="5s" fill="freeze"/></rect>` +
    operator(song)
  )
}

// ---------- the chaos: a rack catches fire, and the coolant floods the room ----------

const FLAMES = ['.....R.....', '..R..RR..R.', '..RR.ROR.R.', '.RROROORRR.', '.ROOROYORR.', '.ROYOYYOOR.', '..OYYYYYO..']
const DUCK = ['....YYY..', '....YKYOO', 'Y...YYYO.', 'YYYYYYY..', 'YYYWWYY..', '.YYYYY...']

function chaos(song: Song, at: At) {
  // Something shown for a while: it fades in, stays and fades out, once.
  const during = (from: number, dur: number, content: string, top = 1) =>
    `<g opacity="0"><animate attributeName="opacity" values="0;${top};${top};0" keyTimes="0;.1;.9;1" begin="${at(from)}" dur="${sec(dur)}"/>${content}</g>`
  // The alarm: a red wash that breathes, and two beacons on the cable tray
  // turning their light round the room, slow enough to flash nobody. The second
  // mirrors the first, each fading by itself: things far apart that fade in one
  // group cost the browser a layer each, and one more for all that is over them.
  const beacon = `<g transform="translate(192 24)"><g><animateTransform attributeName="transform" type="rotate" values="0;360" begin="${at(0)}" dur="1.8s" repeatCount="3"/><path d="M0 0L250 -62V62Z" fill="url(#datacenterAlarm)"/></g><path d="M-10 -2V4A10 9 0 0 0 10 4V-2Z" fill="#ff4d4d"/></g>`
  const alarm =
    `<rect width="${WIDTH}" height="150" fill="#e5232b" opacity="0"><animate attributeName="opacity" values="0;.3;.12;.3;.12;.3;0" begin="${at(0)}" dur="5s"/></rect>` +
    `<g id="datacenterBeacon">${during(0, 5, beacon)}</g><use href="#datacenterBeacon" transform="matrix(-1 0 0 1 ${WIDTH} 0)"/>`
  // The cables that came off, swinging from the tray, a spark at the end of each.
  const swing = (x: number, color: string, side: 1 | -1) =>
    `<g transform="translate(${x} 22) scale(${side} 1)"><g transform="scale(1 0)"><animateTransform attributeName="transform" type="scale" values="1 0;1 1.1;1 1;1 0" keyTimes="0;.05;.95;1" begin="${at(0.1)}" dur="7.8s"/>` +
    `<g><animateTransform attributeName="transform" type="rotate" values="0;30;-26;22;-18;14;-10;6;0" begin="${at(0.1)}" dur="7.8s"/>` +
    `<path d="M0 0C10 24 -10 46 2 72" stroke="${color}" stroke-width="3.5" fill="none"/>${box(-4, 72, 12, 10, '#c9d4e6')}${box(-2, 82, 2.5, 5, '#c9d4e6')}${box(4, 82, 2.5, 5, '#c9d4e6')}` +
    `<use href="#sparkle" x="2" y="92" fill="${GOLD}"/></g></g></g>`
  const cables = swing(215, TEAL, 1) + swing(312, GOLD, -1) + swing(590, '#4f8dff', 1) + swing(735, GOLD, -1) + swing(940, TEAL, 1)
  // The rack on fire, its flames dancing with it, until the foam lies on it.
  const fire = `<g transform="translate(760 38)">${dance(
    song, at, 1,
    during(0.3, 5, `<g transform="translate(28 -33)"><g><animateTransform attributeName="transform" type="scale" values="1 1;-1 1" dur="0.7s" calcMode="discrete" begin="${at(0)}" repeatCount="8"/><g transform="translate(-27.5 0)" shape-rendering="crispEdges">${pixels(FLAMES, { R: '#ff5a36', O: '#ff9f1c', Y: '#ffe066' }, 5)}</g></g></g>`) +
      `<g transform="translate(28 0)"><g transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;.8 1.5;.8 1.5;0" keyTimes="0;.35;.85;1" begin="${at(3.7)}" dur="5s"/><use href="#datacenterFoam"/></g></g>`,
  )}</g>`
  // The coolant: it rises over the floor, waves running along it, and drains away.
  const water = (y: number, fill: string, dx: number) =>
    `<g transform="translate(0 100)"><animateTransform attributeName="transform" type="translate" values="0 100;0 0;0 0;0 100" keyTimes="0;.2;.86;1" begin="${at(1)}" dur="7.8s"/>` +
    `<g><animateTransform attributeName="transform" type="translate" values="0 0;${dx} 0" begin="${at(1)}" dur="2.6s" repeatCount="3"/><use href="#datacenterWave" y="${y}" fill="${fill}"/><use href="#datacenterWave" y="${y + 5}" fill="#fff" opacity="0.18"/></g></g>`
  // Lifebuoys for those who stand on the floor.
  const ring = (x: number, y: number, size: number, from: number) =>
    `<g transform="translate(${x} ${y})"><g transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;${n1(size * 1.2)};${size};${size};0" keyTimes="0;.05;.08;.96;1" begin="${at(from)}" dur="6s"/>` +
    `<g><animateTransform attributeName="transform" type="rotate" values="-5;5;-5" begin="${at(from)}" dur="1.5s" repeatCount="4"/><use href="#datacenterRing"/></g></g></g>`
  // The big wave that brings it and a rubber duck on its crest, which stays behind
  // to float; both go by the singer below his face.
  const crest =
    `<g transform="translate(-270 226)"><animateTransform attributeName="transform" type="translate" values="-270 226;240 226;350 254;450 254;560 226;1130 226" keyTimes="0;.36;.44;.51;.59;1" begin="${at(0.7)}" dur="2.4s"/>` +
    `<path d="M0 0C60 0 90 -30 120 -60C140 -80 178 -82 192 -60C198 -48 190 -40 182 -44C176 -54 160 -50 160 -36C160 -16 184 0 220 0Z" fill="url(#datacenterCoolant)"/>` +
    `<path d="M62 -14C90 -26 105 -46 120 -60C140 -80 178 -82 192 -60" stroke="#effffb" stroke-width="8" stroke-linecap="round" fill="none"/></g>`
  const duck =
    `<g transform="translate(-160 170)"><animateTransform attributeName="transform" type="translate" values="-160 130;300 122;420 184;600 184;660 172;690 172;730 172;730 270" keyTimes="0;.1;.14;.19;.22;.5;.86;1" begin="${at(0.7)}" dur="8s"/>` +
    `<g><animateTransform attributeName="transform" type="rotate" values="-9 22 30;9 22 30;-9 22 30" begin="${at(0.7)}" dur="1.6s" repeatCount="5"/><g shape-rendering="crispEdges">${pixels(DUCK, { Y: '#ffd93d', O: '#ff8c42', K: '#1a1410', W: '#f2b705' }, 5)}</g></g></g>`
  let bubbles = ''
  ;[[70, 1.5], [170, 0.9], [330, 1.2], [455, 0.8], [625, 1.4], [800, 1], [925, 1.5], [1030, 0.9]].forEach(([x = 0, size = 1], i) => {
    bubbles += `<g transform="translate(${x} 250)"><animateTransform attributeName="transform" type="translate" values="${x} 240;${x + 14} 130;${x - 6} -20" begin="${at(1.8 + ((i * 3) % 8) * 0.3)}" dur="2.8s" repeatCount="2"/><use href="#datacenterBubble" transform="scale(${size})"/></g>`
  })
  // The fireman: he comes in on a dinghy as the water rises, puts the fire out
  // over the keyboardist's head, holds up the good news and, on dry land again,
  // trots off with the dinghy round his waist. He stops behind the red button,
  // where the camera has him whole even as it comes closest in a verse.
  const jet = (width: number, gap: number, dur: number) =>
    `<path d="M-43 -35C-66 -150 -138 -186 -188 -142" stroke="#fff" stroke-width="${width}" stroke-linecap="round" stroke-dasharray="0 ${gap}" fill="none"><animate attributeName="stroke-dashoffset" values="${gap};0" begin="${at(2.8)}" dur="${sec(dur)}" repeatCount="${Math.ceil(3.2 / dur)}"/></path>`
  const fireman =
    `<g transform="translate(1160 230)"><animateTransform attributeName="transform" type="translate" values="1160 230;976 178;976 178;1160 178" keyTimes="0;.12;.9;1" begin="${at(1.7)}" dur="8.2s"/>` +
    during(2.8, 3.2, jet(9, 7, 0.2) + jet(18, 34, 0.6), 0.95) +
    `<g><animateTransform attributeName="transform" type="rotate" values="-3;3;-3" begin="${at(1.7)}" dur="1.5s" repeatCount="4"/>` +
    extra({
      x: 4, feet: 0, u: 5, walk: { step: 0.1, begin: at(9), end: at(10) },
      front: box(-0.5, -0.5, 9, 1, '#e5484d') + box(1, -1.8, 6, 1.4, '#e5484d') + box(3.2, -1.6, 1.6, 1.6, GOLD) + box(-3.4, 1.4, 2.4, 4.6, '#e5484d') + box(-3.4, 2.6, 2.4, 1, '#fff') + box(-3, 0.5, 1.6, 0.9, '#1a1410') + box(-5.4, 0.7, 2.6, 0.8, '#1a1410'),
    }) +
    `<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -18;0 -18" keyTimes="0;.3;1" begin="${at(8.6)}" dur="1.4s"/><path d="M-54 -20Q-34 -9 -6 -9H46L38 9Q36 12 30 12H-28Q-42 8 -54 -20Z" fill="#4666e5"/><path d="M-42 -2H42" stroke="#fff" stroke-width="3"/></g></g>` +
    `<g transform="translate(-22 -50)"><g transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;1.15;1;1;0" keyTimes="0;.12;.2;.9;1" begin="${at(7.4)}" dur="2.4s"/>${box(-2, -8, 4, 22, '#8a97ad')}<rect x="-52" y="-36" width="104" height="30" rx="4" fill="#12381f" stroke="#4ade80" stroke-width="2.5"/>` +
    `<text y="-15" text-anchor="middle" font-family="Menlo, 'SF Mono', monospace" font-weight="700" font-size="18" fill="#b9ffd0">TUTTO OK</text></g></g></g>`
  return {
    sign: 'ALLARME!',
    back: alarm + cables + fire + water(152, '#1fa79a', 140),
    front: ring(280, 160, 0.82, 2.2) + ring(870, 164, 0.82, 2.4) + ring(540, 194, 1.05, 2) + fireman + duck + crest + water(206, 'url(#datacenterCoolant)', -140) + bubbles,
  }
}

// An operator's headset, in a Claude's own cells: the band over the head, an
// ear cup on each side, a little microphone on the left.
const HEADSET =
  box(0.6, -0.45, 6.8, 0.4, '#2b2f3a') +
  box(-0.5, 0.6, 0.7, 1.8, '#2b2f3a') + box(-0.35, 0.9, 0.4, 1.2, '#2ee6c0') +
  box(7.8, 0.6, 0.7, 1.8, '#2b2f3a') + box(7.95, 0.9, 0.4, 1.2, '#2ee6c0') +
  box(-0.3, 2.4, 0.25, 1.2, '#2b2f3a') + box(-0.3, 3.5, 1.4, 0.3, '#2b2f3a')

export const DATACENTER: Ambience = {
  defs: DEFS,
  room,
  beams: ['datacenterBeamTeal', 'datacenterBeamBlue'],
  sign: { fill: '#d9fff4', stroke: '#2ec4a0' },
  crown: HEADSET,
  instruments: 'band',
  // A steel riser, grey-blue, as the racks around it.
  riser: { fill: '#252e3e', edge: '#4a5a78' },
  chaos,
}
