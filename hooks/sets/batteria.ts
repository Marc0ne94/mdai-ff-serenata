import type { Scenery } from '../draw'
import { beatOf, box, dropLights, inTurn, kickSpans, lap, lineAt, MONO, n1, NEON, random, sec, wordAt } from '../draw'
import type { Song } from '../song'
import { partsOf, sectionsOf } from '../song'

// The scenery of «Centottanta»: in the window a battery charging, a cell more
// with each line until the first drop fills it, overcharged at 200% in the
// last, shaking and throwing sparks, the beats a minute beneath it (in Italian
// a battery and a drum kit are both a «batteria»); beside the singer a stack
// of speakers pumping with the kick, harder in the last drop, POM! popping out
// of it on every sung «pom» and through the drops, and blowing away the chores
// piled on top; a glow stick for the singer's hand. The charge leaves the
// window too: down a cable along the floor to every player, one more with each
// cell, throwing sparks at 200%; on the wall a great equalizer, which falls
// flat where the words are of the heart, a heartbeat running in its place, and
// climbs a step with each «sale»; and in the drops two towers of speakers rise
// behind the bass and the keys.

const GREEN = '#39ff88'
const MAGENTA = '#ff3fd8'

const DEFS = `<defs>
<radialGradient id="batteriaGlow"><stop offset="0" stop-color="${MAGENTA}" stop-opacity="0.55"/><stop offset="1" stop-color="${MAGENTA}" stop-opacity="0"/></radialGradient>
<linearGradient id="batteriaWave" gradientUnits="userSpaceOnUse" x1="110" y1="0" x2="960" y2="0"><stop offset="0" stop-color="${GREEN}"/><stop offset="0.5" stop-color="#3fe0ff"/><stop offset="1" stop-color="${MAGENTA}"/></linearGradient>
<path id="batteriaCable" d="M1000 100V146Q1000 160 984 160C930 160 920 165 870 162S770 156 700 159 610 166 540 161 440 156 390 160 330 166 280 161M700 159V149M783 157V178" fill="none"/>
<path id="batteriaBeat" d="M112 104${'h26l5 -7 5 7h6l4 7 7 -50 7 56 4 -13h8l6 -8 6 8'.repeat(10)}" pathLength="100" fill="none" stroke-linejoin="round"/>
<clipPath id="batteriaWall"><path d="M0 0H1080V134H0z"/></clipPath>
<clipPath id="batteriaFloor"><path d="M0 0H1080V150H0z"/></clipPath>
</defs>`

// The kick's last, on the last bar.
const lastKick = (song: Song) => (sectionsOf(song).at(-1)?.end ?? 16 * song.bar) - song.bar
// The last drop, the biggest, when there is more than one.
const overcharge = (song: Song) => {
  const drops = partsOf(song, 'drop')
  return drops.length > 1 ? drops.at(-1) : undefined
}

// ---------- the battery in the window ----------

const CELLS = ['#ff3b3b', '#ff8a2b', '#ffd23b', '#b6ff3b', GREEN]

// When it is full, at the first drop, and when each cell lights: one for each
// quarter of the lines before it, the last at the drop.
function charging(song: Song) {
  const full = partsOf(song, 'drop')[0]?.start ?? song.finaleAt
  const before = song.lines.filter(line => line.start < full)
  return { full, at: [0, 1, 2, 3].map(i => before[Math.floor((i * before.length) / 4)]?.start ?? full).concat(full) }
}

function battery(song: Song) {
  const beat = beatOf(song)
  const { full, at } = charging(song)
  // Overcharged in the last drop, when there is more than one.
  const over = overcharge(song)?.start
  const lit = dropLights(song)
  let cells = ''
  CELLS.forEach((color, i) => {
    cells +=
      `<rect x="${n1(624.5 + i * 11.2)}" y="48" width="9" height="22" fill="${color}" opacity="0">` +
      `<set attributeName="opacity" to="1" begin="${sec(at[i] ?? full)}" fill="freeze"/>` +
      `<set attributeName="fill" to="${GREEN}" begin="${sec(full)}" fill="freeze"/>` +
      (over === undefined ? '' : `<set attributeName="fill" to="${MAGENTA}" begin="${sec(over)}" fill="freeze"/>`) +
      `<animate attributeName="opacity" values="1;0.55;1" dur="${lap(2 * beat)}" begin="${lit.on}" end="${lit.off}" repeatCount="indefinite"/></rect>`
  })
  // The charge in figures, each shown until the next: 0% to 100%, then 200%.
  const levels: [number, number, string][] = [0, ...at].map((t, k) => [t, k * 20, k === CELLS.length ? GREEN : '#cfd3e6'])
  if (over !== undefined) levels.push([over, 200, MAGENTA])
  const figures = `<g transform="translate(654 39)" text-anchor="middle" font-size="13">${inTurn(levels.map(([at, percent, color]) => ({ at, text: `${percent}%`, attrs: `fill="${color}"` })))}</g>`
  // A bolt over the cells, flickering while it charges and steady once full.
  const bolt =
    `<polygon points="656,45 645,61 652,61 647,73 659,56 652,56" fill="#fff8c4" stroke="#06060c" stroke-width="1">` +
    `<animate attributeName="opacity" values="0.9;0.35;0.9" dur="${lap(2 * beat)}" end="${sec(full)}" repeatCount="indefinite"/></polygon>`
  // The beats a minute, a heart beating with them while the kick plays.
  const kick = kickSpans(song)
  const bpm =
    `<g transform="translate(626 88)"><g><animateTransform attributeName="transform" type="scale" values="1.35;1;1" keyTimes="0;0.4;1" dur="${lap(beat)}" begin="${kick.begin}" end="${kick.end}" repeatCount="indefinite"/>` +
    `<use href="#heart" transform="translate(0 -6) scale(0.5)" fill="${MAGENTA}"/></g></g>` +
    `<text x="635" y="93" font-size="10" fill="${MAGENTA}">${Math.round(60 / beat)} BPM</text>`
  // Overcharged it shakes on every beat, its case turns magenta, a bolt pulses
  // over it and sparks fly off it.
  let surge = ''
  let shake = ''
  const until = song.outroAt + 1
  const turn = (attribute: string) => (over === undefined ? '' : `<set attributeName="${attribute}" to="${MAGENTA}" begin="${sec(over)}" fill="freeze"/>`)
  if (over !== undefined) {
    shake = `<animateTransform attributeName="transform" type="translate" values="0 0;-1.6 0.6;1.6 -0.6;0 0" dur="${lap(beat)}" begin="${sec(over)}" end="${sec(until)}" repeatCount="indefinite"/>`
    surge =
      `<g opacity="0"><set attributeName="opacity" to="1" begin="${sec(over)}" end="${sec(until)}"/>` +
      `<g transform="translate(651 59)"><g><animateTransform attributeName="transform" type="scale" values="1.5;1.1;1.1" keyTimes="0;0.4;1" dur="${lap(beat)}" begin="${sec(over)}" end="${sec(until)}" repeatCount="indefinite"/>` +
      `<polygon points="5,-14 -6,2 1,2 -4,14 8,-3 1,-3" fill="#fff" stroke="${MAGENTA}" stroke-width="1.5"/></g></g></g>`
    ;[
      [616, 40], [690, 42], [612, 78], [692, 76], [652, 30], [640, 86],
    ].forEach(([x, y], i) => {
      surge +=
        `<g transform="translate(${x} ${y})"><use href="#sparkle" fill="${i % 2 ? '#fff8c4' : MAGENTA}" transform="scale(0)">` +
        `<animateTransform attributeName="transform" type="scale" values="0;1;0" dur="${lap(2 * beat)}" begin="${sec(over + (i * beat) / 3)}" end="${sec(until)}" repeatCount="indefinite"/></use></g>`
    })
  }
  const outline =
    `<rect x="620.5" y="44" width="61" height="30" rx="3" fill="none" stroke="#cfd3e6" stroke-width="2.5">${turn('stroke')}</rect>` +
    `<rect x="683" y="53" width="5" height="12" rx="1" fill="#cfd3e6">${turn('fill')}</rect>`
  return (
    `<rect x="606" y="16" width="96" height="86" fill="#1c1a28"/><rect x="610" y="20" width="88" height="78" fill="#06060c"/>` +
    `<g font-family="${MONO}" font-weight="700"><g>${shake}${outline}${cells}${bolt}</g>${figures}${surge}${bpm}</g>`
  )
}

// ---------- the speakers beside the singer ----------

function speakers(song: Song) {
  const beat = beatOf(song)
  const kick = kickSpans(song)
  const lit = dropLights(song)
  // Each cone kicks out with the kick and settles before the next; further out
  // in the last drop.
  const biggest = overcharge(song)
  const pump = (scale: number) =>
    `<animateTransform attributeName="transform" type="scale" values="${scale};1;1" keyTimes="0;0.4;1" dur="${lap(beat)}" begin="${kick.begin}" end="${kick.end}" repeatCount="indefinite"/>` +
    (biggest
      ? `<animateTransform attributeName="transform" type="scale" values="${(1 + (scale - 1) * 2).toFixed(2)};1;1" keyTimes="0;0.4;1" dur="${lap(beat)}" begin="${sec(biggest.start)}" end="${sec(biggest.end)}" repeatCount="indefinite"/>`
      : '') +
    `<animateTransform attributeName="transform" type="scale" values="${scale + 0.06};1" dur="${sec(2 * beat)}" begin="${sec(lastKick(song))}" fill="freeze"/>`
  const cone = (cx: number, cy: number, r: number, scale: number) =>
    `<circle cx="${cx}" cy="${cy}" r="${r + 5}" fill="#2b2738"/>` +
    `<g transform="translate(${cx} ${cy})"><g>${pump(scale)}` +
    `<circle r="${r}" fill="#0a090e"/><circle r="${n1(r * 0.62)}" fill="#14121c" stroke="#2b2738" stroke-width="2"/><circle r="${n1(r * 0.26)}" fill="#2b2738"/></g></g>` +
    `<circle cx="${cx}" cy="${cy}" r="${r + 3}" fill="none" stroke="${MAGENTA}" stroke-width="2.5" opacity="0">` +
    `<set attributeName="opacity" to="0.9" begin="${lit.on}" fill="freeze"/><set attributeName="opacity" to="0" begin="${lit.off}" fill="freeze"/></circle>`
  const stack =
    `<ellipse cx="300" cy="545" rx="125" ry="6" fill="#000" opacity="0.35"/>` +
    `<rect x="196" y="370" width="208" height="175" rx="6" fill="#121019" stroke="#2b2738" stroke-width="4"/>` +
    cone(300, 457, 64, 1.12) +
    `<rect x="214" y="262" width="172" height="108" rx="6" fill="#121019" stroke="#2b2738" stroke-width="4"/>` +
    `<rect x="278" y="274" width="44" height="18" rx="4" fill="#0a090e" stroke="#2b2738" stroke-width="2"/>` +
    cone(258, 326, 26, 1.1) +
    cone(342, 326, 26, 1.1)
  // A glow behind the stack through each drop.
  const glow =
    `<circle cx="300" cy="400" r="170" fill="url(#batteriaGlow)" opacity="0">` +
    `<set attributeName="opacity" to="0.6" begin="${lit.on}" fill="freeze"/><set attributeName="opacity" to="0" begin="${lit.off}" fill="freeze"/>` +
    `<animate attributeName="opacity" values="0.75;0.4;0.75" dur="${lap(2 * beat)}" begin="${lit.on}" end="${lit.off}" repeatCount="indefinite"/></circle>`
  // POM!: on every «pom» the voice sings, and every three beats of the drops,
  // from three places above the stack in turn.
  const sung = song.lines.flatMap(line => line.syls.filter(s => /^pom/i.test(s.text)).map(s => s.start))
  const extra: number[] = []
  for (const drop of partsOf(song, 'drop')) {
    for (let t = drop.start; t < Math.min(drop.end, song.outroAt) - beat; t += 3 * beat) if (!sung.some(s => Math.abs(s - t) < beat)) extra.push(t)
  }
  const times = [...sung, ...extra].sort((a, b) => a - b)
  const spots = [
    [216, 226, -10],
    [384, 216, 9],
    [300, 180, 0],
  ] as const
  let poms = ''
  spots.forEach(([x, y, tilt], i) => {
    const begins = times.filter((_, k) => k % spots.length === i).map(sec)
    if (begins.length === 0) return
    poms +=
      `<g transform="translate(${x} ${y}) rotate(${tilt})"><g transform="scale(0)">` +
      `<animateTransform attributeName="transform" type="scale" values="0;1.25;1;0" keyTimes="0;0.25;0.7;1" dur="${sec(1.6 * beat)}" begin="${begins.join(';')}"/>` +
      `<text y="13" text-anchor="middle" font-family="${NEON}" font-weight="800" font-size="60" fill="#ffe14d" stroke="${MAGENTA}" stroke-width="5" paint-order="stroke">POM!</text></g></g>`
  })
  return `${glow}${stack}${chores(song, sung)}${poms}`
}

// «Ticket, mail e riunioni»: as they are sung they pile up on the speakers, and
// tremble there; then «la cassa martella», and each «pom» blows one away, from
// the top.
function chores(song: Song, poms: readonly number[]) {
  const beat = beatOf(song)
  const heap = ([['TICKET', '#ffe14d'], ['MAIL', '#3fe0ff'], ['RIUNIONI', '#ff8fd8']] as const).flatMap(([word, color]) => {
    const at = wordAt(song, word.toLowerCase())
    return at === undefined ? [] : [{ word, color, at }]
  })
  const last = heap.at(-1)?.at
  if (last === undefined) return ''
  const kicks = poms.filter(t => t > last).slice(0, heap.length)
  const move = (type: string, values: string, dur: number, begin: number, rest = '') =>
    `<animateTransform attributeName="transform" type="${type}" values="${values}" dur="${sec(dur)}" begin="${sec(begin)}"${rest}/>`
  const cards = heap.map(({ word, color, at }, i) => {
    const kick = kicks[heap.length - 1 - i] ?? song.duration
    const side = i % 2 ? 1 : -1
    return (
      `<g transform="translate(300 ${239 - i * 46})"><g visibility="hidden"><set attributeName="visibility" to="visible" begin="${sec(at)}" end="${sec(kick + 1)}"/>${move('translate', '0 -260;0 0;0 -14;0 0', 0.5, at, ' keyTimes="0;0.6;0.8;1"')}${move('translate', `0 0;${side * 220} -190;${side * 520} -330`, 1, kick)}` +
      `<g>${move('rotate', `0;${side * 500}`, 1, kick)}<rect x="${-word.length * 11 - 12}" y="-22" width="${word.length * 22 + 24}" height="44" rx="5" fill="${color}" stroke="#121019" stroke-width="4"/><text y="12">${word}</text></g></g></g>`
    )
  })
  return `<g font-family="${NEON}" font-weight="800" font-size="34" text-anchor="middle" fill="#121019">${move('translate', '0 0;0 -5;0 0', beat, last, ` end="${sec(kicks.at(-1) ?? song.duration)}" repeatCount="indefinite"`)}${cards.join('')}</g>`
}

// ---------- the charge, out of the window ----------

// The cable goes from under the window down to the floor and along it, behind
// the band, with a branch to the drums and one to the amplifier. How far left
// the charge has come with each cell: past the keys, the drums, the singer, the
// speakers, the bass.
const REACHED = [826, 640, 480, 376, 236]

function cable(song: Song) {
  const beat = beatOf(song)
  const { full, at } = charging(song)
  const over = overcharge(song)?.start
  const until = song.outroAt + 1
  // The part that is lit, uncovered from the right, a stretch with each cell.
  const stops = at.flatMap((t, i) => [[t, REACHED[i - 1] ?? 1080], [t + 0.7, REACHED[i] ?? 236]] as const)
  const uncover = `<animate attributeName="x" values="1080;${stops.map(([, x]) => x).join(';')}" keyTimes="0;${stops.map(([t]) => (t / (full + 0.7)).toFixed(4)).join(';')}" dur="${sec(full + 0.7)}" fill="freeze"/>`
  const colors = [...at.map((t, i) => [t, CELLS[i]] as const), ...(over === undefined ? [] : [[over, MAGENTA] as const])]
    .map(([t, color]) => `<set attributeName="stroke" to="${color}" begin="${sec(t)}" fill="freeze"/>`)
    .join('')
  // The charge running along it, faster once the battery is full, faster yet at 200%.
  const run = (dur: number, begin: number, end: number) =>
    `<animate attributeName="stroke-dashoffset" values="60;0" dur="${lap(dur)}" begin="${sec(begin)}" end="${sec(end)}" repeatCount="indefinite"/>`
  const runs = run(4 * beat, at[0] ?? 0, full) + run(2 * beat, full, over ?? until) + (over === undefined ? '' : run(beat, over, until))
  // Where it passes in the open a spark jumps as the charge arrives, and at
  // 200% again and again.
  let sparks = ''
  ;[[926, 163], [806, 158], [612, 163], [380, 160], [322, 164]].forEach(([x, y], i) => {
    const pop = (scale: number, dur: number, begin: number, again = '') =>
      `<animateTransform attributeName="transform" type="scale" values="0;${scale};0" dur="${sec(dur)}" begin="${sec(begin)}"${again}/>`
    sparks +=
      `<g transform="translate(${x} ${y})"><use href="#sparkle" fill="#fff8c4" transform="scale(0)">${pop(2.4, 0.7, (at[i] ?? full) + 0.4)}` +
      (over === undefined ? '' : pop(1.9, 4 * beat, over + (i * 4 * beat) / 5, ` end="${sec(until)}" repeatCount="indefinite"`)) +
      `</use></g>`
  })
  return (
    `<clipPath id="batteriaLit"><rect x="1080" y="90" width="850" height="92">${uncover}</rect></clipPath>` +
    `<use href="#batteriaCable" stroke="#3a3450" stroke-width="5"/>` +
    `<g clip-path="url(#batteriaLit)" stroke="${CELLS[0]}">${colors}<use href="#batteriaCable" stroke-width="10" opacity="0.28"/><use href="#batteriaCable" stroke-width="3.5"/>` +
    `<g stroke="#fff" stroke-width="3" stroke-dasharray="12 48" stroke-linecap="round">${runs}<use href="#batteriaCable"/></g></g>${sparks}`
  )
}

// The equalizer on the wall: bars of lights rising and falling every two
// beats, all sunk under its edge by as much as the song is quiet.
function equalizer(song: Song) {
  const beat = beatOf(song)
  const r = random(180)
  const bars = Array.from({ length: 24 }, (_, i) => 118 + i * 36)
  const frame = () => bars.map(x => `M${x} 134v-${14 + 7 * Math.floor(r() * 11)}`).join('')
  const first = frame()
  const frames = [first, frame(), frame(), frame(), first].join(';')
  // How deep it is sunk, from each moment on: 91 is flat.
  const FLAT = 91
  const levels: [number, number][] = [[0, 56], ...hearts(song).map(([from]): [number, number] => [from, FLAT])]
  for (const { part, start, end } of sectionsOf(song)) {
    if (part === 'verse') levels.push([start, 35])
    if (part === 'drop') levels.push([start, 0])
    if (part === 'outro') levels.push([end - song.bar, FLAT])
  }
  // «Sale, sale, sale…»: a step up with each.
  const climb = song.lines.find(line => line.syls.filter(s => /^sa$/i.test(s.text)).length > 2)
  climb?.syls.filter(s => /^sa$/i.test(s.text)).forEach((s, i) => levels.push([s.start, FLAT - 14 * (i + 1)]))
  levels.sort((a, b) => a[0] - b[0])
  const steps = levels.flatMap(([t, level], i) => (i === 0 ? [[t, level]] : [[t, levels[i - 1]?.[1] ?? level], [t + 0.25, level]])) as [number, number][]
  return (
    `<g clip-path="url(#batteriaWall)"><g transform="translate(0 ${FLAT})"><animateTransform attributeName="transform" type="translate" values="${steps.map(([, y]) => `0 ${y}`).join(';')};0 ${FLAT}" keyTimes="${steps.map(([t]) => (t / song.duration).toFixed(4)).join(';')};1" dur="${sec(song.duration)}" fill="freeze"/>` +
    `<path d="${first}" fill="none" stroke="url(#batteriaWave)" stroke-width="24" stroke-dasharray="5 2" opacity="0.65"><animate attributeName="d" values="${frames}" dur="${lap(8 * beat)}" repeatCount="indefinite"/></path></g></g>`
  )
}

// Where the words are of the heart, from the line's start until the next line's.
function hearts(song: Song) {
  return [0, 1].flatMap(nth => {
    const from = lineAt(song, 'il cuore', nth)
    if (from === undefined) return []
    return [[from, song.lines.find(line => line.start > from)?.start ?? song.outroAt] as const]
  })
}

// The heartbeat that runs along the wall there, three beats of it at a time,
// from one end to the other twice in the line.
function heartbeat(song: Song) {
  const beat = beatOf(song)
  const spans = hearts(song)
  if (spans.length === 0) return ''
  const when = `begin="${spans.map(([from]) => sec(from)).join(';')}" end="${spans.map(([, to]) => sec(to)).join(';')}"`
  return (
    `<g stroke="${MAGENTA}" stroke-dasharray="34 100" stroke-dashoffset="34"><animate attributeName="stroke-dashoffset" values="34;-100" dur="${lap(8 * beat)}" ${when} repeatCount="indefinite"/>` +
    `<use href="#batteriaBeat" stroke-width="8" opacity="0.25"/><use href="#batteriaBeat" stroke-width="3"/></g>`
  )
}

// The two towers of speakers, up from behind the stage as a drop starts and
// down again as it ends, their cones pumping every two beats.
function towers(song: Song) {
  const beat = beatOf(song)
  const lit = dropLights(song)
  const biggest = overcharge(song)
  const slide = (values: string, begin: string) =>
    `<animateTransform attributeName="transform" type="translate" values="${values}" dur="0.9s" begin="${begin}" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.2 0.8 0.3 1"/>`
  const pump = (scale: number, begin: string, end: string) =>
    `<animateTransform attributeName="transform" type="scale" values="${scale};1;1" keyTimes="0;0.5;1" dur="${lap(2 * beat)}" begin="${begin}" end="${end}" repeatCount="indefinite"/>`
  const cone =
    `<circle r="31" fill="#2f2a42"/><g>${pump(1.1, lit.on, lit.off)}${biggest ? pump(1.2, sec(biggest.start), sec(biggest.end)) : ''}` +
    `<circle r="26" fill="#07060b" stroke="${MAGENTA}" stroke-width="2.5"/><circle r="17" fill="#1b1728"/><circle r="7" fill="#4a4366"/></g>`
  const tower = (x: number) =>
    `<g transform="translate(${x} 150)">${box(-56, -124, 112, 126, '#191525', ' stroke="#4a4366" stroke-width="3"')}${box(-46, -118, 92, 12, '#07060b')}` +
    `<path d="M-40 -112h34M6 -112h34" stroke="${GREEN}" stroke-width="3"/><g transform="translate(0 -70)">${cone}</g>${box(-56, -36, 112, 3, '#4a4366')}</g>`
  return `<g clip-path="url(#batteriaFloor)"><g transform="translate(0 130)">${slide('0 130;0 0', lit.on)}${slide('0 0;0 130', lit.off)}${tower(280)}${tower(870)}</g></g>`
}

// ---------- the glow stick for the singer's hand ----------

const STICK = [
  '.........',
  '.........',
  '....G....',
  '...GLG...',
  '...GLG...',
  '...GLG...',
  '...GLG...',
  '...GLG...',
  '...GLG...',
  '...GLG...',
  '...GLG...',
  '....G....',
  '...KKK...',
  '...KKK...',
  '.........',
]
const STICK_COLORS: Record<string, string> = { G: GREEN, L: '#d9ffe9', K: '#2b2738' }

export const BATTERIA: Scenery = {
  neon: ['CENTOTTANTA', 'CARICA AL 200%'],
  defs: DEFS,
  wall: battery,
  prop: speakers,
  backdrop: song => equalizer(song) + heartbeat(song) + towers(song) + cable(song),
  gadget: { pixels: STICK, colors: STICK_COLORS },
}
