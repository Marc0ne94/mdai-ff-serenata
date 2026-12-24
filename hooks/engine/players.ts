import { FONT, GOLD, ORANGE } from '../kit/colors'
import type { Motion } from '../kit/svg'
import { box, eased, EVER, fade, IN_STEPS, leaping, moments, move, sec, shadow, short, STAY, within } from '../kit/svg'
import type { Point } from '../kit/time'
import { isSung } from '../kit/time'
import { BASSIST, CORNER, DRUMMER, FLOOR, KEYS, SEATS } from '../kit/where'
import type { Gaze } from './contract'
import type { Mover } from './tuned'
import { apartFrom, going, refrains, round, tuned, verses } from './tuned'

// The four Claudes of the band: how each one stands, looks and keeps time,
// whatever it plays, and how the three behind the singer answer a tap. They do
// nothing by themselves but play, look at whoever has the song, step from side to
// side, and bow once at the end. The instruments are in hooks/bands.

// ---------- where they look ----------

const GAZES: Record<Gaze, readonly [x: number, y: number]> = { you: [0, 0], window: [1, -0.4], piece: [-1, 0.2], left: [-1, 0], right: [1, 0], up: [0, -0.7], down: [0, 0.8] }

// Whom each one looks at, from when: its eyes go two thirds of a cell to the side of
// whoever has the song. The keys in the intro, the bassist as he walks in, the voice in
// the verses, the drums as the drummer wakes and in a break nobody sings in, you in the
// refrains; where the show says, when it says so. In the verses the singer glances at the
// band every other line.
// All look down to bow, but the two behind the drums and the keys, who peek at you over
// them. Dark glasses turn by less, to stay on the head.
function glances(seat: number): readonly Point<string>[] {
  const { song, place, bassAt, walk, wake, solo, bow, bowed, goodbye, looks } = tuned()
  const far = place.glasses ? 0.4 : 0.7
  const YOU = '0'
  const at = (other: number) => (other === seat ? YOU : `${other < seat ? '-' : ''}${short(far)}${other === 2 ? ' -.4' : seat === 2 ? ' .4' : ''}`)
  const toward = (gaze: Gaze) => {
    const [x, y] = gaze === 'piece' && seat === 0 ? [1, 0.2] : GAZES[gaze]
    return x || y ? `${short(x * far)} ${short(y * far)}` : YOU
  }
  const points: [number, string][] = [[0, at(3)]]
  if (walk) points.push([bassAt - walk, seat === 0 ? at(1) : at(0)])
  for (const section of song.sections) {
    if (section.part === 'intro') continue
    points.push([section.start, section === solo ? at(0) : section.part === 'drop' || section.part === 'outro' ? YOU : at(section.part === 'verse' || isSung(song, section) ? 1 : 2)])
    if (seat !== 1 || section.part !== 'verse') continue
    song.lines
      .filter(line => line.start >= section.start - 0.01 && line.start < section.end)
      .forEach((line, i) => i % 2 && points.push([(line.start + line.end) / 2, at(i % 4 === 1 ? 0 : 3)], [line.end - 0.1, YOU]))
  }
  if (wake) points.push([wake, at(2)], [wake + 1.6, at(1)])
  points.push([bow + 0.3, seat > 1 ? '0 -.5' : '0 1.8'], [bowed, YOU], [goodbye, at(1)])
  points.sort(([a], [b]) => a - b)
  // While the show has them look somewhere, that is all they do; then back to
  // where they would be looking by then.
  for (const { from, to, who, gaze } of looks) {
    if (who === 'singer' && seat !== 1) continue
    const after = points.filter(([t]) => t <= to).at(-1)?.[1] ?? YOU
    const others = points.filter(([t]) => t < from || t > to)
    points.splice(0, points.length, ...others, [from, toward(gaze)], [to, after])
    points.sort(([a], [b]) => a - b)
  }
  return points.filter(([t, value], i, all) => t < song.duration && value !== all[i - 1]?.[1])
}
function look(seat: number) {
  const { song } = tuned()
  const points = glances(seat)
  return leaping('translate', [...points, [song.duration, points.at(-1)![1]]])
}

// ---------- how they keep time ----------

const moverOf = (seat: number): Mover => (seat === 1 ? 'singer' : 'bodies')

// In the verses they sway, a step to each side in a bar; in the refrains they go
// on so, unless the show has them dance: `steps` are wider, with a hop.
function steps(seat: number) {
  const { song, dance } = tuned()
  const who = moverOf(seat)
  const sway = round('translate', '0;.9;0;-.9;0', song.bar, dance ? verses() : [...verses(), ...refrains()].sort(([a], [b]) => a - b), who)
  return dance === 'steps' ? sway + round('translate', '0;.7 -.8;1.4;.7 -.8;0;-.7 -.8;-1.4;-.7 -.8;0', 4 * song.beat, refrains(), who) : sway
}

// The other dances a show may ask for, in a Claude's cells, two poses a beat:
// jumping on every off-beat, to the left and to the right in turn; tipped to one
// side from where the head meets the legs; squashed down to the feet, so the
// head comes down to the legs.
const POSES = { jumps: ['translate', '0 0;-.5 -1.5;0 0;.5 -1.5', 2], nods: ['rotate', '14 4 6;0 4 6', 1], headbangs: ['scale', '1 .7;1 1', 1] } as const
function posing(seat: number, wanted: keyof typeof POSES) {
  const { dance, pulse } = tuned()
  if (dance !== wanted) return ''
  const [type, values, beats] = POSES[wanted]
  return round(type, values, beats * pulse, refrains(), moverOf(seat), IN_STEPS)
}

// The bob, a step down and up: on the beat of the song, and in the refrains on
// the band's own.
function bobbing(seat: number, from: number, to: number) {
  const { song, pulse } = tuned()
  const who = moverOf(seat)
  if (pulse === song.beat) return round('translate', '0 0;0 -.5', pulse, [[from, to]], who, IN_STEPS)
  return round('translate', '0 0;0 -.5', song.beat, apartFrom(refrains(), from, to), who, IN_STEPS) + round('translate', '0 0;0 -.5', pulse, refrains(), who, IN_STEPS)
}

// ---------- the pixel Claudes ----------

type Member = {
  // Its place among the four, from the left.
  seat: 0 | 1 | 2 | 3
  // When it starts to blink.
  blink: number | string
  arms?: string
  // Its mouth, which turns with its eyes; and what is drawn over it in the same
  // cells (an instrument, a hand).
  face?: string
  front?: string
  // Where what it holds swings around, as they dance.
  swing?: string
  // From when to when it keeps time.
  plays?: readonly [number, number]
  // When it walks: its legs step, it rolls from foot to foot.
  walks?: readonly (readonly [number, number])[]
  // What moves it from its feet up besides.
  moves?: string
  // Its eyes closed until it starts to blink.
  isAsleep?: boolean
  // What a tap on it begins: a turn on the spot.
  tap?: string
}

// Four legs, or some of them, in one piece.
export const legsAt = (...at: number[]) => `<path d="${at.map(x => `M${x} 6h1v2h-1z`).join('')}" fill="${ORANGE}"/>`

// What moves in a group of its own, or as it is when nothing moves it.
const moving = (motion: string, content: string) => (motion ? `<g>${motion}${content}</g>` : content)

// One Claude in cells of `u` pixels: an 8×6 body, four legs below it, and arms on
// rows 2–3 unless the member brings its own.
export function member({ seat, blink, arms, face = '', front = '', swing, plays, walks = [], moves = '', isAsleep, tap }: Member) {
  const { song, place, dance, bow } = tuned()
  const who = moverOf(seat)
  const { x: cx, feet, u } = SEATS[seat]
  const swinging = (values: string) => (dance ? round('rotate', values, 2 * song.beat, refrains(), who) : '')
  const worn = moving(place.flaps ? swinging(place.flaps) : '', place.hat ?? '')
  const pace = (type: Motion, values: string) =>
    walks.length ? move(type, values, moments(...walks.map(([t]) => t)), 0.44, ` end="${moments(...walks.map(([, t]) => t))}"${IN_STEPS}${EVER}`) : ''
  const legs = walks.length ? moving(pace('translate', '0 0;0 -.9'), legsAt(0, 5)) + moving(pace('translate', '0 -.9;0 0'), legsAt(2, 7)) : legsAt(0, 2, 5, 7)
  // Dark glasses turn as the eyes they hide would.
  const { glasses } = place
  const eyes = glasses
    ? worn
    : `<g transform="translate(0 1.5)"><path d="M1-.5h1v1h-1zM6-.5h1v1h-1z"${isAsleep ? ' transform="scale(1 .25)"' : ''}>` +
      `${move('scale', '1 1;1 1;1 .25;1 1', moments(blink), 4.3, ` keyTimes="0;.93;.96;1"${EVER}`)}</path></g>`
  const held = swing ? moving(swinging([0, 9, 0, -9, 0].map(a => `${a} ${swing}`).join(';')), front) : front
  const body =
    box(0, 0, 8, 6, ORANGE) + (arms ?? box(-2, 2, 2, 2, ORANGE) + box(8, 2, 2, 2, ORANGE)) + legs +
    `<g>${look(seat)}${eyes}${face}</g>${held}${glasses ? '' : worn}`
  const bobbed = moving(plays ? bobbing(seat, ...plays) : '', body)
  const dancing = moving(steps(seat), moving(posing(seat, 'jumps'), moving(posing(seat, 'nods'), bobbed)))
  // The bow; and for a tap a turn on the spot: seen from the side, from behind,
  // from the other side.
  const bends = move('scale', '1 1;1.06 .66;1.06 .66;1 1.1;1 1', bow, 2, ' keyTimes="0;.3;.72;.88;1"')
  const turns = tap ? move('scale', '1 1;.15 1;-1 1;.15 1;1 1', tap, Math.max(0.6, song.beat)) : ''
  const turning = `<g>${moves}${pace('rotate', '-6;6')}${bends}${turns}<g transform="translate(-4 -8)">${dancing}</g></g>`
  return `${shadow(cx, feet, 6 * u, u * 0.5, 0.3)}
<g transform="translate(${cx} ${feet}) scale(${u})" shape-rendering="crispEdges">${moving(posing(seat, 'headbangs'), turning)}</g>`
}

// ---------- what a tap starts ----------

// Where a tap on one of the band is answered, and what it says it does.
const touch = (id: string, title: string, x: number, y: number, width: number, height: number) =>
  box(x, y, width, height, '#000', ` id="${id}" opacity="0"`, `<title>${title}</title>`)
// The bassist's own goes with him.
const touchBass = () => touch('tapBass', 'Fagli fare una piroetta', BASSIST.x - 54, BASSIST.feet - 64, 112, 68)
export const touches = () =>
  touch('tapDrums', 'Fagli fare il giocoliere', DRUMMER.x - 64, DRUMMER.feet - 68, 128, 88) + touch('tapKeys', 'Fallo scatenare', KEYS.x - 42, KEYS.feet - 64, 84, 48) +
  touch('tapAmp', 'Dagli un colpetto', CORNER.x - 2, 168, CORNER.wide + 4, 48)

// Notes flying up from an instrument, gone before the next ones of a solo.
const flying = (x: number, y: number, begin: string) =>
  `<g font-family="${FONT}" font-size="24" fill="${GOLD}" opacity="0">${fade('0;1;1;0', begin, 1.5, '')}${move('translate', `${x} ${y};${x} ${y - 50}`, begin, 1.5)}` +
  '<text x="-36 -8 20" y="0 -14 4">♪♫♪</text></g>'

// The keyboardist gone wild, bouncing with his hands.
export const WILD = move('scale', '1 1;1.1 .8;.94 1.2;1 1', 'tapKeys.click', 0.4, ' repeatCount="4"')

// What the drummer throws up and catches, twice, juggling: from one hand and, half a
// second later, from the other. Its way up slows down and its way down does not; and it
// turns as it goes.
export type Hand = 'left' | 'right'
const THROWS = { left: { from: DRUMMER.x - 45, top: DRUMMER.x + 37, late: 0.5 }, right: { from: DRUMMER.x + 45, top: DRUMMER.x + 65, late: 0 } } as const
const IN_THE_AIR = 0.95
const tossed = (hand: Hand) => moments(...[0, 1].map(nth => `tapDrums.click+${THROWS[hand].late + nth}s`))
export const thrown = (hand: Hand, way: string, turns: string, art: string) =>
  `${move('translate', way, tossed(hand), IN_THE_AIR, ` keyTimes="0;.5;1"${eased('.2 .7 .5 1', '.5 0 .8 .3')}`)}<g>${move('rotate', turns, tossed(hand), IN_THE_AIR)}${art}</g>`

// The stick in the air, out of sight above the stage until it is thrown. It leans to the
// right as it goes, clear of the sign: the left one passes behind his head.
export const inTheAir = (hand: Hand, stick: string) => {
  const { from, top } = THROWS[hand]
  return `<g transform="translate(0 -99)">${thrown(hand, `${from} 82;${top} 20;${from} 82`, '-40;680', stick)}</g>`
}
// And the same stick in his hand, which is not seen there while it is in the air.
export const letsGo = (hand: Hand) => `<set attributeName="opacity" to="0" begin="${tossed(hand)}" dur="${IN_THE_AIR}s"/>`

// The corner in front of the drums: it shakes and lets out a puff, smoke or wine.
export function puffing(thing: string, colour: string) {
  const begin = 'tapAmp.click'
  return (
    `<g>${move('translate', '0 0;-2.5 0;2.5 -1.5;0 0', begin, 0.2, ' repeatCount="6"')}${thing}</g>` +
    `<g transform="translate(${CORNER.x + CORNER.wide / 2} 172)"><g fill="${colour}" opacity="0">${fade('.8;.6;0', begin, 1.9, '')}` +
    `${move('translate', '0 0;8 -56', begin, 1.9)}${move('scale', '.4;2', begin, 1.9, ' additive="sum"')}<circle r="8"/><circle cx="-9" cy="4" r="6"/><circle cx="9" cy="3" r="7"/></g></g>`
  )
}

// ---------- the bass, whatever it is ----------

// The bassist's way in his solo, a sixteenth of it at a time, from his place:
// down to the front of the stage, along it to the left, back on his knees, home.
export const SOLO_WAY = [
  [0, 0], [-18, 23], [-36, 46], [-36, 46], [-36, 46], [-36, 46], [-36, 46], [-36, 46], [-90, 46],
  [-145, 46], [-95, 46], [-45, 46], [0, 46], [5, 46], [5, 46], [2, 23], [0, 0],
] as const

// He walks in from the left, in time for his first note. In a show that gives him
// the verse nobody sings he comes down to the front of the stage, larger as he
// comes near, bends over backwards, runs back and slides across the front on his
// knees, then goes home.
export function bassPlayer(instrument: string, fingers: string, swing: string) {
  const { bassAt, bandEnd, walk, solo: verse, place: { inside } } = tuned()
  const { x: X, feet } = BASSIST
  const arrives = bassAt - 0.2
  // The solo goes in sixteenths of its length, a beat each when it is four bars.
  const from = verse?.start ?? 0
  const step = verse ? (verse.end - from) / 16 : 0
  const walks: [number, number][] = walk ? [[arrives - walk, arrives]] : []
  if (verse) walks.push([from, from + 2 * step], [from + 7 * step, from + 9 * step], [from + 14 * step, verse.end])
  const solo = (type: Motion, values: string, rest = '') => (verse ? move(type, values, sec(from), 16 * step, rest) : '')
  const path = solo('translate', SOLO_WAY.map(([x, y]) => `${x} ${y}`).join(';'))
  const size = solo('scale', '1 1;1.43 1.43;1.43 1.43;1.5 1.05;1.5 1.05;1.43 1.43;1.43 1.43;1 1', ' keyTimes="0;.125;.5625;.625;.75;.8125;.875;1"')
  // On his back foot, the other in the air.
  const lean = solo('rotate', [0, 0, -8, -20, -10, -22, -10, -22, -6, 0, -22, -26, -26, -10, -22, 0, 0].map(a => `${a} -4 0`).join(';'))
  const player =
    member({ seat: 0, blink: 1.3, arms: '', front: instrument + fingers, swing, plays: [bassAt, bandEnd], walks, moves: lean, tap: 'tapBass.click' }) +
    flying(X + 14, 106, moments(...(verse ? [2, 6, 10].map(n => from + n * step) : []), 'tapBass.click')) +
    touchBass()
  const placed = verse ? `<g transform="translate(${X} ${feet})"><g>${size}<g transform="translate(${-X} ${-feet})">${player}</g></g></g>` : player
  const bassist = `<g${walk ? ' transform="translate(-360 0)"' : ''}>${walk ? move('translate', '-360 0;0 0', arrives - walk, walk, STAY) : ''}${path}${placed}</g>`
  return inside ? within(inside, bassist) : bassist
}

// One hand strumming, the other on the neck.
export function strumming() {
  const { bassAt, bandEnd, pulse } = tuned()
  return strum(round('translate', '0 0;0 .4', pulse / 2, [[bassAt, bandEnd]], 'hands', IN_STEPS))
}
export const strum = (motion: string) => `<g>${motion}${box(-1.5, 3.6, 2, 1.5, ORANGE)}</g>` + box(8, 2, 2, 2, ORANGE)

// ---------- the drums, whatever they are ----------

// What opens the drummer's eyes: his part coming, or a tap.
const woken = () => moments(tuned().wake, 'tapDrums.click')

// On his feet, his eyes closed until his part comes. His arms go up and down in
// turn on the beat, each with what it holds, and all the way up as they dance.
export function drumPlayer(left = '', right = '') {
  const { song, drumsAt, drumsEnd, pulse, wake, dance } = tuned()
  const arm = (x: number, held: string, inTurn: (up: number) => string) => {
    const beats = round('translate', inTurn(-0.8), pulse, [[drumsAt, drumsEnd]], 'hands', IN_STEPS)
    const dances = dance ? round('translate', inTurn(-2.4), song.beat, refrains(), 'hands', IN_STEPS) : ''
    return `<g>${beats}${dances}${box(x, 2, 2, 2, ORANGE)}${held}</g>`
  }
  return member({
    seat: 2,
    arms: arm(-2, left, up => `0 ${up};0 .6`) + arm(8, right, up => `0 .6;0 ${up}`),
    blink: wake ? woken() : 2.1,
    isAsleep: wake > 0,
  })
}

// What the drums stand on, in the place's colours.
export function riser() {
  const { fill, edge } = tuned().place.riser
  return box(DRUMMER.x - 72, DRUMMER.feet, 144, FLOOR - DRUMMER.feet, fill) + box(DRUMMER.x - 72, DRUMMER.feet, 144, 2, edge)
}

// The push the drums give on every beat, to the big one's skin and to the
// amplifier's cone.
export function pushed(size: number) {
  const { drumsAt, drumsEnd, pulse } = tuned()
  const { begin, end, isEver } = going([[drumsAt, drumsEnd]], 2 * pulse, 'hands')
  return isEver ? move('scale', `${size};1;1;${size};1;1`, begin, 2 * pulse, ` end="${end}" keyTimes="0;0.15;0.5;0.5;0.65;1"${EVER}`) : ''
}

// ---------- the keys, whatever they are ----------

// Two hands on a keyboard, up and down in turn, with an edge that tells them from
// the player behind. As they dance they run along all the keys, from `out` beyond
// where they rest to the other end, one over the other; on a tap they go wild,
// and notes fly up.
export function twoHands(left: number, right: number, y: number, width: number, out: number) {
  const { song, keysAt, bandEnd, pulse, dance } = tuned()
  const hand = (x: number, values: string, from: number, to: number) => {
    const runs = dance ? round('translate', `${from};${to};${from}`, 2 * song.beat, refrains(), 'hands') : ''
    return moving(runs, `<g>${round('translate', values, pulse / 2, [[keysAt, bandEnd]], 'hands', IN_STEPS)}<rect x="${x}" y="${y}" width="${width}" height="6"/></g>`)
  }
  const far = right - left + out
  return (
    `<g fill="${ORANGE}" stroke="#8f4c36">${move('translate', '0;-14 -9;12 -1;-10 -10;14 -2;0', 'tapKeys.click', 0.4, ' repeatCount="4"')}` +
    `${hand(left, '0 0;0 2', -out, far)}${hand(right, '0 2;0 0', out, -far)}</g>` +
    flying(KEYS.x, 100, 'tapKeys.click')
  )
}
