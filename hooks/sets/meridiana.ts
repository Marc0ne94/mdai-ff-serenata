import { day, holes, onSwag, sunway, through } from '../ambiences/roma'
import type { Scenery } from '../draw'
import { box, dropLights, GOLD, n1, ORANGE, random, sec, wordAt } from '../draw'
import type { Song } from '../song'
import { partsOf } from '../song'

// The scenery of Carpe diem. In the window the winter sea of the ode, the
// Tyrrhenian wearing itself out on the rocks: under a grey sky the waves roll
// in and break in spray every other beat; in the drops the sun comes out and
// gilds it all, and stays out at the close. Beside the singer a sundial of
// marble, a hollow half bowl with its hour lines: its shadow crosses the hours
// while the song lasts, and jumps ahead in the break, where the words say
// that time has fled while we were talking («DUM LOQUIMUR», carved under the
// bowl); it glows in the drops. And a cup of wine for the singer's hand.
// Over the whole stage goes the day to be picked: the light of the room from
// dawn to night, the sun's rays in the drops, grapes that ripen along the
// garlands; the band raises its cups on «filtra il vino», an hourglass with
// wings perches on the sundial in the break and flees on «fuggito», and petals
// come down on the last «Carpe diem!».

const DEFS = `<defs>
<clipPath id="meridianaWindow"><rect x="610" y="20" width="88" height="78"/></clipPath>
<linearGradient id="meridianaSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d6b80"/><stop offset="1" stop-color="#aab4bd"/></linearGradient>
<linearGradient id="meridianaSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#47657c"/><stop offset="1" stop-color="#1b3044"/></linearGradient>
<linearGradient id="meridianaGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf7a"/><stop offset="1" stop-color="#ff9a5c"/></linearGradient>
<radialGradient id="meridianaSun"><stop offset="0" stop-color="#fff4c8" stop-opacity="0.95"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
<radialGradient id="meridianaGlow"><stop offset="0" stop-color="#ffd27a" stop-opacity="0.8"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
<linearGradient id="meridianaMarble" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b3aa9c"/><stop offset="0.5" stop-color="#efe8da"/><stop offset="1" stop-color="#a39a8c"/></linearGradient>
<radialGradient id="meridianaRays" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="560"><stop offset="0.03" stop-color="#fff0b8" stop-opacity="0.38"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
<g id="meridianaGrapes" stroke-linecap="round"><path d="M0 2C-5 -2 -7 -5 -14 -3C-13 1 -16 4 -13 9C-9 7 -7 10 -4 11C-2 8 0 6 0 2ZM0 2C5 -2 7 -5 14 -3C13 1 16 4 13 9C9 7 7 10 4 11C2 8 0 6 0 2Z" fill="#6fa545"/>
<path d="M-7.5 11h.1M-2.5 10h.1M2.5 10h.1M7.5 11h.1M-5 15.5h.1M0 15h.1M5 15.5h.1M-2.5 20h.1M2.5 20h.1M0 24.5h.1" stroke="#7a2f86" stroke-width="6.4"/>
<path d="M-8.5 10h.1M-3.5 9h.1M1.5 9h.1M6.5 10h.1M-6 14.5h.1M-1 14h.1M4 14.5h.1M-3.5 19h.1M1.5 19h.1" stroke="#c98ad2" stroke-width="2"/></g>
<path id="meridianaPetal" d="M0 0C4 -8 14 -8 16 0C14 7 5 8 0 0Z" fill="#f0567a"/>
</defs>`

// An opacity that follows points in time, [seconds, value], from the start of
// the song to its end.
const fade = (points: [number, number][], song: Song) => through(song, 'opacity', points)

// What is lit in the drops: up as each starts, down to `rest` as it ends, and
// left up by the one that runs into the outro.
function inDrops(song: Song, up: number, rest: number) {
  const points: [number, number][] = [[0, 0]]
  let now = 0
  for (const [start, end] of dropLights(song).spans) {
    points.push([start, now], [start + 1.2, up])
    now = up
    if (end < song.outroAt - 0.01) {
      points.push([end, up], [end + 1.5, rest])
      now = rest
    }
  }
  return fade(points, song)
}

// ---------- the winter sea in the window ----------

const HORIZON = 60

function sea(song: Song) {
  const r = random(211)
  let clouds = ''
  for (let i = 0; i < 4; i++) {
    const x = 612 + r() * 70
    clouds +=
      `<ellipse cx="${n1(x)}" cy="${n1(26 + r() * 22)}" rx="${n1(14 + r() * 12)}" ry="${n1(3 + r() * 2)}" fill="#d5dbe0" opacity="0.7">` +
      `<animate attributeName="cx" values="${n1(x)};${n1(x + 10)};${n1(x)}" dur="${n1(14 + r() * 8)}s" repeatCount="indefinite"/></ellipse>`
  }
  // The sun of the drops: its gold over the sky and the sea, then its disc.
  const sun =
    `<g opacity="0">${inDrops(song, 1, 0.15)}` +
    `<rect x="610" y="20" width="88" height="78" fill="url(#meridianaGold)" opacity="0.42"/>` +
    `<circle cx="634" cy="38" r="16" fill="url(#meridianaSun)"/><circle cx="634" cy="38" r="6" fill="#fff1b8"/>` +
    `<rect x="624" y="${HORIZON + 3}" width="20" height="1" fill="#ffe7a8" opacity="0.8"/><rect x="628" y="${HORIZON + 8}" width="12" height="1" fill="#ffe7a8" opacity="0.6"/></g>`
  // Waves rolling in to the rocks, one after the other, a bar each.
  let waves = ''
  for (let i = 0; i < 3; i++) {
    const y = HORIZON + 8 + i * 9
    waves +=
      `<path d="M 0 0 q 3 -2.4 6 0 q 3 2.4 6 0 q 3 -2.4 6 0 q 3 2.4 6 0" fill="none" stroke="#e8eef2" stroke-width="${n1(0.9 + i * 0.3)}" opacity="0.75">` +
      `<animateTransform attributeName="transform" type="translate" values="${604 - i * 8} ${y};${648 + i * 4} ${y}" dur="${sec(song.bar)}" begin="${sec((i * song.bar) / 3)}" repeatCount="indefinite"/></path>`
  }
  // The rocks, pumice, on the right, and one out in the water.
  const rocks =
    `<path d="M 664 98 L 668 78 L 675 70 L 681 74 L 686 60 L 694 56 L 698 62 L 698 98 Z" fill="#5a534d"/>` +
    `<path d="M 668 78 L 675 70 L 681 74 L 679 84 Z" fill="#7a726a"/><path d="M 686 60 L 694 56 L 692 70 Z" fill="#7a726a"/>` +
    `<path d="M 636 98 L 640 91 L 647 93 L 650 98 Z" fill="#4e4842"/>`
  // The spray where the sea breaks on them, every other beat.
  let spray = ''
  const dur = sec(2 * song.beat)
  for (let i = 0; i < 7; i++) {
    const dx = -8 + r() * 14
    const dy = -(8 + r() * 16)
    spray +=
      `<circle cx="666" cy="84" r="${n1(0.8 + r() * 0.9)}" fill="#fff" opacity="0">` +
      `<animate attributeName="cx" values="666;${n1(666 + dx)}" dur="${dur}" repeatCount="indefinite"/>` +
      `<animate attributeName="cy" values="84;${n1(84 + dy)};${n1(84 + dy * 0.6)}" dur="${dur}" repeatCount="indefinite"/>` +
      `<animate attributeName="opacity" values="0;0.95;0" keyTimes="0;0.25;1" dur="${dur}" repeatCount="indefinite"/></circle>`
  }
  return (
    `<rect x="606" y="16" width="96" height="86" fill="#bfb5a2"/>` +
    `<g clip-path="url(#meridianaWindow)">` +
    `<rect x="610" y="20" width="88" height="${HORIZON - 20}" fill="url(#meridianaSky)"/>${clouds}` +
    `<rect x="610" y="${HORIZON}" width="88" height="${98 - HORIZON}" fill="url(#meridianaSea)"/>${sun}${waves}${rocks}${spray}` +
    `</g>`
  )
}

// ---------- the sundial beside the singer ----------

// Where the shadow points, in degrees from the right, clockwise: from the
// first hour to the last, and how far it jumps in a break.
const FIRST_HOUR = 160
const LAST_HOUR = 20
const JUMP = 40

// The shadow's way across the hours: still until the first word, then steady
// to the outro; through the last break it jumps ahead instead (a break after
// the first word, and shorter than the time the shadow has: else it only
// goes steady).
export function shadow(song: Song) {
  const start = song.lines[0]?.start ?? 0
  const last = partsOf(song, 'break').filter(part => part.start > start).at(-1)
  const gap = last && song.outroAt - start > last.end - last.start ? last : undefined
  const sweep = FIRST_HOUR - LAST_HOUR - (gap ? JUMP : 0)
  const steady = song.outroAt - start - (gap ? gap.end - gap.start : 0)
  const points: [number, number][] = [[0, FIRST_HOUR], [start, FIRST_HOUR]]
  if (gap) {
    const before = FIRST_HOUR - (sweep * (gap.start - start)) / steady
    points.push([gap.start, before], [gap.end, before - JUMP])
  }
  points.push([song.outroAt, LAST_HOUR])
  return points
}

function sundial(song: Song) {
  const lit = dropLights(song)
  const points = shadow(song)
  const turn =
    `<animateTransform attributeName="transform" type="rotate" values="${points.map(([, a]) => n1(a)).join(';')}" ` +
    `keyTimes="${points.map(([t], i) => (i === points.length - 1 ? '1' : (t / song.outroAt).toFixed(5))).join(';')}" dur="${sec(song.outroAt)}" fill="freeze"/>`
  let hours = ''
  for (let a = 15; a <= 165; a += 15) {
    const rad = (a * Math.PI) / 180
    hours += `<line x1="300" y1="330" x2="${n1(300 + 64 * Math.cos(rad))}" y2="${n1(330 + 64 * Math.sin(rad))}" stroke="#8f8678" stroke-width="1.6"/>`
  }
  const glow =
    `<circle cx="300" cy="372" r="130" fill="url(#meridianaGlow)" opacity="0">${inDrops(song, 0.55, 0)}` +
    `<animate attributeName="opacity" values="0.45;0.8;0.45" dur="${sec(2 * song.beat)}" begin="${lit.on}" end="${lit.off}" repeatCount="indefinite"/></circle>`
  const pedestal =
    `<ellipse cx="300" cy="545" rx="92" ry="6" fill="#000" opacity="0.3"/>` +
    `<rect x="246" y="527" width="108" height="18" fill="#cfc6b6"/>` +
    `<rect x="266" y="432" width="68" height="95" fill="url(#meridianaMarble)"/>` +
    [283, 300, 317].map(x => `<rect x="${x - 1}" y="436" width="2" height="87" fill="#9a9184" opacity="0.6"/>`).join('') +
    `<rect x="254" y="420" width="92" height="12" fill="#dcd4c4"/>`
  const dial =
    `<rect x="218" y="318" width="164" height="102" rx="4" fill="url(#meridianaMarble)"/><rect x="212" y="310" width="176" height="10" rx="2" fill="#e6dece"/>` +
    `<path d="M 232 330 A 68 68 0 0 0 368 330 Z" fill="#bdb4a4"/>${hours}` +
    `<g transform="translate(300 330)"><g transform="rotate(${FIRST_HOUR})">${turn}<line x1="0" y1="0" x2="60" y2="0" stroke="#4a3c33" stroke-width="5" stroke-linecap="round" opacity="0.85"/></g></g>` +
    `<rect x="295" y="318" width="10" height="14" fill="#c9a24a"/><circle cx="300" cy="330" r="5" fill="#8a6a2a"/>` +
    `<text x="300" y="414" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="13" letter-spacing="2.5" fill="#857b6d">DUM LOQUIMUR</text>`
  // Sparkles over the dial as each drop starts.
  const r = random(223)
  let sparkles = ''
  for (let i = 0; i < 6; i++) {
    const begin = lit.spans.map(([start]) => sec(start + 0.3 + (i % 3) * 0.5)).join(';')
    sparkles += `<g transform="translate(${n1(300 + (r() - 0.5) * 150)} ${n1(300 + (r() - 0.5) * 70)})"><use href="#sparkle" fill="#fff3b0" transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;1.8;0" dur="0.9s" begin="${begin}"/></use></g>`
  }
  return `${glow}${pedestal}${dial}${sparkles}`
}

// ---------- the day over the whole stage ----------

// The light of the room behind the band: rosy at dawn, white at noon, red at
// sunset, blue by night, when the lamps are left and the sign on the left is
// lit again over it; the picture under the sign keeps its colours at every hour.
function light(song: Song) {
  const { noon, leaving, sunset, night } = day(song)
  return (
    `<path d="M0 0H1080V224H0ZM42 25H97V74H42Z${holes(6)}" fill-rule="evenodd" fill="#ff8f86" opacity="0.14">` +
    through(song, 'fill', [[0, '#ff8f86'], [noon * 0.6, '#fff0c0'], [leaving, '#fff0c0'], [sunset, '#ff6a2a'], [night - 2, '#ff6a2a'], [night + 2, '#0a1248']]) +
    through(song, 'opacity', [[0, 0.14], [noon * 0.5, 0.05], [noon, 0.09], [leaving, 0.06], [sunset, 0.14], [night - 2, 0.1], [night + 2, 0.3]]) +
    `</path><g opacity="0">${fade([[0, 0], [night - 1, 0], [night + 2, 1]], song)}<circle cx="224" cy="52" r="90" fill="url(#romaLamp)"/><circle cx="791" cy="52" r="90" fill="url(#romaLamp)"/><use href="#romaSign"/></g>`
  )
}

// The sun's rays, wide and narrow in turn: a slow wheel around it, over the
// wall and the floor, as each refrain begins.
const RAYS = 12

function rays(song: Song) {
  const points: [number, number][] = [[0, 0]]
  for (const [start, end] of dropLights(song).spans) points.push([start, 0], [start + 1.2, 1], [Math.min(end, start + 7), 1], [Math.min(end, start + 7) + 1.8, 0])
  let wheel = ''
  for (let i = 0; i < RAYS; i++) {
    const at = (turn: number) => `${Math.round(900 * Math.cos(turn))} ${Math.round(900 * Math.sin(turn))}`
    const a = (i * 2 * Math.PI) / RAYS
    const half = i % 2 ? 0.05 : 0.13
    wheel += `M0 0L${at(a - half)}L${at(a + half)}Z`
  }
  return (
    `<g opacity="0">${fade(points, song)}<g>${through(song, 'transform', sunway(song), 'translate')}<path d="${wheel}" fill="url(#meridianaRays)">` +
    `<animateTransform attributeName="transform" type="rotate" from="0" to="${720 / RAYS}" dur="20s" repeatCount="indefinite"/></path></g></g>`
  )
}

// Bunches of grapes along the garlands, [garland, how far along it], ripe one
// after the other from the first words to noon.
const BUNCHES: [number, number][] = [[0, 0.5], [3, 0.12], [1, 0.13], [4, 0.4], [1, 0.47], [3, 0.77], [4, 0.86]]

function vine(song: Song) {
  const start = song.lines[0]?.start ?? 0
  const step = (day(song).noon - start) / BUNCHES.length
  return BUNCHES.map(([garland, t], i) => {
    const [x, y] = onSwag(garland, t)
    return `<g transform="translate(${n1(x)} ${n1(y)})"><use href="#meridianaGrapes" transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;1.15;1" begin="${sec(start + i * step)}" dur="2.4s" fill="freeze"/></use></g>`
  }).join('')
}

// The toast on «filtra il vino»: an arm comes out of every Claude and swings
// up with a cup in its hand, all together, and goes back down. Where each one's
// shoulder is, well inside it as they sway, and how big its cells are; a minus
// turns the arm to its other side.
const SHOULDERS = ['249 142) scale(-7 7', '588 160) scale(10', '732 96) scale(7', '899 142) scale(7']

function toast(song: Song) {
  const wine = wordAt(song, 'vino')
  if (wine === undefined) return ''
  const time = `begin="${sec(wine - 0.7)}" dur="${sec(5 * song.beat)}"/>`
  return (
    `<defs><g id="meridianaToast"><g><animateTransform attributeName="transform" type="rotate" values="85;-6;0;0;-14;0;0;85" keyTimes="0;0.13;0.2;0.32;0.4;0.48;0.88;1" ${time}` +
    `<g transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;1;1;0" keyTimes="0;0.12;0.9;1" ${time}` +
    `${box(-1, -4.5, 2, 5.1, ORANGE)}<path d="M-2.2 -9.9H2.2V-8.1H1.6V-7.4H0.9V-6.8H0.4V-5.3H1.5V-4.5H-1.5V-5.3H-0.4V-6.8H-0.9V-7.4H-1.6V-8.1H-2.2Z" fill="#e0b85a"/>${box(-1.6, -9.9, 3.2, 1.2, '#a01f40')}` +
    `<g transform="translate(2 -8.9)"><use href="#sparkle" fill="#fff3b0" transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;0.32;0" dur="0.9s" begin="${sec(wine + 0.3)}"/></use></g></g></g></g></defs>` +
    SHOULDERS.map(where => `<use href="#meridianaToast" transform="translate(${where})"/>`).join('')
  )
}

// Time itself, an hourglass with wings: it comes in slowly while they talk,
// perches on the sundial, its wings spread, and on «fuggito» it is off, under
// the sign and away.
function hourglass(song: Song) {
  const gone = wordAt(song, 'fuggito')
  const start = partsOf(song, 'break').at(-1)?.start
  if (gone === undefined || start === undefined || gone < start) return ''
  const dur = gone + 1.3 - start
  const key = (t: number) => (t / dur).toFixed(3)
  // It flaps on its way to the sundial, and again as it leaves.
  const loop = `begin="${sec(start)};${sec(gone)}" repeatDur="2.2s"/>`
  return (
    `<g transform="translate(-90 90)"><animateTransform attributeName="transform" type="translate" values="-90 84;190 56;330 64;430 100;430 100;424 105;640 100;1190 20" ` +
    `keyTimes="0;${key(1.2)};${key(1.8)};${key(2.4)};${key(gone - start - 0.25)};${key(gone - start)};${key(gone - start + 0.35)};1" begin="${sec(start)}" dur="${sec(dur)}"/>` +
    `<g><animateTransform attributeName="transform" type="rotate" values="0;8;-6;0" dur="1.1s" ${loop}` +
    `<defs><g id="meridianaWing" transform="rotate(30)"><animateTransform attributeName="transform" type="rotate" values="-26;30;-26" dur="0.4s" ${loop}` +
    `<path d="M0 6C2 -16 22 -34 54 -36C50 -29 47 -26 41 -23C43 -20 40 -16 34 -15C35 -11 31 -8 25 -7C19 0 10 8 0 14Z" fill="#fbf6ea" stroke="#c9bfae"/></g></defs>` +
    `<use href="#meridianaWing" x="14" y="-6"/><use href="#meridianaWing" transform="translate(-14 -6) scale(-1 1)"/>` +
    `<path d="M-12 -24H12C12 -9 3 -5 3 0C3 5 12 9 12 24H-12C-12 9 -3 5 -3 0C-3 -5 -12 -9 -12 -24Z" fill="#d6ecf4" stroke="#8fb0bf"/><path d="M-7 -11H7Q2 -5 1.2 0V14Q8 15 10.5 23H-10.5Q-8 15 -1.2 14V0Q-2 -5 -7 -11Z" fill="${GOLD}"/>` +
    `<path d="M-18 -31H18V-24H-18ZM-18 24H18V31H-18ZM-17 -24H-14V24H-17ZM14 -24H17V24H14Z" fill="#a8743a"/><path d="M-18 -31H18V-29H-18ZM-18 24H18V26H-18Z" fill="#d9a55a"/></g></g>`
  )
}

// Rose petals from the last «Carpe diem!» on, swaying down into the night: a
// handful of them, the same over each third of the stage and once more between.
function petals(song: Song) {
  const begin = song.lines.at(-1)?.syls.filter(syl => syl.text.startsWith('Car')).at(-1)?.start ?? song.outroAt
  const r = random(229)
  let some = ''
  for (let i = 0; i < 7; i++) {
    some +=
      `<g transform="translate(${Math.round(20 + i * 51 + r() * 24)} -16)"><use href="#meridianaPetal"><animateMotion path="M0 0c30 26 30 40 0 66s-30 40 0 66s30 40 0 66s-26 60 -26 124" begin="${sec(begin + ((i * 3) % 7) * 0.55)}" dur="${sec(4.6 + r() * 1.6)}" rotate="auto"/></use></g>`
  }
  return `<g id="meridianaPetals">${some}</g><use href="#meridianaPetals" x="366" y="-24"/><use href="#meridianaPetals" x="724" y="-10"/><use href="#meridianaPetals" x="545" y="-60"/>`
}

// ---------- a cup of wine for the singer's hand ----------

const CUP = [
  '.........',
  '.........',
  '.........',
  '.........',
  '.HWWWWWH.',
  '.BWWWWWB.',
  '.BBBBBBB.',
  '..BBBBB..',
  '...BBB...',
  '....B....',
  '....B....',
  '....B....',
  '..BBBBB..',
  '.........',
  '.........',
]
const CUP_COLORS: Record<string, string> = { B: '#c9a24a', H: '#f0d48a', W: '#8f1d3a' }

export const MERIDIANA: Scenery = {
  neon: ['CARPE DIEM', 'OGGI ♥'],
  defs: DEFS,
  wall: sea,
  prop: sundial,
  backdrop: song => light(song) + rays(song) + vine(song),
  overlay: song => toast(song) + hourglass(song) + petals(song),
  gadget: { pixels: CUP, colors: CUP_COLORS },
}
