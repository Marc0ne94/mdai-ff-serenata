import { cheer, claude, fade } from '../ambiences/antico'
import { chaosAt } from '../chaos'
import type { Scenery } from '../draw'
import { EVER, lap, move, n1, NEON, ORANGE, random, sec, STAY, WIDTH, wordAt } from '../draw'
import type { Song } from '../song'

// The scenery of the voyage home: the Aegean at sunset in the window, where a
// ship sails to its island while the sun goes down and night comes; a bronze
// brazier beside the singer whose fire grows with the song; a lyre for the
// singer's hand. From the first line the sea pours out of the window and floods
// the stage, the color of wine; islands, stars and sirens come as they are
// sung, and the ship sails behind the band to Itaca, where somebody waits.

const DEFS = `<defs>
<clipPath id="tempioWindow"><rect x="610" y="20" width="88" height="78"/></clipPath>
<linearGradient id="tempioSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2a6b"/><stop offset="0.65" stop-color="#c8607a"/><stop offset="1" stop-color="#f6a35c"/></linearGradient>
<linearGradient id="tempioSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c5a8c"/><stop offset="1" stop-color="#14284a"/></linearGradient>
<radialGradient id="tempioSun"><stop offset="0" stop-color="#fff1b8" stop-opacity="0.9"/><stop offset="1" stop-color="#ffb35c" stop-opacity="0"/></radialGradient>
<radialGradient id="tempioGlow"><stop offset="0" stop-color="#ff9a3c" stop-opacity="0.85"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient>
<linearGradient id="tempioFall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c3b66"/><stop offset="0.45" stop-color="#5a2358"/><stop offset="1" stop-color="#7a3164"/></linearGradient>
<path id="tempioWave" d="M-60 0${'q30 17 60 0'.repeat(22)}v99H-60z" stroke-width="2"/>
<linearGradient id="tempioBronze" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a4a1e"/><stop offset="0.5" stop-color="#c88a3c"/><stop offset="1" stop-color="#6b3f18"/></linearGradient>
</defs>`

// ---------- the sea in the window ----------

const HORIZON = 74
const ISLAND_X = 684

function sea(song: Song) {
  const night = song.outroAt
  // The sun sinks through the whole song and is gone below the sea at the close.
  const sun =
    `<g><animateTransform attributeName="transform" type="translate" from="0 0" to="0 ${HORIZON - 36 + 12}" begin="0s" dur="${sec(night)}" fill="freeze"/>` +
    `<circle cx="652" cy="36" r="16" fill="url(#tempioSun)"/><circle cx="652" cy="36" r="7" fill="#ffd27a"/></g>`
  // The sea, with its glints moving.
  let glints = ''
  for (let i = 0; i < 6; i++) {
    const y = HORIZON + 4 + i * 3.5
    glints += `<rect x="${n1(614 + ((i * 23) % 70))}" y="${n1(y)}" width="${8 + (i % 3) * 3}" height="0.8" fill="#ffd9a0" opacity="0.5"><animate attributeName="x" values="${n1(614 + ((i * 23) % 70))};${n1(620 + ((i * 23) % 70))};${n1(614 + ((i * 23) % 70))}" dur="${n1(3 + i * 0.4)}s" repeatCount="indefinite"/></rect>`
  }
  const island =
    `<path d="M ${ISLAND_X - 14} ${HORIZON} Q ${ISLAND_X - 4} ${HORIZON - 12} ${ISLAND_X + 4} ${HORIZON - 9} Q ${ISLAND_X + 10} ${HORIZON - 7} ${ISLAND_X + 16} ${HORIZON} Z" fill="#2b1f3a"/>` +
    `<rect x="${ISLAND_X - 3}" y="${HORIZON - 14}" width="8" height="1.2" fill="#e8dcc8"/>` +
    [ISLAND_X - 2.5, ISLAND_X, ISLAND_X + 2.5].map(x => `<rect x="${n1(x)}" y="${HORIZON - 12.8}" width="0.9" height="3" fill="#e8dcc8"/>`).join('')
  // The ship sails from the left to the island, which it reaches at the finale.
  const ship =
    `<g transform="translate(618 ${HORIZON - 1})"><g>` +
    `<animateTransform attributeName="transform" type="translate" from="0 0" to="${ISLAND_X - 24 - 618} 0" begin="0.5s" dur="${sec(song.finaleAt - 0.5)}" fill="freeze"/>` +
    `<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -0.8;0 0" dur="1.6s" repeatCount="indefinite"/>` +
    `<path d="M -7 -2 L 7 -2 L 5 1.5 L -5 1.5 Z" fill="#5a3418"/>` +
    `<line x1="0" y1="-2" x2="0" y2="-12" stroke="#3a2412" stroke-width="0.8"/>` +
    `<path d="M -5 -11 L 5 -11 L 4.5 -4 L -4.5 -4 Z" fill="#f4ecdc"/><rect x="-4.8" y="-8.2" width="9.6" height="1.4" fill="#b8323c"/>` +
    `</g></g></g>`
  // Night: the sky darkens through the finale, then stars and a crescent moon.
  const r = random(53)
  let stars = ''
  for (let i = 0; i < 10; i++) {
    stars += `<circle cx="${n1(613 + r() * 82)}" cy="${n1(23 + r() * 44)}" r="${n1(0.5 + r() * 0.5)}" fill="#fff" opacity="0"><animate attributeName="opacity" values="0;1;0.3;1" dur="${n1(2 + r() * 2)}s" begin="${sec(night + r() * 2)}" fill="freeze"/></circle>`
  }
  const dusk =
    `<rect x="610" y="20" width="88" height="78" fill="#0b1030" opacity="0">` +
    `<animate attributeName="opacity" from="0" to="0.78" begin="${sec(song.finaleAt)}" dur="${sec(night + 1.5 - song.finaleAt)}" fill="freeze"/></rect>`
  const moon =
    `<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="${sec(night + 1)}" dur="2s" fill="freeze"/>` +
    `<circle cx="630" cy="34" r="6" fill="#fdf3c4"/><circle cx="632.6" cy="32.6" r="5.4" fill="#18183a"/></g>`
  return (
    `<rect x="606" y="16" width="96" height="86" fill="#3a2a55"/>` +
    `<g clip-path="url(#tempioWindow)">` +
    `<rect x="610" y="20" width="88" height="${HORIZON - 20}" fill="url(#tempioSky)"/>${sun}` +
    `<rect x="610" y="${HORIZON}" width="88" height="${98 - HORIZON}" fill="url(#tempioSea)"/>${glints}${island}${ship}${dusk}${stars}${moon}` +
    `</g>`
  )
}

// ---------- the sea on the stage ----------

const cut = (d: string, fill: string, attrs = '') => `<path d="${d}" fill="${fill}"${attrs}/>`

// A row of waves across the whole stage, cut out as in a theatre, their tops at
// `y`: each `60 * s` long, it slides by one every `dur` seconds, bobbing.
const waves = (y: number, s: number, dur: number, fill: string, foam: string, back = false) =>
  `<g>${move('translate', (back ? [0, -30, -60] : [-60, -30, 0]).map((x, i) => `${x * s} ${y + (i % 2) * 4}`).join(';'), dur, 0, EVER)}<use href="#tempioWave" transform="scale(${s})" fill="${fill}" stroke="${foam}"/></g>`

// Something that comes up out of the water from `depth` below, in `dur` seconds
// from `begin`, and goes down again by `end`.
const rise = (depth: number, begin: number, dur: number, content: string, end?: number) => {
  const down = `0 ${depth}`
  const at = (t: number) => ((t - begin) / ((end ?? 0) - begin)).toFixed(3)
  const swim =
    end === undefined
      ? move('translate', `${down};0 -4;0 0`, dur, begin, STAY)
      : move('translate', `${down};0 -4;0 0;0 0;${down}`, end - begin, begin, `${STAY} keyTimes="0;${at(begin + dur * 0.7)};${at(begin + dur)};${at(end - 1)};1"`)
  return `<g transform="translate(${down})">${swim}${content}</g>`
}

// When the sea starts to pour out of the window, with the first line; when the
// sirens are done, in the Muse's line, as the ship is past them; when the ship is
// home, in the last; and when the sailor leaps ashore, as the singing is over.
const pourAt = (song: Song) => (song.lines[0]?.start ?? 0) - 0.4
const sirensGoneAt = (song: Song) => (song.lines[3]?.start ?? song.bloomAt) + 4
const homeAt = (song: Song) => (song.lines[5]?.start ?? song.outroAt - 6) + 1.5
const ashoreAt = (song: Song) => song.outroAt + 0.5

// The sea pouring over the window's sill, until the stage is flooded.
function fall(song: Song) {
  const begin = pourAt(song)
  let streaks = ''
  for (let i = 0; i < 7; i++) streaks += `M${976 + i * 12.6} ${8 - (i % 3) * 9}V112`
  return (
    `<g transform="translate(0 88)">${fade('1;0', 1.4, begin + 4.6)}<g transform="scale(1 0)">${move('scale', '1 0;1 0.3;1 1', 0.9, begin, STAY)}` +
    cut(`M970 0H1058V9Q1066 11 1066 22V104${'q-13 18-26 0'.repeat(4)}V22Q962 11 970 9Z`, 'url(#tempioFall)') +
    `<path d="${streaks}" stroke="#e3b2ca" stroke-width="3" stroke-dasharray="26 18 8 18" opacity="0.5"><animate attributeName="stroke-dashoffset" values="70;0" dur="0.9s" begin="${sec(begin)}" end="${sec(begin + 6)}"${EVER}/></path></g></g>`
  )
}

// The night over the wall, from the word «stelle»: stars that twinkle in two
// groups, and a constellation drawn line by line, a Claude, which goes out while
// Zeus is there and his board hangs over it.
function stars(song: Song) {
  const at = wordAt(song, 'stelle')
  if (at === undefined) return ''
  const r = random(29)
  const groups = ['', '']
  let sparks = ''
  for (let i = 0; i < 50; i++) {
    const x = Math.round(108 + r() * 840)
    const y = Math.round(20 + r() * 100)
    // Clear of the sign, of the constellation, of the statues and of the columns.
    if ((x > 430 && x < 650 && y < 60) || (x > 356 && x < 490) || [[150, 22], [225, 36], [620, 22], [870, 36], [930, 24]].some(([middle, half]) => Math.abs(x - (middle ?? 0)) < (half ?? 0))) continue
    if (i % 7) groups[i % 2] += `M${x} ${y}h0`
    else sparks += `M${x} ${y}l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z`
  }
  const dots = (d: string, w: number, color: string) => `<path d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"`
  return (
    `<g opacity="0">${fade('0;1', 1.6, at)}<rect y="15" width="${WIDTH}" height="135" fill="#0a1240" opacity="0.2"/>` +
    `${dots(groups[0] ?? '', 4, '#ffe9b8')}>${fade('1;0.4;1', 2.6, at, EVER)}</path><g>${fade('0.5;1;0.5', 3.4, at, EVER)}${dots(groups[1] ?? '', 3, '#dfe9ff')}/>${cut(sparks, '#fff')}</g>` +
    `<g transform="translate(382 34) scale(7)">${fade('1;0;0;1', 10, chaosAt(song)(0), ' keyTimes="0;0.06;0.92;1"')}<path d="M0 0h8v2h2v2h-2v4h-1v-2h-1v2h-1v-2h-2v2h-1v-2h-1v2h-1v-4h-2v-2h2z" fill="none" stroke="#cfe0ff" stroke-width="0.2" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"><animate attributeName="stroke-dashoffset" values="1;0" dur="3s" begin="${sec(at + 0.4)}"${STAY}/></path>` +
    `${dots('M0 0h0M8 0h0M10 2h0M10 4h0M8 8h0M7 8h0M6 8h0M5 8h0M3 8h0M2 8h0M1 8h0M0 8h0M-2 4h0M-2 2h0', 0.6, '#fff')}/>${dots('M1.5 1.6h0M6.5 1.6h0', 1.1, '#fff')}/></g></g>`
  )
}

// Ulysses' ship: the one in the window, grown up, a Claude at the wheel, with
// headphones on until the sirens are past. It comes in from the left with the
// Muse's line, passes behind the band, and is home in the last line of the song,
// where it takes its sail in.
function ship(song: Song) {
  const from = (song.lines[3]?.start ?? song.bloomAt) - 0.6
  const home = homeAt(song)
  const slow = 4 * song.beat
  const wood = '#4a2c14'
  const gold = '#e0b05a'
  return (
    `<g transform="translate(-90 164)">${move('translate', '-90 164;926 164', home - from, from, `${STAY} calcMode="spline" keyTimes="0;1" keySplines="0.35 0.35 0.7 1"`)}<g>${move('rotate', '-3;3;-3', slow, from, EVER)}` +
    `<path d="M-6 -14V-96M-44 -86H32" stroke="${wood}" stroke-width="4"/><g transform="translate(-6 -86)"><g>${move('scale', '1 1;0.92 1.03;1 1', slow, from, `${EVER} end="${sec(home)}"`)}${move('scale', '1 1;1 0.16', 1.2, home, STAY)}` +
    cut('M-34 0H34C42 18 40 36 32 50C12 57-12 57-32 50C-28 36-26 18-34 0Z', '#f4ecdc') + cut('M-30 12C-10 16 16 16 37.6 12L38.4 21C16 25-10 25-28.4 21Z', '#b8323c') +
    `<use href="#heart" transform="translate(4 27) scale(1.35)" fill="#b8323c"/></g></g>` +
    // The Claude at the wheel, a sailor's cap on.
    `<g><set attributeName="visibility" to="hidden" begin="${sec(ashoreAt(song))}"/><g id="tempioSailor">` +
    claude(24, -13, 4.5, cut('M-1.4 2h1.4v1.6h-1.4zM8 3h2.4v1.6h-2.4z', ORANGE) + cut('M0-1.6h8v1.6h-8z', '#f4ecdc') + cut('M-0.4-0.4h10v0.7h-10z', '#1d2b4a') +
      `<g><set attributeName="visibility" to="hidden" begin="${sec(sirensGoneAt(song) + 1)}"/><path d="M-0.8 2V-0.6Q-0.8 -2.8 1.4 -2.8H6.6Q8.8 -2.8 8.8 -0.6V2" fill="none" stroke="#1a1f2e" stroke-width="0.9"/>${cut('M-2 0.6h2.2v3h-2.2zM7.8 0.6h2.2v3h-2.2z', '#ff4d78')}</g>`) + `</g></g>` +
    `<path d="M50 -24V-12" stroke="${wood}" stroke-width="4"/><g transform="translate(50 -30)"><path d="M-7 0a7 7 0 1 0 14 0a7 7 0 1 0-14 0M-11 0H11M0-11V11M-7-7L7 7M-7 7L7-7" fill="none" stroke="${gold}" stroke-width="2">${move('rotate', '0;60;-20;0', slow, from, `${EVER} end="${sec(home)}"`)}</path></g>` +
    cut('M-66-42C-72-44-74-34-66-32C-62-20-56-14-44-14H44C56-14 62-22 64-36L71-38C72-16 62 6 46 8H-40C-58 6-68-14-66-42Z', '#7a4a26') +
    `<path d="M-54 -7C-50 -5-46 -5-42 -5H46C54 -5 60 -10 63 -16" stroke="${gold}" stroke-width="3" fill="none"/><circle cx="54" cy="-1" r="4.4" fill="#fff"/><circle cx="55.4" cy="-1" r="2.2"/></g></g>`
  )
}

// Itaca: it comes up at its name, small and green, with a Claude who jumps and
// waves; when it is called again its name pops up on a board; when the ship is home,
// hearts; and at the close the sailor leaps off his ship and stands beside whoever
// waited.
function itaca(song: Song) {
  const at = wordAt(song, 'itaca')
  if (at === undefined) return ''
  const { beat, outroAt } = song
  const home = homeAt(song) + 0.4
  const hearts = `<g fill="#ff6f91" opacity="0"><animateMotion path="M992 120Q1014 90 996 36" dur="2.6s" begin="${sec(home)}"${EVER}/>${fade('0;1;1;0', 2.6, home, EVER)}<use href="#heart"/><use href="#heart" transform="translate(20 -16) scale(0.8)"/></g>`
  const ashore = sec(ashoreAt(song))
  const sailor =
    `<use href="#tempioSailor" transform="translate(926 164)" visibility="hidden"><set attributeName="visibility" to="visible" begin="${ashore}"${STAY}/>` +
    `${move('translate', '926 164;937 133;948 126;959 143;970 184', 0.9, ashoreAt(song), STAY)}</use>`
  return (
    sailor +
    rise(
      130, at - 0.3, 1.4,
      cut('M954 216C966 184 988 176 1006 160C1020 150 1062 150 1072 160C1084 170 1096 184 1100 216Z', '#5d7f45') + cut('M948 216C958 198 976 190 990 192C1020 200 1050 192 1100 200V216Z', '#d9b98a') +
        `<g>${move('translate', '0 0;0 -5', beat, at, `${EVER} end="${sec(outroAt)}" calcMode="discrete"`)}${claude(1041, 154, 4.5, cheer(2 * beat, sec(at), sec(song.duration)))}</g>` +
        `<g transform="translate(1048 191)"><g transform="scale(0)">${move('scale', '0;1.12;0.95;1', 0.5, wordAt(song, 'itaca', 1) ?? at + 1.6, STAY)}<path d="M0 0V-20" stroke="#4a2c14" stroke-width="4"/>` +
        `<rect x="-25" y="-29" width="50" height="18" rx="2" fill="#a8743a" stroke="#4a2c14" stroke-width="1.5"/><text x="0.7" y="-15.4" text-anchor="middle" font-family="${NEON}" font-weight="700" font-size="14" letter-spacing="1.5" fill="#fff3d0">ITACA</text></g></g>`,
    ) + hearts
  )
}

// What the sea brings behind the band: the row that comes up at the back, the ship
// on it, Itaca, and the rows nearer to us.
const voyage = (song: Song) =>
  stars(song) + fall(song) +
  rise(90, pourAt(song) + 0.7, 3.6, waves(141, 1.3, 9, '#43183a', '#8d4a73') + ship(song) + waves(160, 1.6, 8, '#51204a', '#a55c87', true) + itaca(song) + waves(184, 1.9, 8, '#612857', '#bd7399'))

// ---------- what the sea brings in front of the band ----------

// An island of rock at each side, from the word «isole», and on it, from the word
// «sirene», a siren who sings and waves her arms: a Claude with a fish's tail. Far
// enough in for the camera, which is close on the singer then; the one on the right
// is smaller, to sit with her whole tail between the red button and the edge.
function sirens(song: Song) {
  const isles = wordAt(song, 'isole')
  const at = wordAt(song, 'sirene')
  if (isles === undefined || at === undefined) return ''
  const gone = sirensGoneAt(song)
  const { beat } = song
  const siren =
    `<g transform="translate(0 146) scale(5.4)" shape-rendering="crispEdges">${cut('M0 0h8v6h-8z', ORANGE)}` +
    cut('M-1.2 6V-0.6H0V-1.4H8V-0.6H9.2V6H7.8V0.7H0.2V6Z', '#ffd166') + `<g transform="translate(-0.4 0) scale(1.1 1)">${cheer(2 * beat, sec(at), sec(gone + 1))}</g>` + cut('M6.4-1.8h1.8v1.8h-1.8z', '#ff6f91') + `<use href="#anticoEyes" y="0.4"/>` +
    `<rect x="3.2" y="3" width="1.6" height="1.4" fill="#1a0f14"><animate attributeName="height" values="1.4;0.6" dur="${lap(beat)}" begin="${sec(at)}" end="${sec(gone + 1)}" calcMode="discrete"${EVER}/></rect>` +
    cut('M0 6h8v1h1v1h2v1h2v-1h1v-2h2v3h-1v1h-2v1h-9v-1h-2v-1h-1v-1h-1z', '#2f9d97') +
    cut('M1 7h1v1h-1zM4 7h1v1h-1zM7 7h1v1h-1zM3 8h1v1h-1zM6 8h1v1h-1zM4 9h1v1h-1zM7 9h1v1h-1zM10 9h1v1h-1zM13 3h1v1h1v1h1v-1h1v-1h1v2h-1v1h-3v-1h-1z', '#7fdccb') + `</g>`
  const note = `<text font-size="19" fill="#ffd166" opacity="0">♫<animateMotion path="M40 134q16-20 2-44" dur="${lap(2 * beat)}" begin="${sec(at + beat)}"${EVER} end="${sec(gone)}"/>${fade('0;1;0', 2 * beat, at + beat, `${EVER} end="${sec(gone)}"`)}</text>`
  return (
    `<g transform="translate(92 0)"><g id="tempioSiren">${rise(50, isles, 1.2, cut('M-34 230C-30 206-18 204-10 196C4 188 30 186 48 194C64 198 78 208 90 230Z', '#6a5e78'), gone + 1.4)}${rise(110, at - 0.3, 1, siren + note, gone + 1)}</g></g>` +
    `<use href="#tempioSiren" transform="translate(934 26) scale(0.88)"/>`
  )
}

// Two dolphins that leap out of the water with the wind, one at each side.
function dolphins(song: Song) {
  const at = wordAt(song, 'vento')
  if (at === undefined) return ''
  const leap = (path: string, begin: number, body = `<use href="#tempioDolphin"/>`) => `<g transform="translate(-90 0)"><g>${body}<animateMotion path="${path}" rotate="auto" dur="1.7s" begin="${sec(begin)}"/></g></g>`
  const dolphin =
    `<g id="tempioDolphin">${cut('M-30 1C-20-12 6-16 20-5L31-1L21 3C8 9-12 7-24 4L-36 11L-34 1L-38-8ZM-4-11L-10-21L5-12Z', '#7f9fc4')}` +
    `${cut('M-18 5C-4 8 10 8 21 3L31-1L20-1C8 3-6 5-18 5Z', '#dbe6f2')}<circle cx="17" cy="-4" r="1.9"/></g>`
  return leap('M100 250C140 60 230 60 290 250', at, dolphin) + leap('M985 250C1030 60 1110 60 1165 250', at + 1.7)
}

// The row at the band's feet comes last, over the islands: while the drop lasts it
// is twice as high, and rolls by, a wave every two beats.
function shore(song: Song) {
  const { beat, finaleAt, outroAt } = song
  const lasts = outroAt + 3 - finaleAt
  const swell = move('scale', '1 1;1 2;1 2;1 1', lasts, finaleAt, ` keyTimes="0;0.08;${n1((outroAt - finaleAt) / lasts)};1"`)
  const roll = move('translate', '0 0;-60 0', 2 * beat, finaleAt, `${EVER} end="${sec(outroAt)}"`)
  return dolphins(song) + sirens(song) + rise(44, pourAt(song) + 0.4, 3, `<g transform="translate(0 226)"><g>${swell}<g>${roll}${waves(-18, 1, 4, '#74336a', '#e3b2ca', true)}</g></g></g>`)
}

// ---------- the brazier beside the singer ----------

// A flame: a tongue of fire that flickers on its own beat.
const flame = (x: number, h: number, w: number, fill: string, dur: number) =>
  `<g transform="translate(${x} 0)"><g>` +
  `<animateTransform attributeName="transform" type="scale" values="1 1;1.08 0.9;0.94 1.1;1 1" dur="${dur}s" repeatCount="indefinite"/>` +
  `<path d="M 0 0 C ${-w} ${-h * 0.3} ${-w * 0.4} ${-h * 0.7} 0 ${-h} C ${w * 0.4} ${-h * 0.7} ${w} ${-h * 0.3} 0 0 Z" fill="${fill}"/></g></g>`

function brazier(song: Song) {
  const bowlY = 420
  // The fire grows line by line: small at first, high at the bloom, highest in the finale.
  const steps: [number, number][] = [[0, 0.35], [song.lines[1]?.start ?? 0, 0.55], [song.lines[2]?.start ?? 0, 0.7], [song.bloomAt, 1], [song.finaleAt, 1.25]]
  const grow = steps
    .slice(1)
    .map(([t, size], i) => `<animateTransform attributeName="transform" type="scale" from="${steps[i]?.[1] ?? 1}" to="${size}" begin="${sec(t)}" dur="1s" fill="freeze"/>`)
    .join('')
  const fire =
    `<g transform="translate(300 ${bowlY - 4})"><g transform="scale(${steps[0]?.[1] ?? 1})">${grow}` +
    flame(-26, 70, 18, '#ff7b39', 0.7) + flame(24, 76, 18, '#ff7b39', 0.8) + flame(0, 110, 26, '#ff9a3c', 0.9) +
    flame(-12, 70, 14, '#ffd166', 0.6) + flame(12, 74, 14, '#ffd166', 0.65) + flame(0, 52, 10, '#fff3c4', 0.5) +
    `</g></g>`
  const glow =
    `<circle cx="300" cy="${bowlY - 50}" r="130" fill="url(#tempioGlow)" opacity="0.25">` +
    `<animate attributeName="opacity" to="0.5" begin="${sec(song.bloomAt)}" dur="1.5s" fill="freeze"/>` +
    `<animate attributeName="opacity" values="0.5;0.8;0.5" dur="${lap(2 * song.beat)}" begin="${sec(song.finaleAt)}" end="${sec(song.outroAt + 2)}" repeatCount="indefinite"/></circle>`
  const legs =
    `<ellipse cx="300" cy="545" rx="95" ry="6" fill="#000" opacity="0.3"/>` +
    `<line x1="252" y1="${bowlY + 16}" x2="226" y2="545" stroke="url(#tempioBronze)" stroke-width="9" stroke-linecap="round"/>` +
    `<line x1="348" y1="${bowlY + 16}" x2="374" y2="545" stroke="url(#tempioBronze)" stroke-width="9" stroke-linecap="round"/>` +
    `<line x1="300" y1="${bowlY + 20}" x2="300" y2="540" stroke="#6b3f18" stroke-width="8" stroke-linecap="round"/>` +
    `<rect x="244" y="490" width="112" height="7" rx="3" fill="#8a5a2b"/>`
  const bowl =
    `<path d="M 236 ${bowlY - 6} L 364 ${bowlY - 6} Q 356 ${bowlY + 26} 300 ${bowlY + 28} Q 244 ${bowlY + 26} 236 ${bowlY - 6} Z" fill="url(#tempioBronze)"/>` +
    `<rect x="230" y="${bowlY - 12}" width="140" height="8" rx="3" fill="#c88a3c"/>` +
    // A meander, the Greek key, along the bowl.
    `<path d="M 246 ${bowlY + 4} h 8 v -6 h -4 v 3 h 8 v 3 h 8 v -6 h -4 v 3 h 8 v 3 h 8 v -6 h -4 v 3 h 8 v 3 h 8 v -6 h -4 v 3 h 8 v 3 h 8 v -6 h -4 v 3 h 8 v 3 h 8 v -6 h -4 v 3 h 8 v 3 h 8" stroke="#5a3418" stroke-width="1.6" fill="none"/>`
  // Embers rising from the fire through the finale, three at a time, gone before the close.
  const r = random(61)
  let embers = ''
  for (let i = 0; i < 4; i++) {
    const begin = [0, 1, 2]
      .map(k => song.finaleAt + i * 1.05 + k * 4.2)
      .filter(t => t + 3 <= song.outroAt + 1)
      .map(sec)
      .join(';')
    if (!begin) continue
    const dx = Math.round((r() - 0.5) * 120)
    embers +=
      `<g transform="translate(300 ${bowlY - 30})"><g opacity="0">` +
      `<animateTransform attributeName="transform" type="translate" values="0 0;${dx / 2} -110;${dx} -220" dur="3s" begin="${begin}"/>` +
      `<animate attributeName="opacity" values="0;1;0.8;0" keyTimes="0;0.1;0.6;1" dur="3s" begin="${begin}"/>` +
      ['#ffd166', '#ff7b39', '#ffd166'].map((fill, k) => `<circle cx="${Math.round((r() - 0.5) * 70)}" cy="${-22 * k}" r="${n1(2.5 + r() * 2)}" fill="${fill}"/>`).join('') +
      `</g></g>`
  }
  return `${glow}${legs}${fire}${bowl}${embers}`
}

// ---------- the lyre for the singer's hand ----------

const LYRE = [
  'G.......G',
  '.G.....G.',
  '.GGGGGGG.',
  '.G.S.S.G.',
  '.G.S.S.G.',
  '.G.S.S.G.',
  '.G.S.S.G.',
  '..GS.SG..',
  '..GS.SG..',
  '..GS.SG..',
  '..DDDDD..',
  '..DDDDD..',
  '...DDD...',
  '.........',
  '.........',
]
const LYRE_COLORS: Record<string, string> = { G: '#d4a24c', D: '#8a5a2b', S: '#f4f1ea' }

export const TEMPIO: Scenery = {
  neon: ['ODISSEA', 'PER TE ♥'],
  defs: DEFS,
  wall: sea,
  prop: brazier,
  backdrop: voyage,
  overlay: shore,
  gadget: { pixels: LYRE, colors: LYRE_COLORS },
}
