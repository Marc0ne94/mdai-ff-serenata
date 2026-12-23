import { CRATER, day, holes, onSwag, sunway, tablet, through } from '../ambiences/roma'
import { climaxAt } from '../chaos'
import type { Scenery } from '../draw'
import { blocks, box, dropLights, GOLD, inTurn, lap, n1, ORANGE, random, sec, wordAt } from '../draw'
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
// garlands, petals that come down on the night. On the gulf the words come
// true, in a way: an astrologer does the numbers of Babylon and gets them
// wrong, the painted Claudes seize the day on a dolphin and the last winter on
// skis. In the room the band raises its cups on «filtra il vino», and an
// hourglass with wings perches on the sundial in the break and flees on
// «fuggito».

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
<clipPath id="meridianaGulf"><path d="${holes()}"/></clipPath>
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
      `<animateTransform attributeName="transform" type="translate" values="${604 - i * 8} ${y};${648 + i * 4} ${y}" dur="${lap(song.bar)}" begin="${sec((i * song.bar) / 3)}" repeatCount="indefinite"/></path>`
  }
  // The rocks, pumice, on the right, and one out in the water.
  const rocks =
    `<path d="M 664 98 L 668 78 L 675 70 L 681 74 L 686 60 L 694 56 L 698 62 L 698 98 Z" fill="#5a534d"/>` +
    `<path d="M 668 78 L 675 70 L 681 74 L 679 84 Z" fill="#7a726a"/><path d="M 686 60 L 694 56 L 692 70 Z" fill="#7a726a"/>` +
    `<path d="M 636 98 L 640 91 L 647 93 L 650 98 Z" fill="#4e4842"/>`
  // The spray where the sea breaks on them, every other beat.
  let drops = ''
  for (let i = 0; i < 6; i++) drops += `M${i * 3.6 - 12} ${n1(-8 - r() * 14)}h.1`
  const burst = `dur="${lap(2 * song.beat)}" repeatCount="indefinite"/>`
  const spray =
    `<g transform="translate(666 84)"><path d="${drops}" stroke="#fff" stroke-width="2.8" stroke-linecap="round" opacity="0"><animate attributeName="opacity" values="0;0.95;0" keyTimes="0;0.25;1" ${burst}` +
    `<animateTransform attributeName="transform" type="scale" values="0.1;0.8;1" ${burst}</path></g>`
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
    `<animate attributeName="opacity" values="0.45;0.8;0.45" dur="${lap(2 * song.beat)}" begin="${lit.on}" end="${lit.off}" repeatCount="indefinite"/></circle>`
  const pedestal =
    `<ellipse cx="300" cy="545" rx="92" ry="6" fill="#000" opacity="0.3"/>` +
    `<rect x="246" y="527" width="108" height="18" fill="#cfc6b6"/>` +
    `<rect x="266" y="432" width="68" height="95" fill="url(#meridianaMarble)"/>` +
    [283, 300, 317].map(x => `<rect x="${x - 1}" y="436" width="2" height="87" fill="#9a9184" opacity="0.6"/>`).join('') +
    `<rect x="254" y="428" width="92" height="8" fill="#dcd4c4"/>`
  const dial =
    `<rect x="218" y="318" width="164" height="110" rx="4" fill="url(#meridianaMarble)"/><rect x="212" y="310" width="176" height="10" rx="2" fill="#e6dece"/>` +
    `<path d="M 232 330 A 68 68 0 0 0 368 330 Z" fill="#bdb4a4"/>${hours}` +
    `<g transform="translate(300 330)"><g transform="rotate(${FIRST_HOUR})">${turn}<line x1="0" y1="0" x2="60" y2="0" stroke="#4a3c33" stroke-width="5" stroke-linecap="round" opacity="0.85"/></g></g>` +
    `<rect x="295" y="318" width="10" height="14" fill="#c9a24a"/><circle cx="300" cy="330" r="5" fill="#8a6a2a"/>` +
    `<text x="300" y="423" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="25" textLength="156" lengthAdjust="spacingAndGlyphs" fill="#5f564b">DUM LOQUIMUR</text>`
  // Sparkles over the dial as each drop starts.
  const r = random(223)
  let sparkles = ''
  for (let i = 0; i < 3; i++) {
    const begin = lit.spans.map(([start]) => sec(start + 0.3 + i * 0.5)).join(';')
    sparkles += `<g transform="translate(${230 + i * 70} ${n1(300 + (r() - 0.5) * 70)})"><use href="#sparkle" fill="#fff3b0" transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;5;0" dur="0.9s" begin="${begin}"/></use></g>`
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

// ---------- with the band ----------

// The stage's own frame inside the prop's, which is in the band's plane: what
// touches the band or the sundial stays on it wherever the camera goes, and
// passes behind the singer.
const besideThem = (content: string) => `<g transform="translate(300 545) scale(2.7778) translate(-430 -216)">${content}</g>`

// The toast on «filtra il vino»: an arm comes out of every Claude and swings up
// with a cup in its hand, all together, leans in on «vino», where the wine
// jumps, and goes back down. Where each one's shoulder is, how big its cells
// are, which side the arm is on, and whether it sways as the band does in the
// verses: the organist's is the hand he keeps on the keys.
const SHOULDERS = [[247, 141, 7, -1, true], [590, 164, 10, 1, true], [735, 93, 7, 1, true], [900, 141, 7, 1, false]] as const

function toast(song: Song) {
  const from = wordAt(song, 'filtra')
  const wine = wordAt(song, 'vino')
  const verse = partsOf(song, 'verse').find(({ start, end }) => wine !== undefined && start <= wine && wine < end)
  if (from === undefined || wine === undefined || !verse) return ''
  const time = `begin="${sec(from)}" dur="${sec(wine + 1.5 - from)}"/>`
  const jump = `begin="${sec(wine + 0.15)}" dur="0.8s"/>`
  const sway = `<animateTransform attributeName="transform" type="translate" values="0;.9;0;-.9;0" dur="${sec(song.bar)}" begin="${sec(verse.start)}" repeatCount="${Math.round((verse.end - verse.start) / song.bar)}"/>`
  return (
    `<defs><g id="meridianaToast"><g><animateTransform attributeName="transform" type="rotate" values="85;-6;0;0;-14;0;0;85" keyTimes="0;0.17;0.22;0.4;0.5;0.58;0.86;1" ${time}` +
    `<g transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;1;1;0" keyTimes="0;0.14;0.9;1" ${time}` +
    `${box(-1, -3.6, 2, 4.2, ORANGE)}${blocks('#e8bf5a', [-2.6, -9.1, 5.2, 3], [-2.1, -6.1, 4.2, 0.8], [-1.2, -5.3, 2.4, 0.6], [-0.5, -4.7, 1, 0.8], [-1.6, -4, 3.2, 0.7])}` +
    `${blocks('#fff0b8', [-2.6, -9.4, 5.2, 0.5])}${blocks('#b0822a', [-2.6, -7.5, 5.2, 0.6])}${blocks('#a01f40', [-2, -8.9, 4, 0.7])}` +
    `<g opacity="0"><animate attributeName="opacity" values="0;1;1;0" ${jump}<animateTransform attributeName="transform" type="translate" values="0 1;0 -0.6;0 1" ${jump}` +
    `${blocks('#a01f40', [-3.5, -9.9, 0.9, 0.9], [-1.5, -10.8, 0.9, 0.9], [0.8, -10.6, 1, 1], [2.7, -10, 0.9, 0.9])}</g></g></g></g></defs>` +
    SHOULDERS.map(([x, y, u, side, isSwaying]) => `<g transform="translate(${x} ${y}) scale(${u})"><g>${isSwaying ? sway : ''}<use href="#meridianaToast" transform="scale(${side} 1)"/></g></g>`).join('')
  )
}

// Time itself, an hourglass with wings: it comes in slowly while they talk,
// perches on the sundial, its wings spread, and on «fuggito» it is off, under
// the sign, over the drummer's head and away.
function hourglass(song: Song) {
  const gone = wordAt(song, 'fuggito')
  const start = partsOf(song, 'break').at(-1)?.start
  if (gone === undefined || start === undefined || gone < start) return ''
  const dur = gone + 1.3 - start
  const key = (t: number) => (t / dur).toFixed(3)
  const off = gone - start
  // It flaps on its way to the sundial, and again as it leaves.
  const loop = `begin="${sec(start)};${sec(gone)}" repeatDur="2.2s"/>`
  return (
    `<g transform="translate(-90 90)"><animateTransform attributeName="transform" type="translate" values="-90 84;190 72;330 76;430 100;430 100;424 105;620 94;710 58;1190 48" ` +
    `keyTimes="0;${[1.2, 1.8, 2.4, off - 0.25, off, off + 0.3, off + 0.47].map(key).join(';')};1" begin="${sec(start)}" dur="${sec(dur)}"/>` +
    `<g><animateTransform attributeName="transform" type="rotate" values="0;8;-6;0" dur="1.1s" ${loop}` +
    `<defs><g id="meridianaWing" transform="rotate(30)"><animateTransform attributeName="transform" type="rotate" values="-4;34;-4" dur="0.5s" ${loop}` +
    `<path d="M0 6C2 -16 22 -34 54 -36C50 -29 47 -26 41 -23C43 -20 40 -16 34 -15C35 -11 31 -8 25 -7C19 0 10 8 0 14Z" fill="#fbf6ea" stroke="#c9bfae"/></g></defs>` +
    `<use href="#meridianaWing" x="14" y="-6"/><use href="#meridianaWing" transform="translate(-14 -6) scale(-1 1)"/>` +
    `<path d="M-12 -24H12C12 -9 3 -5 3 0C3 5 12 9 12 24H-12C-12 9 -3 5 -3 0C-3 -5 -12 -9 -12 -24Z" fill="#d6ecf4" stroke="#8fb0bf"/><path d="M-7 -11H7Q2 -5 1.2 0V14Q8 15 10.5 23H-10.5Q-8 15 -1.2 14V0Q-2 -5 -7 -11Z" fill="${GOLD}"/>` +
    `<path d="M-18 -31H18V-24H-18ZM-18 24H18V31H-18ZM-17 -24H-14V24H-17ZM14 -24H17V24H14Z" fill="#a8743a"/><path d="M-18 -31H18V-29H-18ZM-18 24H18V26H-18Z" fill="#d9a55a"/></g></g>`
  )
}

// Rose petals after the ash, swaying down into the night: a handful of them,
// the same over each third of the stage and once more between.
function petals(song: Song) {
  const r = random(229)
  let some = ''
  for (let i = 0; i < 7; i++) {
    some +=
      `<g transform="translate(${Math.round(20 + i * 51 + r() * 24)} -16)"><use href="#meridianaPetal"><animateMotion path="M0 0c30 26 30 40 0 66s-30 40 0 66s30 40 0 66s-26 60 -26 124" begin="${sec(song.outroAt - 1 + ((i * 3) % 7) * 0.55)}" dur="${sec(4.6 + r() * 1.6)}" rotate="auto"/></use></g>`
  }
  return `<g id="meridianaPetals">${some}</g><use href="#meridianaPetals" x="366" y="-24"/><use href="#meridianaPetals" x="724" y="-10"/><use href="#meridianaPetals" x="545" y="-60"/>`
}

// «I numeri di Babilonia»: an astrologer comes up behind the sill, his numbers
// run, and he foretells no eruptions; at his back Vesuvius begs to differ, and
// he ducks. After the eruption he puts his number right (see ambiences/roma.ts).
function astrologer(song: Song) {
  const numbers = wordAt(song, 'numeri')
  const told = wordAt(song, 'babilonia')
  if (numbers === undefined || told === undefined) return ''
  const from = numbers - 1.3
  const dur = told + 2.9 - from
  const attrs = 'y="17"'
  const counts = inTurn([{ at: from, text: '42', attrs }, { at: numbers + 0.4, text: '7', attrs }, { at: told, text: '0', attrs }])
  return (
    `<g transform="translate(${CRATER.join(' ')})"><use href="#romaJet" transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;0.55;0.35;0.6;0" dur="1.4s" begin="${sec(told + 1.6)}"/></use></g>` +
    `<g clip-path="url(#meridianaGulf)"><g transform="translate(349 230)"><animateTransform attributeName="transform" type="translate" values="349 230;349 120;349 127;349 127;349 122;349 230" keyTimes="0;0.07;0.1;0.92;0.94;1" begin="${sec(from)}" dur="${sec(dur)}"/>` +
    `<use href="#romaPainted" transform="scale(1.5)"/><use href="#romaHat" transform="translate(-24 -48) scale(6)"/><g transform="translate(70 -32)">${tablet(counts)}</g></g></g>`
  )
}

// «Cogli il giorno»: one of the painted Claudes leaps out of the sea on a
// dolphin, bar after bar until the refrain ends, or the mountain goes off.
function dolphin(song: Song) {
  const leaps = song.lines.flatMap((_, n) => {
    const at = wordAt(song, 'cogli', n)
    const end = partsOf(song, 'drop').find(drop => at !== undefined && drop.start <= at && at < drop.end)?.end
    if (at === undefined || end === undefined) return []
    return [0, 1, 2].map(k => at + k * song.bar).filter(t => t + 2 < Math.min(end, climaxAt(song)))
  })
  const time = `begin="${leaps.map(sec).join(';')}" dur="1.9s"/>`
  return leaps.length
    ? `<g clip-path="url(#meridianaGulf)"><g visibility="hidden"><set attributeName="visibility" to="visible" ${time}<animateMotion path="M334 146C352 40 436 40 458 146" rotate="auto" ${time}` +
        `<use href="#romaPainted" transform="translate(-1 -7) scale(0.75)"/><path d="M-10 -8C-12 -15 -17 -20 -23 -20C-20 -15 -20 -10 -20 -5ZM-28 1C-18 -10 -4 -13 8 -11C15 -10 19 -7 21 -4H31Q34 -1 29 1H21C14 7 2 9 -8 7C-16 5 -22 4 -26 3L-36 9L-32 1L-36 -7Z" fill="#7fb0d6"/>` +
        `<path d="M21 1C14 7 2 9 -8 7C-14 6 -18 5 -22 4C-8 5 8 5 21 1ZM5 5L-4 15L-5 6Z" fill="#dceaf4"/><path d="M13 -6h3.4v3.4h-3.4z"/></g></g>`
    : ''
}

// «L'ultimo inverno»: it snows on the gulf and Vesuvius gets a white cap, and
// down it, from the top, comes one of the painted Claudes on skis.
function winter(song: Song) {
  const at = wordAt(song, 'inverno')
  if (at === undefined) return ''
  const time = `begin="${sec(at - 1.4)}" dur="5.6s"/>`
  return (
    `<g clip-path="url(#meridianaGulf)" opacity="0"><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.85;1" ${time}` +
    `<path d="M382 47L388 49L396 48L402 46C408 54 414 61 422 67L413 66L408 74L400 66L393 78L386 67L378 73L372 64L360 68L351 66C363 60 374 54 382 47ZM298 69C310 64 318 61 328 65L346 68L336 76L328 70L320 79L312 71L302 76Z" fill="#fff"/>` +
    `<g visibility="hidden"><set attributeName="visibility" to="visible" begin="${sec(at + 0.1)}" dur="3s"/><animateMotion path="M384 47C374 54 363 60 351 66C344 70 338 69 328 65C310 52 286 56 262 81C240 90 200 100 130 104" rotate="auto-reverse" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines=".5 .1 .8 .7" begin="${sec(at + 0.1)}" dur="3s"/>` +
    `<path d="M-21 -5L-15 1H16" fill="none" stroke="#d8452f" stroke-width="2.6"/><use href="#romaPainted" transform="scale(0.75)"/></g>` +
    `<rect x="140" y="-170" width="810" height="290" fill="url(#romaFlakes)"><animateTransform attributeName="transform" type="translate" values="0 0;-10 170" ${time}</rect></g>`
  )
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
  prop: song => sundial(song) + besideThem(toast(song) + hourglass(song)),
  backdrop: song => light(song) + rays(song) + vine(song) + astrologer(song) + dolphin(song) + winter(song),
  overlay: petals,
  gadget: { pixels: CUP, colors: CUP_COLORS },
}
