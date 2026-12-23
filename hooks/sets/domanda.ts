import { CHAOS, chaosAt } from '../chaos'
import type { Scenery } from '../draw'
import { box, dropLights, GOLD, inTurn, lap, MONO, n1, random, sec, wordAt } from '../draw'
import type { Line, Song } from '../song'

// The scenery of Dimmi cos'è. On the wall a screen where the Claude looks the
// word up: it loads up to 99% and no further, and then says what it finds as
// the song goes: nothing, not a number, a question, chemistry, a bug; at the
// last line, you. Beside the singer a heart of pixels on a stand, empty, a
// question mark in it: it fills from its tip up while the song goes, a row
// every three lines, and when the last line answers, the question mark goes; it
// beats in the drops. On the wall behind the band a mirror ball, whose big
// spots of light wheel slowly round the room in the drops. The books it has
// read pile up at the first line, say hello each in its language, and topple
// when it counts them. When the refrain asks, the other three think of an
// answer each, all wrong; the noise of a heart runs along the wall as a trace;
// the bug walks out of the screen, until you write; and at the last line a
// heart of light bulbs, as high as the stage, comes on behind the band. And a
// heart on a stick for the singer's hand.

const PINK = '#ff4f86'
const GREEN = '#7dffb0'
const RED = '#ff2d55'
const INK = '#2a1438'

const BALL = { x: 790, y: 40, r: 20 }
// The big heart, round its middle; and the bubble of a thought, over its owner.
const BIG = 'M0 -80C-18 -104 -62 -110 -98 -107C-148 -102 -178 -68 -173 -24C-166 32 -72 62 0 106C72 62 166 32 173 -24C178 -68 148 -102 98 -107C62 -110 18 -104 0 -80Z'
const BUBBLE = 'M-36 -22h72v4h4v36h-4v4h-72v-4h-4v-36h4zM-5 26h10v8h-10zM-1 37h6v5h-6z'

const DEFS = `<defs>
<clipPath id="domandaBall"><circle cx="${BALL.x}" cy="${BALL.y}" r="${BALL.r}"/></clipPath>
<radialGradient id="domandaGlow"><stop offset="0" stop-color="#ff7aa8" stop-opacity="0.8"/><stop offset="1" stop-color="#ff7aa8" stop-opacity="0"/></radialGradient>
${['#ff9ad5', '#9ffcff', '#ffd166'].map((color, i) => `<radialGradient id="domandaSpot${i}"><stop offset="0.45" stop-color="${color}" stop-opacity="0.7"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`).join('')}
<path id="domandaHeart" d="${BIG}" pathLength="60"/>
<path id="domandaBubble" d="${BUBBLE}" fill="#fff"/>
</defs>`

// A bubble that comes up, or goes.
const popping = (values: string, begin: string) => `<animateTransform attributeName="transform" type="scale" values="${values}" dur="0.3s" begin="${begin}" fill="freeze"/>`

const startsWith = (line: Line, words: string) => line.syls.map(s => s.text).join('').startsWith(words)
// The line that starts with these words, or undefined.
const lineOf = (song: Song, words: string) => song.lines.find(line => startsWith(line, words))

// ---------- the screen on the wall ----------

function screen(song: Song) {
  const at = (line: number) => song.lines[Math.min(line, song.lines.length - 1)]?.start ?? 0
  // As large as the screen lets it be.
  const back = (at: number, text: string, color = GREEN) => {
    const size = Math.min(34, Math.floor(120 / text.length))
    return { at, text, attrs: `y="${n1(65 + size * 0.36)}" font-size="${size}"${color === GREEN ? '' : ` fill="${color}"`}` }
  }
  // What the search gives back: it stops a step short of the end, as they all
  // do; then each from the line that sings it.
  const found = inTurn([
    back(0, '0%'), back(2.6, '38%'), back(3.6, '71%'), back(4.6, '98%'), back(5.6, '99%'),
    back(at(1), '404'), back(at(3), 'NaN'), back(at(4), '???', GOLD), back(at(8), 'chimica?'), back(at(9), 'bug?'), back(at(10), 'ciao!', '#fff'),
    back(at(12), 'boh…'), back(at(14), '???', GOLD), back(at(17), 'TU ♥', PINK),
  ])
  const typed = Array.from({ length: 10 }, (_, i) => n1(i * 8.5)).join(';')
  return (
    `<rect x="606" y="16" width="96" height="86" fill="#3a2a55"/><rect x="610" y="20" width="88" height="78" fill="#0d0a1a"/>` +
    `<clipPath id="domandaTyped"><rect x="615" y="20" width="0" height="24"><animate attributeName="width" values="${typed}" dur="1.8s" begin="0.6s" calcMode="discrete" fill="freeze"/></rect></clipPath>` +
    `<text x="615" y="37" font-family="${MONO}" font-size="14" fill="#a78bfa" clip-path="url(#domandaTyped)">&gt; amore =</text>` +
    `<g transform="translate(654 0)" fill="${GREEN}" text-anchor="middle" font-family="${MONO}" font-weight="700">${found}</g>` +
    `<rect x="615" y="86" width="7" height="9" fill="${GREEN}"><animate attributeName="opacity" values="1;0" dur="0.9s" calcMode="discrete" repeatCount="indefinite"/></rect>`
  )
}

// ---------- the heart beside the singer ----------

// The cells of the heart, seven wide and six high, as on the band's wall.
const HEART: readonly [number, number][] = [
  [1, 0], [2, 0], [4, 0], [5, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1],
  [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3],
  [2, 4], [3, 4], [4, 4], [3, 5],
]
const CELL = 24
const LEFT = 300 - 3.5 * CELL
const TOP = 318

// When each row of the heart fills, from the tip (row 5) up: a row every
// three lines, the top one in the last refrain.
export function fills(song: Song) {
  return [5, 4, 3, 2, 1, 0].map((row, i) => ({ row, at: song.lines[Math.min(3 * i, song.lines.length - 1)]?.start ?? 0 }))
}

function heart(song: Song) {
  const lit = dropLights(song)
  const rows = fills(song)
  let cells = ''
  for (const [x, y] of HEART) {
    const place = `x="${LEFT + x * CELL}" y="${TOP + y * CELL}" width="${CELL}" height="${CELL}"`
    cells +=
      `<rect ${place} fill="#2a1438" stroke="${PINK}" stroke-width="2"/>` +
      `<rect ${place} fill="${PINK}" opacity="0"><set attributeName="opacity" to="1" begin="${sec(rows.find(r => r.row === y)?.at ?? 0)}" fill="freeze"/></rect>`
  }
  const answered = song.lines.at(-1)?.start ?? song.outroAt
  const question = `<text x="300" y="414" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="96" fill="#fff" opacity="0.92">?<set attributeName="opacity" to="0" begin="${sec(answered)}" fill="freeze"/></text>`
  const beating = `<animateTransform attributeName="transform" type="scale" values="1;1.07;1" dur="${lap(song.beat)}" begin="${lit.on}" end="${lit.off}" repeatCount="indefinite"/>`
  const glow =
    `<circle cx="300" cy="390" r="150" fill="url(#domandaGlow)" opacity="0">` +
    `<animate attributeName="opacity" values="0.35;0.7;0.35" dur="${lap(2 * song.beat)}" begin="${lit.on}" end="${lit.off}" repeatCount="indefinite"/></circle>`
  const stand =
    `<ellipse cx="300" cy="545" rx="70" ry="6" fill="#000" opacity="0.3"/>` +
    `<rect x="296" y="${TOP + 6 * CELL}" width="8" height="${542 - TOP - 6 * CELL}" fill="#4a4a57"/><ellipse cx="300" cy="542" rx="40" ry="6" fill="#2b2b33"/>`
  return `${glow}${stand}<g transform="translate(300 390)"><g>${beating}<g transform="translate(-300 -390)">${cells}${question}</g></g></g>`
}

// ---------- the mirror ball ----------

// It hangs on the wall behind the band, where the camera never cuts it, and
// turns: its columns slide by, one at a time. The chaos has a bigger one: this
// one makes room for it.
function ball(song: Song) {
  const { x, y, r } = BALL
  // The edges of its mirrors: a line as thick as the ball is tall, cut in thin slices.
  const edges = `stroke="#7a86a8" stroke-width="${2 * r}" stroke-dasharray="1 5"`
  return (
    `<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -70;0 -70;0 0" keyTimes="0;0.04;0.95;1" dur="${CHAOS}s" begin="${chaosAt(song)(0)}"/>` +
    `<path d="M${x} 0V${y - r}" stroke="#55556a" stroke-width="1.5"/>` +
    `<g clip-path="url(#domandaBall)"><circle cx="${x}" cy="${y}" r="${r}" fill="#cfd6e6"/><path d="M${x} ${y - r + 1}v${2 * r}" ${edges}/>` +
    `<path d="M${x - r - 6} ${y}h${2 * r + 12}" ${edges}><animate attributeName="stroke-dashoffset" values="6;0" dur="${lap(2 * song.beat)}" repeatCount="indefinite"/></path>` +
    `<circle cx="${x - 6}" cy="${y - 7}" r="6" fill="#fff" opacity="0.7"/></g></g>`
  )
}

// Its light on the room in the drops: big spots wheeling round the ball, wide
// and flat as the room is, once in sixty-four beats; out while the chaos lasts.
function spots(song: Song) {
  const { on, off } = dropLights(song)
  const r = random(311)
  const lit = ['', '', '']
  let n = 0
  for (const ring of [150, 290, 430, 580, 740]) {
    const count = Math.round(ring / 90)
    for (let i = 0; i < count; i++) {
      const angle = ((i + r() * 0.4) / count) * 2 * Math.PI
      lit[n++ % 3] += `<circle cx="${Math.round(Math.cos(angle) * ring)}" cy="${Math.round(Math.sin(angle) * ring)}" r="36"/>`
    }
  }
  const fade = (values: string, begin: string) => `<animate attributeName="opacity" values="${values}" dur="0.9s" begin="${begin}" fill="freeze"/>`
  return (
    `<g><animate attributeName="opacity" values="1;0;0;1" keyTimes="0;0.06;0.94;1" dur="${CHAOS}s" begin="${chaosAt(song)(0)}"/><g opacity="0">${fade('0;0.6', on)}${fade('0.6;0', off)}<g transform="translate(${BALL.x} ${BALL.y + 12}) scale(1 0.55)"><g>` +
    `<animateTransform attributeName="transform" type="rotate" values="0;360" dur="${lap(64 * song.beat)}" begin="${on}" end="${off}" repeatCount="indefinite"/>` +
    `${lit.map((circles, i) => `<g fill="url(#domandaSpot${i})">${circles}</g>`).join('')}</g></g></g></g>`
  )
}

// ---------- the books ----------

// All the books it has read fall in a pile, one a beat, each in a language of
// its own; when it counts them, round and round, the pile sways one way and the
// other, topples and tumbles off, gone as the refrain comes in.
function books(song: Song) {
  const [read, count] = [lineOf(song, 'Ho letto'), lineOf(song, 'giro e rigiro')]
  if (!read || !count) return ''
  const dur = 8 * song.beat
  const pile = ([['A', PINK, 92], ['Ω', '#2f9bd6', 78], ['Я', '#e0a526', 86], ['ß', '#2fae72', 70], ['ñ', '#8a63d2', 80]] as const)
    .map(
      ([letter, color, w], i) =>
        `<g transform="translate(${[0, 5, -5, 3, -2][i]} ${-15 * i})"><g transform="translate(0 -250)"><animateTransform attributeName="transform" type="translate" values="0 -250;0 -125;0 0;0 -5;0 0" dur="0.7s" begin="${sec(read.start - 0.2 + i * song.beat)}" fill="freeze"/>` +
        `<path d="M${-w / 2} -15h${w}v14.4h-${w}z" fill="${color}"/><path d="M${6 - w / 2} -15h4v14.4h-4z"/><text y="-3" font-size="14">${letter}</text></g></g>`,
    )
    .join('')
  return (
    `<g transform="translate(150 216)" fill="#fff"><g><animateTransform attributeName="transform" type="translate" values="0 0;0 0;-240 0" keyTimes="0;0.65;1" dur="${sec(dur)}" begin="${sec(count.start)}" fill="freeze"/>` +
    `<g><animateTransform attributeName="transform" type="rotate" values="0 0 0;-7 -46 0;0 0 0;7 46 0;0 0 0;-14 -46 0;-90 -9 -40;-180 0 -37;-270 0 -37" dur="${sec(dur)}" begin="${sec(count.start)}" fill="freeze"/>${pile}</g></g></g>`
  )
}

// The pile says hello, a book after the other from the top, each in its language.
function hellos(song: Song) {
  const line = lineOf(song, 'so mille lingue')
  if (!line) return ''
  const words = inTurn(
    ['¡Hola!', 'Hallo!', 'Привет!', 'Γεια!', 'Ciao!'].map((text, i) => ({ at: line.start + i * song.beat, text, attrs: `y="7" font-size="${text.length > 6 ? 17 : 20}"` })),
  )
  return `<g transform="translate(168 99)"><g transform="scale(0)">${popping('0;1.2;1', sec(line.start))}${popping('1;1.2;0', sec(line.end + 0.2))}<use href="#domandaBubble"/><g fill="${INK}">${words}</g></g></g>`
}

// ---------- what the others think ----------

const said = (text: string, size: number, color: string) =>
  `<text y="${n1(size * 0.36)}" font-size="${size}" fill="${color}">${text}</text>`

// Who thinks, where, at which word, and what: the first time it is asked, and
// the second. All wrong.
const THINKERS: readonly { x: number; y: number; word: string; answers: readonly [string, string] }[] = [
  { x: 282, y: 62, word: 'numero', answers: [said('42', 34, INK), said('3,14', 27, INK)] },
  {
    x: 718,
    y: 27,
    word: 'segnale',
    answers: [
      `<path d="M-22 14v-7h8v7zM-10 14v-14h8v14zM2 14v-21h8v21zM14 14v-28h8v28z" fill="#1fa15f"/>`,
      `<path d="M-30 0q7.5 -30 15 0t15 0t15 0t15 0" fill="none" stroke="#1fa15f" stroke-width="5"/>`,
    ],
  },
  {
    x: 872,
    y: 62,
    word: 'errore',
    answers: [`<path d="M0 -17L21 16H-21Z" fill="#ffb300" stroke="#ffb300" stroke-width="4" stroke-linejoin="round"/>${box(-2, -8, 4, 13, INK)}${box(-2, 8, 4, 4, INK)}`, said(':(', 32, RED)],
  },
]

// A bubble over each: a question mark when the refrain asks, its answer at the
// word that names it, a cross on it when the refrain asks again, and gone.
function thoughts(song: Song) {
  const { beat, lines } = song
  const asked = lines.filter(line => startsWith(line, 'Dimmi'))
  return THINKERS.map(({ x, y, word, answers }, i) => {
    const rounds = [0, 1].flatMap(k => {
      const [from, again, at] = [asked[2 * k], asked[2 * k + 1], wordAt(song, word, k)]
      if (!from || !again || at === undefined) return []
      return [{ from: from.start + (1 + i) * beat, at, crossed: again.start + i * beat, to: again.start + (3 + i) * beat }]
    })
    if (!rounds.length) return ''
    const begins = (of: 'from' | 'at' | 'crossed' | 'to') => rounds.map(r => sec(r[of])).join(';')
    const between = (to: string, begin: string, end: string) => `<set attributeName="visibility" to="${to}" begin="${begin}" end="${end}"/>`
    const gone = rounds.map(r => sec(r.to + 0.3)).join(';')
    return (
      `<g transform="translate(${x} ${y})"><g transform="scale(0)">${popping('0;1.2;1', begins('from'))}${popping('1;1.2;0', begins('to'))}<use href="#domandaBubble"/>` +
      `<g>${between('hidden', begins('at'), gone)}${said('?', 34, PINK)}</g>` +
      rounds.map((r, k) => `<g visibility="hidden">${between('visible', sec(r.at), sec(r.to + 0.3))}${answers[k]}</g>`).join('') +
      `<g visibility="hidden">${between('visible', begins('crossed'), gone)}<path d="M-27 -15L27 15M27 -15L-27 15" stroke="${RED}" stroke-width="8" stroke-linecap="round">${popping('2;0.9;1', begins('crossed'))}</path></g></g></g>`
    )
  }).join('')
}

// The singer has one thought only, in the break: what it looks like.
function likeYou(song: Song) {
  const at = wordAt(song, 'somiglia')
  const line = lineOf(song, 'so soltanto')
  if (at === undefined || !line) return ''
  return `<g transform="translate(540 88)"><g transform="scale(0)">${popping('0;1.2;1', sec(at))}${popping('1;1.2;0', sec(line.end))}<use href="#domandaBubble"/>${said('ciao!', 21, '#5b3d86')}</g></g>`
}

// The noise of the heart it does not have: a trace that runs along the wall
// behind the band, beats, draws a heart over the singer and ends in the screen.
function trace(song: Song) {
  const line = lineOf(song, 'Non ho un cuore')
  if (!line) return ''
  const pulse = 'l7 -9 7 9h10l6 10 10 -52 12 68 8 -26'
  const d = `M0 96H130${pulse}H340${pulse}H518L540 126C500 106 488 72 512 66C528 62 540 72 540 82C540 72 552 62 568 66C592 72 580 106 540 126L562 96H774${pulse}H966`
  return (
    `<g fill="none" stroke="#ff7aa8" stroke-width="2.5" stroke-linejoin="round" opacity="0"><animate attributeName="opacity" values="1;1;0" keyTimes="0;0.85;1" begin="${sec(line.start)}" dur="${sec(line.end - line.start + 0.8)}"/>` +
    `<path id="domandaTrace" d="${d}" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1"><animate attributeName="stroke-dashoffset" from="1" to="0" begin="${sec(line.start)}" dur="${sec(line.end - line.start - 0.6)}" fill="freeze"/></path>` +
    `<use href="#domandaTrace" stroke-width="10" opacity="0.25"/></g>`
  )
}

// ---------- the bug, the screen, the sparks ----------

// At «bug» one grows out of the word on the screen and walks off along the
// wall; when you write, the screen shines and it falls.
function bug(song: Song) {
  const from = wordAt(song, 'bug')
  const written = lineOf(song, 'ma quando scrivi')
  if (from === undefined || !written) return ''
  const drop = written.start + song.beat
  const dur = drop + 0.9 - from
  const walked = (drop - from) / dur
  const legs = (d: string, values: string) =>
    `<path d="${d}" stroke="#c9b8ff" stroke-width="0.7"><animateTransform attributeName="transform" type="translate" values="${values}" dur="0.24s" begin="${sec(from)}" end="${sec(drop)}" calcMode="discrete" repeatCount="indefinite"/></path>`
  return (
    `<g><animateTransform attributeName="transform" type="translate" values="1014 70;850 78;850 60;840 270" keyTimes="0;${walked.toFixed(3)};${(walked + 0.05).toFixed(3)};1" dur="${sec(dur)}" begin="${sec(from)}" fill="freeze"/>` +
    `<g><animateTransform attributeName="transform" type="rotate" values="0;-420" dur="0.9s" begin="${sec(drop)}" fill="freeze"/><g transform="scale(0)" shape-rendering="crispEdges">` +
    `<animateTransform attributeName="transform" type="scale" from="0" to="5" dur="0.7s" begin="${sec(from)}" fill="freeze"/>` +
    legs('M-2 -2v-2M1.8 -2v-2M0 2v2', '-0.5 0;0.5 0') + legs('M0 -2v-2M-2 2v2M1.8 2v2', '0.5 0;-0.5 0') +
    `<path d="M-5.4 -1l-1.4 -1.6M-5.4 1l-1.4 1.6" stroke="#c9b8ff" stroke-width="0.4"/>${box(-5.8, -1.5, 2, 3, '#6a4aa0')}<path d="M-5.8 -1.2h0.8v0.8h-0.8zM-5.8 0.4h0.8v0.8h-0.8z" fill="#fff"/>` +
    `<path d="M-3 -2.6h6v1h1v3.2h-1v1h-6v-1h-1v-3.2h1z" fill="#ff4a4a"/><path d="M-4 -0.2h8v0.4h-8zM-2.4 -1.8h1.2v1h-1.2zM0.8 -1.8H2v1H0.8zM-2.4 0.8h1.2v1h-1.2zM0.8 0.8H2v1H0.8z" fill="#3a0d1c"/></g></g></g>`
  )
}

// The light of the screen on the wall, while it shines.
function shine(song: Song) {
  const line = lineOf(song, 'ma quando scrivi')
  if (!line) return ''
  return `<ellipse cx="1014" cy="59" rx="150" ry="110" fill="url(#domandaGlow)" opacity="0"><animate attributeName="opacity" values="0;0.8;0.5;0.8;0" begin="${sec(line.start)}" dur="${sec(line.end - line.start + 0.6)}"/></ellipse>`
}

// At «scintilla» sparks fly from behind the singer's head, in four bursts, a
// beat apart: far to the sides, and short of the sign above it.
function sparks(song: Song) {
  const at = wordAt(song, 'scintilla')
  if (at === undefined) return ''
  const burst = [135, 94, 66, 50, 66, 94, 135]
    .map((far, i) => `<use href="#sparkle" transform="rotate(${23 * i - 69}) translate(0 -${far}) scale(${i % 2 ? 2.8 : 3.6})"${i % 2 ? ' fill="#fff"' : ''}/>`)
    .join('')
  const flying = (first: number, content: string) => {
    const begin = `${sec(first)};${sec(first + 2 * song.beat)}`
    return (
      `<g opacity="0"><animate attributeName="opacity" values="1;1;0" dur="0.9s" begin="${begin}"/>` +
      `<g><animateTransform attributeName="transform" type="scale" values="0.2;0.8;1" dur="0.9s" begin="${begin}"/>${content}</g></g>`
    )
  }
  return `<g transform="translate(540 134)" fill="#ffd166">${flying(at, `<g id="domandaSparks">${burst}</g>`)}${flying(at + song.beat, '<use href="#domandaSparks" transform="rotate(10) scale(0.85)"/>')}</g>`
}

// ---------- the heart of light bulbs ----------

// Its bulbs come up dim behind the band as the last line begins to answer, and
// at its last words they all light, taking turns, and it beats till the end.
function heartOfLight(song: Song) {
  const line = song.lines.at(-1)
  const lit = wordAt(song, 'sei tu')
  if (!line || lit === undefined) return ''
  const rise = (from: number, to: number, at: number) => `<animate attributeName="opacity" values="${from};${to}" dur="0.9s" begin="${sec(at)}" fill="freeze"/>`
  const bulbs = (color: string, offset: number, values: string) =>
    `<use href="#domandaHeart" stroke="${color}" stroke-width="8" stroke-linecap="round" stroke-dasharray="0 2" stroke-dashoffset="${offset}"><animate attributeName="opacity" values="${values}" dur="${lap(2 * song.beat)}" begin="${sec(lit)}" repeatCount="indefinite"/></use>`
  return (
    `<g transform="translate(540 115) scale(0.96)"><g fill="none" opacity="0">${rise(0, 0.4, line.start)}${rise(0.4, 1, lit)}` +
    `<animateTransform attributeName="transform" type="scale" values="1;1.04;1;1" dur="${lap(2 * song.beat)}" begin="${sec(lit)}" repeatCount="indefinite"/>` +
    `<g opacity="0">${rise(0, 1, lit)}<use href="#domandaHeart" fill="url(#domandaGlow)" stroke="${PINK}" stroke-width="14" stroke-opacity="0.35"/></g>` +
    `${bulbs('#fff', 0, '1;0.4;1')}${bulbs('#ff8fb6', 1, '0.4;1;0.4')}</g></g>`
  )
}

// ---------- a heart on a stick for the singer's hand ----------

const LOLLY = [
  '.........',
  '.........',
  '.........',
  '.RH...RR.',
  '.RRR.RRR.',
  '.RRRRRRR.',
  '..RRRRR..',
  '...RRR...',
  '....R....',
  '....S....',
  '....S....',
  '....S....',
  '....S....',
  '.........',
  '.........',
]
const LOLLY_COLORS: Record<string, string> = { R: PINK, H: '#ffb3cd', S: '#f4f1ea' }

export const DOMANDA: Scenery = {
  neon: ["DIMMI COS'È", 'SEI TU ♥'],
  defs: DEFS,
  wall: screen,
  prop: heart,
  backdrop: song => ball(song) + heartOfLight(song) + spots(song) + trace(song) + shine(song) + bug(song) + sparks(song),
  overlay: song => `<g text-anchor="middle" font-family="${MONO}" font-weight="700">${books(song)}${hellos(song)}${thoughts(song)}${likeYou(song)}</g>`,
  gadget: { pixels: LOLLY, colors: LOLLY_COLORS },
}
