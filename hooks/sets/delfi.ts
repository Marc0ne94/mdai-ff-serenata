import { climaxAt } from '../chaos'
import type { Scenery } from '../draw'
import { blocks, box, extra, FONT, lap, lineAt, n1, random, sec, wordAt } from '../draw'
import type { Song } from '../song'

// The scenery of Socrates at Delphi: in the window Mount Parnassus at dusk,
// Apollo's temple on its slope and the oracle's vapours, which leave the window
// and drift over the floor, and in the line of the answer take the shape of the
// god and sing it: a pilgrim under the window has just asked who is last in the
// queue, and is back at the end. Beside the singer a marble bust of Socrates,
// bald, snub-nosed and bearded, whose eyes follow the show; at «io so» a light
// comes on over his head, and at «non credo» it fails. A great question mark of
// light rises for each «domando», the first from him; on the last note before the
// finale the sun's chariot comes out of the window, and on its downbeat it dives
// behind the band, under the neon sign: the vapours clear, the questions go out, a
// laurel falls on Socrates, who tips it as the band bows. An oil lamp for the
// singer's hand.

const DEFS = `<defs>
<clipPath id="delfiWindow"><rect x="610" y="20" width="88" height="78"/></clipPath>
<linearGradient id="delfiSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1640"/><stop offset="0.6" stop-color="#5a3a6e"/><stop offset="1" stop-color="#c9707a"/></linearGradient>
<radialGradient id="delfiGlow"><stop offset="0" stop-color="#ffe3a0" stop-opacity="0.75"/><stop offset="1" stop-color="#ffe3a0" stop-opacity="0"/></radialGradient>
<linearGradient id="delfiRay" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffd27a" stop-opacity="0.8"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></linearGradient>
<linearGradient id="delfiWake"><stop offset="0" stop-color="#ffd27a" stop-opacity="0.7"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></linearGradient>
<radialGradient id="delfiFog"><stop offset="0" stop-color="#cdbfe8" stop-opacity="0.6"/><stop offset="1" stop-color="#cdbfe8" stop-opacity="0"/></radialGradient>
<linearGradient id="delfiGod" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1ebff" stop-opacity="0.95"/><stop offset="0.6" stop-color="#b9a3ea" stop-opacity="0.8"/><stop offset="1" stop-color="#a88fe0" stop-opacity="0.35"/></linearGradient>
<g id="delfiBank">${[[60, 4, 130, 26], [230, -5, 120, 20], [400, 5, 140, 28], [590, -3, 130, 22], [770, 6, 135, 27], [940, -4, 140, 22]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#delfiFog)"/>`).join('')}</g>
<path id="delfiAsk" d="M -19 -20 C -19 -48 21 -48 20 -20 C 19 -2 0 -4 0 18" fill="none" stroke-linecap="round"/>
</defs>`

// A move through `stops`, each a second of the song and where it is by then,
// going evenly from one to the next.
export function moves(type: 'translate' | 'scale', stops: readonly (readonly [number, string])[], rest = '') {
  const from = stops[0]?.[0] ?? 0
  const span = (stops.at(-1)?.[0] ?? from) - from
  return `<animateTransform attributeName="transform" type="${type}" values="${stops.map(([, value]) => value).join(';')}" keyTimes="${stops.map(([t]) => +((t - from) / span).toFixed(4)).join(';')}" dur="${sec(span)}" begin="${sec(from)}"${rest}/>`
}

// Rows of pixels of size `p` as one shape for each colour, a box for every run of it.
function sprite(rows: readonly string[], colors: Readonly<Record<string, string>>, p: number, x0 = 0, y0 = 0) {
  return Object.entries(colors)
    .map(([c, fill]) => {
      const runs = rows.flatMap((row, y) =>
        [...row.matchAll(new RegExp(`${c}+`, 'g'))].map(run => [x0 + (run.index ?? 0) * p, y0 + y * p, run[0].length * p, p] as const),
      )
      return runs.length > 0 ? blocks(fill, ...runs) : ''
    })
    .join('')
}

// ---------- Parnassus in the window ----------

const TEMPLE = { x: 664, y: 74 }

function parnassus(song: Song) {
  const r = random(113)
  let stars = ''
  for (let i = 0; i < 9; i++) {
    stars += `<circle cx="${n1(613 + r() * 82)}" cy="${n1(23 + r() * 28)}" r="${n1(0.5 + r() * 0.5)}" fill="#fff"><animate attributeName="opacity" values="0.3;1;0.3" dur="${n1(2 + r() * 2)}s" repeatCount="indefinite"/></circle>`
  }
  const mountains =
    `<path d="M 610 80 L 632 46 L 646 62 L 668 34 L 698 70 L 698 98 L 610 98 Z" fill="#2a2142"/>` +
    `<path d="M 610 90 L 640 70 L 660 80 L 698 64 L 698 98 L 610 98 Z" fill="#1c1630"/>`
  // The temple of Apollo, small on the slope: steps, six columns, a pediment.
  const columns = [0, 1, 2, 3, 4, 5].map(i => box(TEMPLE.x - 10 + i * 4, TEMPLE.y - 9, 1.6, 9, '#e8dcc8')).join('')
  const temple =
    box(TEMPLE.x - 12, TEMPLE.y, 25, 2, '#e8dcc8') + columns + box(TEMPLE.x - 12, TEMPLE.y - 11, 25, 2, '#e8dcc8') +
    `<path d="M ${TEMPLE.x - 12} ${TEMPLE.y - 11} L ${TEMPLE.x + 0.5} ${TEMPLE.y - 17} L ${TEMPLE.x + 13} ${TEMPLE.y - 11} Z" fill="#e8dcc8"/>`
  // The oracle's vapours, rising from the temple all song long.
  let vapours = ''
  for (let i = 0; i < 4; i++) {
    const begin = n1(i * 1.1)
    vapours +=
      `<path d="M ${TEMPLE.x} ${TEMPLE.y - 14} q -4 -6 0 -12 q 4 -6 0 -12" stroke="#d9cfe8" stroke-width="1.6" fill="none" opacity="0">` +
      `<animateTransform attributeName="transform" type="translate" values="0 0;${i % 2 ? 4 : -4} -14" dur="4.4s" begin="${begin}s" repeatCount="indefinite"/>` +
      `<animate attributeName="opacity" values="0;0.6;0" dur="4.4s" begin="${begin}s" repeatCount="indefinite"/></path>`
  }
  // The answer: golden rays from the temple through the finale.
  const rays = [-50, -25, 0, 25, 50]
    .map(
      (a, i) =>
        `<polygon points="${TEMPLE.x - 2},${TEMPLE.y - 12} ${TEMPLE.x + 2},${TEMPLE.y - 12} ${TEMPLE.x + 7},${TEMPLE.y - 62} ${TEMPLE.x - 7},${TEMPLE.y - 62}" fill="url(#delfiRay)" transform="rotate(${a} ${TEMPLE.x} ${TEMPLE.y - 12})" opacity="0">` +
        `<animate attributeName="opacity" from="0" to="0.8" begin="${sec(song.finaleAt + i * 0.15)}" dur="1.2s" fill="freeze"/>` +
        `<animate attributeName="opacity" values="0.8;0.4;0.8" dur="${lap(2 * song.beat)}" begin="${sec(song.finaleAt + 1.5)}" end="${sec(song.outroAt + 3)}" repeatCount="indefinite"/></polygon>`,
    )
    .join('')
  return (
    `<rect x="606" y="16" width="96" height="86" fill="#3a2a55"/>` +
    `<g clip-path="url(#delfiWindow)"><rect x="610" y="20" width="88" height="78" fill="url(#delfiSky)"/>${stars}${mountains}${rays}${temple}${vapours}</g>`
  )
}

// ---------- the vapours on the stage ----------

// Where the temple of the window is on the stage: all that leaves it starts there.
const DOOR = { x: TEMPLE.x + 360, y: TEMPLE.y - 12 }

// Vapours, until the sun of the finale clears them.
const cleared = (song: Song, drawing: string) =>
  `<g><animate attributeName="opacity" from="1" to="0" begin="${sec(song.finaleAt)}" dur="2.4s" fill="freeze"/>${drawing}</g>`

// A bank of them over the floor at `y`, `speed` units a second: it comes in
// from under the window as Delphi is named, crosses the stage and keeps passing.
function bank(song: Song, y: number, size: number, speed: number) {
  const from = lineAt(song, 'delfi')
  if (from === undefined) return ''
  const width = 1080 * size
  const crossed = from + 1000 / speed
  return (
    `<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="${sec(from)}" dur="2s" fill="freeze"/>` +
    `<g transform="translate(0 ${y})"><g transform="translate(1500 0)">` +
    `<animateTransform attributeName="transform" type="translate" from="1000 0" to="0 0" begin="${sec(from)}" dur="${sec(1000 / speed)}" fill="freeze"/>` +
    `<animateTransform attributeName="transform" type="translate" from="0 0" to="${-width} 0" begin="${sec(crossed)}" end="${sec(song.finaleAt + 2.5)}" dur="${lap(width / speed)}" repeatCount="indefinite"/>` +
    `<g transform="scale(${size})"><use href="#delfiBank"/><use href="#delfiBank" x="1080"/></g></g></g></g>`
  )
}

// What pours out of the window and down the wall, to feed the bank.
function pour(song: Song) {
  const from = lineAt(song, 'delfi')
  if (from === undefined) return ''
  return [0, 0.8, 1.6, 2.4]
    .map(wait => {
      const when = `dur="3.2s" begin="${sec(from - 1 + wait)}" end="${sec(song.finaleAt + 2.5)}" repeatCount="indefinite"`
      return (
        `<g opacity="0"><animateMotion path="M ${DOOR.x} ${DOOR.y} C 1018 76 1016 92 1014 112 S 1004 158 960 170" ${when}/>` +
        `<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.2;0.7;1" ${when}/>` +
        `<ellipse rx="80" ry="50" fill="url(#delfiFog)"><animateTransform attributeName="transform" type="scale" values="0.1 0.1;0.5 0.5;0.6 0.6;1.3 0.6" keyTimes="0;0.35;0.6;1" ${when}/></ellipse></g>`
      )
    })
    .join('')
}

// ---------- the god of the oracle ----------

// The vapours take his shape, a Claude of smoke still tied to the window, and
// he sings the line of the answer himself; then the window draws him back.
function god(song: Song) {
  const line = song.lines.find(({ start }) => start === lineAt(song, 'nessuno'))
  if (!line) return ''
  const span = line.end - line.start
  const sung = line.syls.flatMap(({ start, end, open }) => [[start, 2 * open], [end - 0.08, 0.3]] as const)
  const mouth =
    `<rect x="2.6" y="3" width="2.8" height="0.3" fill="#4a3170"><animate attributeName="height" values="${sung.map(([, h]) => n1(h)).join(';')};0.3" keyTimes="${sung.map(([t]) => ((t - line.start) / span).toFixed(3)).join(';')};1" dur="${sec(span)}" begin="${sec(line.start)}" calcMode="discrete"/></rect>`
  const bob = `<animateTransform attributeName="transform" type="translate" values="0 0;0 -0.6;0 0" dur="${lap(2 * song.beat)}" begin="${sec(line.start - 1)}" end="${sec(line.end + 1)}" repeatCount="indefinite"/>`
  // He shakes his head as he says it: nobody.
  const no = `<animateTransform attributeName="transform" type="rotate" values="0 4 6;-7 4 6;7 4 6;-7 4 6;7 4 6;0 4 6" dur="1.9s" begin="${sec(line.start)}"/>`
  const rays = `<path d="M 0 0 L -1 -1.4 L 1.4 0 Z M 1.7 0 L 1.4 -2 L 3 0 Z M 3.3 0 L 4 -2.5 L 4.7 0 Z M 5 0 L 6.6 -2 L 6.3 0 Z M 6.6 0 L 9 -1.4 L 8 0 Z" fill="#ffe08a"/>`
  const smoke = `<path d="M 0 0 h 8 v 6 h -8 Z M -2 2 h 2 v 2 h -2 Z M 8 2 h 2 v 2 h -2 Z M 0 6 C 1 9.4 5 10.6 9 9.6 S 17 7 23 3.5 C 18 6 13 7.6 8 6 Z" fill="url(#delfiGod)"/>`
  return (
    `<g transform="translate(${DOOR.x} ${DOOR.y})"><g transform="scale(0)">` +
    `<animateTransform attributeName="transform" type="scale" values="0;1.08;1" keyTimes="0;0.75;1" dur="1s" begin="${sec(line.start - 1)}" fill="freeze"/>` +
    `<animateTransform attributeName="transform" type="scale" values="1;1.06;0" keyTimes="0;0.3;1" dur="0.8s" begin="${sec(line.end)}" fill="freeze"/>` +
    `<g transform="translate(${840 - DOOR.x} ${36 - DOOR.y}) scale(8)"><g>${bob}<g>${no}${smoke}${rays}${blocks('#ffb627', [1, 1, 1.4, 1.4], [5.6, 1, 1.4, 1.4])}${mouth}</g></g></g></g></g>`
  )
}

// ---------- the pilgrim ----------

// He comes in under the window, his bundle on a stick, finds nobody there, looks
// one way and the other and asks who is last in the queue. The next line is the
// god's answer: nobody. He hears him out, leaps, and runs for it. When all is
// quiet again he is back, beside the button nobody should touch, and asks whether
// it is his turn: in Italian, the same word.
function pilgrim(song: Song) {
  const [named, asks, god, heard] = [wordAt(song, 'delfi'), wordAt(song, 'chi è'), lineAt(song, 'nessuno'), wordAt(song, 'rispose')]
  if (named === undefined || asks === undefined || god === undefined || heard === undefined) return ''
  const [from, gone, back] = [named - 1, heard + 1.1, song.outroAt + 6]
  const [out, there] = ['1140 214', '1012 214']
  const path =
    moves('translate', [[from, out], [from + 1.4, there], [heard, there], [heard + 0.15, '1012 186'], [heard + 0.3, there], [gone, out]]) +
    moves('translate', [[back, out], [back + 1.4, there]], ' fill="freeze"')
  // Which way he faces: his bundle is always behind him.
  const turns = moves('scale', [[from, '1 1'], [from + 1.6, '-1 1'], [from + 2.1, '1 1'], [heard + 0.3, '-1 1'], [gone, '-1 1']], ' calcMode="discrete"')
  const walk = { step: 0.12, begin: [from, heard + 0.3, back].map(sec).join(';'), end: [from + 1.4, gone, back + 1.4].map(sec).join(';') }
  const bundle = `<path d="M7 5L12.6 -2.4" stroke="#a8743a" stroke-width="0.7"/><circle cx="12.8" cy="-2.6" r="2.5" fill="#e0405e"/>${blocks('#fff', [11.6, -3.8, 0.8, 0.8], [13.2, -2.6, 0.8, 0.8], [11.8, -1.8, 0.8, 0.8])}`
  const hat = blocks('#e8d5a0', [-2, -0.4, 12, 1], [1.4, -2, 5.2, 1.6]) + blocks('#8a4a2a', [1.4, -0.9, 5.2, 0.5])
  // What he says, in a bubble `w` wide that pops up, until a moment or to the end.
  const says = (text: string, w: number, at: number, until?: number) => {
    const up = [[at, '0'], [at + 0.2, '1.15'], [at + 0.32, '1']] as const
    return (
      `<g transform="scale(0)">${until === undefined ? moves('scale', up, ' fill="freeze"') : moves('scale', [...up, [until - 0.15, '1'], [until, '0']])}` +
      `<path d="M0 0l-5 -8H${-2 - w / 2}v-23h${w}v23H5z" fill="#fff"/><text x="-2" y="-15">${text}</text></g>`
    )
  }
  return (
    `<g transform="translate(${out})">${path}<g>${turns}${extra({ x: 0, feet: 0, u: 4.4, front: bundle + hat, walk })}</g>` +
    `<g transform="translate(0 -47)" font-family="${FONT}" font-weight="700" font-size="14" text-anchor="middle" fill="#213">${says("Chi è l'ultimo?", 112, asks, god)}${says('Tocca a me?', 96, back + 1.6)}</g></g>`
  )
}

// ---------- the questions ----------

// A question mark of light: three strokes of one line, from the halo to the core.
const ASK =
  [[24, '#ffb627', 0.16], [14, '#ffc859', 0.45], [6.5, '#fff6da', 1]]
    .map(([w, color, opacity]) => `<g stroke="${color}" stroke-width="${w}" opacity="${opacity}"><use href="#delfiAsk"/>`)
    .map((stroke, i) => `${stroke}{dot${i}}</g>`)
    .join('')
const ask = (dot: (i: number) => string) => ASK.replace(/\{dot(\d)\}/g, (_, i) => dot(Number(i)))

// It rises from behind the band to its place, sways there, and goes out at `until`.
function question(song: Song, x: number, y: number, at: number, until: number, drawing: string) {
  return (
    `<g transform="translate(${x} ${y})"><g transform="translate(0 200)"><animateTransform attributeName="transform" type="translate" values="0 120;0 -10;0 0" keyTimes="0;0.75;1" dur="1.5s" begin="${sec(at)}" fill="freeze" calcMode="spline" keySplines="0.2 0.7 0.4 1;0.4 0 0.6 1"/>` +
    `<g><animateTransform attributeName="transform" type="rotate" values="0;8;0;-8;0" dur="${lap(4 * song.beat)}" begin="${sec(at)}" end="${sec(until + 0.6)}" repeatCount="indefinite"/>` +
    `<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="${sec(at)}" dur="0.5s" fill="freeze"/>` +
    (until < song.outroAt ? `<animate attributeName="opacity" from="1" to="0" begin="${sec(until)}" dur="0.6s" fill="freeze"/>` : '') +
    `${drawing}</g></g></g></g>`
  )
}

// Two of them, as many as the times «domando» is sung, the first out of the
// bust's head, each until the sun passes it; in the closing bars a last one, its
// dot a heart: keep searching.
function questions(song: Song) {
  const plain = ask(() => `<path d="M 0 38 V 38.1" stroke-linecap="round"/>`)
  const asked = [[424, 90, 0.74], [854, 60, 0.88]].map(([x = 0, y = 0, size], i) => {
    const at = wordAt(song, 'domando', i)
    return at === undefined ? '' : question(song, x, y, at, sunAt(song, x + 90), `<g transform="scale(${size})">${plain}</g>`)
  })
  const heart = `<use href="#heart" fill="#ff4d78" stroke="none" transform="translate(0 30) scale(1.4)"/>`
  return asked.join('') + question(song, 378, 74, song.outroAt + 1, song.duration, ask(i => (i === 2 ? heart : '')))
}

// ---------- the sun's chariot ----------

// It is whole at WHOLE as the finale strikes, and from there goes at one speed,
// fast enough to be off the stage when the chaos comes: when it passes over `x`.
const WHOLE = 890
const FAR = -300
const sunAt = (song: Song, x: number) => song.finaleAt + (WHOLE - x) / 360

// A horse of light, its head to the left, in the colour of whoever draws it;
// its legs are two drawings, stretched and gathered, that take turns.
const HORSE = [
  '...W.W.............',
  '..WWWWM............',
  '.WWWWWMM...........',
  'WWWWWWWMM..........',
  'WW..WWWWMM......MM.',
  '....WWWWWWWWWWWWWMM',
  '.....WWWWWWWWWWWW.M',
  '.....WWWWWWWWWWWW.M',
  '......WWWWWWWWWWW..',
]
const STRETCHED = ['...WWWW......WWWW..', '.WWW............WWW', 'WW...............WW']
const GATHERED = ['.....WWW....WWW....', '....WW..W..W..WW...', '.....WW......WW....']

function chariot(song: Song) {
  const from = song.finaleAt - 2 * song.beat
  const dur = sunAt(song, FAR) - from
  const share = ((2 * song.beat) / dur).toFixed(3)
  const end = sec(from + dur)
  const gallop = `dur="${lap(song.beat / 2)}" begin="${sec(from)}" end="${end}" repeatCount="indefinite"`
  const legs = (rows: readonly string[], values: string) =>
    `<g visibility="hidden"><animate attributeName="visibility" values="${values}" calcMode="discrete" ${gallop}/>${sprite(rows, { W: 'inherit' }, 4, 0, 36)}</g>`
  const horse =
    `<defs><g id="delfiHorse">${sprite(HORSE, { W: 'inherit', M: '#ff9d1e' }, 4)}${blocks('#5a3206', [12, 8, 4, 4])}` +
    `${legs(STRETCHED, 'visible;hidden')}${legs(GATHERED, 'hidden;visible')}</g></defs>`
  const pair = [[-186, -26, '#ffcf5e', '4 38 26;-4 38 26;4 38 26'], [-160, -16, '#fffaf0', '-4 38 26;4 38 26;-4 38 26']]
    .map(([x, y, coat, rock]) => `<g transform="translate(${x} ${y})"><g><animateTransform attributeName="transform" type="rotate" values="${rock}" ${gallop}/><use href="#delfiHorse" fill="${coat}"/></g></g>`)
    .join('')
  // The sun is behind his head: a disc and its rays, turning.
  const sun =
    `<g transform="translate(2 -16)"><circle r="42" fill="none" stroke="#ffd166" stroke-width="12" stroke-dasharray="7 14.99"><animateTransform attributeName="transform" type="rotate" from="0" to="-30" dur="0.8s" begin="${sec(from)}" end="${end}" repeatCount="indefinite"/></circle><circle r="31" fill="#fff0bd"/></g>`
  const driver = `<g transform="translate(-16 -36) scale(4.6)">${blocks('#ffb627', [0, 0, 8, 9], [8, 2.4, 1.5, 2])}${blocks('#5a3206', [1, 1.2, 1, 1.4], [5.4, 1.2, 1, 1.4], [2.4, 3.2, 0.7, 0.7], [4.4, 3.2, 0.7, 0.7], [3.1, 3.9, 1.3, 0.7])}</g>`
  const car =
    `<path d="M -26 14 L -112 10" stroke="#e8b04a" stroke-width="3.5"/><path d="M -30 -14 L -156 0 M -30 -14 L -182 -10" stroke="#fff0bd" stroke-width="1.6" fill="none"/>` +
    `<path d="M -30 -4 C -38 10 -29 24 -12 26 L 30 26 L 30 12 C 12 15 -8 10 -16 -8 Z" fill="#e08a1e" stroke="#ffe2a0" stroke-width="2.4"/>${blocks('#ffb627', [-34, -19, 20, 9])}` +
    `<g transform="translate(6 24)"><circle r="13" fill="none" stroke="#ffe2a0" stroke-width="4"/><path d="M -12 0 H 12 M -6 -10.4 L 6 10.4 M -6 10.4 L 6 -10.4" stroke="#ffe2a0" stroke-width="2.6"><animateTransform attributeName="transform" type="rotate" from="0" to="-360" dur="0.9s" begin="${sec(from)}" end="${end}" repeatCount="indefinite"/></path></g>`
  const drawn = `<circle r="125" fill="url(#delfiGlow)"/><path d="M 20 -44 L 230 -26 L 20 -20 Z M 24 -14 L 330 -2 L 24 6 Z M 24 12 L 210 16 L 24 30 Z" fill="url(#delfiWake)"/>${sun}${pair}${driver}${car}`
  const ride =
    `<g opacity="0"><set attributeName="opacity" to="1" begin="${sec(from)}" dur="${sec(dur)}"/>` +
    `<animateMotion path="M ${DOOR.x} ${DOOR.y} C 990 56 940 60 ${WHOLE} 64 S 780 60 740 70 S 650 114 570 116 S 440 118 390 100 S 310 64 250 62 S 40 68 ${FAR} 46" rotate="auto-reverse" dur="${sec(dur)}" begin="${sec(from)}" calcMode="linear" keyPoints="0;0.11;1" keyTimes="0;${share};1"/>` +
    `<g><animateTransform attributeName="transform" type="scale" values="0.08;1;1" keyTimes="0;${share};1" dur="${sec(dur)}" begin="${sec(from)}"/>` +
    `<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 0" dur="${lap(song.beat)}" begin="${sec(from)}" end="${end}" repeatCount="indefinite"/>${drawn}</g></g></g>`
  // Where it has passed, sparks hang in the air a moment and fall.
  const r = random(167)
  const sparks = [940, 830, 610, 500, 400, 300, 180, 70]
    .map((x, i) => {
      const y = 50 + r() * 45
      const begin = sec(sunAt(song, x) + 0.25 + r() * 0.3)
      return (
        `<g transform="translate(${x} ${n1(y)})"><g><animateTransform attributeName="transform" type="translate" from="0 0" to="0 34" dur="1.8s" begin="${begin}"/>` +
        `<use href="#sparkle" fill="${i % 2 ? '#ffd166' : '#fff6da'}" transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;2;1.4;0" dur="1.8s" begin="${begin}"/></use></g></g>`
      )
    })
    .join('')
  return horse + ride + sparks
}

// ---------- the bust of Socrates beside the singer ----------

const HEAD = [
  '...HHHHHH...',
  '..HHHHHHHH..',
  '.HHHHHHHHHH.',
  '.HHHHHHHHHH.',
  '.HHHHHHHHHH.',
  'BHHHHHHHHHHB',
  'BBHHHHHHHHBB',
  'BBBHHHHHHBBB',
  'BBBBBBBBBBBB',
  '.BBBBBBBBBB.',
  '..BBBBBBBB..',
  '...BBBBBB...',
]
const SHOULDERS = [
  '....TTTT....',
  '..TTTTTTTT..',
  '.TTTTTTTTTT.',
  'TTTTTTTTTTTT',
]
const MARBLE = '#ebe5d8'
const EYES = '#3d342d'
const P = 10
const BUST_X = 300 - 6 * P
const BUST_Y = 455 - 16 * P

// One pixel of the bust, or a part of one, from its column and row.
const cell = (col: number, row: number, w = 1, h = 1) => [BUST_X + col * P, BUST_Y + row * P, w * P, h * P] as const

// The light of an idea: on over its head at «so», and at «credo» it fails, once,
// twice, and is gone.
function light(song: Song) {
  const [on, off] = [wordAt(song, 'so, e'), wordAt(song, 'credo')]
  if (on === undefined || off === undefined) return ''
  const fails = (attribute: string, lit: string, out: string) =>
    `<animate attributeName="${attribute}" values="${lit};${out};${lit};${out};${out}" keyTimes="0;0.2;0.5;0.7;1" dur="0.9s" begin="${sec(off)}" calcMode="discrete" fill="freeze"/>`
  return (
    `<g transform="translate(300 ${BUST_Y - 16})"><g transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;1.25;1;1;0" keyTimes="0;0.08;0.13;0.94;1" dur="${sec(off + 1.3 - on)}" begin="${sec(on)}"/>` +
    `<g fill="#ffe27a">${fails('fill', '#ffe27a', '#6d6680')}${blocks('inherit', [-25, -80, 50, 50], [-35, -70, 70, 30], [-15, -30, 30, 10])}</g>${blocks('#a8a4b4', [-15, -20, 30, 20])}` +
    `<path d="M-52 -42h-22M52 -42h22M-38 -78l-15 -15M38 -78l15 -15M0 -94v-20" stroke="#ffe27a" stroke-width="8">${fails('opacity', '1', '0')}</path></g></g>`
  )
}

function bust(song: Song) {
  const { finaleAt, outroAt, beat } = song
  const pedestal =
    `<ellipse cx="300" cy="545" rx="86" ry="6" fill="#000" opacity="0.3"/>` +
    `<rect x="232" y="455" width="136" height="12" fill="#e2dccd"/><rect x="244" y="467" width="112" height="63" fill="#d4cdbd"/>` +
    `<rect x="232" y="530" width="136" height="15" fill="#e2dccd"/>`
  const asked = wordAt(song, 'saggio')
  const answered = lineAt(song, 'nessuno')
  // Where it looks: the singer who asks, then the god who answers, each
  // question as it rises, the sun as it goes over its head, the wooden horse
  // that rolls in and passes before it; then at you.
  const chaos = climaxAt(song)
  let from = '0 0'
  const looks = (
    [
      [song.lines[0]?.start, '12 0'],
      [asked, '0 0'],
      [answered, '14 -6'],
      [lineAt(song, 'credo'), '0 0'],
      [wordAt(song, 'domando', 0), '0 -10'],
      [wordAt(song, 'domando', 1), '14 -6'],
      [finaleAt - beat, '14 -8'],
      [sunAt(song, 470), '0 -10'],
      [sunAt(song, 330), '-14 -8'],
      [chaos + 1.2, '-14 5'],
      [chaos + 7.6, '14 5'],
      [chaos + 9.2, '0 0'],
      [outroAt + 1.5, '-14 -6'],
      [outroAt + 4, '0 0'],
    ] as const
  )
    .map(([t, to]) => {
      if (t === undefined) return ''
      const turn = `<animateTransform attributeName="transform" type="translate" from="${from}" to="${to}" begin="${sec(t)}" dur="0.25s" fill="freeze"/>`
      from = to
      return turn
    })
    .join('')
  // It winks at whoever is watching: asked who is the wisest, at «per te», and last.
  const winks = [asked === undefined ? undefined : asked + 0.6, wordAt(song, 'per te'), outroAt + 4.6].filter(t => t !== undefined)
  const wink =
    `<g visibility="hidden"><set attributeName="visibility" to="visible" begin="${winks.map(sec).join(';')}" dur="0.8s"/>` +
    `${blocks(MARBLE, cell(7.8, 2.7, 1.5, 1.7))}${blocks(EYES, cell(7.5, 3.4, 2, 0.5))}${blocks('#9a9080', cell(3, 6), cell(8, 6))}</g>`
  // The bust blinks, as a marble that is listening.
  const blink = `<g opacity="0"><animate attributeName="opacity" values="0;0;1;0" keyTimes="0;0.93;0.96;1" dur="5.1s" repeatCount="indefinite"/>${blocks(MARBLE, cell(2.7, 2.7, 1.5, 1.7), cell(7.8, 2.7, 1.5, 1.7))}</g>`
  const face = `<g id="delfiFace">${looks}${blocks(EYES, cell(2.8, 2.8, 1.3, 1.5), cell(7.9, 2.8, 1.3, 1.5))}${blocks('#cfc5b2', cell(5, 4, 2, 2))}${blocks('#9a9080', cell(4, 7, 4))}${blink}${wink}</g>`
  // At each «So di non sapere» its head goes right round: the face slides off one
  // side of it, the nape goes by, and the face comes back from the other.
  const round = 24 * P
  const spins = [wordAt(song, 'so di non', 0), wordAt(song, 'so di non', 1)].filter(t => t !== undefined)
  const spin = spins.length > 0 ? `<animateTransform attributeName="transform" type="translate" values="0 0;${round} 0" dur="1.2s" begin="${spins.map(sec).join(';')}" calcMode="spline" keyTimes="0;1" keySplines="0.4 0 0.4 1"/>` : ''
  const nape = blocks(MARBLE, cell(-12, 2, 12, 4)) + blocks('#cfc7b6', cell(-12, 6, 12, 3), cell(-10, 5), cell(-7, 5, 2), cell(-3, 5))
  const turned =
    `<defs><clipPath id="delfiHead">${blocks(MARBLE, cell(3, 0, 6, 12), cell(2, 1, 8, 10), cell(1, 2, 10, 8), cell(0, 5, 12, 4))}</clipPath></defs>` +
    `<g clip-path="url(#delfiHead)"><g>${spin}${face}${nape}<use href="#delfiFace" x="${-round}"/></g></g>`
  // The laurel falls on it as the sun passes, and stays: the oracle's answer. As
  // the band bows it tips it, as one would a hat.
  const crowned = sunAt(song, 470)
  const laurel =
    `<g visibility="hidden"><set attributeName="visibility" to="visible" begin="${sec(crowned)}" fill="freeze"/>` +
    `<animateTransform attributeName="transform" type="translate" values="0 -240;0 0;0 -26;0 0" keyTimes="0;0.55;0.78;1" dur="0.8s" begin="${sec(crowned)}" fill="freeze"/>` +
    `<animateTransform attributeName="transform" type="translate" values="0 0;0 -75;0 -75;0 0" keyTimes="0;0.2;0.7;1" dur="1.5s" begin="${sec(outroAt + 4.2)}"/>` +
    `${blocks('#c9a24a', cell(0.8, 1.5, 10.4, 0.5))}${blocks('#6f9a3f', cell(-0.4, 0.6, 1.9, 1), cell(2.8, -0.8, 1.9, 1), cell(7.3, -0.8, 1.9, 1), cell(10.5, 0.6, 1.9, 1))}${blocks('#9ccc5c', cell(1.2, -0.1, 1.9, 1), cell(4.3, -0.2, 1.3, 1), cell(6.4, -0.2, 1.3, 1), cell(8.9, -0.1, 1.9, 1))}</g>`
  const head = sprite(HEAD, { H: MARBLE, B: '#cfc7b6' }, P, BUST_X, BUST_Y) + turned + laurel
  // Twice a line a question rises from it, until the great ones do, but not when the
  // light comes on instead; in the finale, light all around.
  const lit = wordAt(song, 'so, e') ?? 0
  const rising = song.lines
    .slice(0, 3)
    .flatMap(line => [line.start + 0.6, line.start + (line.end - line.start) / 2 + 0.6])
    .filter(t => Math.abs(t - lit) > 1)
    .map((t, i) => {
      const dx = (i % 2 ? 1 : -1) * (20 + (i % 3) * 10)
      return (
        `<text opacity="0">?<animateTransform attributeName="transform" type="translate" values="300 ${BUST_Y - 10};${300 + dx} ${BUST_Y - 110}" dur="2.6s" begin="${sec(t)}"/>` +
        `<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.6;1" dur="2.6s" begin="${sec(t)}"/></text>`
      )
    })
    .join('')
  const thoughts = `<g font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="50" text-anchor="middle" fill="#ffd27a">${rising}</g>`
  const glow =
    `<circle cx="300" cy="${BUST_Y + 60}" r="130" fill="url(#delfiGlow)" opacity="0">` +
    `<animate attributeName="opacity" from="0" to="0.6" begin="${sec(finaleAt)}" dur="1.5s" fill="freeze"/>` +
    `<animate attributeName="opacity" values="0.6;0.85;0.6" dur="${sec(2 * beat)}" begin="${sec(finaleAt + 1.5)}" repeatCount="8"/></circle>`
  return `${glow}${pedestal}${sprite(SHOULDERS, { T: '#ddd6c6' }, P, BUST_X, BUST_Y + 12 * P)}${head}${thoughts}${light(song)}`
}

// ---------- the oil lamp for the singer's hand ----------

const LAMP = [
  '.........',
  '.........',
  '.........',
  '.........',
  '......F..',
  '.....FF..',
  '......Y..',
  '..CCCCCN.',
  '.CCCCCCC.',
  '..CCCCC..',
  '...CCC...',
  '....C....',
  '.........',
  '.........',
  '.........',
]
const LAMP_COLORS: Record<string, string> = { F: '#ff7b39', Y: '#ffd166', C: '#b5653a', N: '#8a4a2a' }

export const DELFI: Scenery = {
  neon: ['SO DI NON SAPERE', 'CERCA ANCORA ♥'],
  defs: DEFS,
  wall: parnassus,
  prop: bust,
  backdrop: song => cleared(song, pour(song) + bank(song, 172, 1, 90)) + questions(song) + god(song) + chariot(song),
  overlay: song => pilgrim(song) + cleared(song, bank(song, 214, 1.35, 120)),
  gadget: { pixels: LAMP, colors: LAMP_COLORS },
}
