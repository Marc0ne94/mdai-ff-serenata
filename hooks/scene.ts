import { AMBIENCES } from './ambiences'
import { short, shot } from './camera'
import { button, chaosAt, chaosSign, signOut } from './chaos'
import { box, dropLights, EVER, FONT, GOLD, HEIGHT, lap, move, n1, NEON, ORANGE, random, sec, shift, STAY, toggle, WIDTH } from './draw'
import type { Ambience, Chaos, Motion, Scenery } from './draw'
import { extras } from './extras'
import { SCENERIES } from './sets'
import type { Section, Song } from './song'
import { ambienceOf, partsOf, sectionsOf } from './song'

// The stage the band draws while the song plays: a band of pixel Claudes at
// the back (bass, drums on a riser, keys), the singer and the rose in front.
// Its timeline is the song's: every animation counts from the moment the
// drawing appears, as the audio does.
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
  // The two bows at the end, once the band has stopped playing, and when the
  // singer waves goodbye after them.
  BOWS: readonly [number, number]
  GOODBYE: number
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

// The sign on the wall: the song's name, and in the outro its closing words.
// While the chaos lasts it is out, and the chaos hangs its own there.
function neon(chaos?: Chaos) {
  const { SONG, SCENERY, AMBIENCE } = tuned()
  const colors = AMBIENCE.sign ?? { fill: '#ffe3f6', stroke: '#ff4fc3' }
  const sign = (text: string, extra: string) =>
    `<text x="${CX}" y="46" text-anchor="middle" font-family="${NEON}" font-weight="700" font-size="22" letter-spacing="4" fill="${colors.fill}" stroke="${colors.stroke}" stroke-width="0.8" filter="url(#neon)" opacity="0">${text}${extra}</text>`
  const signs =
    sign(
      SCENERY.neon[0],
      `<animate attributeName="opacity" values="0;1;0.2;1;0.4;1" keyTimes="0;0.2;0.35;0.5;0.7;1" dur="1.2s" begin="0.2s" fill="freeze"/>` +
        `<animate attributeName="opacity" from="1" to="0" begin="${sec(SONG.outroAt + 0.4)}" dur="0.6s" fill="freeze"/>`,
    ) +
    sign(
      SCENERY.neon[1],
      `<animate attributeName="opacity" values="0;1;0.3;1" keyTimes="0;0.4;0.6;1" dur="1s" begin="${sec(SONG.outroAt + 1)}" fill="freeze"/>`,
    )
  return chaos ? `<g>${signOut(SONG, chaos.signFor)}${signs}</g>${chaosSign(SONG, chaos.sign, colors, chaos.signFor)}` : signs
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
  const inSolo = (values: string) =>
    SOLO ? `<animate attributeName="opacity" values="${values}" keyTimes="0;.12;.88;1" dur="${sec(SOLO.end - SOLO.start)}" begin="${sec(SOLO.start)}"/>` : ''
  const spot =
    `<polygon points="${SINGER_X - 14},0 ${SINGER_X + 14},0 ${SINGER_X + 78},218 ${SINGER_X - 78},218" fill="url(#beamWhite)" opacity="0">` +
    `<animate attributeName="opacity" from="0" to="0.8" begin="${sec(BASS_AT - 0.8)}" dur="1.5s" fill="freeze"/>${inSolo('.8;.2;.2;.8')}</polygon>`
  // In a solo the singer's light goes down and one comes up on the front of the
  // stage, and follows the bassist's feet from where it hangs.
  const front = SOLO
    ? `<polygon points="226,0 254,0 336,224 144,224" fill="url(#beamWhite)" opacity="0">${inSolo('0;.9;.9;0')}` +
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

// The moments something happens at: seconds of the song, and taps.
const moments = (...at: (number | string)[]) => at.map(t => (typeof t === 'number' ? sec(t) : t)).join(';')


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
  const { SONG, BASS_AT, CRASHES, WALK, WAKE, SOLO, BOWS, GOODBYE } = tuned()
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
  for (const bow of BOWS) points.push([bow + 0.3, seat > 1 ? '0 -.5' : '0 1.8'], [bow + 1.5, YOU])
  points.push([GOODBYE, at(1)])
  const kept = points.sort(([a], [b]) => a - b).filter(([t, value], i, all) => t < SONG.duration && value !== all[i - 1]?.[1])
  const values = [...kept.map(([, value]) => value), kept.at(-1)?.[1] ?? YOU].join(';')
  return move('translate', values, SONG.duration, '0s', ` keyTimes="${kept.map(([t]) => short(t / SONG.duration, 4)).join(';')};1" calcMode="discrete" fill="freeze"`)
}

// The love song of an evening: its chaos puts hearts on their eyes, and whoever
// jumped or turned would leave them behind.
const inLove = (song: Song) => ambienceOf(song) === 'serata' && !song.headbang

// In the verses the band sways, a step to each side in a bar. In the drops of a
// song that has no dance of its own it dances, four bars over and over: first
// the wave, twice, each jumping half a beat after the one on its left; then two
// bars of steps to the side, all together; then the wave again, which in the
// last drop they turn through, and a jump all together. In love they only step
// from side to side, as in a slow dance.
function steps(seat: number) {
  const { SONG, SOLO } = tuned()
  const verses = partsOf(SONG, 'verse').filter(verse => verse !== SOLO)
  const sway = move('translate', '0;.9;0;-.9;0', SONG.bar, verses.map(v => sec(v.start)).join(';'), ` end="${verses.map(v => sec(v.end)).join(';')}" repeatCount="indefinite"`)
  if (SONG.dance || SONG.nod || SONG.headbang) return sway
  const values = Array.from({ length: 33 }, (_, half) => {
    if (!inLove(SONG)) {
      if ([1, 5, 25].some(wave => half === wave + seat) || half === 30) return '0 -2.6'
      if (half < 8 || half > 24) return '0'
    }
    return `${['0', '.7', '1.4', '.7', '0', '-.7', '-1.4', '-.7'][half % 8]}${half % 2 ? ' -.8' : ''}`
  })
  return sway + dropping('translate', values.join(';'), 16 * SONG.beat)
}

// A turn on the spot, a beat long: seen from the side, from behind, from the
// other side. It goes through the band at the end of every four bars of the
// last drop, but where they headbang or are in love, or the last line is sung in
// a spot, the lights down; and answers a tap.
function turns(seat: number, tap?: string) {
  const { SONG, SCENERY } = tuned()
  const { beat, lines } = SONG
  const last = partsOf(SONG, 'drop').at(-1)
  const at: (number | string)[] = tap ? [tap] : []
  if (last && !SONG.headbang && !inLove(SONG)) {
    const until = (SCENERY.dims && lines.at(-1)?.start) ?? last.end - beat
    for (let t = last.start + 12 * beat; t < until; t += 16 * beat) at.unshift(t + (seat * beat) / 2)
  }
  return at.length ? move('scale', '1 1;.15 1;-1 1;.15 1;1 1', Math.max(0.6, beat), moments(...at)) : ''
}

// Down to the floor and up again, all together: in the last moment of a break,
// up as the drop comes; and twice at the end, when it is their bow.
function bends() {
  const { SONG, BOWS } = tuned()
  const drops = sectionsOf(SONG).filter((s, i, all) => s.part === 'drop' && all[i - 1]?.part === 'break')
  return move('scale', '1 1;1.06 .66;1.06 .66;1 1.1;1 1', 2, moments(...drops.map(d => d.start - 1.76), ...BOWS), ' keyTimes="0;.3;.72;.88;1"')
}

// The keyboardist gone wild, on a tap, bouncing with his hands.
const WILD = move('scale', '1 1;1.1 .8;.94 1.2;1 1', 0.4, 'tapKeys.click', ' repeatCount="4"')

// Notes flying up from an instrument, gone before the next ones of a solo.
const flying = (x: number, y: number, begin: string) =>
  `<g font-family="${FONT}" font-size="24" fill="${GOLD}" opacity="0"><animate attributeName="opacity" values="0;1;1;0" dur="1.5s" begin="${begin}"/>${move('translate', `${x} ${y};${x} ${y - 50}`, 1.5, begin)}<text x="-36 -8 20" y="0 -14 4">♪♫♪</text></g>`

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

// The dances a song may ask for, in a Claude's cells: a pose a beat, in every
// drop and a moment into the outro.
function posing(type: Motion, values: string, beats: number) {
  const { SONG, PULSE } = tuned()
  const { on, off } = dropLights(SONG)
  return move(type, values, beats * PULSE, on, ` end="${off}" calcMode="discrete" repeatCount="indefinite"`)
}
// `dance`: a jump on every off-beat, to the left and to the right in turn.
const jumping = () => (tuned().SONG.dance ? posing('translate', '0 0;-0.5 -1.5;0 0;0.5 -1.5', 2) : '')
// And in the last drop, when there are more, the hips besides, tilting from the
// feet one way and the other on every beat.
function wiggling() {
  const { SONG, PULSE } = tuned()
  const drops = partsOf(SONG, 'drop')
  const last = drops.at(-1)
  if (!SONG.dance || !last || drops.length < 2) return ''
  return move('rotate', '-8 4 8;8 4 8', 2 * PULSE, sec(last.start), ` end="${sec(last.end)}" calcMode="discrete" repeatCount="indefinite"`)
}
// `nod`: tipped to one side from where the head meets the legs, on the beat, and
// straight again between the beats.
const nodding = () => (tuned().SONG.nod ? posing('rotate', '14 4 6;0 4 6', 1) : '')
// `headbang`: squashed down to the feet, on the beat, so the head comes down to
// the legs, and straight again between the beats.
const headbanging = () => (tuned().SONG.headbang ? posing('scale', '1 0.7;1 1', 1) : '')

// Four legs, or some of them, in one piece.
const legsAt = (...at: number[]) => `<path d="${at.map(x => `M${x} 6h1v2h-1z`).join('')}" fill="${ORANGE}"/>`

// What moves in a group of its own, or as it is when nothing moves it.
const moving = (motion: string, content: string) => (motion ? `<g>${motion}${content}</g>` : content)

// One Claude in cells of `u` pixels: an 8×6 body, four legs below it, and
// arms on rows 2–3 unless the member brings its own; `front` is drawn over
// it in the same cells (an instrument, a hand). It dances, nods or headbangs
// when its song does, and steps with the others.
function member({ seat, feet, u, blink, arms, face = '', back = '', front = '', swing, hop, legs = legsAt(0, 2, 5, 7), moves = '', asleep, tap }: Member) {
  const { SONG, AMBIENCE } = tuned()
  const cx = SEATS[seat] ?? CX
  const worn = moving(AMBIENCE.flaps ? dropping('rotate', AMBIENCE.flaps, 2 * SONG.beat) : '', AMBIENCE.crown ?? '')
  // The rave's dark glasses turn as the eyes they hide would.
  const glasses = ambienceOf(SONG) === 'rave'
  const eyes = glasses
    ? worn
    : `<g transform="translate(0 1.5)"><path d="M1-.5h1v1h-1zM6-.5h1v1h-1z"${asleep ? ' transform="scale(1 .25)"' : ''}>` +
      `${move('scale', '1 1;1 1;1 .25;1 1', 4.3, moments(blink), ' keyTimes="0;.93;.96;1" repeatCount="indefinite"')}</path></g>`
  const held = swing ? moving(dropping('rotate', [0, 9, 0, -9, 0].map(a => `${a} ${swing}`).join(';'), 2 * SONG.beat), front) : front
  const body =
    back + box(0, 0, 8, 6, ORANGE) + (arms ?? box(-2, 2, 2, 2, ORANGE) + box(8, 2, 2, 2, ORANGE)) + legs +
    `<g>${look(seat)}${eyes}${face}</g>${held}${glasses ? '' : worn}`
  const hopping = moving(hop ? shift('0 0;0 -0.5', hop.dur, hop.begin, hop.end) : '', body)
  const dancing = moving(steps(seat), moving(jumping(), moving(wiggling(), moving(nodding(), hopping))))
  // From its feet up.
  const standing = `<g${asleep ? ` transform="scale(${asleep})"` : ''}>${moves}${bends()}${turns(seat, tap)}<g transform="translate(-4 -8)">${dancing}</g></g>`
  return `<ellipse cx="${cx}" cy="${feet}" rx="${6 * u}" ry="${u * 0.5}" fill="#000" opacity="0.3"/>
<g transform="translate(${cx} ${feet}) scale(${u})" shape-rendering="crispEdges">${moving(headbanging(), standing)}</g>`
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
  const { SONG, SCENERY, BASS_AT, GOODBYE, PULSE: beat } = tuned()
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
  const { begin, end } = inDrops()
  const arm = (x: number, isFree: boolean) => {
    const inTurn = (low: number, high: number) => (isFree ? `${low};${high}` : `${high};${low}`)
    const inDrop = (attribute: string, values: string) =>
      `<animate attributeName="${attribute}" values="${values}" dur="${lap(2 * SONG.beat)}" begin="${begin}" end="${end}" calcMode="discrete" repeatCount="indefinite"/>`
    const wave = isFree ? toggle('y', '-2;-.5', 0.5, GOODBYE, SONG.duration) + toggle('height', '4;2.5', 0.5, GOODBYE, SONG.duration) : ''
    return (
      `<rect x="${x}" y="2" width="2" height="2" fill="${ORANGE}">${toggle('y', inTurn(2, 1), 2 * beat, BASS_AT, outroAt + 1)}` +
      `${inDrop('y', inTurn(2, -2))}${inDrop('height', inTurn(2, 4))}${wave}</rect>`
    )
  }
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
    `<g>${shift('0 -1;0 0', 2 * beat, BASS_AT, outroAt + 1)}${dropping('translate', '0 -4;0 0', 2 * SONG.beat, ' calcMode="discrete"')}<g transform="translate(9 2.4)"><g transform="scale(0)">` +
    `<animateTransform attributeName="transform" type="scale" values="0;1.2;1" dur="0.5s" begin="tap${TAPS}.click" fill="freeze"/>` +
    `<animateTransform attributeName="transform" type="scale" values="1;1.15;0" dur="0.4s" begin="hold.dblclick" fill="freeze"/>` +
    `<g transform="translate(-9 -2.4)">${pixels}</g></g></g></g>`
  const micX = SINGER_X - 2.6 * u
  const stand =
    `<line x1="${micX}" y1="${top + 3.8 * u}" x2="${micX - 4}" y2="${feet}" stroke="#4a4a57" stroke-width="3"/>` +
    `<ellipse cx="${micX - 4}" cy="${feet}" rx="9" ry="2.5" fill="#2b2b33"/>` +
    `<rect x="${micX - 3}" y="${top + 2.7 * u}" width="7" height="12" rx="3" fill="#2b2b33"/><rect x="${micX - 2}" y="${top + 2.7 * u + 1}" width="5" height="5" rx="2" fill="#8d8d9a"/>`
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
    singing(top)
  )
}

// Three notes rising from just above the singer's head, so the face stays clear,
// as each line starts and halfway through it, once the last three have gone.
function singing(top: number) {
  const flight = 2
  const starts: number[] = []
  for (const { start, end } of tuned().SONG.lines) {
    for (const t of [start, (start + end) / 2]) if (t >= (starts.at(-1) ?? -flight) + flight) starts.push(t)
  }
  const x = SINGER_X - 4
  return ([['♪', 26], ['♫', -26], ['♪', 46]] as const)
    .map(([glyph, drift], i) => {
      const begin = moments(...starts.map(t => t + i * 0.8))
      return (
        `<text font-family="${FONT}" font-size="${16 - i * 2}" fill="${GOLD}" opacity="0">${glyph}${move('translate', `${x} ${top - 4};${x + drift / 2} ${top - 28};${x + drift} ${top - 52}`, flight, begin)}` +
        `<animate attributeName="opacity" values="0;1;0" dur="${sec(flight)}" begin="${begin}"/></text>`
      )
    })
    .join('')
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

// One hand strumming, the other on the neck.
function strumming() {
  const { BASS_AT, BAND_END, PULSE } = tuned()
  return `<g>${shift('0 0;0 0.4', PULSE / 2, BASS_AT, BAND_END)}${box(-1.5, 3.6, 2, 1.5, ORANGE)}</g>` + box(8, 2, 2, 2, ORANGE)
}

function bassist() {
  const { AMBIENCE } = tuned()
  if (AMBIENCE.instruments === 'antica') return kitharist()
  if (AMBIENCE.instruments === 'romana') return cornicen()
  if (AMBIENCE.instruments === 'opera') return bowing()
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
  return bassPlayer(bass, strumming(), '2 5')
}

// What wakes the drummer up: his part coming, or a tap.
const woken = () => moments(tuned().WAKE, 'tapDrums.click')

// The drummer, whatever he beats: asleep on his drums, breathing slowly, until
// he is woken up; then on his feet with a jump, his eyes open. His arms go up
// and down in turn on the beat, and in the drops all the way up, each with what
// it holds.
function drumPlayer(left = '', right = '') {
  const { SONG, DRUMS_AT, PULSE, WAKE } = tuned()
  const arm = (x: number, held: string, inTurn: (up: number) => string) =>
    `<g>${shift(inTurn(-0.8), PULSE, DRUMS_AT, SONG.outroAt)}${dropping('translate', inTurn(-2.4), SONG.beat, ' calcMode="discrete"')}${box(x, 2, 2, 2, ORANGE)}${held}</g>`
  const player = { seat: 2, feet: 128, u: 7, arms: arm(-2, left, up => `0 ${up};0 .6`) + arm(8, right, up => `0 .6;0 ${up}`) }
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

// The stick in the air, out of sight above the stage until it is thrown. It leans
// to the right as it goes, clear of the sign: the left one passes behind his head.
const inTheAir = (from: number, top: number, late: number, stick: string) =>
  `<g transform="translate(0 -99)">${move('translate', `${from} 82;${top} 20;${from} 82`, 0.95, tossed(late), UP)}<g>${move('rotate', '-40;680', 0.95, tossed(late))}${stick}</g></g>`

// What the drums stand on, in the ambience's colours when it gives them.
function riser(own: NonNullable<Ambience['riser']>) {
  const { fill, edge } = tuned().AMBIENCE.riser ?? own
  return box(DRUMS_X - 72, 128, 144, 22, fill) + box(DRUMS_X - 72, 128, 144, 2, edge)
}

// The push the drums give on every beat, to the big one's skin and to the
// amplifier's cone.
function pushed(size: number) {
  const { SONG, DRUMS_AT, PULSE } = tuned()
  return `<animateTransform attributeName="transform" type="scale" values="${size};1;1;${size};1;1" keyTimes="0;0.15;0.5;0.5;0.65;1" dur="${lap(2 * PULSE)}" begin="${sec(DRUMS_AT)}" end="${sec(SONG.outroAt)}" repeatCount="indefinite"/>`
}

function drummer() {
  const { AMBIENCE, CRASHES } = tuned()
  if (AMBIENCE.instruments === 'antica' || AMBIENCE.instruments === 'romana') return tympanist()
  if (AMBIENCE.instruments === 'opera') return kettledrums()
  // A stick in his hand, gone while it is in the air.
  const held = (ends: string, late: number) =>
    `<line ${ends} stroke="#efd9a7" stroke-width="0.35"><set attributeName="opacity" to="0" begin="${tossed(late)}" dur=".95s"/></line>`
  const stick = '<rect x="-13" y="-2" width="26" height="4" rx="2" fill="#efd9a7"/>'
  const x = DRUMS_X
  const crash = (cx: number, cy: number, rx: number) =>
    `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="128" stroke="#8c8c99" stroke-width="1.5"/>` +
    `<g transform="translate(${cx} ${cy})"><ellipse rx="${rx}" ry="${rx / 5}" fill="#f0c75e">${move('rotate', '0;-14;8;0', 0.7, moments(...CRASHES))}</ellipse></g>`
  const kit =
    crash(x - 42, 92, 10) +
    crash(x + 44, 86, 12) +
    `<ellipse cx="${x - 22}" cy="104" rx="8" ry="4.5" fill="#c2185b" stroke="#7a0b2e"/><ellipse cx="${x + 22}" cy="104" rx="8" ry="4.5" fill="#c2185b" stroke="#7a0b2e"/>` +
    `<g transform="translate(${x} 116)"><g>${pushed(1.1)}` +
    `<circle r="15" fill="#f1e6f7" stroke="#c2185b" stroke-width="3"/><use href="#heart" transform="translate(0 -6) scale(0.75)" fill="#ff6f91"/></g></g>`
  return (
    riser({ fill: '#2e1f45', edge: '#5b3d86' }) +
    inTheAir(655, 737, 0.5, stick) +
    drumPlayer(held('x1="-1.5" y1="2.2" x2="-3.6" y2="0.4"', 0.5), held('x1="9.5" y1="2.2" x2="11.6" y2="0.4"', 0)) +
    kit + inTheAir(745, 765, 0, stick) + snoring()
  )
}

function keyboardist() {
  const { AMBIENCE } = tuned()
  if (AMBIENCE.instruments === 'antica') return auletes()
  if (AMBIENCE.instruments === 'romana') return organist()
  if (AMBIENCE.instruments === 'opera') return harpsichordist()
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
  const { SONG, AMBIENCE, BAND_END } = tuned()
  const { bar } = SONG
  const last = partsOf(SONG, 'drop').at(-1)
  // The cannon goes off once more, on the chord that ends it all.
  const at: number[] = AMBIENCE.instruments === 'opera' ? [BAND_END] : []
  if (last) for (let t = last.start; t < last.end - 1; t += bar < 2 ? 2 * bar : bar) at.push(t)
  const begin = moments(...at, 'tapAmp.click')
  return (
    `<g>${move('translate', '0 0;-2.5 0;2.5 -1.5;0 0', 0.2, begin, ' repeatCount="6"')}${thing}</g>` +
    `<g transform="translate(${AMP_X + 23} 172)"><g fill="${colour}" opacity="0"><animate attributeName="opacity" values=".8;.6;0" dur="1.9s" begin="${begin}"/>` +
    `${move('translate', '0 0;8 -56', 1.9, begin)}${move('scale', '.4;2', 1.9, begin, ' additive="sum"')}<circle r="8"/><circle cx="-9" cy="4" r="6"/><circle cx="9" cy="3" r="7"/></g></g>`
  )
}

function amp() {
  const { AMBIENCE } = tuned()
  if (AMBIENCE.instruments === 'antica' || AMBIENCE.instruments === 'romana') return amphora()
  if (AMBIENCE.instruments === 'opera') return cannon()
  return puffing(
    `<rect x="${AMP_X}" y="176" width="46" height="38" rx="3" fill="#1e1a26" stroke="#3a3348"/>` +
      `<rect x="${AMP_X + 4}" y="179" width="38" height="4" fill="#3a3348"/>` +
      `<g transform="translate(${AMP_X + 23} 199)"><g>${pushed(1.15)}<circle r="11" fill="#2d2838" stroke="#4a4258" stroke-width="2"/><circle r="4" fill="#4a4258"/></g></g>`,
    '#b9aecb',
  )
}

// ---------- the end ----------

// Roses thrown from the house as the band bows, two from each side, each into a
// gap of its own around the singer's legs. Drawn behind him and the prop.
function roses() {
  const { BOWS } = tuned()
  return ([[400, 490], [690, 586], [360, 540], [720, 614]] as const)
    .map(([from, to], i) => {
      const x = (k: number) => short(from + (to - from) * k, 0)
      const y = 214 - (i % 2) * 5
      return (
        `<use href="#thrown" transform="translate(0 260)">` +
        `${move('translate', `${x(0)} 240;${x(0.25)} 150;${x(0.5)} 118;${x(0.75)} 146;${x(0.95)} ${y};${x(0.98)} ${y - 6};${to} ${y}`, 1.3, sec(BOWS[0] + 0.9 + i * 0.35), ' fill="freeze"')}</use>`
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
  const strings = [-3.6, -2.6, -1.6, -0.6].map(x => box(x, -0.3, 0.12, 4.5, STRING)).join('')
  const kithara =
    box(-4.8, -0.5, 0.5, 4.6, BRONZE) + box(0.3, -0.5, 0.5, 4.6, BRONZE) + box(-5.1, -0.9, 6.2, 0.5, BRONZE) +
    strings + box(-4.8, 4, 5.6, 2.6, WOOD) + box(-4.3, 4.4, 4.6, 1.6, DARK_WOOD)
  return bassPlayer(kithara, strumming(), '-1 3')
}

// The tympanon, the frame drum, beaten by hand on a stone platform, with two
// small jingling drums where the cymbals were.
function tympanist() {
  const x = DRUMS_X
  // They go up in the air where the sticks do, turning, and fall back on their
  // stands; the left one leans in as it goes, clear of the neon sign, and
  // passes behind his head.
  const jingles = (cx: number, cy: number, r: number, late: number, lean: number) =>
    `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="128" stroke="#6b5a70" stroke-width="1.5"/>` +
    `<g transform="translate(${cx} ${cy})"><g>${move('translate', `0;${lean} -62;0`, 0.95, tossed(late), UP)}<g>${move('rotate', '0;720', 0.95, tossed(late))}` +
    `<circle r="${r}" fill="#efe0c0" stroke="${WOOD}" stroke-width="2"/>` +
    [0, 1, 2, 3].map(i => `<circle cx="${n1(Math.cos(i * 1.57 + 0.78) * r)}" cy="${n1(Math.sin(i * 1.57 + 0.78) * r)}" r="1.8" fill="${BRONZE}"/>`).join('') +
    `</g></g></g>`
  const drum =
    `<g transform="translate(${x} 116)"><g>${pushed(1.1)}` +
    `<circle r="16" fill="#efe0c0" stroke="${WOOD}" stroke-width="3.5"/><circle r="10" fill="none" stroke="#c98a5a" stroke-width="1"/>` +
    `<use href="#heart" transform="translate(0 -6) scale(0.75)" fill="#d8693a"/></g></g>`
  return (
    riser({ fill: '#3a3040', edge: '#6b5a70' }) +
    jingles(x - 42, 92, 8, 0.5, 40) +
    jingles(x + 44, 86, 9, 0, 0) +
    drumPlayer() + drum + snoring()
  )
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
  const { SONG, BAND_END, PULSE } = tuned()
  const spans: [number, number][] = [[0, sectionsOf(SONG)[0]?.end ?? 0]]
  for (const [start, end] of [...dropLights(SONG).spans, [SONG.outroAt, BAND_END] as [number, number]]) {
    const last = spans.at(-1)
    if (end <= start) continue
    if (last && start <= last[1] + 0.01) last[1] = Math.max(last[1], end)
    else spans.push([start, end])
  }
  const blow = move('scale', '1.3;1', PULSE, moments(...spans.map(([start]) => start)), ` end="${moments(...spans.map(([, end]) => end))}" calcMode="discrete" repeatCount="indefinite"`)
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

// ---------- the opera's band ----------

const VARNISH = '#9c4415'

// The double bass, on its pin beside its player and half as tall again: one hand
// goes up and down its neck, the other draws the bow over the strings, to and fro
// in a bar, and in the drops on every kick.
function bowing() {
  const { SONG, BASS_AT, BAND_END, PULSE } = tuned()
  const bass =
    `<g transform="translate(9.4 8)rotate(4)" shape-rendering="auto" fill="none" stroke-linecap="round">` +
    `<path d="M-.4-7.4h.8C.6-6.6 2.4-6.9 2.3-4.9Q1.1-4.2 2.5-3.3C4.4-1 1.7-.8 0-.8S-4.4-1-2.5-3.3Q-1.1-4.2-2.3-4.9C-2.4-6.9-.6-6.6-.4-7.4z" fill="${VARNISH}" stroke="#4a1c08" stroke-width=".3"/>` +
    `<path d="M-1.3-4.3q.5.3.1.9t.1.9M1.3-4.3q-.5.3-.1.9t-.1.9" stroke="#2a0f06" stroke-width=".3"/>` +
    `<path d="M0-4.8V-12.4M0-1.3V-2.6" stroke="#24130e" stroke-width=".8"/><path d="M0-12.6v-.8" stroke="${VARNISH}" stroke-width="1.3"/>` +
    `<path d="M0 0v-.6M-1-12.4h2M-1-13.1h2M-1.7-5.6v-.2M-2.6-2.4v-.3M-.6-3.2h1.2" stroke="#f0b060" stroke-width=".35"/>` +
    `<path d="M-.3-2.6V-12M-.1-2.6V-12M.1-2.6V-12M.3-2.6V-12" stroke="${STRING}" stroke-width=".08"/></g>`
  const hand = `<g>${shift('0 0;0 -1.2;0 .6;0 -.5', 2 * SONG.beat, BASS_AT, BAND_END)}<path d="M8.1 3.4L8.8.4V-.9h2V.6H10L9.6 3.4"/></g>`
  const bow =
    `<g>${move('translate', '-1.6;1.6;-1.6', SONG.bar, BASS_AT, ` end="${sec(BAND_END)}"${EVER}`)}${dropping('translate', '-.8;.8;-.8', PULSE)}` +
    `<path d="M-.4 3H5v1.5H-.4"/><path d="M5 3.5h8.4" stroke="#e0a458" stroke-width=".3"/><path d="M5 3.9h8.2" stroke="#fff" stroke-width=".2"/></g>`
  // His hands have an edge that tells them from what is behind, as on the keys. As
  // he walks in he is seen inside the arch only, not before the boxes beside it.
  return `<g clip-path="url(#teatroInside)">${bassPlayer(bass, `<g fill="${ORANGE}" stroke="#8f4c36" stroke-width=".14">${hand}${bow}</g>`, '9.4 8')}</g>`
}

// The kettledrums, two copper bowls at the sides of the riser, their skins giving
// on every beat, played with felt mallets that go up in the air where the sticks
// do. He rolls in the bar before each drop, and on the chords of the outro.
function kettledrums() {
  const { SONG, DRUMS_AT, PULSE } = tuned()
  const { beat, bar, outroAt } = SONG
  // Half a bar each: two before a drop, then one on the chords of the first end,
  // one on those of the second, and two on the last, which is held.
  const rolls = moments(...partsOf(SONG, 'drop').flatMap(({ start }) => [start - bar, start - bar / 2]), ...[0, 4, 7, 9].map(n => outroAt + n * beat))
  const drums =
    `<g id="teatroDrum" transform="translate(${DRUMS_X - 50} 104)"><path d="M-17 22l-7 24M17 22l7 24" stroke="#3a1a10" stroke-width="3"/>` +
    `<path d="M-27 0h54q0 30-27 30T-27 0z" fill="#b5541c"/><path d="M-20 9q3 10 11 14" fill="none" stroke="#ffc58a" stroke-width="3.5"/>` +
    `<path d="M-23 3v9M-9 6v9M9 6v9M23 3v9" stroke="${GOLD}" stroke-width="1.8"/><ellipse rx="27" ry="6.5" fill="#5a230c" stroke="${GOLD}" stroke-width="2.4"/>` +
    `<ellipse rx="25" ry="5.3" fill="#fbf6ea">${toggle('ry', '3.6;5.3', PULSE, DRUMS_AT, outroAt)}</ellipse></g><use href="#teatroDrum" x="100"/>`
  // The one in his hand, on the left (-1) or on the right, gone while it is in the air.
  const held = (side: number, late: number, roll: string) =>
    move('translate', roll, bar / 14, rolls, ` repeatDur="${sec(bar / 2)}" calcMode="discrete"`) +
    `<use href="#teatroMallet" transform="translate(${4 + 4.5 * side} 2.9)scale(${side * 0.14} .14)"><set attributeName="opacity" to="0" begin="${tossed(late)}" dur=".95s"/></use>`
  return (
    riser({ fill: '#5a1222', edge: '#d9a441' }) + drums +
    inTheAir(655, 737, 0.5, `<g id="teatroMallet"><path d="M0 0l14 5" stroke="${WOOD}" stroke-width="2.4"/><circle cx="16" cy="6" r="5.6" fill="#fffaf0" stroke="#cfc8dc"/></g>`) +
    drumPlayer(held(-1, 0.5, '0 -.5;0 .6'), held(1, 0, '0 .6;0 -.5')) +
    inTheAir(745, 765, 0, '<use href="#teatroMallet"/>') + snoring()
  )
}

// The harpsichord, white and gold: its lid open behind the player, a landscape
// painted inside; two rows of keys, black where a piano's are white; candles.
function harpsichordist() {
  const x = KEYS_X
  const lid =
    `<path d="M829 141V91q0-7 7-7h20c22 0 26 22 58 24v33z" fill="#9fd0e0" stroke="${BRONZE}" stroke-width="4"/>` +
    `<path d="M832 116q14-12 34-4t46 6v22h-80z" fill="#7fb08c"/><path d="M832 126q20-8 40 2t40-4v16h-80z" fill="#4f8a44"/><path d="M838 122q-4-14 0-20q4 6 0 20" fill="#2f6b3a"/>`
  const front =
    `<path d="${[831, 867, 903].map(at => `M${at} 154h6l-2 4 2 2-3 8-3-8 2-2z`).join('')}M826 139h88v15h-88z" fill="#f2ead8" stroke="${BRONZE}" stroke-width="1.5"/>` +
    `<path d="M831 142h78v9h-78z" fill="#1b1420"/><path d="M833 144h72M833 148h72" stroke="#fffaf0" stroke-width="2" stroke-dasharray="2 3 2 8 2 3 2 3 2 8"/>` +
    `<path d="M911 139v-20M904 112q0 7 7 7t7-7" fill="none" stroke="${GOLD}" stroke-width="2"/><path d="M904 112v-7M918 112v-7" stroke="#fffaf0" stroke-width="3"/>` +
    `<path d="M904 104q-4-3 0-8q4 5 0 8M918 104q-4-3 0-8q4 5 0 8" fill="#ffb43c"/>`
  return lid + member({ seat: 3, feet: 168, u: 7, blink: 3.2, arms: '', moves: WILD }) + front + twoHands(x - 22, x + 13, 140, 9, 16)
}

// The cannon of the overtures, on its wheels: before each bar of the last drop a
// spark runs along its fuse, and BUM!; but the last time a bunch of roses comes
// out, and so it does once more on the chord that ends it all.
function cannon() {
  const { SONG, BAND_END } = tuned()
  const { bar } = SONG
  const { start = 0, end = 0 } = partsOf(SONG, 'drop').at(-1) ?? {}
  const shots = Array.from({ length: Math.round((end - start) / bar) }, (_, i) => start + i * bar)
  const bunch = [[-40, 20], [-16, 28], [14, 27], [40, 20], [0, 18]].map(([turn, x]) => `<use href="#thrown" x="${x}" transform="rotate(${turn})"/>`).join('')
  const gun =
    `<g transform="translate(${AMP_X} 192)"><path d="M-23 13L-6-5h12l3 8L-18 13z" fill="${WOOD}"/><g transform="rotate(-27)">` +
    `<g transform="translate(20 -6)"><g transform="scale(0)">${move('scale', '0;1.3;1', 0.4, moments(end - bar, BAND_END), STAY)}${bunch}</g></g>` +
    `<path d="M-13-13q-1-8-9-6" fill="none" stroke="${STRING}" stroke-width="1.5"/>` +
    `<use href="#sparkle" y="-6" fill="${GOLD}">${move('translate', '0;0;-22 -13;-15 -14;-13 -6', bar, start - bar, ` keyTimes="0;.7;.7;.85;1" repeatCount="${shots.length}"`)}</use>` +
    `<path d="M-18-13.5L24-11.5v11L-18 1.5q-8-7.5 0-15z" fill="${BRONZE}"/>` +
    `<path d="M-10-13v14M6-12.5v13M25-13.5v15" stroke="#8a6a2a" stroke-width="3"/><path d="M-16-10L22-9" stroke="#fff0b8" stroke-width="2"/></g>` +
    `<path d="M-11 0a11 11 0 0 1 22 0a11 11 0 0 1-22 0h22M0-11v22M-8-8L8 8M8-8L-8 8" fill="none" stroke="${DARK_WOOD}" stroke-width="2.4"/></g>`
  const bang =
    `<g transform="translate(${AMP_X + 23} 172)"><g transform="scale(0)">${move('scale', '.2;1;.9;1;0', 0.8, moments(...shots.slice(0, -1), 'tapAmp.click'))}` +
    `<path d="M24-16l4 10 9-5-4 10 10 4-10 4 4 9-9-4-4 10-4-10-9 4 4-9-10-4 10-4-4-10 9 5z" fill="#c8102e"/>` +
    `<text x="2" y="9" textLength="40" lengthAdjust="spacingAndGlyphs" font-family="${NEON}" font-weight="800" font-size="17" fill="${GOLD}">BUM!</text></g></g>`
  // What comes out does so from its mouth, not from the middle as in the others.
  return `<g transform="translate(23 9)">${puffing(gun, '#e8e2ee')}${bang}</g>`
}

// The quiet band's small picture: Claude blinking beside a beating pixel heart.
// Drawn the same way as the stage, so the surface is ready when the song starts.
export function badge() {
  const u = 3.5
  const eye = (x: number) =>
    `<rect x="${x}" y="1" width="1" height="1" fill="#000"><animate attributeName="height" values="1;1;0.25;1" keyTimes="0;0.93;0.96;1" dur="4.3s" repeatCount="indefinite"/></rect>`
  const heart = [[1, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [1, 2], [2, 2], [3, 2], [2, 3]]
    .map(([x, y]) => box(x ?? 0, y ?? 0, 1, 1, '#ff4d78'))
    .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 32" width="64" height="32">
<g transform="translate(9 2) scale(${u})" shape-rendering="crispEdges">${box(0, 0, 8, 6, ORANGE)}${box(-2, 2, 2, 2, ORANGE)}${box(8, 2, 2, 2, ORANGE)}${legsAt(0, 2, 5, 7)}${eye(1)}${eye(6)}</g>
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
    BOWS: [BAND_END + 0.2, BAND_END + 2.3],
    GOODBYE: BAND_END + 4.5,
  }
  // Behind the band or in front of it, but never in the way of a tap on it.
  const untouched = (...drawn: (string | undefined)[]) => `<g pointer-events="none">${drawn.join('')}</g>`
  try {
    const chaos = AMBIENCE.chaos?.(song, chaosAt(song))
    // The camera grows and shrinks the words on the stage without end: drawn to
    // their exact shape, a browser does not have to lay them out anew each time.
    // And quick taps on the band do not select them, as a double click would.
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" text-rendering="geometricPrecision" style="user-select:none"><!-- run ${runId} --><!-- song ${song.id} -->
${DEFS}${AMBIENCE.defs ?? ''}${SCENERY.defs ?? ''}
<g clip-path="url(#stage)">
${shot(SONG, 'far', `${room()}
${untouched(SCENERY.backdrop?.(SONG), chaos?.back)}
${neon(chaos)}`)}
${shot(SONG, 'mid', `${lights()}
${drummer()}
${bassist()}
${keyboardist()}
${amp()}
${AMBIENCE.curtain ? untouched(AMBIENCE.curtain(SONG)) : ''}${roses()}
<g transform="translate(${ROSE_X} 216) scale(0.36) translate(-300 -545)">${SCENERY.prop(SONG)}</g>
${singer()}`)}
${shot(SONG, 'near', untouched(AMBIENCE.front?.(SONG), SCENERY.overlay?.(SONG), chaos?.front, extras(SONG, runId)))}
${button(SONG, SCENERY.dims?.(SONG))}
${shot(SONG, 'mid', taps())}
</g>
</svg>`
  } finally {
    TUNED = null
  }
}
