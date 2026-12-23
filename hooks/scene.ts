import { AMBIENCES } from './ambiences'
import { shot } from './camera'
import { button, chaosAt, chaosSign } from './chaos'
import { box, dropLights, FONT, GOLD, HEIGHT, n1, NEON, ORANGE, random, sec, shift, SKIN, toggle, WIDTH } from './draw'
import type { Ambience, Scenery } from './draw'
import { extras } from './extras'
import { SCENERIES } from './sets'
import type { Section, Song } from './song'
import { ambienceOf, partsOf, sectionsOf } from './song'

// The stage the band draws while the song plays: a band of pixel Claudes at
// the back (bass, drums on a riser, keys), the singer and the rose in front.
// Its timeline is the song's: every animation
// counts from the moment the drawing appears, as the audio does.
const CX = WIDTH / 2

// Where everyone stands, across the stage.
const BASS_X = 280
const ROSE_X = 430
const SINGER_X = CX
const DRUMS_X = 700
const AMP_X = 760
const KEYS_X = 870

// The stage's size, which the band draws it at.
export const STAGE = { width: WIDTH, height: HEIGHT }

// The song the stage is drawn for, its scenery, when each part plays in it,
// as tools/synth.mjs arranges a song, and the beat the band moves to. band()
// sets them for its one synchronous pass and clears them after: a piece drawn
// outside band() fails at once, instead of drawing whatever song was drawn last.
type Tuned = {
  SONG: Song
  SCENERY: Scenery
  AMBIENCE: Ambience
  BASS_AT: number
  DRUMS_AT: number
  CRASHES: number[]
  BAND_END: number
  PULSE: number
  // How long the bassist takes to walk in, and when the drummer wakes up: 0 for
  // one who is there, and awake, from the start.
  WALK: number
  WAKE: number
  // The verse nobody sings, when the song has one: it is the bassist's.
  SOLO: Section | undefined
  // The first of the two bows at the end, once the band has stopped playing.
  BOW: number
}
let TUNED: Tuned | null = null

function tuned(): Tuned {
  if (!TUNED) throw new Error('the stage is drawn by band() only')
  return TUNED
}

const DEFS = `<defs>
<clipPath id="stage"><rect width="${WIDTH}" height="${HEIGHT}" rx="16"/></clipPath>
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#120b22"/><stop offset="1" stop-color="#241539"/></linearGradient>
<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d1b44"/><stop offset="1" stop-color="#170e25"/></linearGradient>
<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1030"/><stop offset="1" stop-color="#2a1d52"/></linearGradient>
<linearGradient id="beamPurple" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a78bfa" stop-opacity="0.55"/><stop offset="1" stop-color="#a78bfa" stop-opacity="0"/></linearGradient>
<linearGradient id="beamPink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f472b6" stop-opacity="0.55"/><stop offset="1" stop-color="#f472b6" stop-opacity="0"/></linearGradient>
<linearGradient id="beamWhite" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d8" stop-opacity="0.45"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0.05"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#ffc2d4" stop-opacity="0.9"/><stop offset="1" stop-color="#ffc2d4" stop-opacity="0"/></radialGradient>
<radialGradient id="petal" cx="0.5" cy="1" r="1"><stop offset="0" stop-color="#7a0b2e"/><stop offset="0.45" stop-color="#d81b4f"/><stop offset="1" stop-color="#ff6f91"/></radialGradient>
<radialGradient id="petal2" cx="0.5" cy="1" r="1"><stop offset="0" stop-color="#5c0723"/><stop offset="0.5" stop-color="#b3123f"/><stop offset="1" stop-color="#ff4d78"/></radialGradient>
<linearGradient id="pot" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9c4a32"/><stop offset="0.5" stop-color="#c6643f"/><stop offset="1" stop-color="#8a3f2a"/></linearGradient>
<filter id="neon" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="2.5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<path id="heart" d="M0 3 C -6 -3 -12 2 -6 8 L 0 13 L 6 8 C 12 2 6 -3 0 3 Z"/>
<path id="sparkle" d="M0 -6 L1.5 -1.5 L6 0 L1.5 1.5 L0 6 L-1.5 1.5 L-6 0 L-1.5 -1.5 Z"/>
<g id="thrown"><path d="M0 0L-22 4M-11 2l-3 -6" stroke="#5fae55" stroke-width="3"/><circle r="7" fill="#e0245a"/><circle cx="1" cy="-1" r="3.4" fill="#ff9ab2"/></g>
</defs>`

// ---------- the room ----------

function room() {
  const { SONG, SCENERY, AMBIENCE } = tuned()
  if (AMBIENCE.room) return AMBIENCE.room(SONG, r => SCENERY.wall(SONG, r))
  const r = random(7)
  // The scenery's wall draws first: the garland takes the random numbers after it.
  const wall = SCENERY.wall(SONG, r)
  const pixelHeart = [
    [1, 0], [2, 0], [4, 0], [5, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1],
    [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3],
    [2, 4], [3, 4], [4, 4], [3, 5],
  ]
    .map(([x, y]) => box(52 + (x ?? 0) * 5, 34 + (y ?? 0) * 5, 5, 5, '#d81b4f'))
    .join('')
  let panels = ''
  for (let x = 0; x < WIDTH; x += 48) panels += box(x, 0, 1, 150, '#000', ' opacity="0.18"')
  // A string of lights along the top of the wall.
  let garland = ''
  const wire: string[] = []
  const bulbs = ['#ffd166', '#ff6f91', '#a78bfa', '#7dd3fc']
  for (let x = 120, i = 0; x <= WIDTH - 130; x += 30, i++) {
    const u = ((x - 120) % 180) / 180
    const y = 6 + 10 * (1 - (2 * u - 1) ** 2)
    wire.push(`${x},${n1(y)}`)
    garland += `<circle cx="${x}" cy="${n1(y + 3)}" r="2.6" fill="${bulbs[i % bulbs.length]}"><animate attributeName="opacity" values="0.35;1;0.35" dur="${n1(1.5 + r() * 1.5)}s" begin="${n1(r() * 2)}s" repeatCount="indefinite"/></circle>`
  }
  return `<rect width="${WIDTH}" height="150" fill="url(#wall)"/>${panels}
<g transform="translate(${WIDTH - 720} 0)">${wall}</g>
<polyline points="${wire.join(' ')}" fill="none" stroke="#3a2a55" stroke-width="1.2"/>${garland}
<text x="16" y="17" font-family="Menlo, 'SF Mono', monospace" font-weight="700" font-size="11" letter-spacing="1.5" fill="#ffd6f3" filter="url(#neon)">M2V-MDO</text>
<rect x="44" y="26" width="51" height="46" fill="#2b1c40" stroke="#4a3566" stroke-width="3"/>${pixelHeart}
<rect y="150" width="${WIDTH}" height="${HEIGHT - 150}" fill="url(#floor)"/><rect y="150" width="${WIDTH}" height="2" fill="#4c3270"/>`
}

function neon() {
  const { SONG, SCENERY, AMBIENCE } = tuned()
  const { fill, stroke } = AMBIENCE.sign ?? { fill: '#ffe3f6', stroke: '#ff4fc3' }
  const sign = (text: string, extra: string) =>
    `<text x="${CX}" y="46" text-anchor="middle" font-family="${NEON}" font-weight="700" font-size="22" letter-spacing="4" fill="${fill}" stroke="${stroke}" stroke-width="0.8" filter="url(#neon)" opacity="0">${text}${extra}</text>`
  return (
    sign(
      SCENERY.neon[0],
      `<animate attributeName="opacity" values="0;1;0.2;1;0.4;1" keyTimes="0;0.2;0.35;0.5;0.7;1" dur="1.2s" begin="0.2s" fill="freeze"/>` +
        `<animate attributeName="opacity" from="1" to="0" begin="${sec(SONG.outroAt + 0.4)}" dur="0.6s" fill="freeze"/>`,
    ) +
    sign(
      SCENERY.neon[1],
      `<animate attributeName="opacity" values="0;1;0.3;1" keyTimes="0;0.4;0.6;1" dur="1s" begin="${sec(SONG.outroAt + 1)}" fill="freeze"/>`,
    )
  )
}

function lights() {
  const { SONG, AMBIENCE, BASS_AT, DRUMS_AT, SOLO, PULSE: beat } = tuned()
  const { finaleAt, outroAt } = SONG
  const [left, right] = AMBIENCE.beams ?? ['beamPurple', 'beamPink']
  const beam = (x: number, fill: string, values: string, begin: number) =>
    `<polygon points="${x - 12},0 ${x + 12},0 ${x + 62},218 ${x - 62},218" fill="url(#${fill})" opacity="0">` +
    `<animate attributeName="opacity" from="0" to="0.35" begin="${sec(begin)}" dur="1.5s" fill="freeze"/>` +
    toggle('opacity', values, 2 * beat, finaleAt, outroAt) +
    `</polygon>`
  const during = (values: string) =>
    SOLO ? `<animate attributeName="opacity" values="${values}" keyTimes="0;.12;.88;1" dur="${sec(SOLO.end - SOLO.start)}" begin="${sec(SOLO.start)}"/>` : ''
  const spot =
    `<polygon points="${SINGER_X - 14},0 ${SINGER_X + 14},0 ${SINGER_X + 78},218 ${SINGER_X - 78},218" fill="url(#beamWhite)" opacity="0">` +
    `<animate attributeName="opacity" from="0" to="0.8" begin="${sec(BASS_AT - 0.8)}" dur="1.5s" fill="freeze"/>${during('.8;.2;.2;.8')}</polygon>`
  // In a solo the singer's light goes down and one comes up on the front of the
  // stage, and follows the bassist's feet from where it hangs.
  const front = SOLO
    ? `<polygon points="226,0 254,0 336,224 144,224" fill="url(#beamWhite)" opacity="0">${during('0;.9;.9;0')}` +
      `${move('skewX', SOLO_WAY.map(([x]) => short((Math.atan((x + 40) / 214) * 180) / Math.PI, 0)).join(';'), SOLO.end - SOLO.start, sec(SOLO.start))}</polygon>`
    : ''
  return beam(BASS_X, left, '0.6;0.2', BASS_AT) + beam(KEYS_X, right, '0.2;0.6', DRUMS_AT) + spot + front
}

// ---------- how the band moves ----------

// Where everyone stands, from the left: what goes through the band one after
// the other goes in this order.
const SEATS = [BASS_X, SINGER_X, DRUMS_X, KEYS_X] as const

// The bassist's way in his solo, a sixteenth of it at a time, from his place:
// down to the front of the stage, along it to the left, back on his knees, home.
const SOLO_WAY = [
  [0, 0], [-18, 23], [-36, 46], [-36, 46], [-36, 46], [-36, 46], [-36, 46], [-36, 46], [-90, 46],
  [-145, 46], [-95, 46], [-45, 46], [0, 46], [5, 46], [5, 46], [2, 23], [0, 0],
] as const

// A number as short as it can be written: the stage has a size to keep within.
const short = (x: number, digits = 2) => String(+x.toFixed(digits)).replace(/^(-?)0\./, '$1.')

// The moments something happens at: seconds of the song, and taps.
const moments = (...at: (number | string)[]) => at.map(t => (typeof t === 'number' ? sec(t) : t)).join(';')

// A movement of a whole group, from each of its moments.
type Motion = 'translate' | 'rotate' | 'scale' | 'skewX'
const move = (type: Motion, values: string, dur: number, begin: string, rest = '') =>
  `<animateTransform attributeName="transform" type="${type}" values="${values}" dur="${sec(dur)}" begin="${begin}"${rest}/>`

// One that goes on through every drop, and stops as it ends.
const inDrops = () => {
  const { on, spans } = dropLights(tuned().SONG)
  return { begin: on, end: spans.map(([, end]) => sec(end)).join(';') }
}
function dropping(type: Motion, values: string, dur: number, rest = '') {
  const { begin, end } = inDrops()
  return move(type, values, dur, begin, ` end="${end}"${rest} repeatCount="indefinite"`)
}

// Whom each one looks at: its eyes go two thirds of a cell to the side of
// whoever has the song. The keys in the intro, the bassist as he walks in, the
// voice in the verses, the drummer as he wakes up and before a drop, whoever
// plays a solo; in the drops, you. In the verses the singer glances at the band
// every other line; the drummer follows his stick up; all look down to bow, but
// the two behind the drums and the keys, who peek at you over them. The rave's
// glasses turn by less, to stay on the head.
function look(seat: number) {
  const { SONG, BASS_AT, CRASHES, WALK, WAKE, SOLO, BOW } = tuned()
  const YOU = '0'
  const far = ambienceOf(SONG) === 'rave' ? '.4' : '.7'
  const at = (other: number) => (other === seat ? YOU : `${other < seat ? '-' : ''}${far}${other === 2 ? ' -.4' : seat === 2 ? ' .4' : ''}`)
  const points: [number, string][] = [[0, at(3)]]
  if (WALK) points.push([BASS_AT - WALK, seat === 0 ? at(1) : at(0)])
  for (const section of sectionsOf(SONG)) {
    if (section.part === 'intro') continue
    points.push([section.start, section === SOLO ? at(0) : section.part === 'verse' ? at(1) : section.part === 'break' ? at(2) : YOU])
    if (seat !== 1 || section.part !== 'verse') continue
    SONG.lines
      .filter(line => line.start >= section.start - 0.01 && line.start < section.end)
      .forEach((line, i) => i % 2 && points.push([(line.start + line.end) / 2, at(i % 4 === 1 ? 0 : 3)], [line.end - 0.1, YOU]))
  }
  if (WAKE) points.push([WAKE, at(2)], [WAKE + 1.6, at(1)])
  if (seat === 2) for (const crash of CRASHES) points.push([crash, `0 -${far}`], [crash + 0.9, YOU])
  for (const bow of [BOW, BOW + 2.1]) points.push([bow + 0.3, seat > 1 ? '0 -.5' : '0 1.8'], [bow + 1.5, YOU])
  points.push([BOW + 4.3, at(1)])
  const kept = points.sort(([a], [b]) => a - b).filter(([t, value], i, all) => t < SONG.duration && value !== all[i - 1]?.[1])
  const values = [...kept.map(([, value]) => value), kept.at(-1)?.[1] ?? YOU].join(';')
  return move('translate', values, SONG.duration, '0s', ` keyTimes="${kept.map(([t]) => short(t / SONG.duration, 4)).join(';')};1" calcMode="discrete" fill="freeze"`)
}

// In the verses the band sways, a step to each side in a bar. In the drops of a
// song that has no dance of its own it dances, four bars over and over: first
// the wave, twice, each jumping half a beat after the one on its left; then two
// bars of steps to the side, all together; then the wave again, which in the
// last drop they turn through, and a jump all together.
function steps(seat: number) {
  const { SONG, SOLO } = tuned()
  const verses = partsOf(SONG, 'verse').filter(verse => verse !== SOLO)
  const sway = move('translate', '0;.9;0;-.9;0', SONG.bar, verses.map(v => sec(v.start)).join(';'), ` end="${verses.map(v => sec(v.end)).join(';')}" repeatCount="indefinite"`)
  if (SONG.dance || SONG.nod || SONG.headbang) return sway
  const values = Array.from({ length: 33 }, (_, half) => {
    if ([1, 5, 25].some(wave => half === wave + seat) || half === 30) return '0 -2.6'
    if (half < 8 || half > 24) return '0'
    return `${['0', '.7', '1.4', '.7', '0', '-.7', '-1.4', '-.7'][half % 8]}${half % 2 ? ' -.8' : ''}`
  })
  return sway + dropping('translate', values.join(';'), 16 * SONG.beat)
}

// A turn on the spot, a beat long: seen from the side, from behind, from the
// other side. It goes through the band at the end of every four bars of the
// last drop, but not where they headbang, and answers a tap.
function turns(seat: number, tap?: string) {
  const { SONG } = tuned()
  const { beat } = SONG
  const last = partsOf(SONG, 'drop').at(-1)
  const at: (number | string)[] = tap ? [tap] : []
  if (last && !SONG.headbang) for (let t = last.start + 12 * beat; t < last.end - beat; t += 16 * beat) at.unshift(t + (seat * beat) / 2)
  return at.length ? move('scale', '1 1;.15 1;-1 1;.15 1;1 1', Math.max(0.6, beat), moments(...at)) : ''
}

// Down to the floor and up again, all together: in the last moment of a break,
// up as the drop comes; and twice at the end, when it is their bow.
function bends() {
  const { SONG, BOW } = tuned()
  const drops = sectionsOf(SONG).filter((s, i, all) => s.part === 'drop' && all[i - 1]?.part === 'break')
  return move('scale', '1 1;1.06 .66;1.06 .66;1 1.1;1 1', 2, moments(...drops.map(d => d.start - 1.76), BOW, BOW + 2.1), ' keyTimes="0;.3;.72;.88;1"')
}

// The keyboardist gone wild, on a tap, bouncing with his hands.
const WILD = move('scale', '1 1;1.1 .8;.94 1.2;1 1', 0.4, 'tapKeys.click', ' repeatCount="4"')

// Notes flying up from an instrument.
const flying = (x: number, y: number, begin: string) =>
  `<g font-family="${FONT}" font-size="24" fill="${GOLD}" opacity="0"><animate attributeName="opacity" values="0;1;1;0" dur="1.6s" begin="${begin}"/>${move('translate', `${x} ${y};${x} ${y - 50}`, 1.6, begin)}<text x="-36 -8 20" y="0 -14 4">♪♫♪</text></g>`

// Where a tap on one of the band is answered, and what it says it does.
const touch = (id: string, title: string, x: number, y: number, width: number, height: number) =>
  `<rect id="${id}" x="${x}" y="${y}" width="${width}" height="${height}" fill="#000" opacity="0"><title>${title}</title></rect>`

// ---------- the pixel Claudes ----------

type Member = {
  // Its place among the four, from the left.
  seat: number
  feet: number
  u: number
  // When it starts to blink.
  blink: number | string
  arms?: string
  // Its mouth, which turns with its eyes; what is drawn behind it.
  face?: string
  back?: string
  front?: string
  // Where what it holds swings around, in the drops.
  swing?: string
  hop?: { dur: number; begin: number; end: number }
  legs?: string
  // What moves it from its feet up, besides its turns and bends, and how it is
  // until that starts, its eyes closed.
  moves?: string
  asleep?: string
  tap?: string
}

// How the band dances in a song that asks for it (`dance`), in cells: in the
// drops a jump on every off-beat, to the left and to the right in turn; in
// the last drop, when there are more, the hips besides, tilting from the feet
// one way and the other on every beat.
function dance() {
  const { SONG, PULSE: beat } = tuned()
  if (!SONG.dance) return { jump: '', wiggle: '' }
  const lit = dropLights(SONG)
  const drops = partsOf(SONG, 'drop')
  const last = drops.length > 1 ? drops.at(-1) : undefined
  return {
    jump: `<animateTransform attributeName="transform" type="translate" values="0 0;-0.5 -1.5;0 0;0.5 -1.5" dur="${sec(2 * beat)}" begin="${lit.on}" end="${lit.off}" calcMode="discrete" repeatCount="indefinite"/>`,
    wiggle:
      last === undefined
        ? ''
        : `<animateTransform attributeName="transform" type="rotate" values="-8 4 8;8 4 8" dur="${sec(2 * beat)}" begin="${sec(last.start)}" end="${sec(last.end)}" calcMode="discrete" repeatCount="indefinite"/>`,
  }
}

// How the band headbangs in a song that asks for it (`headbang`): in the
// drops every Claude bows on the beat, squashed down to its feet so its head
// comes down to its legs, and straightens up between the beats.
function headbang() {
  const { SONG, PULSE: beat } = tuned()
  if (!SONG.headbang) return ''
  const lit = dropLights(SONG)
  return `<animateTransform attributeName="transform" type="scale" values="1 0.7;1 1" dur="${sec(beat)}" begin="${lit.on}" end="${lit.off}" calcMode="discrete" repeatCount="indefinite"/>`
}

// How the band nods in a song that asks for it (`nod`): in the drops every
// Claude tips to one side from where its head meets its legs, on the beat,
// and stands straight again between the beats.
function nod() {
  const { SONG, PULSE: beat } = tuned()
  if (!SONG.nod) return ''
  const lit = dropLights(SONG)
  return `<animateTransform attributeName="transform" type="rotate" values="14 4 6;0 4 6" dur="${sec(beat)}" begin="${lit.on}" end="${lit.off}" calcMode="discrete" repeatCount="indefinite"/>`
}

// Four legs, or some of them, in one piece.
const legsAt = (...at: number[]) => `<path d="${at.map(x => `M${x} 6h1v2h-1z`).join('')}" fill="${ORANGE}"/>`

// One Claude in cells of `u` pixels: an 8×6 body, four legs below it, and
// arms on rows 2–3 unless the member brings its own; `front` is drawn over
// it in the same cells (an instrument, a hand). It dances, nods or headbangs
// when its song does, and steps with the others.
function member({ seat, feet, u, blink, arms, face = '', back = '', front = '', swing, hop, legs = legsAt(0, 2, 5, 7), moves = '', asleep, tap }: Member) {
  const { SONG, AMBIENCE } = tuned()
  const cx = SEATS[seat] ?? CX
  const worn = AMBIENCE.crown ?? ''
  // The rave's dark glasses turn as the eyes they hide would.
  const glasses = ambienceOf(SONG) === 'rave'
  const eyes = glasses
    ? worn
    : `<g transform="translate(0 1.5)"><path d="M1-.5h1v1h-1zM6-.5h1v1h-1z"${asleep ? ' transform="scale(1 .25)"' : ''}>` +
      `${move('scale', '1 1;1 1;1 .25;1 1', 4.3, moments(blink), ' keyTimes="0;.93;.96;1" repeatCount="indefinite"')}</path></g>`
  const motion = hop ? shift('0 0;0 -0.5', hop.dur, hop.begin, hop.end) : ''
  const held = swing ? `<g>${dropping('rotate', [0, 9, 0, -9, 0].map(a => `${a} ${swing}`).join(';'), 2 * SONG.beat)}${front}</g>` : front
  const body = `<g>${motion}
${back}${box(0, 0, 8, 6, ORANGE)}${arms ?? box(-2, 2, 2, 2, ORANGE) + box(8, 2, 2, 2, ORANGE)}${legs}<g>${look(seat)}${eyes}${face}</g>${held}${glasses ? '' : worn}
</g>`
  const { jump, wiggle } = dance()
  const tip = nod()
  const bang = headbang()
  const bowed = bang ? `<g transform="translate(0 8)"><g>${bang}<g transform="translate(0 -8)">${body}</g></g></g>` : body
  const nodding = tip ? `<g>${tip}${bowed}</g>` : bowed
  const danced = `<g>${steps(seat)}${jump ? `<g>${jump}<g>${wiggle}${nodding}</g></g>` : nodding}</g>`
  return `<ellipse cx="${cx}" cy="${feet}" rx="${6 * u}" ry="${u * 0.5}" fill="#000" opacity="0.3"/>
<g transform="translate(${cx} ${feet}) scale(${u})" shape-rendering="crispEdges"><g${asleep ? ` transform="scale(${asleep})"` : ''}>${moves}${bends()}${turns(seat, tap)}<g transform="translate(-4 -8)">${danced}</g></g></g>`
}

// How far the singer's mouth opens over the whole clip, 0 to 1.
function mouthTrack() {
  const { SONG } = tuned()
  const points: [number, number][] = [[0, 0]]
  for (const line of SONG.lines) {
    for (const syl of line.syls) {
      points.push(
        [syl.start, 0],
        [syl.start + 0.07, 0.3 + 0.7 * syl.open],
        [Math.max(syl.start + 0.08, syl.end - 0.12), 0.2 + 0.5 * syl.open],
        [syl.end - 0.03, 0],
      )
    }
  }
  points.push([SONG.duration, 0])
  let last = -1
  return points.map(([t, open]) => {
    const time = Math.max(t, last + 0.01)
    last = time
    return [time, open] as const
  })
}

const TAPS = 5
const TAP_WINDOW = 2.5

function singer() {
  const { SONG, SCENERY, BASS_AT, BOW, PULSE: beat } = tuned()
  const u = 10
  const feet = 214
  const top = feet - 8 * u
  const { outroAt } = SONG
  // Held from point to point: one that leaves the mouth as it is says nothing.
  const track = mouthTrack()
    .map(([t, open]) => [t, short(open * 1.3, 1)] as const)
    .filter(([, open], i, all) => open !== all[i - 1]?.[1] || i === all.length - 1)
  const keyTimes = track.map(([t], i) => (i === track.length - 1 ? '1' : short(t / SONG.duration, 4))).join(';')
  const mouth =
    `<rect x="3" y="3" width="2" height="0" fill="#1a0f14">` +
    `<animate attributeName="height" values="${track.map(([, open]) => open).join(';')}" keyTimes="${keyTimes}" dur="${sec(SONG.duration)}" calcMode="discrete" fill="freeze"/></rect>` +
    `<g opacity="0"><set attributeName="opacity" to="1" begin="${sec(outroAt + 2)}" fill="freeze"/>` +
    `${box(2.5, 3, 0.5, 0.5, '#1a0f14')}${box(3, 3.5, 2, 0.5, '#1a0f14')}${box(5, 3, 0.5, 0.5, '#1a0f14')}</g>`
  // Up and down in turn, and in the drops all the way up, over the head; after
  // the bows the free one waves goodbye.
  const drop = inDrops()
  const high = `dur="${sec(2 * SONG.beat)}" begin="${drop.begin}" end="${drop.end}" calcMode="discrete" repeatCount="indefinite"/>`
  const arm = (x: number, isFirst: boolean) =>
    `<rect x="${x}" y="2" width="2" height="2" fill="${ORANGE}">${toggle('y', isFirst ? '2;1' : '1;2', 2 * beat, BASS_AT, outroAt + 1)}` +
    `<animate attributeName="y" values="${isFirst ? '2;-2' : '-2;2'}" ${high}<animate attributeName="height" values="${isFirst ? '2;4' : '4;2'}" ${high}` +
    `${isFirst ? toggle('y', '-1.4;.2', 0.5, BOW + 4.3, SONG.duration) : ''}</rect>`
  // Drawn in the singer's cells, its stem in the right-hand arm, moving with it.
  const p = 0.4
  const pixels = Object.entries(SCENERY.gadget.colors)
    .map(([c, fill]) => {
      // Its cells of one colour in one piece, each run of a row a box.
      const runs = SCENERY.gadget.pixels.flatMap((row, y) =>
        [...row.matchAll(new RegExp(`${c}+`, 'g'))].map(run => `M${short(7.2 + run.index * p)} ${short(-3.6 + y * p)}h${short(run[0].length * p)}v.4h${short(-run[0].length * p)}z`),
      )
      return runs.length ? `<path d="${runs.join('')}" fill="${fill}"/>` : ''
    })
    .join('')
  const flower =
    `<g>${shift('0 -1;0 0', 2 * beat, BASS_AT, outroAt + 1)}<animateTransform attributeName="transform" type="translate" values="0 -4;0 0" ${high}<g transform="translate(9 2.4)"><g transform="scale(0)">` +
    `<animateTransform attributeName="transform" type="scale" values="0;1.2;1" dur="0.5s" begin="tap${TAPS}.click" fill="freeze"/>` +
    `<animateTransform attributeName="transform" type="scale" values="1;1.15;0" dur="0.4s" begin="hold.dblclick" fill="freeze"/>` +
    `<g transform="translate(-9 -2.4)">${pixels}</g></g></g></g>`
  const micX = SINGER_X - 2.6 * u
  const stand =
    `<line x1="${micX}" y1="${top + 3.8 * u}" x2="${micX - 4}" y2="${feet}" stroke="#4a4a57" stroke-width="3"/>` +
    `<ellipse cx="${micX - 4}" cy="${feet}" rx="9" ry="2.5" fill="#2b2b33"/>` +
    `<rect x="${micX - 3}" y="${top + 2.7 * u}" width="7" height="12" rx="3" fill="#2b2b33"/><rect x="${micX - 2}" y="${top + 2.7 * u + 1}" width="5" height="5" rx="2" fill="#8d8d9a"/>`
  let notes = ''
  const starts = SONG.lines.flatMap(line => [line.start, line.start + (line.end - line.start) / 2])
  ;['♪', '♫', '♪'].forEach((glyph, i) => {
    const begin = starts.map(t => sec(t + i * 0.8)).join(';')
    const drift = i === 1 ? -26 : 26 + i * 10
    // From just above the head, so the face stays clear.
    const x = SINGER_X - 4
    notes += `<text font-family="${FONT}" font-size="${16 - i * 2}" fill="${GOLD}" opacity="0">${glyph}<animateTransform attributeName="transform" type="translate" values="${x} ${top - 4};${x + drift / 2} ${top - 28};${x + drift} ${top - 52}" dur="2.4s" begin="${begin}"/><animate attributeName="opacity" values="0;1;0" dur="2.4s" begin="${begin}"/></text>`
  })
  return (
    member({
      seat: 1,
      feet,
      u,
      blink: 0,
      arms: arm(-2, true) + arm(8, false),
      face: mouth,
      front: flower,
      hop: { dur: beat, begin: BASS_AT, end: outroAt + 1 },
    }) +
    stand +
    notes
  )
}

// Taps on the singer, counted without script: each one shows the next target,
// and they all start over a moment after the first.
function taps() {
  const u = 10
  const top = 214 - 8 * u
  const area = `x="${SINGER_X - 6 * u}" y="${top - 6 * u}" width="${12 * u}" height="${14 * u}" fill="#000" opacity="0"`
  let out = ''
  for (let i = 0; i < 3; i++) {
    const begin = `tap${TAPS}.click+${(0.3 + i * 0.35).toFixed(2)}s`
    out += `<g transform="translate(${SINGER_X + 5 * u + (i - 1) * 10} 100)"><g opacity="0"><animateTransform attributeName="transform" type="translate" values="0 0;${(i - 1) * 12} -45" dur="2.2s" begin="${begin}"/><animate attributeName="opacity" values="0;1;0" dur="2.2s" begin="${begin}"/><use href="#heart" transform="scale(0.8)" fill="#ff6f91"/></g></g>`
  }
  for (let i = 1; i <= TAPS; i++) {
    const isFirst = i === 1
    out +=
      `<rect id="tap${i}" ${area} visibility="${isFirst ? 'visible' : 'hidden'}">` +
      (isFirst ? '' : `<set attributeName="visibility" to="visible" begin="tap${i - 1}.click"/>`) +
      `<set attributeName="visibility" to="hidden" begin="tap${i}.click"/>` +
      `<set attributeName="visibility" to="${isFirst ? 'visible' : 'hidden'}" begin="tap1.click+${TAP_WINDOW}s"/></rect>`
  }
  // While the flower is out, a double tap puts it away and a heart flies off.
  out +=
    `<g transform="translate(${SINGER_X + 5 * u} 96)"><g opacity="0"><animateTransform attributeName="transform" type="translate" values="0 0;6 -30;0 -64" dur="1.8s" begin="hold.dblclick+0.2s"/>` +
    `<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.6;1" dur="1.8s" begin="hold.dblclick+0.2s"/><use href="#heart" transform="scale(1.5)" fill="#ff4d78"/></g></g>` +
    `<rect id="hold" ${area} visibility="hidden"><set attributeName="visibility" to="visible" begin="tap${TAPS}.click"/>` +
    `<set attributeName="visibility" to="hidden" begin="hold.dblclick"/></rect>`
  // The others answer to one tap each, and so does the amplifier: the bassist
  // wherever he goes (bassPlayer), the keyboardist down to the red button.
  return (
    out +
    touch('tapDrums', tuned().WAKE ? 'Sveglia il batterista' : 'Fagli fare il giocoliere', 636, 60, 128, 88) +
    touch('tapKeys', 'Fallo scatenare', 828, 104, 84, 48) +
    touch('tapAmp', 'Dagli un colpetto', 758, 168, 50, 48)
  )
}

// The bassist, whatever he plays. He walks in from the left, rolling from foot
// to foot, in time for his first note. A verse nobody sings is his solo: he
// comes down to the front of the stage, larger as he comes near, bends over
// backwards while sparks fly around him, runs back and slides across the front
// on his knees, then goes home.
function bassPlayer(instrument: string, fingers: string, swing: string) {
  const { BASS_AT, BAND_END, WALK, SOLO, PULSE } = tuned()
  const arrives = BASS_AT - 0.2
  // The solo goes in sixteenths of its length, a beat each when it is four bars.
  const from = SOLO?.start ?? 0
  const step = SOLO ? (SOLO.end - from) / 16 : 0
  const walks: [number, number][] = WALK ? [[arrives - WALK, arrives]] : []
  if (SOLO) walks.push([from, from + 2 * step], [from + 7 * step, from + 9 * step], [from + 14 * step, SOLO.end])
  const pace = (type: Motion, values: string) =>
    walks.length ? move(type, values, 0.44, moments(...walks.map(([t]) => t)), ` end="${moments(...walks.map(([, t]) => t))}" calcMode="discrete" repeatCount="indefinite"`) : ''
  const solo = (type: Motion, values: string, rest = '') => (SOLO ? move(type, values, 16 * step, sec(from), rest) : '')
  const path = solo('translate', SOLO_WAY.map(([x, y]) => `${x} ${y}`).join(';'))
  const size = solo('scale', '1 1;1.43 1.43;1.43 1.43;1.5 1.05;1.5 1.05;1.43 1.43;1.43 1.43;1 1', ' keyTimes="0;.125;.5625;.625;.75;.8125;.875;1"')
  // On his back foot, the other in the air.
  const lean = solo('rotate', [0, 0, -8, -20, -10, -22, -10, -22, -6, 0, -22, -26, -26, -10, -22, 0, 0].map(a => `${a} -4 0`).join(';'))
  const sparks = SOLO
    ? `<g transform="translate(3 4)"><g fill="#ffe88a" opacity="0"><animate attributeName="opacity" values="1;1;0" dur="${sec(step)}" begin="${sec(from + 2 * step)}" repeatCount="12"/>` +
      move('scale', '.07;.2', step, sec(from + 2 * step), ' repeatCount="12"') +
      [[-46, 6], [-42, -22], [-22, -42], [8, -44], [36, -34], [47, 4]].map(([x, y]) => `<use href="#sparkle" x="${x}" y="${y}"/>`).join('') +
      `</g></g>`
    : ''
  // What his knees leave on the floor behind him.
  const slide = `dur="${sec(3.4 * step)}" begin="${sec(from + 9 * step)}"/>`
  const trail = SOLO
    ? `<path d="M244 167h-84M236 161h-50M240 155h-30" stroke="#ffe88a" stroke-width="2.5" stroke-dasharray="14 7" opacity="0"><animate attributeName="opacity" values="0;1;1;0" ${slide}<animate attributeName="stroke-dashoffset" values="0;-84" ${slide}</path>`
    : ''
  const player =
    trail +
    member({
      seat: 0,
      feet: 168,
      u: 7,
      blink: 1.3,
      arms: '',
      back: sparks,
      front: instrument + fingers,
      swing,
      hop: { dur: PULSE, begin: BASS_AT, end: BAND_END },
      legs: `<g>${pace('translate', '0 0;0 -.9')}${legsAt(0, 5)}</g><g>${pace('translate', '0 -.9;0 0')}${legsAt(2, 7)}</g>`,
      moves: lean + pace('rotate', '-6;6'),
      tap: 'tapBass.click',
    }) +
    flying(BASS_X + 14, 106, moments(...(SOLO ? [2, 6, 10].map(n => from + n * step) : []), 'tapBass.click')) +
    touch('tapBass', 'Fagli fare una piroetta', 226, 104, 112, 68)
  const placed = SOLO ? `<g transform="translate(${BASS_X} 168)"><g>${size}<g transform="translate(${-BASS_X} -168)">${player}</g></g></g>` : player
  return `<g${WALK ? ' transform="translate(-360 0)"' : ''}>${WALK ? move('translate', '-360 0;0 0', WALK, sec(arrives - WALK), ' fill="freeze"') : ''}${path}${placed}</g>`
}

function bassist() {
  const { AMBIENCE, BASS_AT, BAND_END, PULSE: beat } = tuned()
  if (AMBIENCE.instruments === 'antica') return kitharist()
  if (AMBIENCE.instruments === 'romana') return cornicen()
  const bass =
    `<polygon points="0.2,4.2 2.8,3.6 4.6,4.6 4.2,6.4 1.8,7 0,6" fill="#7c4dbd"/>` +
    `<polygon points="0.8,4.6 2.6,4.1 3.9,4.9 3.6,5.9 1.9,6.3 0.7,5.6" fill="#9b6fd6"/>` +
    box(1.4, 4.7, 1.3, 0.35, '#1d1424') +
    box(1.9, 5.5, 1.3, 0.35, '#1d1424') +
    box(0.9, 6.1, 0.4, 0.4, '#d9d0e6') +
    box(1.5, 6.4, 0.4, 0.4, '#d9d0e6') +
    `<line x1="4" y1="4.9" x2="11.2" y2="1.2" stroke="#2b1d22" stroke-width="0.7"/>` +
    `<line x1="4" y1="4.8" x2="11.2" y2="1.1" stroke="#e7def2" stroke-width="0.07"/>` +
    `<polygon points="11,0.7 12.6,-0.2 13,0.6 11.6,1.6" fill="#7c4dbd"/>` +
    box(11.7, -0.5, 0.4, 0.4, '#d9d0e6') +
    box(12.4, -0.8, 0.4, 0.4, '#d9d0e6')
  const hands =
    `<g>${shift('0 0;0 0.4', beat / 2, BASS_AT, BAND_END)}${box(-1.5, 3.6, 2, 1.5, ORANGE)}</g>` + box(8, 2, 2, 2, ORANGE)
  return bassPlayer(bass, hands, '2 5')
}

// What wakes the drummer up: his part coming, or a tap.
const woken = () => moments(tuned().WAKE, 'tapDrums.click')

// The drummer, whatever he beats: asleep on his drums, breathing slowly, until
// he is woken up; then on his feet with a jump, his eyes open.
function drumPlayer(arms: string) {
  const { WAKE } = tuned()
  const player = { seat: 2, feet: 128, u: 7, arms }
  if (!WAKE) return member({ ...player, blink: 2.1 })
  const low = '.96 .74'
  return member({
    ...player,
    blink: woken(),
    asleep: low,
    moves:
      move('scale', `${low};1 .69;${low}`, 2.6, '0s', ` end="${sec(WAKE)}" repeatCount="indefinite"`) +
      move('scale', `${low};1 1.3;1 1`, 0.45, woken(), ' fill="freeze"'),
  })
}

function snoring() {
  if (!tuned().WAKE) return ''
  const until = ` end="${woken()}" repeatCount="indefinite"`
  return (
    `<g font-family="${FONT}" font-weight="700" fill="#cdbdf0" opacity="0"><animate attributeName="opacity" values="0;1;1;0" dur="2.6s" begin="0s"${until}/>` +
    `${move('translate', '-4 8;6 -6', 2.6, '0s', until)}<text x="726" y="78" font-size="13">Z</text><text x="738" y="64" font-size="17">Z</text><text x="753" y="46" font-size="22">Z</text></g>`
  )
}

// What the drummer throws up in the air and catches, from one hand or the
// other: on every crash, first the right then the left, and on a tap, twice,
// juggling. Its way up slows down and its way down does not.
const tossed = (late: number) => moments(...tuned().CRASHES.map(t => t + late / 2), ...[late, late + 1].map(t => `tapDrums.click+${t}s`))
const UP = ' calcMode="spline" keyTimes="0;.5;1" keySplines=".2 .7 .5 1;.5 0 .8 .3"'

function drummer() {
  const { SONG, AMBIENCE, DRUMS_AT, CRASHES, PULSE: beat } = tuned()
  if (AMBIENCE.instruments === 'antica' || AMBIENCE.instruments === 'romana') return tympanist()
  const { outroAt } = SONG
  const stickArm = (x: number, stick: string, values: string, high: string, late: number) =>
    `<g>${shift(values, beat, DRUMS_AT, outroAt)}${dropping('translate', high, SONG.beat, ' calcMode="discrete"')}${box(x, 2, 2, 2, ORANGE)}` +
    `<line ${stick} stroke="#efd9a7" stroke-width="0.35"><set attributeName="opacity" to="0" begin="${tossed(late)}" dur=".95s"/></line></g>`
  const arms =
    stickArm(-2, 'x1="-1.5" y1="2.2" x2="-3.6" y2="0.4"', '0 -0.8;0 0.6', '0 -2.4;0 .6', 0.5) +
    stickArm(8, 'x1="9.5" y1="2.2" x2="11.6" y2="0.4"', '0 0.6;0 -0.8', '0 .6;0 -2.4', 0)
  // The stick in the air, out of sight above the stage until it is thrown.
  const stick = (from: number, top: number, late: number) =>
    `<g transform="translate(0 -99)">${move('translate', `${from} 82;${top} 20;${from} 82`, 0.95, tossed(late), UP)}<g>${move('rotate', '-40;680', 0.95, tossed(late))}` +
    `<rect x="-13" y="-2" width="26" height="4" rx="2" fill="#efd9a7"/></g></g>`
  const x = DRUMS_X
  const { fill, edge } = tuned().AMBIENCE.riser ?? { fill: '#2e1f45', edge: '#5b3d86' }
  const riser = `<rect x="${x - 72}" y="128" width="144" height="22" fill="${fill}"/><rect x="${x - 72}" y="128" width="144" height="2" fill="${edge}"/>`
  const crash = (cx: number, cy: number, rx: number) =>
    `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="128" stroke="#8c8c99" stroke-width="1.5"/>` +
    `<g transform="translate(${cx} ${cy})"><ellipse rx="${rx}" ry="${rx / 5}" fill="#f0c75e"><animateTransform attributeName="transform" type="rotate" values="0;-14;8;0" dur="0.7s" begin="${CRASHES.map(sec).join(';')}"/></ellipse></g>`
  const kit =
    crash(x - 42, 92, 10) +
    crash(x + 44, 86, 12) +
    `<ellipse cx="${x - 22}" cy="104" rx="8" ry="4.5" fill="#c2185b" stroke="#7a0b2e"/><ellipse cx="${x + 22}" cy="104" rx="8" ry="4.5" fill="#c2185b" stroke="#7a0b2e"/>` +
    `<g transform="translate(${x} 116)"><g><animateTransform attributeName="transform" type="scale" values="1.1;1;1;1.1;1;1" keyTimes="0;0.15;0.5;0.5;0.65;1" dur="${sec(2 * beat)}" begin="${sec(DRUMS_AT)}" end="${sec(outroAt)}" repeatCount="indefinite"/>` +
    `<circle r="15" fill="#f1e6f7" stroke="#c2185b" stroke-width="3"/><use href="#heart" transform="translate(0 -6) scale(0.75)" fill="#ff6f91"/></g></g>`
  return riser + drumPlayer(arms) + kit + stick(745, 734, 0) + stick(655, 698, 0.5) + snoring()
}

function keyboardist() {
  const { AMBIENCE } = tuned()
  if (AMBIENCE.instruments === 'antica') return auletes()
  if (AMBIENCE.instruments === 'romana') return organist()
  const x = KEYS_X
  // Fourteen white keys; a black one after each but the third and seventh of an octave.
  let keys = ''
  for (let i = 0; i < 13; i++) if (i % 7 !== 2 && i % 7 !== 6) keys += `M${short(x - 37 + (i + 1) * 5.3 - 1.2, 1)} 144h2.4v2.8h-2.4z`
  const board =
    `<line x1="${x - 28}" y1="168" x2="${x + 28}" y2="151" stroke="#55556a" stroke-width="2"/><line x1="${x + 28}" y1="168" x2="${x - 28}" y2="151" stroke="#55556a" stroke-width="2"/>` +
    box(x - 40, 142, 80, 10, '#1b1b22') +
    box(x - 37, 144, 74, 5, '#f4f1ea') +
    `<path d="${keys}" fill="#1b1b22"/>` +
    twoHands(x - 22, x + 13, 138, 9, 16)
  return member({ seat: 3, feet: 168, u: 7, blink: 3.2, arms: '', moves: WILD }) + board
}

// Two hands on a keyboard, up and down in turn, with an edge that tells them
// from the player behind. In the drops they run along all the keys, from `out`
// beyond where they rest to the other end, one over the other; on a tap they
// go wild, and notes fly up.
function twoHands(left: number, right: number, y: number, width: number, out: number) {
  const { SONG, BAND_END, PULSE: beat } = tuned()
  const hand = (x: number, values: string, from: number, to: number) =>
    `<g>${dropping('translate', `${from};${to};${from}`, 2 * SONG.beat)}<g>${shift(values, beat / 2, 0.2, BAND_END)}<rect x="${x}" y="${y}" width="${width}" height="6"/></g></g>`
  const far = right - left + out
  return (
    `<g fill="${ORANGE}" stroke="#8f4c36">${move('translate', '0;-14 -9;12 -1;-10 -10;14 -2;0', 0.4, 'tapKeys.click', ' repeatCount="4"')}` +
    `${hand(left, '0 0;0 2', -out, far)}${hand(right, '0 2;0 0', out, -far)}</g>` +
    flying(KEYS_X, 100, 'tapKeys.click')
  )
}

// What the amplifier's corner does in the last drop, every bar or two, and on a
// tap: it shakes and lets out a puff, smoke or wine.
function puffing(thing: string, colour: string) {
  const { SONG } = tuned()
  const { bar } = SONG
  const last = partsOf(SONG, 'drop').at(-1)
  const at: number[] = []
  if (last) for (let t = last.start; t < last.end - 1; t += bar < 2 ? 2 * bar : bar) at.push(t)
  const begin = moments(...at, 'tapAmp.click')
  return (
    `<g>${move('translate', '0 0;-2.5 0;2.5 -1.5;0 0', 0.2, begin, ' repeatCount="6"')}${thing}</g>` +
    `<g transform="translate(${AMP_X + 23} 172)"><g fill="${colour}" opacity="0"><animate attributeName="opacity" values=".8;.6;0" dur="1.9s" begin="${begin}"/>` +
    `${move('translate', '0 0;8 -56', 1.9, begin)}${move('scale', '.4;2', 1.9, begin, ' additive="sum"')}<circle r="8"/><circle cx="-9" cy="4" r="6"/><circle cx="9" cy="3" r="7"/></g></g>`
  )
}

function amp() {
  const { SONG, AMBIENCE, DRUMS_AT, PULSE: beat } = tuned()
  if (AMBIENCE.instruments === 'antica' || AMBIENCE.instruments === 'romana') return amphora()
  const { outroAt } = SONG
  return puffing(
    `<rect x="${AMP_X}" y="176" width="46" height="38" rx="3" fill="#1e1a26" stroke="#3a3348"/>` +
      `<rect x="${AMP_X + 4}" y="179" width="38" height="4" fill="#3a3348"/>` +
      `<g transform="translate(${AMP_X + 23} 199)"><g><animateTransform attributeName="transform" type="scale" values="1.15;1;1;1.15;1;1" keyTimes="0;0.15;0.5;0.5;0.65;1" dur="${sec(2 * beat)}" begin="${sec(DRUMS_AT)}" end="${sec(outroAt)}" repeatCount="indefinite"/>` +
      `<circle r="11" fill="#2d2838" stroke="#4a4258" stroke-width="2"/><circle r="4" fill="#4a4258"/></g></g>`,
    '#b9aecb',
  )
}

// ---------- the end ----------

// Roses thrown from the house as the band bows, landing at the singer's feet.
function roses() {
  const { BOW } = tuned()
  return [[430, 508], [690, 572], [360, 540], [760, 610]]
    .map(([from = 0, to = 0], i) => {
      const x = (k: number) => short(from + (to - from) * k, 0)
      const y = 214 - (i % 2) * 5
      return (
        `<use href="#thrown" transform="translate(0 260)">` +
        `${move('translate', `${x(0)} 240;${x(0.25)} 150;${x(0.5)} 118;${x(0.75)} 146;${x(0.95)} ${y};${x(0.98)} ${y - 6};${to} ${y}`, 1.3, sec(BOW + 0.9 + i * 0.35), ' fill="freeze"')}</use>`
      )
    })
    .join('')
}

// ---------- the ancient band ----------

const WOOD = '#a8743a'
const DARK_WOOD = '#7a4f24'
const BRONZE = '#c9a24a'
const STRING = '#efe6d2'

// The kithara, the lyre with a box: held on the left, strummed as the bass is.
function kitharist() {
  const { BASS_AT, BAND_END, PULSE: beat } = tuned()
  const strings = [-3.6, -2.6, -1.6, -0.6].map(x => box(x, -0.3, 0.12, 4.5, STRING)).join('')
  const kithara =
    box(-4.8, -0.5, 0.5, 4.6, BRONZE) + box(0.3, -0.5, 0.5, 4.6, BRONZE) + box(-5.1, -0.9, 6.2, 0.5, BRONZE) +
    strings + box(-4.8, 4, 5.6, 2.6, WOOD) + box(-4.3, 4.4, 4.6, 1.6, DARK_WOOD)
  const hands =
    `<g>${shift('0 0;0 0.4', beat / 2, BASS_AT, BAND_END)}${box(-1.5, 3.6, 2, 1.5, ORANGE)}</g>` + box(8, 2, 2, 2, ORANGE)
  return bassPlayer(kithara, hands, '-1 3')
}

// The tympanon, the frame drum, beaten by hand on a stone platform (in the
// ambience's colours, when it gives them), with two small jingling drums
// where the cymbals were.
function tympanist() {
  const { SONG, AMBIENCE, DRUMS_AT, PULSE: beat } = tuned()
  const { outroAt } = SONG
  const handArm = (x: number, values: string, high: string) =>
    `<g>${shift(values, beat, DRUMS_AT, outroAt)}${dropping('translate', high, SONG.beat, ' calcMode="discrete"')}${box(x, 2, 2, 2, ORANGE)}</g>`
  const arms = handArm(-2, '0 -0.8;0 0.6', '0 -2.4;0 .6') + handArm(8, '0 0.6;0 -0.8', '0 .6;0 -2.4')
  const x = DRUMS_X
  const { fill, edge } = AMBIENCE.riser ?? { fill: '#3a3040', edge: '#6b5a70' }
  const platform = `<rect x="${x - 72}" y="128" width="144" height="22" fill="${fill}"/><rect x="${x - 72}" y="128" width="144" height="2" fill="${edge}"/>`
  // They go up in the air where the sticks do, turning, and fall back on their
  // stands; the left one leans in as it goes, clear of the neon sign.
  const jingles = (cx: number, cy: number, r: number, late: number, lean: number) =>
    `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="128" stroke="#6b5a70" stroke-width="1.5"/>` +
    `<g transform="translate(${cx} ${cy})"><g>${move('translate', `0;${lean} -62;0`, 0.95, tossed(late), UP)}<g>${move('rotate', '0;720', 0.95, tossed(late))}` +
    `<circle r="${r}" fill="#efe0c0" stroke="${WOOD}" stroke-width="2"/>` +
    [0, 1, 2, 3].map(i => `<circle cx="${n1(Math.cos(i * 1.57 + 0.78) * r)}" cy="${n1(Math.sin(i * 1.57 + 0.78) * r)}" r="1.8" fill="${BRONZE}"/>`).join('') +
    `</g></g></g>`
  const drum =
    jingles(x - 42, 92, 8, 0.5, 40) +
    jingles(x + 44, 86, 9, 0, 0) +
    `<g transform="translate(${x} 116)"><g><animateTransform attributeName="transform" type="scale" values="1.1;1;1;1.1;1;1" keyTimes="0;0.15;0.5;0.5;0.65;1" dur="${sec(2 * beat)}" begin="${sec(DRUMS_AT)}" end="${sec(outroAt)}" repeatCount="indefinite"/>` +
    `<circle r="16" fill="#efe0c0" stroke="${WOOD}" stroke-width="3.5"/><circle r="10" fill="none" stroke="#c98a5a" stroke-width="1"/>` +
    `<use href="#heart" transform="translate(0 -6) scale(0.75)" fill="#d8693a"/></g></g>`
  return platform + drumPlayer(arms) + drum + snoring()
}

// The aulos, the double pipe: one reed in the mouth, two pipes spreading down,
// fingers moving on each.
function auletes() {
  const { BAND_END, PULSE: beat } = tuned()
  const pipes =
    `<line x1="3.6" y1="3.8" x2="-1.4" y2="9.2" stroke="${BRONZE}" stroke-width="0.5"/>` +
    `<line x1="4.4" y1="3.8" x2="9.4" y2="9.2" stroke="${BRONZE}" stroke-width="0.5"/>` +
    box(3.4, 3.2, 1.2, 0.8, DARK_WOOD)
  const hand = (hx: number, hy: number, values: string) => `<g>${shift(values, beat / 2, 0.2, BAND_END)}${box(hx, hy, 1.6, 1.2, ORANGE)}</g>`
  const wild = move('rotate', '0 4 3;-14 4 3;14 4 3;0 4 3', 0.4, 'tapKeys.click', ' repeatCount="4"')
  return (
    member({ seat: 3, feet: 168, u: 7, blink: 3.2, arms: '', front: `<g>${wild}${pipes}${hand(0.6, 6, '0 0;0.3 0')}${hand(5.8, 6, '0.3 0;0 0')}</g>`, swing: '4 3', moves: WILD }) +
    flying(KEYS_X, 100, 'tapKeys.click')
  )
}

// An amphora where the amplifier stood, painted with a band and a meander.
function amphora() {
  const x = AMP_X + 23
  return puffing(
    `<ellipse cx="${x}" cy="214" rx="18" ry="3" fill="#000" opacity="0.3"/>` +
    `<path d="M ${x - 6} 172 L ${x + 6} 172 L ${x + 5} 178 Q ${x + 18} 186 ${x + 15} 200 Q ${x + 12} 210 ${x + 4} 214 L ${x - 4} 214 Q ${x - 12} 210 ${x - 15} 200 Q ${x - 18} 186 ${x - 5} 178 Z" fill="#b5653a"/>` +
    `<path d="M ${x - 6} 176 Q ${x - 16} 174 ${x - 13} 186" stroke="#8a4a2a" stroke-width="2.4" fill="none"/>` +
    `<path d="M ${x + 6} 176 Q ${x + 16} 174 ${x + 13} 186" stroke="#8a4a2a" stroke-width="2.4" fill="none"/>` +
    `<rect x="${x - 15}" y="190" width="30" height="8" fill="#1a1410"/>` +
    `<path d="M ${x - 13} 196 h 3 v -4 h 3 v 4 h 3 v -4 h 3 v 4 h 3 v -4 h 3 v 4 h 3 v -4 h 3" stroke="#d98a5a" stroke-width="0.8" fill="none"/>` +
    `<rect x="${x - 7}" y="170" width="14" height="3" fill="#8a4a2a"/>`,
    '#c2477a',
  )
}

// ---------- the Roman band ----------

// The cornu, the great round horn: a hoop of bronze around the player, over
// its head and down to its feet, the bell opening forward above the shoulder.
// It sounds in the intro, in the drops and in the outro (see tools/synth.mjs),
// and its bell swells then, on the beat.
function cornicen() {
  const { SONG, BAND_END, PULSE: beat } = tuned()
  const spans: [number, number][] = [[0, sectionsOf(SONG)[0]?.end ?? 0]]
  for (const [start, end] of [...dropLights(SONG).spans, [SONG.outroAt, BAND_END] as [number, number]]) {
    const last = spans.at(-1)
    if (end <= start) continue
    if (last && start <= last[1] + 0.01) last[1] = Math.max(last[1], end)
    else spans.push([start, end])
  }
  const blow =
    `<animateTransform attributeName="transform" type="scale" values="1.3;1" dur="${sec(beat)}" ` +
    `begin="${spans.map(([start]) => sec(start)).join(';')}" end="${spans.map(([, end]) => sec(end)).join(';')}" calcMode="discrete" repeatCount="indefinite"/>`
  const horn =
    `<circle cx="3.6" cy="2.6" r="5.4" fill="none" stroke="${BRONZE}" stroke-width="0.8"/>` +
    `<g transform="translate(7.1 -1.5)"><g>${blow}<polygon points="-0.3,-0.5 2.6,-2.1 3.4,0.9 0.3,0.5" fill="${BRONZE}"/><polygon points="2.6,-2.1 3.4,0.9 3,1 2.2,-2" fill="#8a6a2a"/></g></g>`
  const hands = box(-1.6, 3.4, 1.8, 1.6, ORANGE) + box(7.8, 3.4, 1.8, 1.6, ORANGE)
  return bassPlayer(horn, hands, '4 3')
}

// The hydraulis, the water organ: a row of bronze pipes on a wooden chest,
// over the bronze cistern whose water keeps its wind steady, a pump at each
// side; the player behind it, a hand on the keys at each end.
function organist() {
  const x = KEYS_X
  let pipes = ''
  for (let i = 0; i < 11; i++) {
    const h = 18 - i
    pipes += box(x - 21.5 + i * 4, 146 - h, 3, h, i % 2 ? '#b38d3c' : BRONZE) + box(x - 20.9 + i * 4, 142, 1.8, 1, '#3a2a12')
  }
  const organ =
    box(x - 34, 150, 5, 18, BRONZE) + box(x + 29, 150, 5, 18, BRONZE) +
    box(x - 22, 152, 44, 16, DARK_WOOD) +
    `<ellipse cx="${x}" cy="160" rx="12" ry="6" fill="${BRONZE}"/><ellipse cx="${x}" cy="159" rx="8" ry="3.5" fill="#8a6a2a"/>` +
    box(x - 30, 146, 60, 6, WOOD) + box(x - 30, 146, 60, 1.2, DARK_WOOD) +
    pipes + twoHands(x - 34, x + 26, 138, 8, 0)
  return member({ seat: 3, feet: 168, u: 7, blink: 3.2, arms: '', moves: WILD }) + organ
}

// The quiet band's small picture: Claude blinking beside a beating pixel heart.
// Drawn the same way as the stage, so the surface is ready when the song starts.
export function badge() {
  const u = 3.5
  const eye = (x: number) =>
    `<rect x="${x}" y="1" width="1" height="1" fill="#000"><animate attributeName="height" values="1;1;0.25;1" keyTimes="0;0.93;0.96;1" dur="4.3s" repeatCount="indefinite"/></rect>`
  const legs = [0, 2, 5, 7].map(x => box(x, 6, 1, 2, ORANGE)).join('')
  const heart = [[1, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [1, 2], [2, 2], [3, 2], [2, 3]]
    .map(([x, y]) => box(x ?? 0, y ?? 0, 1, 1, '#ff4d78'))
    .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 32" width="64" height="32">
<g transform="translate(9 2) scale(${u})" shape-rendering="crispEdges">${box(0, 0, 8, 6, ORANGE)}${box(-2, 2, 2, 2, ORANGE)}${box(8, 2, 2, 2, ORANGE)}${legs}${eye(1)}${eye(6)}</g>
<g transform="translate(52 12)"><g shape-rendering="crispEdges"><animateTransform attributeName="transform" type="scale" values="2;2.4;2" dur="1.2s" repeatCount="indefinite"/><g transform="translate(-2.5 -2)">${heart}</g></g></g>
</svg>`
}

export function band(runId: number, song: Song) {
  const SCENERY = SCENERIES[song.scenery]
  const AMBIENCE = AMBIENCES[ambienceOf(song)]
  const SONG = song
  // A crash where each drop starts and on the last bar of the last; the band
  // plays until the last bar.
  const drops = partsOf(song, 'drop')
  const end = sectionsOf(song).at(-1)?.end ?? 16 * song.bar
  const BASS_AT = song.bassAt ?? 2 * song.bar
  const DRUMS_AT = song.drumsAt ?? 6 * song.bar
  const BAND_END = song.sections ? end - song.bar : 15 * song.bar
  TUNED = {
    SONG,
    SCENERY,
    AMBIENCE,
    BASS_AT,
    DRUMS_AT,
    CRASHES: song.sections ? [...drops.map(d => d.start), (drops.at(-1)?.end ?? end) - song.bar] : [10 * song.bar, 13 * song.bar],
    BAND_END,
    PULSE: song.pulse ?? song.beat,
    WALK: BASS_AT >= 2 ? Math.min(3.2, BASS_AT - 0.5) : 0,
    WAKE: DRUMS_AT >= 2 ? DRUMS_AT - 0.7 : 0,
    SOLO: partsOf(song, 'verse').find(verse => !song.lines.some(line => line.start > verse.start - 0.01 && line.start < verse.end - 0.01)),
    BOW: BAND_END + 0.2,
  }
  const chaos = AMBIENCE.chaos?.(song, chaosAt(song))
  try {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}"><!-- run ${runId} --><!-- song ${song.id} -->
${DEFS}${AMBIENCE.defs ?? ''}${SCENERY.defs ?? ''}
<g clip-path="url(#stage)">
${shot(SONG, 'far', `${room()}
${SCENERY.backdrop ? `<g pointer-events="none">${SCENERY.backdrop(SONG)}</g>` : ''}${chaos?.back ? `<g pointer-events="none">${chaos.back}</g>` : ''}
${neon()}${chaos ? chaosSign(SONG, chaos) : ''}
${lights()}`)}
${shot(SONG, 'mid', `${drummer()}
${bassist()}
${keyboardist()}
${amp()}
<g transform="translate(${ROSE_X} 216) scale(0.36) translate(-300 -545)">${SCENERY.prop(SONG)}</g>
${singer()}
${roses()}`)}
${shot(SONG, 'near', `${AMBIENCE.front ? `<g pointer-events="none">${AMBIENCE.front(SONG)}</g>` : ''}${SCENERY.overlay ? `<g pointer-events="none">${SCENERY.overlay(SONG)}</g>` : ''}${chaos?.front ? `<g pointer-events="none">${chaos.front}</g>` : ''}<g pointer-events="none">${extras(SONG, runId)}</g>`)}
${button(SONG)}
${shot(SONG, 'mid', taps())}
</g>
</svg>`
  } finally {
    TUNED = null
  }
}
