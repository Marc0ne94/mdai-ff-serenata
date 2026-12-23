import type { Scenery } from '../draw'
import { dropLights, FONT, lineAt, n1, ORANGE, sec, wordAt } from '../draw'
import type { Song } from '../song'
import { partsOf } from '../song'

// The scenery of «SAP in ogni casa». On the wall a screen of tiles, the
// house's own apps: SPESA, BUCATO, MUTUO and PAGHETTA, dark until a line sings
// of them (the shopping, the washing machine's workflow, the mortgage, the
// pocket money), then lit for good. Beside the singer a house, «SAP» on its
// roof, lit in the drops while its windows light up on the beat; smoke from
// the chimney all along, and at the door a box of milk, delivered when the
// fridge runs its MRP. A house key for the singer's hand.
// Around the band the house comes alive, each thing at its line: first the
// companies that have SAP already, then the mess at home, blown out of the
// chimney; the fridge, that fires boxes of milk over the stage; the washing
// machine, its workflow waiting for the mother-in-law, whose stamp flies over
// the band to approve it; the dog that goes live on a rocket; the pocket money
// raining down. The household stays, and jumps with the band; in the last drop
// a street of houses rises behind it, one on every beat, SAP on each roof.

const DEFS = `<defs>
<clipPath id="casaWall"><path d="M0 0h1080v150H0z"/></clipPath>
<radialGradient id="casaGlow"><stop offset="0" stop-color="#4fa3ff" stop-opacity="0.5"/><stop offset="1" stop-color="#4fa3ff" stop-opacity="0"/></radialGradient>
</defs>`

const MONO = "Menlo, 'SF Mono', monospace"
const GOLD = '#ffd166'

// ---------- the house's apps on the wall ----------

const TILES = [
  { label: 'SPESA', word: 'spesa', x: 612, y: 36 },
  { label: 'BUCATO', word: 'workflow', x: 656, y: 36 },
  { label: 'MUTUO', word: 'mutuo', x: 612, y: 68 },
  { label: 'PAGHETTA', word: 'payroll', x: 656, y: 68 },
] as const

function tiles(song: Song) {
  const lit = (word: string, to: string) => {
    const at = lineAt(song, word)
    return at === undefined ? '' : `<set attributeName="fill" to="${to}" begin="${sec(at)}" fill="freeze"/>`
  }
  const keys = TILES.map(({ word, x, y }) => `<rect x="${x}" y="${y}" width="40" height="28" rx="2">${lit(word, '#1e6fd9')}</rect>`).join('')
  const labels = TILES.map(({ label, word, x, y }) => `<text x="${x + 20}" y="${y + 17}"${label.length > 6 ? ' font-size="5.5"' : ''}>${label}${lit(word, '#ffffff')}</text>`).join('')
  return (
    `<rect x="606" y="16" width="96" height="86" fill="#2a2d36"/><rect x="610" y="20" width="88" height="78" fill="#0e1626"/>` +
    `<g font-family="${MONO}" font-weight="700"><rect x="610" y="20" width="88" height="11" fill="#1e6fd9"/><text x="614" y="28.5" font-size="7" fill="#fff">HOME</text>` +
    `<g fill="#1b2b4a" stroke="#3a5a8a">${keys}</g><g text-anchor="middle" font-size="6.5" fill="#6f86a8">${labels}</g></g>`
  )
}

// ---------- the house ----------

function house(song: Song) {
  const lit = dropLights(song)
  const glow =
    `<circle cx="300" cy="420" r="160" fill="url(#casaGlow)" opacity="0">` +
    `<set attributeName="opacity" to="0.8" begin="${lit.on}" end="${lit.off}"/></circle>`
  // Smoke from the chimney all along: three puffs that rise, each to the next one's place.
  const puffs = [['383', '314', '0;0.4'], ['390', '287', '0.4;0.6;0.4'], ['398', '260', '0.4;0']]
  const smoke =
    `<animateTransform attributeName="transform" type="translate" values="0 0;7.5 -27" dur="1.5s" repeatCount="indefinite"/>` +
    puffs.map(([x, y, seen]) => `<circle cx="${x}" cy="${y}" r="9"><animate attributeName="opacity" values="${seen}" dur="1.5s" repeatCount="indefinite"/></circle>`).join('')
  // A window, lit on the beat in the drops.
  const window =
    `<g id="casaWindow"><rect x="205" y="425" width="55" height="45" fill="#1b2b4a">` +
    `<animate attributeName="fill" values="#4fa3ff;#1e6fd9" dur="${sec(song.beat)}" begin="${lit.on}" end="${lit.off}" calcMode="discrete" repeatCount="indefinite"/></rect>` +
    `<path fill="#7a4a30" d="M231 425h3v45h-3zM205 446h55v3h-55z"/>` +
    `<rect x="202" y="422" width="61" height="51" fill="none" stroke="#7a4a30" stroke-width="4"/></g><use href="#casaWindow" x="135"/>`
  // The box of milk at the door, when the fridge runs its MRP.
  const mrp = lineAt(song, 'mrp')
  const milk =
    mrp === undefined
      ? ''
      : `<g transform="translate(348 545)"><g transform="scale(0)">` +
        `<animateTransform attributeName="transform" type="scale" values="0;1.2;1" dur="0.5s" begin="${sec(mrp + 2 * song.beat)}" fill="freeze"/>` +
        `<rect y="-32" width="40" height="32" fill="#e8d3a8" stroke="#b89a6a" stroke-width="2"/>` +
        `<text x="20" y="-12" font-size="9" fill="#5a3a24">LATTE</text></g></g>`
  return (
    `${glow}<ellipse cx="300" cy="545" rx="170" ry="6" fill="#000" opacity="0.3"/>` +
    `<g fill="#d8d0e0">${smoke}</g><rect x="370" y="320" width="26" height="60" fill="#6a3328"/>` +
    `<rect x="180" y="400" width="240" height="145" fill="#c98b5a"/>` +
    `<polygon points="160,402 300,305 440,402" fill="#7a3b2e"/>` +
    `<g text-anchor="middle" font-family="${MONO}" font-weight="700"><text x="300" y="388" font-size="30" fill="#3a1e18">SAP<set attributeName="fill" to="${GOLD}" begin="${lit.on}" end="${lit.off}"/></text>` +
    `${window}` +
    `<rect x="278" y="470" width="44" height="75" fill="#5a3a24"/><circle cx="313" cy="510" r="3" fill="${GOLD}"/>${milk}</g>`
  )
}

// ---------- the house comes alive ----------

const path = (fill: string, d: string) => `<path fill="${fill}" d="${d}"/>`
const set = (attribute: string, to: string, begin: number, end?: number) =>
  `<set attributeName="${attribute}" to="${to}" begin="${sec(begin)}"${end === undefined ? '' : ` end="${sec(end)}"`}/>`
const move = (type: string, values: string, dur: number, begin: string, extra = ' fill="freeze"') =>
  `<animateTransform attributeName="transform" type="${type}" values="${values}" dur="${sec(dur)}" begin="${begin}"${extra}/>`
const loop = (end: string, step = '') => ` end="${end}"${step} repeatCount="indefinite"`
const fade = (begin: number) => `<animate attributeName="opacity" to="0" begin="${sec(begin)}" dur="0.4s" fill="freeze"/>`
// What comes in waits off the stage, AWAY to its left: a path brings it on, a
// hop from below to (x, y) or a flight that it follows with its nose.
const AWAY = 300
const away = (content: string) => `<g transform="translate(-${AWAY})">${content}</g>`
const along = (d: string, dur: number, begin: number, extra = ' fill="freeze"') => `<animateMotion path="${d}" dur="${sec(dur)}" begin="${sec(begin)}"${extra}/>`
const hop = (x: number, y: number, at: number) => along(`M${x + AWAY} ${y + 130}V${y - 12}v12`, 0.35, at)
const fly = (x: number, y: number, way: string, dur: number, begin: number) => along(`M${x + AWAY} ${y}${way}`, dur, begin, ' rotate="auto"')
// What is written on them.
const lettered = (content: string) => `<g text-anchor="middle" font-family="${FONT}" font-weight="800" font-size="15" fill="#fff">${content}</g>`

// The companies that have it already, on the horizon until the thought goes home.
function companies(song: Song) {
  const [tower, works, bank, home] = [lineAt(song, 'azienda'), wordAt(song, 'fabbrica'), wordAt(song, 'banca'), wordAt(song, 'casa mia')]
  if (tower === undefined || works === undefined || bank === undefined || home === undefined) return ''
  const sign = (y: number) => `${path('#1e6fd9', `M-24 ${y}h48v20h-48z`)}<text y="${y + 15}">SAP</text>`
  return (
    away(
      `${fade(home)}<g>${hop(176, 150, tower)}${path('#4a3a63', 'M-34-124h68V0h-68z')}<path d="M-26-84h52M-26-60h52M-26-36h52" stroke="#ffd38a" stroke-width="12" stroke-dasharray="12 8"/>${sign(-120)}</g>` +
        `<g>${hop(384, 150, works)}${path('#8a5a6e', 'M-50 0v-50l24-16v16l24-16v16l24-16V-90h9V-100h10V0z')}${sign(-44)}</g>` +
        `<g>${hop(836, 150, bank)}${path('#4a3a63', 'M-50-70H50V0H-50z')}${path('#a294b0', 'M-58-68L0-102 58-68zM-50-64h13v64h-13zM-23-64h13v64h-13zM10-64h13v64H10zM37-64h13v64H37zM-58-8H58v8H-58z')}${sign(-92)}</g>`,
    )
  )
}

// The mess at home, out of the chimney and over the stage: a sock, a plate, a pan, a shirt.
function mess(song: Song) {
  const at = wordAt(song, 'caos')
  if (at === undefined) return ''
  const thrown = [
    [path('#ff6f91', 'M-8-22H6V4l16 8v10H2L-8 12z'), 'q-160-190-330 130'],
    ['<circle r="18" fill="#f4f1ea"/><circle r="10" fill="#b9c4d4"/>', 'q120-220 330 110'],
    [`<circle r="15" fill="#59647f"/>${path('#59647f', 'M12-4h32v8H12z')}`, 'q-60-200-190 120'],
    [path('#7fd4ff', 'M-26-14L-8-22H8l18 8-6 13-7-3v26h-26V-4l-7 3z'), 'q220-210 500 90'],
  ] as const
  return thrown.map(([thing, way], i) => `<g>${thing}${fly(459, 127, way, 1.7, at - 0.3 + i * 0.2)}</g>`).join('')
}

// The fridge: it shakes, throws its door open at «MRP» and fires boxes of milk
// over the band; shut again, the shopping waits on it for the mother-in-law.
function fridge(song: Song) {
  const [at, open, shut, stamp] = [lineAt(song, 'frigo'), wordAt(song, 'mrp'), lineAt(song, 'approvazione'), wordAt(song, 'approva su')]
  if (at === undefined || open === undefined || shut === undefined || stamp === undefined) return ''
  return (
    `<g>${hop(80, 214, at)}<g>${move('rotate', '-3;3', 0.12, sec(at + 0.4), loop(sec(open), ' calcMode="discrete"'))}${path('#cfdae8', 'M-32-124l-34 14V8l34-8z')}${path('#e6ebf2', 'M-34-124h68V0h-68z')}${path('#fff3c4', 'M-28-118h56V-6h-56z')}` +
    `${path('#b9c4d4', 'M-28-86h56v3h-56zM-28-48h56v3h-56z')}${path('#ff6f91', 'M-22-104h12v18h-12z')}${path('#4fd8a0', 'M-2-110h10v24H-2z')}` +
    `<path fill="#b9c4d4" d="M34-124l27-7V11L34 0z" visibility="hidden">${set('visibility', 'visible', open, shut)}</path><g>${set('visibility', 'hidden', open, shut)}${path('#cfdae8', 'M-34-124h68V0h-68z')}${path('#8d9bb0', 'M-34-78h68v3h-68zM24-112h5v26h-5zM24-68h5v34h-5z')}</g>` +
    `<g font-size="11" visibility="hidden">${set('visibility', 'visible', shut)}<path fill="#e09a2a" d="M-31-60h62v22h-62z">${set('fill', '#1fa866', stamp)}</path><text y="-45">IN ATTESA${set('visibility', 'hidden', stamp)}</text><text y="-45" visibility="hidden">OK!${set('visibility', 'visible', stamp)}</text></g></g></g>`
  )
}

function milk(song: Song) {
  const open = wordAt(song, 'mrp')
  if (open === undefined) return ''
  const ways = ['q240-190 560 130', 'q110-150 260 130', 'q300-190 750 130', 'q170-170 400 130', 'q330-200 890 110']
  return (
    `<defs><g id="casaMilk">${path('#f4f7fb', 'M-15-16l6-9H9l6 9v36h-30z')}${path('#1e6fd9', 'M-15-8h30v15h-30z')}<text y="4" font-size="10">LATTE</text></g></defs>` +
    ways.map((way, i) => `<use href="#casaMilk">${fly(100, 110, way, 1.4, open + (i * song.beat) / 2)}</use>`).join('')
  )
}

// The washing machine, jumping at its line, the laundry going round in it.
function washer(song: Song) {
  const [at, end] = [lineAt(song, 'lavatrice'), wordAt(song, 'mutuo')]
  if (at === undefined || end === undefined) return ''
  return (
    `<g>${hop(172, 210, at)}<g>${move('translate', '0 0;-3 -16;0 0;3 -16', 2 * song.beat, sec(at + 0.4), loop(sec(end)))}${path('#e6ebf2', 'M-40-88h80V0h-80z')}${path('#b9c4d4', 'M-40-88h80v18h-80z')}${path('#1e6fd9', 'M-34-84h30v10h-30z')}` +
    `<g transform="translate(0 -35)"><circle r="27" fill="#8d9bb0"/><circle r="21" fill="#17335f"/><g>${move('rotate', '0;360', 1.1, sec(at), ' repeatCount="indefinite"')}` +
    `${path('#ff6f91', 'M-15-4q8-14 18-10l-4 12z')}${path(GOLD, 'M15 2q-4 14-16 13l3-11z')}${path('#7fd4ff', 'M-13 5l8-2 2 12q-8-2-10-10z')}</g></g></g></g>`
  )
}

// Its workflow, a step for each beat; the last one waits for the mother-in-law.
function workflow(song: Song) {
  const [flow, stamp, end] = [wordAt(song, 'workflow'), wordAt(song, 'approva su'), lineAt(song, 'cane')]
  if (flow === undefined || stamp === undefined || end === undefined) return ''
  const step = (k: number, text: string, done: number) =>
    `<g transform="translate(${156 + k * 106} 46)" visibility="hidden">${set('visibility', 'visible', flow + k * song.beat)}${k ? path('#cfe8ff', 'M-62-3h9v-6l10 9-10 9v-6h-9z') : ''}` +
    `<rect x="-43" y="-15" width="86" height="30" rx="8" fill="#e09a2a">${set('fill', '#1fa866', done)}</rect><text y="5">${text}</text></g>`
  return `<g>${fade(end)}${step(0, 'LAVA', flow + 2 * song.beat)}${step(1, 'STIRA', flow + 3 * song.beat)}${step(2, 'SUOCERA', stamp)}</g>`
}

// The mother-in-law, a Claude with a grey bun, glasses and an apron, before the
// drums: her stamp flies to the wall and back, and the house's apps are approved.
function suocera(song: Song) {
  const [at, stamp] = [lineAt(song, 'suocera'), wordAt(song, 'approva su')]
  if (at === undefined || stamp === undefined) return ''
  return (
    `<g>${hop(684, 222, at)}<g transform="scale(6.4)">${path(ORANGE, 'M-4-8h8v2h2v2h-2v4h-1v-2h-1v2h-1v-2h-2v2h-1v-2h-1v2h-1v-4h-2v-2h2z')}${path('#d5d3dc', 'M-1.5-11h3v1.6h3v3.6h-1V-8h-7v2.2h-1v-3.6h3z')}` +
    `<path stroke="#4a2b5e" stroke-width=".4" d="M-3-7.4h2.4v2H-3zM.6-7.4H3v2H.6zM-.6-6.6H.6"/>${path('#1a0f14', 'M-2.4-6.9h1v1h-1zM1.4-6.9h1v1h-1zM-1-4.7h2v.5h-2z')}${path('#fff3f6', 'M-2.6-3.7h5.2v2.9h-5.2z')}${path('#ff8fb0', 'M-1.6-2.5h3.2v1.1h-3.2z')}` +
    `<g>${along('M0 0Q20-27 43-21.5 26-8 0 0', 0.8, stamp - 0.4, '')}${path('#d9a066', 'M5-9.6h2.2v1.9h-.5v1.9h1.9v1.5h-5v-1.5h1.9v-1.9H5z')}${path('#ff2f62', 'M3.6-4.3h5v1h-5z')}</g></g></g>`
  )
}

function approved(song: Song) {
  const [stamp, end] = [wordAt(song, 'approva su'), wordAt(song, 'mutuo')]
  if (stamp === undefined || end === undefined) return ''
  return (
    `<g transform="translate(1000 60)rotate(-12)"><g transform="scale(0)">${move('scale', '1.45;1', 0.16, sec(stamp))}${move('scale', '1;0', 0.3, sec(end))}` +
    `<rect x="-62" y="-17" width="124" height="34" rx="5" fill="#0f2f22" stroke="#2fd08a" stroke-width="4"/><text y="7" font-size="19" fill="#7dffc0">APPROVATO</text></g></g>`
  )
}

// The dog: in at a trot, then the rocket on its back lights and it goes live, over the singer's head.
const DOG = `<defs><g id="casaDog">${path('#b98a5a', 'M-30-34h44v-16h24v12h8v10H24v6h-6V0h-7v-12h-30V0h-7v-20h-4v-6h-8v-14h4z')}${path('#7a5230', 'M14-54h8v18h-8zM-34-46h5v12h-5z')}${path('#000', 'M42-38h6v5h-6zM28-45h4v4h-4z')}</g></defs>`
function dog(song: Song) {
  const [at, live] = [lineAt(song, 'cane'), wordAt(song, 'go-live')]
  if (at === undefined || live === undefined) return ''
  return (
    `<g>${along(`M${AWAY - 200} 219q25-20 50 0t50 0 50 0 50 0 50 0 50 0 50 0`, live - at, at, '')}${along(`M${150 + AWAY} 219c150 0 190-89 350-89s280-40 720-200`, 1.6, live, ' rotate="auto"')}<use href="#casaDog"/>` +
    `<g transform="translate(-42 -41)"><g transform="scale(0)">${move('scale', '1;1.4 1.1;.9;1.25', 0.2, sec(live), loop(sec(live + 2)))}${path(GOLD, 'M0-11L-46 0 0 11z')}${path('#ff7b39', 'M0-6L-26 0 0 6z')}</g></g>` +
    `${path('#ece9f5', 'M-34-52h42q14 5 18 11-4 6-18 11h-42z')}${path('#ff4f5e', 'M-34-52l-10-9v41l10-10z')}${path('#efd9a7', 'M-26-84h4v34h-4z')}${path('#1fa866', 'M-116-84h90v27h-90l10-14z')}<text x="-66" y="-64" font-size="17">GO-LIVE</text></g>`
  )
}

// The pocket money, paid by the bucket: sheets of coins one over the other,
// none over the singer's face nor the wall's tile that says so.
const COINS = [[60, 80], [150, 10], [225, 150], [335, 50], [425, 190], [610, 20], [660, 160], [765, 70], [860, 200], [945, 30]] as const
function coins(song: Song) {
  const at = wordAt(song, 'payroll')
  if (at === undefined) return ''
  const sheet =
    `<g id="casaCoins"><g stroke="#b9770e" stroke-width="31"><path id="casaDots" stroke-linecap="round" d="${COINS.map(([x, y]) => `M${x} ${y}h0`).join('')}"/></g><use href="#casaDots" stroke="${GOLD}" stroke-width="25"/>` +
    `<text x="${COINS.map(([x]) => x).join(' ')}" y="${COINS.map(([, y]) => y + 6).join(' ')}" font-size="17" fill="#a86a10">${'€'.repeat(COINS.length)}</text></g>`
  const more = [[-14, -115], [-20, -230], [7, -345]].map(([x, y]) => `<use href="#casaCoins" x="${x}" y="${y}"/>`).join('')
  return `<g transform="translate(0 -900)">${move('translate', '0 -210;0 580', 2.25, sec(at), '')}${sheet}${more}</g>`
}

// The last drop's street: a house on every beat, SAP on its roof; they bounce with the band.
const STREET = [236, 322, 408, 494, 600, 786, 872] as const
function street(song: Song) {
  const from = partsOf(song, 'drop').at(-1)?.start
  if (from === undefined) return ''
  return (
    `<defs><g id="casaHome">${path('#4b3a6b', 'M-34-52h68V0h-68z')}${path('#1e6fd9', 'M-42-50L0-88 42-50z')}${path(GOLD, 'M-24-38h16v14h-16zM8-38h16v14H8z')}<text y="-55" font-size="17">SAP</text></g></defs>` +
    `<g transform="translate(-${AWAY} 150)"><g>${move('scale', '1 .92;1 1;1 .92', 2 * song.beat, sec(from), loop(sec(song.outroAt + 1)))}${STREET.map((x, k) => `<use href="#casaHome">${hop(x, 0, from + k * song.beat)}</use>`).join('')}</g></g>`
  )
}

// All that came jumps with the band in the first drop, then from the second one
// to the end, half of it on the beat and half between; with «tutta la casa» the
// dog is back, on top of the washing machine.
function household(song: Song) {
  const [first, second] = partsOf(song, 'drop')
  const all = lineAt(song, 'tutta la casa')
  if (!first || !second || all === undefined) return ''
  const jump = (values: string) => move('translate', values, song.beat, `${sec(first.start)};${sec(second.start)}`, loop(`${sec(first.end)};${sec(song.outroAt + 1)}`))
  return `<g>${jump('0 0;0 -10;0 0')}${fridge(song)}${suocera(song)}</g><g>${jump('0 -10;0 0;0 -10')}${washer(song)}<use href="#casaDog">${hop(166, 122, all)}</use></g>`
}

// ---------- the house key for the singer's hand ----------

const KEY = [
  '.........',
  '...GGG...',
  '..G...G..',
  '..G...G..',
  '...GGG...',
  '....G....',
  '....G....',
  '....GG...',
  '....G....',
  '....GG...',
  '....G....',
  '....G....',
  '.........',
  '.........',
  '.........',
]
const KEY_COLORS: Record<string, string> = { G: GOLD }

export const CASA: Scenery = {
  neon: ['SAP IN OGNI CASA', 'SAP AT HOME'],
  defs: DEFS,
  wall: tiles,
  prop: house,
  backdrop: song => lettered(`${DOG}<g clip-path="url(#casaWall)">${companies(song)}${street(song)}</g>` + away(household(song)) + workflow(song) + approved(song)),
  overlay: song => lettered(away(mess(song) + milk(song) + dog(song)) + coins(song)),
  gadget: { pixels: KEY, colors: KEY_COLORS },
}
