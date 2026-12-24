import type { Cast, Stage } from '../../engine/contract'
import { CENTERED, GREEN, MOUTH, ORANGE, POSTER } from '../../kit/colors'
import type { Pixels } from '../../kit/pixels'
import { becomes, blocks, box, change, comes, copy, cut, disc, downward, drawn, during, eased, EVER, everUntil, fade, glow, inPixels, JOINED, line, moments, move, outward, oval, put, ringed, short, STAY, through, until, vanishes, within, written } from '../../kit/svg'
import type { Point } from '../../kit/time'
import { FLOOR, FOOT, footShadow, framed, fromPiece, GLASS, PANE, SPOT, WALL_END } from '../../kit/where'

// Centottanta's drawings: the battery in the window; on one side of the singer a stack
// of speakers, with the work that lands on it and is blown off; the heartbeat that runs
// along the wall into the battery; and on the other side a colleague bent over his
// laptop, who has the same weight on his back.

export type Mark =
  | (typeof NOTCHES)[number] | (typeof WORK)[number]['lands'] | (typeof POMS)[number] | (typeof RISES)[number]
  | 'overflows' | 'charges' | 'nodsOff' | 'looksUp' | 'nodsAlong'
type Now = Cast<Mark>

const AIR = '#d9ccff'
const GLOW = '#9fe0ff'

// The work, in slabs: each is SLAB high, darker along its foot, with its name on it, and
// stands with the middle of its foot at 0 0.
const SLAB = 25
const label = (text: string, x: number, y: number, size: number) => written(text, x, y, size, '#241019', `${POSTER}${CENTERED} letter-spacing="0.6"`)
const TICKET =
  cut('M-46 -25H46V-17.5a5 5 0 0 0 0 10V0H-46V-7.5a5 5 0 0 0 0 -10z', '#ffd23f') + box(-46, -5, 92, 5, '#b97f1d') +
  drawn('M31 -23V-6', '#b97f1d', 1.8, ' stroke-dasharray="3.4 2.6"') + label('TICKET', -7, -7.2, 21)
const MAIL =
  box(-47, -25, 94, 25, '#e6f3ff') + box(-47, -5, 94, 5, '#8fa9c4') + drawn('M-46 -24L0 -9L46 -24', '#a9c4de', 2.2) +
  label('MAIL', -5, -7.2, 21) + disc(34, -14.5, 6.6, '#ff3b5c')
const MEETINGS =
  box(-49, -25, 98, 25, '#ff8ac4') + box(-49, -25, 98, 5, '#c22a6d') + box(-49, -4, 98, 4, '#a83a70') +
  line('M-28 -28.5V-21.5M28 -28.5V-21.5', '#f3e6f0', 3.8) + label('RIUNIONI', 0, -5.4, 17)

const DEFS = `<defs>
<g id="centottantaTicket">${TICKET}</g>
<g id="centottantaMail">${MAIL}</g>
<g id="centottantaMeetings">${MEETINGS}</g>
${outward('centottantaAir', [[0.6, AIR, 0], [0.9, AIR, 0.75], [1, AIR, 0]])}
${downward('centottantaCharge', [[0, '#6dffa8'], [1, '#1fcf6c']])}
${glow('centottantaGlow', GLOW, 0.5)}
${glow('centottantaFace', GLOW, 0.85, ringed(-1, 1.8, 5.6))}
</defs>`

// ---------- in the singer's hand ----------

export const STICK: Pixels = {
  pixels: [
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
  ],
  colors: { G: GREEN, L: '#d9ffe9', K: '#2b2738' },
}

// ---------- the battery in the window ----------

// Lying down, five cells in its case, one for each of the first five lines; all of one
// colour, that of how full it is.
export const NOTCHES = ['notch1', 'notch2', 'notch3', 'notch4', 'notch5'] as const
export const LEVELS = ['#ff4b4b', '#ff8f3a', '#ffd23f', '#b6f53b', GREEN] as const
const cased = (color: string) => drawn('M617 28h68v32h-68z', color, 3) + box(688, 37, 4.5, 14, color)
const percent = (full: number, fill: string) => written(`${full}%`, PANE.x, 87, 23, fill, POSTER + CENTERED)
// Twice full: the charge comes up over it, fills the window, and goes by slowly in waves.
// By the time it is covered it shows again, dark.
export const coveredAt = ({ marks }: Now) => marks.overflows + 0.6
const DEEP = '#07301a'

function battery(now: Now) {
  const { marks, tempo } = now
  const notches = NOTCHES.map(notch => marks[notch])
  const colors = notches.map((at, i) => becomes('fill', LEVELS[i]!, at)).join('')
  const cell = (at: number, i: number) =>
    put(621.5 + i * 12, 32.5, `<g transform="scale(0 1)">${move('scale', '0 1;1 1', at, 0.35, STAY)}<path d="M0 0h10.4v23H0z"/></g>`)
  const covered = coveredAt(now)
  const numbers = [0, ...notches].map((at, i, all) => during(percent(20 * i, LEVELS[Math.max(0, i - 1)]!), at, all[i + 1] ?? covered)).join('')
  const rises = move('translate', '0 78;0 0', marks.overflows, 1.1, STAY + eased('.3 0 .3 1'))
  const goesBy = move('translate', '0 0;-44 0', marks.overflows, 2 * tempo.bar, EVER)
  const waves = cut('M610 25Q621 19 632 25T654 25T676 25T698 25T720 25T742 25V98H610z', 'url(#centottantaCharge)')
  return (
    cut(GLASS, '#07060d') + cased('#cfd3e6') + `<g>${colors}${notches.map(cell).join('')}</g>` + numbers +
    during(`<g transform="translate(0 78)">${rises}<g>${goesBy}${waves}</g></g>`, marks.overflows) +
    comes(cased(DEEP) + percent(200, DEEP), covered, 0.3)
  )
}

const FRAME = framed('#3a3450')

// ---------- the weight ----------

// The three pieces of work, from the bottom up, each a little more to the left, and
// askew: when it lands, and which «pom» blows it off, the last one first; how high it
// flies then, and how far it turns.
export const WORK = [
  { id: 'centottantaTicket', x: 1, tilt: 1, lands: 'ticketLands', goes: 'pom9', up: 62, turn: -400 },
  { id: 'centottantaMail', x: -5, tilt: -1, lands: 'mailLands', goes: 'pom8', up: 48, turn: -440 },
  { id: 'centottantaMeetings', x: -13, tilt: -2.2, lands: 'meetingsLand', goes: 'pom7', up: 27, turn: -420 },
] as const

// How far the stack is pressed down, WEIGHT for each piece that is on it: it gives as
// something lands and comes back a little less each time; and comes back up as it goes.
export const WEIGHT = 6
export const pressed = ({ marks }: Now): readonly Point[] => [
  ...WORK.flatMap(({ lands }, i) => [[marks[lands], i], [marks[lands] + 0.06, i + 2.2], [marks[lands] + 0.2, i + 0.7], [marks[lands] + 0.34, i + 1]] as const),
  ...[...WORK].reverse().flatMap(({ goes }, i) => [[marks[goes], 3 - i], [marks[goes] + 0.06, 3.8 - i], [marks[goes] + 0.22, 1 - i], [marks[goes] + 0.42, 2 - i]] as const),
].map(([at, weights]) => [at, weights * WEIGHT] as const)

// ---------- the speakers ----------

// Each time «pom» is sung; and one more, after the song, that nobody sings.
export const POMS = ['pom1', 'pom2', 'pom3', 'pom4', 'pom5', 'pom6', 'pom7', 'pom8', 'pom9', 'pom10', 'pom11', 'pom12', 'pom13', 'pom14', 'pom15', 'lastKick'] as const

// How high the stack is, and the middle of its large cone: in its own drawing; and on the
// stage, for the work that lands on it and the air that it moves.
const [HIGH, CONE] = [282, 88] as const
const levelOf = (up: number) => Math.round(fromPiece(FOOT.x, FOOT.y - up).y)
const STACK = { x: SPOT.x, top: levelOf(HIGH), cone: levelOf(CONE) } as const

const RIM = '#4b4468'
// A rim, and the cone in it, which may swell: its paper, and the cap in the middle.
function speaker(x: number, y: number, r: number, swells = '') {
  const cone = disc(0, 0, r * 0.88, '#2a2540') + disc(0, 0, r * 0.6, '#1a1629') + disc(0, 0, r * 0.3, '#5a527e')
  return put(x, y, disc(0, 0, r + 7, RIM) + disc(0, 0, r, '#0b0912') + `<g>${swells}${cone}</g>`)
}

// It stands still but for the big cone, which swells at each «pom», and the light on its
// rim; and it gives under the work, and bulges a little.
function stack(now: Now) {
  const poms = moments(...POMS.map(pom => now.marks[pom]))
  const swells = move('scale', '1;1.3;.94;1', poms, 0.45, ' keyTimes="0;.2;.6;1"')
  const light = disc(0, -CONE, 70, 'none', ` stroke="${AIR}" stroke-width="6" opacity="0.4"`, fade('.4;1;.4', poms, 0.6, ' keyTimes="0;.15;1"'))
  const gives = through('scale', pressed(now).map(([at, by]) => [at, `${short(1 + by / 260, 3)} ${short(1 - by / (SPOT.y - STACK.top), 3)}`] as const))
  const edge = ` stroke="${RIM}" stroke-width="5"`
  const boxes = box(-104, -176, 208, 176, '#1c182b', edge) + box(-90, -HIGH, 180, 104, '#1c182b', edge)
  return (
    footShadow(125, 7, 0.4) +
    put(FOOT.x, FOOT.y, `<g>${gives}${boxes}${speaker(-42, -230, 28)}${speaker(42, -230, 28)}${speaker(0, -CONE, 66, swells)}${light}</g>`)
  )
}

// The air a «pom» moves: a ring that goes out behind the band, and thins as it widens.
// Most of them have nothing to carry; those that throw something off go twice as far;
// and the last one goes as far as the colleague.
const [NEAR, FAR, FARTHEST] = [100, 190, 290] as const
export const reachOf = (pom: (typeof POMS)[number]) => (pom === 'lastKick' ? FARTHEST : WORK.some(({ goes }) => goes === pom) ? FAR : NEAR)
export const BREATH = 0.8
function air({ marks }: Now, reach: number) {
  const poms = moments(...POMS.filter(pom => reachOf(pom) === reach).map(pom => marks[pom]))
  const goesOut = move('scale', '.2;1', poms, BREATH, eased('.1 .6 .5 1')) + fade('1;0', poms, BREATH, '')
  return put(STACK.x, STACK.cone, disc(0, 0, reach, 'url(#centottantaAir)', ' opacity="0"', goesOut))
}

// ---------- the work ----------

// What stands on the stack goes down and up with it; and a slab in its place there, with
// so many others `under` it.
function onStack(now: Now, art: string) {
  const sinks = through('translate', pressed(now).map(([at, by]) => [at, `0 ${short(by)}`] as const))
  return put(STACK.x, STACK.top, `<g>${sinks}${art}</g>`)
}
const slab = ({ id, x, tilt }: (typeof WORK)[number], under: number) => copy(id, 0, 0, ` transform="translate(${x} ${-under * SLAB}) rotate(${tilt})"`)

// They come down from above, each as long in falling as the first.
export const fallOf = ({ at, marks }: Now) => marks.ticketLands - at.from
function falling(now: Now) {
  const took = fallOf(now)
  const falls = (lands: number) => move('translate', '0 -180;0 0', lands - took, took, STAY + eased('.5 0 1 1'))
  return onStack(now, WORK.map((work, i) => `<g transform="translate(0 -180)">${falls(now.marks[work.lands])}${slab(work, i)}</g>`).join(''))
}

// Where a slab is when it has gone `p` of its way: over the bassist, `up` higher at the
// peak, and out on the left.
export const FLIGHT = 0.8
const PEAK = 0.42
const WAY = [0, 0.12, 0.25, PEAK, 0.55, 0.7, 0.85, 1]
export const flown = (p: number, up: number) => ({ x: -540 * p, y: up * (((p - PEAK) / PEAK) ** 2 - 1) })
function flying(now: Now) {
  const flies = (from: number, up: number) =>
    through('translate', WAY.map(p => {
      const { x, y } = flown(p, up)
      return [from + p * FLIGHT, `${short(x, 0)} ${short(y, 0)}`] as const
    }))
  return onStack(now, WORK.map((work, i) => {
    const from = now.marks[work.goes]
    const middle = `0 ${-(i + 0.5) * SLAB}`
    const turns = move('rotate', `0 ${middle};${work.turn} ${middle}`, from, FLIGHT, STAY)
    return `<g>${flies(from, work.up)}<g>${turns}${slab(work, i)}</g></g>`
  }).join(''))
}

// ---------- the heartbeat ----------

// It runs along the wall as far as the frame of the window, a beat every GAP; at each
// step its line is higher and its peak too, until that is at the ceiling.
const GAP = 540
const RISES = ['rise1', 'rise2', 'rise3', 'rise4', 'rise5'] as const
export const risen = ({ at, marks }: Now) => [[at.from, 0], ...RISES.flatMap((rise, i) => [[marks[rise], i], [marks[rise] + 0.3, i + 1]] as const)] as const
export const beatAt = (step: number) => ({ base: 100 - 8 * step, peak: 24 + 4 * step })

function heartbeat(now: Now) {
  const { at, marks, tempo } = now
  const shape = (step: number) => {
    const { base, peak } = beatAt(step)
    const beat = [[0, 0], [150, 0], [158, 5], [166, 0], [176, 0], [181, -5], [190, peak], [200, -peak * 0.45], [206, 0], [218, 0], [227, 8], [236, 0]] as const
    return [-GAP, 0, GAP, 2 * GAP].flatMap(x => beat.map(([dx, up]) => `${x + dx} ${short(base - up, 1)}`)).join(' ')
  }
  const climbs = change('points', risen(now).map(([t, step]) => [t, shape(step)]))
  const runs = move('translate', `0 0;${GAP} 0`, at.from, tempo.bar, EVER)
  // The line, over the same one wide and faint, which is its glow.
  const pulse =
    copy('centottantaPulse', 0, 0, ' stroke-width="7" opacity="0.22"') +
    `<polyline id="centottantaPulse" points="${shape(0)}" fill="none">${climbs}</polyline>`
  // It is drawn from the left, and runs out from there too.
  const wipe = change('width', [[at.from, 0], [at.settled, WALL_END]]) + change('x', [[marks.charges, 0], [at.to, WALL_END]]) + change('width', [[marks.charges, WALL_END], [at.to, 0]])
  return (
    `<clipPath id="centottantaWall"><rect height="${FLOOR}" width="0">${wipe}</rect></clipPath>` +
    within('centottantaWall', `<g stroke="#ff5c7a" stroke-width="2"${JOINED}>${runs}${pulse}</g>`)
  )
}

// ---------- the colleague ----------

// He sits on a flight case in the middle of the rave, turned to the singer, his laptop
// on his knees: the top left of his body is at SEAT, in cells of `u`. He bends from his
// HIP, and taps on his HEEL; and he is DIM, in the light of his screen only, until he
// shuts it.
const SEAT = { x: 676, y: 156, u: 7.6 } as const
const [HIP, HEEL] = ['4 5.4', '-2.4 8.8'] as const
const DIM = '#b0664d'
const CASE = box(-0.4, 5.8, 9.4, 3.1, '#262233') + blocks('#5d5678', [-0.4, 5.8, 9.4, 0.4], [-0.4, 5.8, 0.4, 3.1], [8.6, 5.8, 0.4, 3.1])

// How far he is bent over his laptop, in degrees: as one who works; asleep, until the
// first «pom» wakes him; then lower with each thing that lands on the speakers, until
// the last of them goes and he sits up straight, for good.
const [WORKING, ASLEEP] = [7, 17] as const
const FULL = WORK.length * WEIGHT
export const bent = (now: Now): readonly (readonly Point[])[] => {
  const { heart, marks: { nodsOff, pom1 } } = now
  return [
    [[nodsOff, WORKING], [nodsOff + 1.2, ASLEEP], [pom1, ASLEEP], [pom1 + 0.12, -3], [pom1 + 1.2, 0], [pom1 + 2.4, WORKING]],
    pressed(now).map(([at, by]) => [at, by + WORKING * (at < heart.from ? 1 : by / FULL)] as const),
  ]
}
// Something of his keeps time, from a moment on until the song is over: up, and down
// again, every other beat.
const keeps = (by: number, joint: string, from: number, { farewell, tempo }: Now) =>
  move('rotate', `0 ${joint};${by} ${joint};0 ${joint};0 ${joint}`, from, 2 * tempo.beat, ` keyTimes="0;.15;.3;1"${everUntil(farewell)}`)

// When he smiles, shutting the laptop once the song is over; and when the air of the
// last kick gets to him, and his arms go up.
export const shutAt = ({ farewell }: Now) => farewell + 0.3
export const armsUpAt = ({ marks }: Now) => marks.lastKick + 0.15

// His eyes are on the screen, half shut or more, until he looks up; at the end, on you.
function eyes({ marks: { nodsOff, pom1, looksUp }, farewell, tempo }: Now) {
  const [SHUT, HALF, OPEN] = [0.78, 0.45, 0]
  // A blink every three bars, but not on the heart: slow, as of one who falls asleep, and
  // once he is awake as anybody's.
  const blinks = (nth: readonly number[], lid: number, slow: number) =>
    nth.map(i => pom1 + 3 * i * tempo.bar).flatMap(at => [[at, lid], [at + slow, SHUT], [at + 2 * slow, SHUT], [at + 3 * slow, lid]] as const)
  const lids = [
    [0, HALF], [nodsOff, HALF], [nodsOff + 0.9, SHUT], [pom1, SHUT], [pom1 + 0.1, OPEN], [pom1 + 0.9, OPEN], [pom1 + 1.5, HALF],
    ...blinks([1, 2, 3], HALF, 0.5), [looksUp, HALF], [looksUp + 0.4, OPEN], ...blinks([5, 6, 7, 8], OPEN, 0.07),
  ] as const
  const looks = through('translate', [[looksUp, '-.6 .5'], [looksUp + 0.4, '-.6 -.5'], [farewell, '-.6 -.5'], [farewell + 0.4, '0 0']])
  const blinking = through('scale', lids.map(([at, down]) => [at, `1 ${down}`] as const))
  return (
    `<g transform="translate(-.6 .5)">${looks}${blocks(MOUTH, [1, 1.5, 1, 1.2], [6, 1.5, 1, 1.2])}` +
    `${put(0, 1.4, `<g>${blinking}${blocks('#87492f', [0.7, 0, 1.6, 1.3], [5.7, 0, 1.6, 1.3])}</g>`)}</g>`
  )
}

// His laptop: the lid turns on the edge of the keyboard, its screen seen from the side;
// and its light, on whatever is `lit`, goes out as it comes down.
const STEEL = '#7e87a8'
const lit = (art: string, { farewell }: Now) => vanishes(art, farewell, 0.4)
function laptop(now: Now) {
  const shuts = move('rotate', '-17;90', now.farewell, 0.5, STAY + eased('.5 0 .8 .6'))
  const lid = blocks(STEEL, [-0.45, -4.3, 0.7, 4.6]) + lit(cut('M.25 -4.05L.95 -3.7V-.5L.25 -.2z', '#e2f5ff'), now)
  return put(-4.4, 4.6, `${box(0, -0.3, 4.9, 0.6, STEEL)}<g transform="rotate(-17)">${shuts}${lid}</g>`)
}

// First a foot keeps time, in the last two refrains, then his head too. His body, his
// legs and his arms have no colour of their own: they take his, that comes back once he
// has shut the laptop.
function colleague(now: Now) {
  const { marks, farewell } = now
  const bends = bent(now).map(points => through('rotate', points.map(([at, by]) => [at, `${short(-by, 1)} ${HIP}`] as const))).join('')
  const face = lit(box(0, 0, 8, 5.6, 'url(#centottantaFace)'), now) + eyes(now)
  const smile = during(cut('M2.6 3.4h.7v.6h1.4v-.6h.7v.6h-.6v.6h-1.6v-.6h-.6z', MOUTH), shutAt(now), armsUpAt(now))
  const arm = (d: string) => until(`<path d="${d}"/>`, armsUpAt(now))
  const body =
    `<g transform="rotate(${-WORKING} ${HIP})">${bends}${keeps(-6, HIP, marks.nodsAlong, now)}` +
    `<path d="M0 0h8v5.6h-8z"/>${face}${smile}${arm('M8 2.8h1.2v2.4h-1.2z')}</g>`
  const leg = (x: number, taps = '') => `<path d="M${x} 4.9H1V6.4H${x}zM${x} 4.9h1.4v3h-1.4z"/><g>${taps}${box(x - 0.8, 7.8, 2, 1, '#e6e9f5')}</g>`
  return (
    lit(oval(SEAT.x - 10, SEAT.y + 28, 70, 46, 'url(#centottantaGlow)'), now) +
    `<g transform="translate(${SEAT.x} ${SEAT.y}) scale(${SEAT.u})" fill="${DIM}">${change('fill', [[farewell + 0.2, DIM], [farewell + 0.7, ORANGE]])}` +
    `<g shape-rendering="crispEdges">${CASE}${leg(-1.1)}<path d="M0 4.4h8v1.6h-8z"/>${body}${leg(-3.6, keeps(18, HEEL, marks.overflows, now))}</g>` +
    `${laptop(now)}<g shape-rendering="crispEdges">${arm('M-2.2 3.2h2.8v1.2h-2.8z')}</g></g>`
  )
}

// Both his arms, and his mouth wide open.
function armsUp(now: Now) {
  const goUp = move('translate', '0 3;0 0', armsUpAt(now), 0.25, STAY + eased('.2 .8 .3 1'))
  const arms = cut('M-3 -2.8h1.7v4.6h1.3v1.7h-3zM11 -2.8h-1.7v4.6h-1.3v1.7h3z', ORANGE)
  const mouth = cut('M2.6 3.1h2.8v.8h-.5v.8h-1.8v-.8h-.5z', MOUTH)
  return during(inPixels(SEAT.x, SEAT.y, SEAT.u, `<g>${goUp}${arms}</g>${mouth}`), armsUpAt(now))
}

export const STAGE: Stage<'work' | 'heartbeat', Mark> = {
  defs: DEFS,
  window: battery,
  frame: FRAME,
  piece: stack,
  setting: now => ({ back: air(now, NEAR), front: colleague(now) }),
  heart: now => ({ back: air(now, FAR) + flying(now) }),
  events: {
    work: now => ({ back: falling(now) }),
    heartbeat: now => ({ back: heartbeat(now) }),
  },
  farewell: now => ({ back: air(now, FARTHEST), front: armsUp(now) }),
}
