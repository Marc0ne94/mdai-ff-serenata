import type { Scenery } from '../draw'
import { dropLights, n1, random, sec } from '../draw'
import type { Song } from '../song'

// The scenery of «Ogni notte, tutte le notti», HANA's night shift. In the
// window the city falls asleep: its windows go dark one by one, the last
// office when the line about its light is sung, and the stars come out; the
// sky pales in the closing bars, the morning when everything is in its place.
// Beside the singer HANA's rack: a screen with a savepoint bar that fills
// every two bars from the first words, its disks blinking softly, the BACKUP
// unit lit and turning from the line that sings of it, a glow in the drops.
// A cup of coffee for the singer's hand: it stays awake.

const DEFS = `<defs>
<linearGradient id="turnoSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1030"/><stop offset="1" stop-color="#1e2452"/></linearGradient>
<linearGradient id="turnoMorning" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d8fd6"/><stop offset="1" stop-color="#f2b38a"/></linearGradient>
<radialGradient id="turnoGlow"><stop offset="0" stop-color="#3fb950" stop-opacity="0.5"/><stop offset="1" stop-color="#3fb950" stop-opacity="0"/></radialGradient>
</defs>`

const MONO = "Menlo, 'SF Mono', monospace"
const GREEN = '#3fb950'

// When a line that holds `word` starts, or undefined.
function sungAt(song: Song, word: string) {
  return song.lines.find(line => line.syls.map(s => s.text).join('').toLowerCase().includes(word))?.start
}

// ---------- the city falling asleep in the window ----------

function city(song: Song) {
  const r = random(1216)
  // The last office goes dark a beat into the line about its light; the
  // others before it, one by one from the first bar.
  const last = (sungAt(song, 'luce') ?? song.lines[0]!.start) + song.beat
  const towers: [number, number, number][] = [[612, 58, 14], [628, 44, 13], [643, 64, 15], [660, 50, 14], [676, 60, 20]]
  let windows = ''
  const lit: [number, number][] = []
  for (const [x, top, w] of towers) {
    for (let y = top + 5; y < 94; y += 7) {
      for (let wx = x + 3; wx + 3 <= x + w - 2; wx += 5) if (r() < 0.45) lit.push([wx, y])
    }
  }
  lit.forEach(([x, y], i) => {
    const off = i === lit.length - 1 ? last : (last * (i + 1)) / lit.length - r() * song.beat
    windows += `<rect x="${x}" y="${y}" width="2.6" height="3.2" fill="#ffd27a"><set attributeName="fill" to="#20264a" begin="${sec(off)}" fill="freeze"/></rect>`
  })
  const buildings = towers.map(([x, top, w]) => `<rect x="${x}" y="${top}" width="${w}" height="${98 - top}" fill="#141833"/>`).join('')
  // The stars, once the city is dark.
  let stars = ''
  for (let i = 0; i < 9; i++) {
    stars +=
      `<circle cx="${n1(614 + r() * 80)}" cy="${n1(24 + r() * 26)}" r="${n1(0.5 + r() * 0.5)}" fill="#fff" opacity="0">` +
      `<animate attributeName="opacity" values="0.3;1;0.3" dur="${n1(2 + r() * 2)}s" begin="${sec(last + i * 0.3)}" repeatCount="indefinite"/></circle>`
  }
  const moon = `<circle cx="684" cy="32" r="6" fill="#f3ecd0"/><circle cx="686.5" cy="30.5" r="5.2" fill="#0b1030"/>`
  const morning =
    `<rect x="610" y="20" width="88" height="78" fill="url(#turnoMorning)" opacity="0">` +
    `<animate attributeName="opacity" from="0" to="0.85" begin="${sec(song.outroAt)}" dur="${sec(song.duration - song.outroAt)}" fill="freeze"/></rect>`
  // The moon and the stars fade as the morning comes, which is drawn over them.
  const night = `<g>${moon}${stars}<animate attributeName="opacity" from="1" to="0" begin="${sec(song.outroAt)}" dur="${sec(song.duration - song.outroAt)}" fill="freeze"/></g>`
  return (
    `<rect x="606" y="16" width="96" height="86" fill="#2a2d36"/><rect x="610" y="20" width="88" height="78" fill="url(#turnoSky)"/>` +
    `${night}${morning}${buildings}${windows}`
  )
}

// ---------- HANA's rack ----------

function rack(song: Song) {
  const lights = dropLights(song)
  const start = song.lines[0]!.start
  const glow =
    `<circle cx="300" cy="400" r="170" fill="url(#turnoGlow)" opacity="0">` +
    `<set attributeName="opacity" to="0.9" begin="${lights.on}"/><set attributeName="opacity" to="0" begin="${lights.off}"/></circle>`
  // The screen: HANA online, and a savepoint every two bars.
  const screen =
    `<rect x="215" y="268" width="170" height="68" rx="4" fill="#0a1410" stroke="#2c3a48" stroke-width="3"/>` +
    `<text x="228" y="292" font-family="${MONO}" font-weight="700" font-size="18" fill="${GREEN}">HANA</text>` +
    `<circle cx="368" cy="286" r="5" fill="${GREEN}"><animate attributeName="opacity" values="1;0.4;1" dur="${sec(2 * song.beat)}" repeatCount="indefinite"/></circle>` +
    `<text x="228" y="310" font-family="${MONO}" font-size="11" fill="#7ee787">SAVEPOINT</text>` +
    `<rect x="228" y="317" width="144" height="8" fill="#16261c"/>` +
    `<rect x="228" y="317" width="0" height="8" fill="${GREEN}">` +
    `<animate attributeName="width" values="0;144" dur="${sec(2 * song.bar)}" begin="${sec(start)}" end="${sec(song.outroAt)}" repeatCount="indefinite"/></rect>`
  // The disks, each blinking at its own pace.
  let disks = ''
  for (let i = 0; i < 5; i++) {
    const y = 350 + i * 28
    disks +=
      `<rect x="215" y="${y}" width="170" height="22" rx="2" fill="#262f3d" stroke="#3a4658" stroke-width="2"/>` +
      `<rect x="228" y="${y + 8}" width="60" height="5" fill="#1a2029"/>` +
      `<rect x="350" y="${y + 8}" width="6" height="6" fill="#7dd3fc"><animate attributeName="opacity" values="1;0.2;1" dur="${sec((i + 2) * song.beat)}" begin="${sec(start + i * 0.2)}" repeatCount="indefinite"/></rect>` +
      `<rect x="364" y="${y + 8}" width="6" height="6" fill="${GREEN}"/>`
  }
  // The backup unit: dark until the line sings of it, then lit, its reel turning.
  const backup = sungAt(song, 'backup')
  const unit =
    `<rect x="215" y="492" width="170" height="40" rx="2" fill="#262f3d" stroke="#3a4658" stroke-width="2"/>` +
    `<text x="228" y="517" font-family="${MONO}" font-weight="700" font-size="13" fill="#4a5668">BACKUP` +
    (backup === undefined ? '' : `<set attributeName="fill" to="#ffd166" begin="${sec(backup)}" fill="freeze"/>`) +
    `</text><g transform="translate(355 512)"><circle r="12" fill="#1a2029" stroke="#4a5668" stroke-width="2"/>` +
    `<rect x="-1.5" y="-11" width="3" height="10" fill="#4a5668">` +
    (backup === undefined ? '' : `<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="1.2s" begin="${sec(backup)}" repeatCount="indefinite"/>`) +
    `</rect></g>`
  return (
    `${glow}<ellipse cx="300" cy="545" rx="130" ry="6" fill="#000" opacity="0.3"/>` +
    `<rect x="200" y="252" width="200" height="293" rx="6" fill="#1d2430" stroke="#3a4658" stroke-width="4"/>` +
    `${screen}${disks}${unit}`
  )
}

// ---------- the cup of coffee for the singer's hand ----------

const CUP = [
  '.........',
  '...S..S..',
  '..S..S...',
  '...S..S..',
  '.........',
  '.WWWWWW..',
  '.WKKKKWW.',
  '.WWWWWW.W',
  '.WWWWWW.W',
  '.WWWWWWW.',
  '..WWWW...',
  '.PPPPPP..',
  '.........',
  '.........',
  '.........',
]
const CUP_COLORS: Record<string, string> = { S: '#cfd8e3', W: '#f4f1ea', K: '#5a3a24', P: '#b8c4d6' }

export const TURNO: Scenery = {
  neon: ['OGNI NOTTE', 'TUTTE LE NOTTI'],
  defs: DEFS,
  wall: city,
  prop: rack,
  gadget: { pixels: CUP, colors: CUP_COLORS },
}
