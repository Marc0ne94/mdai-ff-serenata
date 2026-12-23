import type { Scenery } from '../draw'
import { box, extra, GOLD, lineAt, n1, ORANGE, random, sec, WIDTH, wordAt } from '../draw'
import type { Song } from '../song'

// The scenery of HANA di notte: the city at night through the window, one
// office still lit, turning to dawn as the song ends; beside the singer a
// database server whose columns of memory pulse with the band and turn green;
// an alarm clock for the singer's hand. The moon leaves the window with the
// first line and crosses the whole wall, a Claude at work on it; from the line
// about the data flying, columns of light rise behind the band with the data in
// them, and a few Claudes it carries off; in the morning, when the sun comes up
// behind the singer, the night's report is rolled out across the stage, as a
// carpet.

const DEFS = `<defs>
<clipPath id="hanaWindow"><rect x="610" y="20" width="88" height="78"/></clipPath>
<linearGradient id="hanaDawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b7fd0"/><stop offset="0.7" stop-color="#e98f86"/><stop offset="1" stop-color="#ffc56b"/></linearGradient>
<radialGradient id="hanaHalo"><stop offset="0.3" stop-color="#f3ecd0" stop-opacity="0.4"/><stop offset="1" stop-color="#f3ecd0" stop-opacity="0"/></radialGradient>
<linearGradient id="hanaColumn" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#2ee6c0" stop-opacity="0.75"/><stop offset="1" stop-color="#4f8dff" stop-opacity="0.08"/></linearGradient>
<clipPath id="hanaWall"><rect y="23" width="1080" height="127"/></clipPath>
<radialGradient id="hanaGlow"><stop offset="0" stop-color="#58d6b0" stop-opacity="0.7"/><stop offset="1" stop-color="#58d6b0" stop-opacity="0"/></radialGradient>
</defs>`

// When the moon leaves the window: with the first words.
const moonAt = (song: Song) => song.lines[0]?.start ?? 0

// ---------- the city in the window ----------

function city(song: Song) {
  const r = random(97)
  const dawn = song.finaleAt
  const morning = song.outroAt
  let stars = ''
  for (let i = 0; i < 10; i++) {
    stars += `<circle cx="${n1(613 + r() * 82)}" cy="${n1(23 + r() * 36)}" r="${n1(0.5 + r() * 0.5)}" fill="#fff"><animate attributeName="opacity" values="0.3;1;0.3" dur="${n1(2 + r() * 2)}s" repeatCount="indefinite"/></circle>`
  }
  const starsFade = `<g>${stars}<animate attributeName="opacity" from="1" to="0" begin="${sec(dawn)}" dur="${sec(morning - dawn)}" fill="freeze"/></g>`
  // The moon, until it leaves for the wall, where the sun comes up too.
  const moon =
    `<g><set attributeName="visibility" to="hidden" begin="${sec(moonAt(song))}" fill="freeze"/>` +
    `<circle cx="628" cy="34" r="6" fill="#f3ecd0"/><circle cx="630.5" cy="32.5" r="5.2" fill="#1d1846"/></g>`
  const dawnSky =
    `<rect x="610" y="20" width="88" height="78" fill="url(#hanaDawn)" opacity="0">` +
    `<animate attributeName="opacity" from="0" to="1" begin="${sec(dawn)}" dur="${sec(morning + 2 - dawn)}" fill="freeze"/></rect>`
  // The towers, a few windows lit, and one office lit all night: the one that works.
  let towers = ''
  const shapes: [number, number, number][] = [[610, 60, 14], [626, 48, 12], [640, 66, 16], [658, 54, 13], [673, 62, 25]]
  for (const [x, top, w] of shapes) {
    towers += box(x, top, w, 98 - top, '#120c26')
    for (let wy = top + 4; wy < 94; wy += 7) {
      for (let wx = x + 3; wx < x + w - 2; wx += 5) if (r() < 0.25) towers += box(wx, wy, 2, 3, '#f7c96b', ' opacity="0.7"')
    }
  }
  const office =
    `<rect x="661" y="70" width="2.4" height="3.4" fill="#9ff0d4"><animate attributeName="opacity" values="1;0.6;1" dur="${sec(2 * song.beat)}" repeatCount="indefinite"/></rect>`
  return (
    `<rect x="606" y="16" width="96" height="86" fill="#3a2a55"/>` +
    `<g clip-path="url(#hanaWindow)"><rect x="610" y="20" width="88" height="78" fill="url(#night)"/>${starsFade}${moon}${dawnSky}${towers}${office}</g>` +
    `<rect x="653" y="20" width="2" height="78" fill="#3a2a55"/>`
  )
}

// ---------- the server beside the singer ----------

const BARS = 6

function server(song: Song) {
  const top = 290
  const r = random(101)
  // Its columns of memory: blue while the night's work runs, green from the
  // bloom, each pulsing on its own beat from the bass's entry.
  let columns = ''
  for (let i = 0; i < BARS; i++) {
    const x = 232 + i * 24
    const levels = Array.from({ length: 4 }, () => n1(0.35 + r() * 0.65)).join(';')
    columns +=
      `<rect x="${x}" y="350" width="16" height="118" fill="#1a1e28"/>` +
      `<g transform="translate(${x} 468)"><g transform="scale(1 0.3)">` +
      `<animateTransform attributeName="transform" type="scale" values="${levels
        .split(';')
        .map(v => `1 ${v}`)
        .join(';')}" dur="${sec(2 * song.beat)}" begin="${sec(2 * song.bar + i * 0.1)}" end="${sec(song.outroAt + 2)}" repeatCount="indefinite"/>` +
      `<rect x="0" y="-118" width="16" height="118" fill="#3b82f6"><set attributeName="fill" to="#3fb950" begin="${sec(song.bloomAt + i * 0.15)}" fill="freeze"/></rect></g></g>`
  }
  let leds = ''
  for (let i = 0; i < 8; i++) {
    leds += `<circle cx="${236 + i * 18}" cy="490" r="3" fill="${i % 3 ? '#7ee787' : '#ffd166'}"><animate attributeName="opacity" values="1;0.2;1" dur="${n1(0.4 + r() * 0.9)}s" repeatCount="indefinite"/></circle>`
  }
  const display =
    `<rect x="228" y="${top + 12}" width="144" height="30" rx="3" fill="#0b0f16"/>` +
    `<text x="240" y="${top + 34}" font-family="Menlo, 'SF Mono', monospace" font-weight="700" font-size="18" letter-spacing="3" fill="#7ee787">HANA</text>` +
    `<rect x="318" y="${top + 20}" width="9" height="15" fill="#7ee787"><animate attributeName="opacity" values="1;0" dur="0.8s" calcMode="discrete" repeatCount="indefinite"/></rect>`
  const body =
    `<ellipse cx="300" cy="545" rx="100" ry="6" fill="#000" opacity="0.3"/>` +
    `<rect x="214" y="${top}" width="172" height="245" rx="6" fill="#262c3a" stroke="#3d4558" stroke-width="3"/>` +
    `<rect x="226" y="508" width="148" height="4" fill="#3d4558"/><rect x="226" y="518" width="148" height="4" fill="#3d4558"/>`
  const glow =
    `<circle cx="300" cy="400" r="130" fill="url(#hanaGlow)" opacity="0">` +
    `<animate attributeName="opacity" from="0" to="0.6" begin="${sec(song.finaleAt)}" dur="1.5s" fill="freeze"/>` +
    `<animate attributeName="opacity" values="0.45;0.8;0.45" dur="${sec(2 * song.beat)}" begin="${sec(song.finaleAt + 1.5)}" end="${sec(song.outroAt + 2)}" repeatCount="indefinite"/></circle>`
  // Bits of data rising from the server through the finale, gone before the close.
  let data = ''
  for (let i = 0; i < 12; i++) {
    const begin = [0, 1, 2]
      .map(k => song.finaleAt + i * 0.4 + k * 3.6)
      .filter(t => t + 2.6 <= song.outroAt + 0.5)
      .map(sec)
      .join(';')
    if (!begin) continue
    const dx = Math.round((r() - 0.5) * 140)
    data +=
      `<g transform="translate(${n1(250 + r() * 100)} 300)"><rect x="-4" y="-4" width="8" height="8" fill="${i % 2 ? '#7ee787' : '#7dd3fc'}" opacity="0">` +
      `<animateTransform attributeName="transform" type="translate" values="0 0;${dx / 2} -90;${dx} -180" dur="2.6s" begin="${begin}"/>` +
      `<animate attributeName="opacity" values="0;1;0.8;0" keyTimes="0;0.1;0.6;1" dur="2.6s" begin="${begin}"/></rect></g>`
  }
  return `${glow}${body}${display}${columns}${leds}${data}`
}

// ---------- what comes out behind the band ----------

// The moon crossing the wall from the window to the other side, grown big, a
// Claude sitting in it with its laptop: over the drummer's head, then under the
// sign, right above the singer at the line «il mondo dorme, lei lavora».
function moon(song: Song) {
  const from = moonAt(song)
  const laptop = box(1.4, 4.2, 5.2, 2.8, '#1c2638') + box(1.8, 4.5, 4.4, 2.1, '#2ee6c0')
  return (
    `<g opacity="0"><set attributeName="opacity" to="1" begin="${sec(from)}" fill="freeze"/><animate attributeName="opacity" from="1" to="0" begin="${sec(song.finaleAt)}" dur="1.2s" fill="freeze"/>` +
    `<g><animateMotion path="M988 34C950 34 920 50 850 50H700C672 50 668 84 620 84H440C400 84 380 62 330 62H212" begin="${sec(from)}" dur="${sec(song.finaleAt + 1 - from)}" fill="freeze"/>` +
    `<g transform="scale(0.2)"><animateTransform attributeName="transform" type="scale" values="0.2;1" begin="${sec(from)}" dur="3.6s" fill="freeze"/>` +
    `<circle r="66" fill="url(#hanaHalo)"/><path d="M19 -23A30 30 0 1 0 19 23A25 25 0 1 1 19 -23Z" fill="#f3ecd0"/><circle cx="-23" cy="-4" r="3" fill="#d9cfa8"/><circle cx="-17" cy="13" r="4" fill="#d9cfa8"/>` +
    `${extra({ x: 7, feet: 23, u: 3.4, front: laptop })}</g></g></g>`
  )
}

// Columns of light with the data flying up in them, one more on every beat
// from the line that sings of it until the finale, clear of the sign; in some
// of them a Claude that held on to its piece of data goes up with it.
function columns(song: Song) {
  const at = lineAt(song, 'volano')
  if (at === undefined) return ''
  const digits = [...'10011010'].map(d => `<tspan x="0" dy="-19">${d}</tspan>`).join('')
  const column =
    `<g id="hanaData"><animate attributeName="opacity" from="1" to="0" begin="${sec(song.finaleAt)}" dur="0.8s" fill="freeze"/><rect x="-14" y="-127" width="28" height="127" fill="url(#hanaColumn)"/>` +
    `<text y="95" font-family="Menlo, 'SF Mono', monospace" font-weight="700" font-size="17" text-anchor="middle" fill="#dffff6"><animateTransform attributeName="transform" type="translate" values="0 0;0 -76" dur="${sec(4 * song.beat)}" begin="${sec(at)}" end="${sec(song.finaleAt + 1)}" repeatCount="indefinite"/>${digits}${digits}</text></g>`
  const rise = [212, 830, 404, 936, 112, 742, 318]
    .map((x, i) =>
      `<g transform="translate(${x} 150)"><g transform="scale(1 0)"><animateTransform attributeName="transform" type="scale" values="1 0;1 1" begin="${sec(at + i * song.beat)}" dur="0.7s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".2 .8 .3 1"/>${i ? `<use href="#hanaData"/>` : column}</g></g>`,
    )
    .join('')
  const load = box(-0.2, -6.4, 8.4, 5, '#7dd3fc') + `<text x="4" y="-2.5" font-family="Menlo, 'SF Mono', monospace" font-weight="700" font-size="4.4" text-anchor="middle" fill="#0b1030">01</text>`
  const arms = box(-1.4, -1.6, 1.4, 4.4, ORANGE) + box(8, -1.6, 1.4, 4.4, ORANGE)
  const flyer = `<g id="hanaFlyer">${extra({ x: 0, feet: 0, u: 4, walk: { step: 0.2, begin: sec(at), end: sec(song.finaleAt) }, arms, front: load })}</g>`
  const flying = [[212, 1], [830, 3.4], [404, 6.6], [936, 9], [212, 11.6]]
    .map(([x = 0, wait = 0], i) =>
      `<g transform="translate(${x} 260)"><animateTransform attributeName="transform" type="translate" values="${x} 210;${x + 7} 130;${x - 7} 70;${x} -10" begin="${sec(at + wait)}" dur="5s"/>${i ? `<use href="#hanaFlyer"/>` : flyer}</g>`,
    )
    .join('')
  return `<g clip-path="url(#hanaWall)">${rise}${flying}</g>`
}

// The night's report, a strip of printer paper as long as the stage: a Claude
// rolls it out under everybody's feet when the night is over. Its words are
// where nothing stands before them, the red button included.
function report(song: Song) {
  if (wordAt(song, 'report') === undefined) return ''
  const from = song.outroAt - 1.4
  const dur = 3.6
  const text = (x: number, words: string) => `<text x="${x}" y="216">${words}</text>`
  const paper =
    `<rect y="197" width="${WIDTH}" height="26" fill="#f6f3ea"/><path d="M0 206.5H${WIDTH}M0 213.5H${WIDTH}" stroke="#cfeadb" stroke-width="4"/>` +
    `<path d="M6 200H${WIDTH}M6 220.5H${WIDTH}" stroke="#8d93a3" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="0 12"/>` +
    `<g font-family="Menlo, 'SF Mono', monospace" font-weight="700" font-size="17" fill="#17402a">${text(24, 'REPORT DELLA NOTTE')}${text(262, 'PRONTO ✓')}${text(626, 'TUTTO QUADRA')}${text(984, '0 ERRORI')}</g>`
  const roll =
    `<g transform="translate(0 204)"><circle r="18" fill="#fffdf6" stroke="#b9b29f" stroke-width="1.5"/><g><animateTransform attributeName="transform" type="rotate" values="0;360" begin="${sec(from)}" dur="0.6s" repeatCount="${Math.ceil(dur / 0.6)}"/>` +
    `<path d="M0 0C6 -4 8 5 0 8C-10 9 -13 -6 -4 -12C6 -16 15 -8 14 2" stroke="#8fbfa5" stroke-width="2.4" fill="none"/></g></g>`
  return (
    `<clipPath id="hanaReport"><rect y="190" width="0" height="34"><animate attributeName="width" values="0;${WIDTH}" begin="${sec(from)}" dur="${sec(dur)}" fill="freeze"/></rect></clipPath>` +
    `<g clip-path="url(#hanaReport)">${paper}</g>` +
    `<g transform="translate(-40 0)"><animateTransform attributeName="transform" type="translate" values="0 0;${WIDTH} 0" begin="${sec(from)}" dur="${sec(dur)}"/>` +
    `<animateTransform attributeName="transform" type="translate" values="${WIDTH} 0;${WIDTH + 90} 0" begin="${sec(from + dur)}" dur="0.3s" fill="freeze"/>` +
    `${extra({ x: -40, feet: 220, u: 5, walk: { step: 0.12, begin: sec(from), end: sec(from + dur) }, arms: box(8, 2, 3, 1.5, ORANGE), front: box(-0.3, -0.7, 8.6, 1, GOLD) })}${roll}</g>`
  )
}

// ---------- the alarm clock for the singer's hand ----------

const CLOCK = [
  '.........',
  '.........',
  '.........',
  '.........',
  '.B.....B.',
  '.BB...BB.',
  '..CCCCC..',
  '.CWWWWWC.',
  '.CWWKWWC.',
  '.CWWKKWC.',
  '.CWWWWWC.',
  '..CCCCC..',
  '..L...L..',
  '.........',
  '.........',
]
const CLOCK_COLORS: Record<string, string> = { B: '#ffd166', C: '#d8402f', W: '#f4f1ea', K: '#1a1410', L: '#8a2a1f' }

export const HANA: Scenery = {
  neon: ['HANA DI NOTTE', 'PER TE ♥'],
  defs: DEFS,
  wall: city,
  prop: server,
  backdrop: song => columns(song) + moon(song) + report(song),
  gadget: { pixels: CLOCK, colors: CLOCK_COLORS },
}
