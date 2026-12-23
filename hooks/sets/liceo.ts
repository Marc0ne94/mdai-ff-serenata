import { chaosAt, climaxAt } from '../chaos'
import type { Scenery } from '../draw'
import { blocks, box, lap, n1, ORANGE, random, sec, shift, wordAt } from '../draw'
import type { Line, Song } from '../song'
import { moves } from './delfi'

// The scenery of Aristotle's Lyceum, where they talked philosophy walking: in
// the window an olive grove in the afternoon, two small Claudes walking
// together along its path; two bearded ones in cloaks, talking as they walk,
// cross the front of the stage as the song opens and its back as it closes. At
// the left the song's own story: a Claude alone under his rain cloud, whom no
// good in the world cheers up, until a friend comes; when Zeus comes over them
// with a cloud of his own, the friend has an umbrella for two; in the closing
// bars they hug and a heart rises. At «un altro me stesso» every musician gets a
// twin of light who plays beside him, as long as no bolt strikes too near; at the
// bloom olive branches climb the columns, and in the chaos they pull up out of
// harm's way. Beside the singer two cups of wine on a stone table that toast at
// the bloom, the finale and the end; and a little Claude, a friend, another self,
// for the singer's hand.

// What a walker says, in a bubble over his head: the marks are in pixels, as he is.
const bubble = (id: string, ...mark: Parameters<typeof blocks>[1][]) =>
  `<g id="liceo${id}" transform="translate(4 -0.8) scale(0.2)"><path d="M-13 -24h26v18h-15l-6 6v-6h-5z" fill="#fff6e6"/>${blocks('#3a2a55', ...mark)}</g>`

// With the gradients, the pieces of the Claudes who walk the stage, in a
// Claude's own cells (the cloak's hem in the colour of whoever draws it), the
// twin of light, a sprig of olive.
const DEFS = `<defs>
<clipPath id="liceoWindow"><rect x="610" y="20" width="88" height="78"/></clipPath>
<linearGradient id="liceoSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb8e0"/><stop offset="1" stop-color="#f3d79a"/></linearGradient>
<linearGradient id="liceoSunset" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a4a8a"/><stop offset="1" stop-color="#f29a6a"/></linearGradient>
<radialGradient id="liceoGlow"><stop offset="0" stop-color="#ffd9a0" stop-opacity="0.75"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient>
<path id="liceoBody" d="M0 0h8v6h-8zM-2 2h2v2h-2zM8 2h2v2h-2z" fill="${ORANGE}"/>
<path id="liceoEyes" d="M1 1h1v1h-1zM6 1h1v1h-1z" fill="#000"/>
<g id="liceoCloak"><path d="M0 3.6h3v-0.8h2.4v-0.8h2.6v4.6h-8z" fill="#efe6d2"/><path d="M0 3.6h3v0.6h-3zM3 2.8h2.4v0.6h-2.4zM5.4 2h2.6v0.6h-2.6zM0 6h8v0.6h-8z"/></g>
<g id="liceoTwin"><path d="M0 0h8v2h2v2h-2v4h-1v-2h-1v2h-1v-2h-2v2h-1v-2h-1v2h-1v-4h-2v-2h2z" fill="#ffa978" fill-opacity="0.6" stroke="#ffe9c0" stroke-width="0.3"/><use href="#liceoEyes"/>${blocks('#a9d36a', [-0.2, -0.7, 1.2, 0.6], [0.9, -1, 1.2, 0.6], [2, -1.2, 1.2, 0.6], [4.8, -1.2, 1.2, 0.6], [5.9, -1, 1.2, 0.6], [7, -0.7, 1.2, 0.6])}</g>
<g id="liceoSprig"><path d="M0 0Q7 -11 17 -9Q10 1 0 0z" fill="#6f9a3f"/><path d="M0 0Q9 0 14 7Q4 8 0 0z" fill="#a3c96a"/></g>
${bubble('Asks', [-4, -22, 8, 3], [2, -19, 3, 4], [-1, -16, 4, 3], [-1, -11, 3, 3])}${bubble('Wow', [-1.5, -22, 3, 8], [-1.5, -11, 3, 3])}
</defs>`

// ---------- the grove in the window ----------

const PATH_Y = 88

// A small Claude in pixels, walking: its cells of 2, its legs taking steps.
function walker(x: number, beat: number) {
  const legs = (values: string, ...at: readonly number[]) =>
    `<g><animateTransform attributeName="transform" type="translate" values="${values}" dur="${lap(beat)}" calcMode="discrete" repeatCount="indefinite"/>${blocks(ORANGE, ...at.map(lx => [lx, 5, 1.5, 3] as const))}</g>`
  return (
    `<g transform="translate(${x} ${PATH_Y - 10})">${blocks(ORANGE, [0, 0, 8, 5], [-1.5, 2, 1.5, 1.5], [8, 2, 1.5, 1.5])}${blocks('#000', [2, 1.2, 1, 1], [5, 1.2, 1, 1])}` +
    `${legs('0 0;0 -0.8', 0.5, 6)}${legs('0 -0.8;0 0', 2.5, 4.5)}</g>`
  )
}

function grove(song: Song) {
  const r = random(127)
  const hills = `<path d="M 610 74 Q 634 62 656 70 Q 678 58 698 66 L 698 98 L 610 98 Z" fill="#8aa05a"/><rect x="610" y="${PATH_Y - 1}" width="88" height="11" fill="#d8c08a"/>`
  let olives = ''
  for (const [x, y] of [[620, 70], [662, 66], [690, 70]] as const) {
    olives += box(x - 1, y, 2, 14, '#6b4a2a') + `<ellipse cx="${x}" cy="${y - 2}" rx="${n1(7 + r() * 2)}" ry="5" fill="#7a8f50"/><ellipse cx="${x + 3}" cy="${y - 4}" rx="4" ry="3" fill="#90a868"/>`
  }
  // The two friends walk across the grove from the start to the close.
  const walk =
    `<g><animateTransform attributeName="transform" type="translate" from="-30 0" to="70 0" dur="${sec(song.outroAt)}" fill="freeze"/>` +
    walker(616, song.beat) + walker(630, song.beat) +
    // From the bloom they walk hand in hand.
    `<rect x="624" y="${PATH_Y - 8}" width="7" height="1.5" fill="#cf7b5c" opacity="0"><set attributeName="opacity" to="1" begin="${sec(song.bloomAt)}" fill="freeze"/></rect>` +
    `<g transform="translate(627 ${PATH_Y - 20})"><g opacity="0"><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.2;0.8;1" dur="3s" begin="${sec(song.finaleAt)};${sec(song.finaleAt + 5)}"/>` +
    `<use href="#heart" transform="scale(0.7)" fill="#ff6f91"/></g></g></g>`
  const sunset =
    `<rect x="610" y="20" width="88" height="78" fill="url(#liceoSunset)" opacity="0">` +
    `<animate attributeName="opacity" from="0" to="0.55" begin="${sec(song.outroAt - 2)}" dur="4s" fill="freeze"/></rect>`
  return (
    `<rect x="606" y="16" width="96" height="86" fill="#3a2a55"/>` +
    `<g clip-path="url(#liceoWindow)"><rect x="610" y="20" width="88" height="78" fill="url(#liceoSky)"/>${hills}${olives}${walk}${sunset}</g>`
  )
}

// ---------- the Claudes who walk the stage ----------

// Someone drawn in cells of `u`, his feet at `feet`, who at each moment of
// `stops` is where it says across the stage, going evenly in between; off the
// stage at the left until the first.
const walking = (feet: number, u: number, stops: readonly (readonly [number, number])[], drawing: string) =>
  `<g transform="translate(-200 0)">${moves('translate', stops.map(([t, x]) => [t, `${x} ${feet - 8 * u}`]), ' fill="freeze"')}<g transform="scale(${u})">${drawing}</g></g>`

// Two in cloaks beside each other, the same one twice, the second as in a
// mirror: so they look at each other. Each with his hem.
const onTheLeft = (id: string) => `<use href="#liceo${id}" fill="#c0503f"/>`
const onTheRight = (id: string) => `<use href="#liceo${id}" fill="#3f7fb0" transform="translate(8 0) scale(-1 1)"/>`
const SHADOW = '<ellipse cx="4" cy="8" rx="5.4" ry="0.5" fill="#000" opacity="0.3"/>'

// The legs of one in a cloak, stepping between two begin and end lists, and his body over them.
function stepping(step: number, begin: string, end: string) {
  const legs = (d: string, values: string) =>
    `<path d="${d}" fill="${ORANGE}"><animateTransform attributeName="transform" type="translate" values="${values}" dur="${lap(2 * step)}" begin="${begin}" end="${end}" calcMode="discrete" repeatCount="indefinite"/></path>`
  return legs('M0 6h1v2h-1zM5 6h1v2h-1z', '0 0;0 -0.8') + legs('M2 6h1v2h-1zM7 6h1v2h-1z', '0 -0.8;0 0') + `<use href="#liceoBody"/>`
}

// What he says, over his head, at each of the moments given.
const says = (what: 'Asks' | 'Wow', ...times: readonly number[]) =>
  `<use href="#liceo${what}" visibility="hidden"><set attributeName="visibility" to="visible" begin="${times.map(sec).join(';')}" dur="1.6s"/></use>`

// The two bearded ones, a scroll under the arm: across the front as the song
// opens, past the singer on «senza amici», saying nothing there so his face stays
// clear; in the closing bars back behind the band, as far as the two who hug.
// One pair, drawn in both places: only one of the two is ever in sight.
function talkers(song: Song) {
  const { beat, outroAt } = song
  const back = outroAt + 0.3
  const talker =
    `<g id="liceoTalker">${SHADOW}${stepping(beat / 2, `0s;${sec(back)}`, `16s;${sec(back + 7.5)}`)}<use href="#liceoEyes" x="0.7"/><use href="#liceoCloak"/>` +
    `<path d="M2 2.3h4.8v1.7h-0.8v1.2h-0.8v0.8h-1.6v-0.8h-0.8v-1.2h-0.8zM1.3 0.1h1.8v0.6h-1.8zM6.3 0.1h1.8v0.6h-1.8z" fill="#fff" stroke="#b9a7c9" stroke-width="0.2"/>${blocks('#3a1a1a', [3.7, 3, 1.4, 0.6])}` +
    `${blocks('#e8d5a0', [-3.4, 3.4, 4, 1.6])}${blocks('#a8743a', [-3.9, 3, 0.7, 2.4], [0.4, 3, 0.7, 2.4])}</g>`
  const pair =
    `<g id="liceoTalkers">${onTheLeft('Talker')}${says('Asks', 2.6, 5.8, 10.4, back + 1.2, back + 5)}` +
    `<g transform="translate(10.6 0)">${onTheRight('Talker')}${says('Wow', 4, 9, 11.8, back + 2.6, back + 7.5)}</g></g>`
  return {
    front: `<defs>${talker}${pair}</defs>` + walking(221, 5, [[0, -115], [16, 1110]], '<use href="#liceoTalkers"/>'),
    back: walking(150, 4.4, [[back, 1110], [back + 7.5, 376]], '<use href="#liceoTalkers"/>'),
  }
}

// ---------- the one alone, and his friend ----------

// The goods of the second line, one landing on each of its words, each on top of
// the last: bars of gold, a chest, a crown, a jewel. They stay there, forgotten.
function goods(song: Song) {
  const drawn = [
    ['avendo', blocks('#ffc233', [0, -8, 16, 8], [18, -8, 16, 8]) + blocks('#fff0bd', [2, -6, 7, 2], [20, -6, 7, 2])],
    ['ogni', blocks('#7a4f24', [0, -26, 34, 18]) + blocks('#ffd166', [3, -33, 28, 5], [9, -37, 16, 4], [0, -28, 34, 3], [14, -22, 6, 6])],
    ['altro bene', `<path d="M8 -36h18v-10l-5 4l-4 -8l-4 8l-5 -4z" fill="#ffd166"/>${blocks('#e0405e', [15, -41, 4, 4])}`],
    ['bene', `<path d="M8 -60l6 -8h6l6 8l-9 12z" fill="#8fe0ff"/><path d="M8 -60l6 -8l1 8zM15 -60h5l-3 12z" fill="#dff7ff"/>`],
  ] as const
  const fallen = drawn.map(([word, drawing]) => {
    const t = wordAt(song, word)
    return t === undefined
      ? ''
      : `<g transform="translate(0 -260)"><animateTransform attributeName="transform" type="translate" values="0 -230;0 -150;0 0;0 -16;0 0" dur="0.7s" begin="${sec(t - 0.35)}" fill="freeze"/>${drawing}</g>`
  })
  return `<g transform="translate(75 212)">${fallen.join('')}</g>`
}

// Where the two of them end up, to dance and to hug.
const HUG = 330

function friends(song: Song) {
  const { beat, bloomAt, finaleAt, outroAt } = song
  const from = (song.lines[0]?.start ?? 0) - 1
  const met = wordAt(song, "l'amico è")
  if (met === undefined) return ''
  const close = outroAt + 0.9
  // While the cloud of Zeus is over them.
  const [dark, clear] = [climaxAt(song) + 1.2, climaxAt(song) + 9.2]
  const hugged = (visibility: string) => `<set attributeName="visibility" to="${visibility}" begin="${sec(close)}" fill="freeze"/>`
  // Either of them: he walks, jumps for joy on the beats after they meet and as the
  // finale strikes, shakes while Zeus is there; at the end he leans on the other,
  // closes his eyes and squeezes.
  const either =
    `<g id="liceoFriend">${SHADOW}<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -2.4;0 0" dur="${lap(beat)}" begin="${sec(met + 2 * beat)};${sec(finaleAt)}" end="${sec(met + 7 * beat)};${sec(dark)}" repeatCount="indefinite"/>${shift('0.3 0;-0.3 0', 0.2, dark, clear)}` +
    `<animateTransform attributeName="transform" type="rotate" values="0 4 8;4 4 8;5 4 8;3 4 8;5 4 8;3 4 8;4 4 8" dur="${sec(12 * beat)}" begin="${sec(close)}" fill="freeze"/>` +
    stepping(beat / 2, [from, met - 0.6, bloomAt].map(sec).join(';'), [from + 5, met + 1.2, finaleAt].map(sec).join(';')) +
    `<use href="#liceoEyes" x="0.7">${hugged('hidden')}</use><path d="M0.6 1.9L1.5 1L2.4 1.9M5.6 1.9L6.5 1L7.4 1.9" stroke="#000" stroke-width="0.6" fill="none" visibility="hidden">${hugged('visible')}</path><use href="#liceoCloak"/></g></g>`
  // The cloud that rains on the one alone, until his friend is there.
  const cloud =
    `<g transform="translate(4 -4)"><g><animateTransform attributeName="transform" type="scale" values="1;1.3;0" keyTimes="0;0.4;1" dur="0.6s" begin="${sec(met + 0.2)}" fill="freeze"/>` +
    `<path d="M-3 0v1.2M0 0.4v1.2M3 -0.2v1.2" stroke="#8fc4f0" stroke-width="0.5"><animateTransform attributeName="transform" type="translate" from="0 0.4" to="0 2.6" dur="0.6s" begin="${sec(from)}" end="${sec(met + 1)}" repeatCount="indefinite"/></path>` +
    `${blocks('#8b90a6', [-5, -2, 10, 2.4], [-3.4, -3.4, 6, 1.6])}${blocks('#b4bacd', [-3.4, -2.6, 3.4, 1])}</g></g>`
  const alone = walking(
    214, 5, [[from, -60], [from + 5, 171], [bloomAt, 171], [finaleAt, HUG + 2]],
    onTheRight('Friend') + cloud + says('Wow', met + 0.8, bloomAt + 2.8),
  )
  const friend = walking(
    214, 5, [[met - 0.6, -60], [met + 1.2, 123], [bloomAt, 123], [finaleAt, HUG - 42]],
    onTheLeft('Friend') + `<path d="M7.6 3h4v1.8h-4z" fill="${ORANGE}" visibility="hidden">${hugged('visible')}</path>` + says('Asks', bloomAt + 1.2),
  )
  // The friend's umbrella, big enough for two: up, open, and shut when it is over.
  const opens = [[dark, '0 1'], [dark + 0.2, '0.1 1'], [dark + 0.35, '0.1 1'], [dark + 0.5, '1.15 0.9'], [dark + 0.65, '1 1'], [clear - 0.4, '1 1'], [clear - 0.2, '0.1 1'], [clear, '0.1 0']] as const
  const umbrella =
    `<g transform="translate(${HUG} 172)"><g transform="scale(0)">${moves('scale', opens)}` +
    `<path d="M0 -40V34" stroke="#e8d5a0" stroke-width="3"/><path d="M-60 0A60 36 0 0 1 60 0q-12 -9 -24 0q-12 -9 -24 0q-12 -9 -24 0q-12 -9 -24 0q-12 -9 -24 0z" fill="#e0405e"/>` +
    `<path d="M-36 0Q-32 -27 0 -36Q-12 -24 -12 0q-12 -9 -24 0zM36 0Q32 -27 0 -36Q12 -24 12 0q12 -9 24 0z" fill="#fff6e6"/></g></g>`
  // The heart that rises from them, great and beating, and stays.
  const heart =
    `<g><animateTransform attributeName="transform" type="translate" values="${HUG} 160;${HUG + 58} 58" dur="2.4s" begin="${sec(close + 0.5)}" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.3 0 0.3 1"/>` +
    `<g transform="scale(0)"><animateTransform attributeName="transform" type="scale" from="0" to="3.4" dur="2.4s" begin="${sec(close + 0.5)}" fill="freeze"/>` +
    `<animateTransform attributeName="transform" type="scale" values="3.4;3.9;3.4" dur="${lap(2 * beat)}" begin="${sec(close + 2.9)}" end="${sec(song.duration)}" repeatCount="indefinite"/><use href="#heart" fill="#ff4d78"/></g></g>`
  return `<defs>${either}</defs>` + goods(song) + alone + friend + umbrella + heart
}

// ---------- another self ----------

// Everybody's twin, seen as in a mirror: at «un altro me stesso», in its line
// and in the refrain, they step out of the musicians, hop on the beat beside them,
// and go back in when it is over: the second time in a hurry, as a bolt of Zeus
// hits the column behind them. `x` is where a twin plays (the drummer's on the
// floor), `feet` and `u` are the musician's.
const TWINS = [
  { x: 356, feet: 168, u: 7, playing: `<path d="M-4.6 4v-4.7h5.2v4.7M-3.4 -0.6v4.6M-2 -0.6v4.6M-0.6 -0.6v4.6" stroke="#ffe9c0" stroke-width="0.4" fill="none"/>${blocks('#d9a562', [-4.8, 4, 5.6, 2.6])}` },
  { x: 804, feet: 168, u: 7, playing: `<circle cx="4" cy="6.2" r="2.3" fill="#fff4dc" stroke="#d9a562" stroke-width="0.5"/>` },
  { x: 950, feet: 168, u: 7, playing: `<path d="M3.6 3.8L-0.6 8.4M4.4 3.8L8.6 8.4" stroke="#e8c878" stroke-width="0.5"/>` },
]
const STEP = 80

// The singer's sings the refrain with him: the same words twice.
function twinsMouth(line: Line) {
  const span = (line.end - line.start) / 2
  const sung = line.syls.filter(({ start }) => start < line.start + span - 0.01).flatMap(syl => [[syl.start, 1.3 * syl.open], [syl.end - 0.06, 0]] as const)
  return (
    `<rect x="3" y="3" width="2" height="0" fill="#3a1a1a"><animate attributeName="height" values="${sung.map(([, h]) => +h.toFixed(1)).join(';')};0" ` +
    `keyTimes="${sung.map(([t]) => +((t - line.start) / span).toFixed(3)).join(';')};1" begin="${sec(line.start)}" dur="${sec(span)}" calcMode="discrete" repeatCount="2"/></rect>`
  )
}

function twins(song: Song) {
  const [first, again, refrain] = [wordAt(song, 'altro me', 0), wordAt(song, 'altro me', 1), song.lines[4]]
  if (first === undefined || again === undefined || refrain === undefined) return ''
  const struck = refrain.end
  const times = [first, first + 0.7, song.bloomAt - 0.6, song.bloomAt, again, again + 0.7, struck + 0.3, struck + 0.6]
  const span = struck + 0.6 - first
  const outAndBack = (out: number) =>
    `values="${[0, out, out, 0, 0, out, out, 0].join(';')}" keyTimes="${times.map(t => +((t - first) / span).toFixed(3)).join(';')}" dur="${sec(span)}" begin="${sec(first)}"/>`
  const all = [...TWINS, { x: 656, feet: 220, u: 10, playing: twinsMouth(refrain) }]
  return (
    `<g opacity="0"><animate attributeName="opacity" ${outAndBack(1)}<animateTransform attributeName="transform" type="translate" ${outAndBack(STEP)}<g>${shift('0 0;0 -4', song.beat, first, struck)}` +
    `<animateTransform attributeName="transform" type="translate" values="0 0;0 -22;0 0" dur="0.3s" begin="${sec(struck)}"/>` +
    all.map(({ x, feet, u, playing }) => `<g transform="translate(${x - STEP + 4 * u} ${feet - 8 * u}) scale(${-u} ${u})"><use href="#liceoTwin"/>${playing}</g>`).join('') +
    `</g></g>`
  )
}

// ---------- the olive branches ----------

// They climb the columns of the temple from the bloom on, uncovered from the
// floor up: the two in the middle as far as the neon sign, the others to the
// frieze, spreading under it. In the chaos they pull up out of sight before the
// columns wobble, and drop down again as it ends, never later: the next one
// finds them in their place.
function branches(song: Song) {
  const wood = (d: string, olives: string, ...sprigs: readonly (readonly [number, number, number])[]) =>
    `<path d="${d}" stroke="#7a6a3a" stroke-width="2.4" fill="none"/>` +
    sprigs.map(([x, y, turn]) => `<use href="#liceoSprig" transform="translate(${x} ${y}) rotate(${turn})"/>`).join('') +
    `<path d="${olives}" stroke="#4a3a5e" stroke-width="7" stroke-linecap="round"/>`
  const twig = wood('M0 0C16 -10 16 -24 4 -34S-16 -54 -4 -66', 'M8 -24v.1M-10 -58v.1', [9, -12, -20], [14, -28, -160], [-8, -40, -20], [-13, -54, 200], [-4, -64, -60])
  const spread = wood('M-7 25Q20 16 46 22', 'M30 25v.1', [12, 21, -8], [26, 20, -4], [40, 22, 0])
  return (
    `<defs><clipPath id="liceoGrowth"><rect y="150" width="1080" height="150"><animate attributeName="y" from="150" to="6" begin="${sec(song.bloomAt)}" dur="${sec(6 * song.beat)}" fill="freeze"/>` +
    `<animate attributeName="height" values="150;0;0;150" keyTimes="0;0.12;0.95;1" dur="9.6s" begin="${chaosAt(song)(0.4)}"/></rect></clipPath>` +
    `<g id="liceoTwig">${twig}</g><g id="liceoBranch"><use href="#liceoTwig" y="146"/><use href="#liceoTwig" transform="translate(-4 80) scale(0.85)"/><g id="liceoSpread">${spread}</g><use href="#liceoSpread" transform="scale(-1 1)"/></g></defs>` +
    `<g clip-path="url(#liceoGrowth)"><use href="#liceoBranch" x="150"/><use href="#liceoTwig" x="470" y="146"/><use href="#liceoTwig" x="620" y="146"/><use href="#liceoBranch" x="930"/></g>`
  )
}

// ---------- the two cups beside the singer ----------

// A kylix, the wide drinking cup, of red clay with a black band and full of wine,
// its handle at the right, its foot 42 under its rim.
const KYLIX =
  `<path d="M39 3q14 3 9 14" stroke="#d9713f" stroke-width="5" fill="none"/><path d="M-39 0Q0 34 39 0zM-5 14h10v22h-10zM-18 36h36v6h-36z" fill="#d9713f"/>` +
  `<path d="M-26 9Q0 21 26 9" stroke="#2a1712" stroke-width="4" fill="none"/><ellipse rx="38" ry="5" fill="#8e2048" stroke="#f0a070" stroke-width="3"/>`

function cups(song: Song) {
  const table =
    `<ellipse cx="300" cy="545" rx="110" ry="6" fill="#000" opacity="0.3"/>` +
    `<rect x="190" y="470" width="220" height="14" rx="3" fill="#e2dccd"/>` +
    `<rect x="214" y="484" width="18" height="61" fill="#d4cdbd"/><rect x="368" y="484" width="18" height="61" fill="#d4cdbd"/>`
  // They lean in and touch at the bloom, as the finale strikes and once more when
  // all is quiet again, then sit back.
  const toasts = [song.bloomAt, song.finaleAt, song.outroAt + 6.2]
  const lean = (type: string, there: string) =>
    `<animateTransform attributeName="transform" type="${type}" values="0;${there};${there};0" keyTimes="0;0.3;0.6;1" dur="1.6s" begin="${toasts.map(sec).join(';')}"/>`
  const cup = `<g id="liceoCup"><g>${lean('translate', '-11 -26')}<g>${lean('rotate', '-22')}${KYLIX}</g></g></g>`
  const r = random(131)
  let sparkles = ''
  for (let i = 0; i < 6; i++) {
    const t = toasts[i % 3] ?? song.finaleAt
    sparkles += `<g transform="translate(${n1(300 + (r() - 0.5) * 70)} ${n1(400 + (r() - 0.5) * 50)})"><use href="#sparkle" fill="#fff3b0" transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;1.6;0" dur="0.9s" begin="${sec(t + 0.5)}"/></use></g>`
  }
  const glow =
    `<circle cx="300" cy="420" r="120" fill="url(#liceoGlow)" opacity="0">` +
    `<animate attributeName="opacity" from="0" to="0.6" begin="${sec(song.finaleAt)}" dur="1.5s" fill="freeze"/>` +
    `<animate attributeName="opacity" values="0.6;0.85;0.6" dur="${sec(2 * song.beat)}" begin="${sec(song.finaleAt + 1.5)}" repeatCount="8"/></circle>`
  return `${glow}${table}<g transform="translate(347 428)">${cup}</g><use href="#liceoCup" transform="translate(253 428) scale(-1 1)"/>${sparkles}`
}

// ---------- a little friend for the singer's hand ----------

const FRIEND = [
  '.........',
  '.........',
  '.........',
  '.........',
  '.........',
  '.........',
  '..OOOOO..',
  '..OKOKO..',
  '.OOOOOOO.',
  '..OOOOO..',
  '..O.O.O..',
  '..O.O.O..',
  '.........',
  '.........',
  '.........',
]
const FRIEND_COLORS: Record<string, string> = { O: '#cf7b5c', K: '#000' }

export const LICEO: Scenery = {
  neon: ['UN ALTRO ME STESSO', 'AMICO ♥'],
  defs: DEFS,
  wall: grove,
  prop: cups,
  backdrop: song => branches(song) + talkers(song).back,
  overlay: song => twins(song) + talkers(song).front + friends(song),
  gadget: { pixels: FRIEND, colors: FRIEND_COLORS },
}
