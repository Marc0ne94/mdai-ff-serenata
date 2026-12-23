import type { Ambience, At, Chaos } from '../draw'
import { box, extra, FONT, GOLD, HEIGHT, n1, ORANGE, random, WIDTH } from '../draw'
import type { Song } from '../song'

// The band's own club, as first drawn: it sets no room, no lights, no sign and
// no instruments, so the stage draws them as they have always been. All it has
// of its own is its chaos, a stage invasion: a mirror ball as big as the singer
// comes down behind the band with a Claude stuck on it, paper streamers unroll
// from the garland, confetti fall, and five Claudes come in along the front in a
// conga, three hops and a kick, until the bouncer has one word to say. Four run
// for it; the last one, who has a lampshade on its head, runs into him.

const LASTS = 10
const PINK = '#ff4f86'
const CYAN = '#3fe0ff'
const VIOLET = '#a78bfa'
const GREEN = '#7dffb0'
const DARK = '#1a0f14'

// What a thing does through all ten seconds, as [second, value]: one timeline
// each, so a second press starts everything over together.
type Track = readonly (readonly [number, string])[]
const timed = (at: At, points: Track) =>
  `values="${points.map(([, value]) => value).join(';')}" keyTimes="${points.map(([t]) => +(t / LASTS).toFixed(4)).join(';')}" dur="${LASTS}s" begin="${at(0)}"`
const move = (at: At, type: string, points: Track, mode = '') => `<animateTransform attributeName="transform" type="${type}" ${timed(at, points)}${mode}/>`
const change = (at: At, attribute: string, points: Track) => `<animate attributeName="${attribute}" ${timed(at, points)}/>`
// A movement of `dur` seconds, over and over for `lasts` seconds from `offset` on.
const loop = (at: At, type: string, values: string, dur: number, offset = 0, lasts = LASTS, mode = '') =>
  `<animateTransform attributeName="transform" type="${type}" values="${values}" dur="${+dur.toFixed(2)}s" begin="${at(offset)}" repeatDur="${+lasts.toFixed(2)}s"${mode}/>`
const STEPS = ' calcMode="discrete"'

// ---------- the mirror ball ----------

const BALL = 46
const TILE = 11.5
const TURN = 4
const MIRRORS = ['#fff', '#ff9ad5', '#9fe8ff']

const DEFS = `<defs>
<clipPath id="clubBall"><circle r="${BALL}"/></clipPath>
<radialGradient id="clubShade" cx="0.34" cy="0.28" r="0.8"><stop stop-color="#fff" stop-opacity="0.75"/><stop offset="0.35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#140a28" stop-opacity="0.85"/></radialGradient>
</defs>`

function mirrorBall(at: At) {
  const r = random(41)
  // Its mirrors, in cells: a face as wide as the ball, drawn twice, slides by as it turns.
  const lit = ['', '', '']
  for (let i = 0; i < 64; i++) {
    const color = Math.floor(r() * 6)
    if (color < 3) lit[color] += `M${i % 8} ${Math.floor(i / 8)}h1v1h-1`
  }
  const face = lit.map((d, i) => `<path d="${d}" fill="${MIRRORS[i]}"/>`).join('')
  const rows = `M-46 -34.5h92${`m-92 ${TILE}h92`.repeat(6)}`
  const columns = `M-138 -46v92${`m${TILE} -92v92`.repeat(16)}`
  return (
    `<g transform="translate(${WIDTH / 2} 0)"><g transform="translate(0 -60)">` +
    move(at, 'translate', [[0, '0 -60'], [0.55, '0 116'], [0.85, '0 94'], [1.15, '0 103'], [1.4, '0 100'], [5.9, '0 100'], [6.15, '0 107'], [6.9, '0 -60'], [10, '0 -60']]) +
    `<path d="M0 -180V-46" stroke="#8d8d9a" stroke-width="2.5"/>` +
    `<g clip-path="url(#clubBall)"><circle r="${BALL}" fill="#8d95c6"/>` +
    `<g>${loop(at, 'translate', '0 0;92 0', TURN, 0, 8)}<g id="clubFace" transform="translate(-${BALL} -${BALL}) scale(${TILE})">${face}</g><use href="#clubFace" x="-92"/><path d="${columns}" stroke="#2b2350"/></g>` +
    `<path d="${rows}" stroke="#2b2350"/><circle r="${BALL}" fill="url(#clubShade)"/></g>` +
    box(-8, -52, 16, 9, '#4a4258') +
    // The Claude stuck on it, one of the dancers, goes round with it: across the front, then behind.
    `<g>${loop(at, 'translate', '-40 0;-28 0;0 0;28 0;40 0;40 0;40 0;40 0;40 0', TURN, 0, 8)}<g>${loop(at, 'scale', '0.1 1;0.7 1;1 1;0.7 1;0 1;0 1;0 1;0 1;0 1', TURN, 0, 8)}` +
    `<use href="#clubDancer" transform="translate(-16 -14) scale(4)" fill="${GOLD}" color="transparent"/></g></g></g></g>`
  )
}

// Its light on the room: rings of square specks, wheeling slowly round the
// ball, wide and flat as the room is; few, or they would look like litter.
function specks(at: At) {
  const rings = [120, 195, 275, 360, 450, 545].map((r, i) => `<circle r="${r}" stroke="${MIRRORS[i % 3]}"/>`).join('')
  return (
    `<g opacity="0">${change(at, 'opacity', [[0, '0'], [0.6, '0'], [1.4, '0.45'], [5.8, '0.45'], [6.7, '0'], [10, '0']])}<g transform="translate(${WIDTH / 2} 92) scale(1 0.42)">` +
    `<g fill="none" stroke-width="20" stroke-dasharray="22 130 22 170">${move(at, 'rotate', [[0, '0'], [10, '80']])}${rings}</g></g></g>`
  )
}

// ---------- the streamers and the confetti ----------

// Paper ribbons that unroll from the garland, sway, and drop at the end. They
// hang where no song of the club has anything to read on its wall.
function streamers(at: At) {
  const ribbon =
    `<g id="clubRibbon">${move(at, 'translate', [[0, '0 0'], [8.3, '0 0'], [9.4, '0 230'], [LASTS, '0 230']])}` +
    `<path d="M0 0q11 9 0 18${'t0 18'.repeat(5)}" fill="none" stroke-width="5" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1.05">` +
    loop(at, 'rotate', '0;5;0;-5;0', 2.4) +
    `${change(at, 'stroke-dashoffset', [[0, '1.05'], [0.15, '1.05'], [0.85, '0'], [LASTS, '0']])}</path></g>`
  const hung: [number, string][] = [[110, CYAN], [350, GOLD], [755, GREEN]]
  return `<defs>${ribbon}</defs>` + hung.map(([x, color]) => `<use href="#clubRibbon" x="${x}" y="8" stroke="${color}"/>`).join('')
}

// Big confetti: a handful as wide as the stage, two pieces of each color,
// thrown twice from each side; a piece turns over as it falls, all those of a
// shape together.
function confetti(at: At) {
  const r = random(47)
  const piece = (shape: number, column: number) => `<use href="#clubBit${shape}" x="${Math.round((column + r()) * 90)}" y="${Math.round(r() * 210)}"/>`
  const handful = [PINK, GOLD, CYAN, VIOLET, GREEN, '#fff'].map((color, i) => `<g fill="${color}">${piece(0, 2 * i)}${piece(1, (2 * i + 7) % 12)}</g>`).join('')
  const bits = ['M-7 -1L4 -6L7 1L-4 6Z', 'M-6 3L-3 -4L6 -3L3 4Z'].map((d, i) => `<path id="clubBit${i}" d="${d}">${loop(at, 'scale', '1 1;1 0.35', 0.5 + 0.2 * i, 0, LASTS, STEPS)}</path>`).join('')
  const thrown = (offset: number, drift: number, side: string) =>
    `<g transform="translate(0 -230)"><animateTransform attributeName="transform" type="translate" values="0 -230;${drift} 235" dur="3.9s" begin="${at(offset)}" repeatCount="2"/><use href="#clubHandful"${side}/></g>`
  return `<defs>${bits}<g id="clubHandful">${handful}</g></defs>${thrown(0.3, -50, '')}${thrown(2.1, 50, ` transform="translate(${WIDTH} 0) scale(-1 1)"`)}`
}

// ---------- the conga and the bouncer ----------

const SIZE = 4.6
const FEET = HEIGHT + 1
// Where the line's head gets to, and how far behind it each one comes, in its cells.
const REACH = 430
const GAP = 10.6
// Where the bouncer stops, in sight even when the camera is close, and when
// they run, his word heard.
const DOOR = 132
const RUN = 7

function conga(song: Song, at: At) {
  // They hop on the band's beat, twice on each in the slow songs. By itself the
  // chaos ends with the drop, on a bar: steps counted back from there are on time.
  const beat = song.pulse ?? song.beat
  const step = beat > 0.6 ? beat / 2 : beat
  const lead = LASTS % step
  const steps = Math.floor((6.2 - lead) / step)
  const kicks = (i: number) => i % 4 === 3
  const hops = steps - Math.floor(steps / 4)
  // The line's place, that of the Claude at its head: three hops on, a kick on
  // the spot; a jump at the bouncer's word, their hats flying off.
  const path: [number, string][] = [[0, '-30 0'], [lead, '-30 0']]
  const lean: [number, string][] = [[0, '0 4 8']]
  let x = -30
  for (let i = 0; i < steps; i++) {
    if (!kicks(i)) x += (REACH + 30) / hops
    path.push([lead + (i + 1) * step, `${n1(x)} 0`])
    lean.push([lead + i * step, kicks(i) ? '-17 4 8' : i % 2 ? '-5 4 8' : '5 4 8'])
  }
  path.push([6.4, `${REACH} 0`], [6.55, `${REACH} -22`], [6.75, `${REACH} 0`], [LASTS, `${REACH} 0`])
  lean.push([lead + steps * step, '0 4 8'], [RUN, '12 4 8'], [LASTS, '12 4 8'])
  const onKick = (values: string) => loop(at, 'translate', `0 0;0 0;0 0;${values}`, 4 * step, lead, steps * step, STEPS)
  const running = (values: string) => loop(at, 'translate', values, 0.2, RUN, 2.8, STEPS)
  // One dancer, in its cells, with a dark edge that parts it from those behind:
  // a hand on the one ahead, the other thrown up at the kick, a leg out with it.
  // Whoever uses it gives it its party hat (its fill), a maraca (its stroke) or
  // a lampshade on its head (its color).
  const dancer =
    `<defs><g id="clubDancer" shape-rendering="crispEdges"><g>${loop(at, 'translate', '0 0;0 -1.6;0 0', step, lead, steps * step)}<g>${move(at, 'rotate', lean, STEPS)}<g stroke="none">` +
    `<path d="M-0.5 -0.5h9v7h-9z" fill="${DARK}"/><path d="M0 0h8v2.4h2.6v1.4H8V6H0z" fill="${ORANGE}"/>` +
    `<path d="M-1.6 2H0v1.6h-1.6z" fill="${ORANGE}">${onKick('0 -2')}</path>` +
    `<path d="M0 6h1v2H0zM5 6h1v2H5z" fill="${ORANGE}">${running('0 0;0 -1')}</path>` +
    `<g fill="${ORANGE}">${running('0 -1;0 0')}<path d="M2 6h1v2H2z"/><path d="M7 6h1v2H7z">${onKick('1.6 -1.4')}</path></g>` +
    `<path d="M1 1h1v1H1zM6 1h1v1H6zM3 3h2v1.3H3z" fill="#000"/>` +
    `<g>${move(at, 'translate', [[0, '0 0'], [6.5, '0 0'], [6.8, '0 -12'], [7.2, '0 15'], [LASTS, '0 15']])}<g>${move(at, 'rotate', [[0, '0 4 -2'], [6.5, '0 4 -2'], [7.2, '-360 4 -2'], [LASTS, '-360 4 -2']])}` +
    `<path d="M1.8 0h4.4L4 -4Z"/><path d="M1.8 -0.7h4.4V0H1.8zM3.2 -4.8h1.6v1.6H3.2z" fill="#fff"/></g></g><path d="M1.6 -5h4.8L9 2.2H-1Z" fill="currentColor"/></g>` +
    `<g stroke-linecap="round">${loop(at, 'rotate', '-16 10 3;16 10 3', step, 0, LASTS, STEPS)}<path d="M10.5 0V3" stroke-width="0.8"/><path d="M10.5 -1.2v1" stroke-width="3.2"/></g></g></g></g></defs>`
  const four = [PINK, GOLD, CYAN, VIOLET].map((hat, k) => `<use href="#clubDancer" x="${n1(-k * GAP)}" fill="${hat}"${k ? '' : ` stroke="${GOLD}"`}/>`).join('')
  // The last one sees nothing under its lampshade: it turns the wrong way and
  // runs on the spot against the bouncer's hand, then in the air as he carries it out.
  const last =
    `<g transform="translate(${n1(4 - 4 * GAP)} 0)"><g>${move(at, 'translate', [[0, '0 0'], [RUN, '0 0'], [7.2, '-6.5 0'], [8.3, '-6.5 0'], [8.5, '-6.5 -2.6'], [9.7, '-63 -2.6'], [LASTS, '-63 -2.6']])}` +
    `<g>${move(at, 'scale', [[0, '1 1'], [RUN, '-1 1'], [LASTS, '-1 1']], STEPS)}<use href="#clubDancer" x="-4" fill="${GREEN}" color="#ffe3a1"/></g></g></g>`
  return (
    `${dancer}<g transform="translate(-30 0)" color="transparent">${move(at, 'translate', path)}<g transform="translate(${n1(-4 * SIZE)} ${n1(FEET - 8 * SIZE)}) scale(${SIZE})">` +
    `<g>${move(at, 'translate', [[0, '0 0'], [RUN, '0 0'], [9.4, '230 0'], [LASTS, '230 0']])}${four}</g>${last}</g></g>`
  )
}

// The bouncer: a suit, dark glasses, a wire in his ear. He comes in, says one
// word, which the whole house hears, holds off the one that runs into him, at
// arm's length, and leaves with it under his hand.
function bouncer(at: At) {
  const suit = '#46538a'
  const front =
    `<path d="M0 3.5h8V6H0z" fill="${suit}"/><path d="M2.4 3.5h3.2L4 6ZM-0.5 1H0v2.6h-0.5z" fill="#fff"/>${box(3.6, 3.6, 0.8, 1.9, '#d81b4f')}` +
    `<path d="M0.2 0.6h7.6v1.7H4.5V1.2h-1v1.1H0.2z" fill="#0b0a12"/><path d="M0.6 0.9h1v0.5h-1zM4.9 0.9h1v0.5h-1z" fill="#9ffcff"/>` +
    `<rect x="3" y="2.6" width="2" height="0.4" fill="${DARK}"><set attributeName="height" to="1" begin="${at(6.3)}" dur="1s"/></rect>`
  const arms =
    `<path d="M-2 3.5h2v1.6h-2z" fill="${suit}"/><path d="M-2 5.1h1.6v1h-1.6z" fill="${ORANGE}"/>` +
    `<g>${move(at, 'translate', [[0, '0 0'], [8.3, '0 0'], [8.5, '0 -1.9'], [LASTS, '0 -1.9']])}<path d="M8 2.6h2.6v1.6H8z" fill="${suit}"/><path d="M10.6 2.6h1.5v1.6h-1.5z" fill="${ORANGE}"/></g>`
  const word =
    `<g transform="translate(6 -54)"><g transform="scale(0)">${move(at, 'scale', [[0, '0'], [6.25, '0'], [6.4, '1.25'], [6.5, '1'], [7.4, '1'], [7.55, '0'], [LASTS, '0']])}` +
    `<g>${loop(at, 'rotate', '0;-4;0;4;0', 0.16, 6.4, 0.64)}<path d="M-2 0L2 -20h22Z" fill="#fff"/><rect x="-48" y="-72" width="150" height="54" rx="10" fill="#fff"/>` +
    `<text x="27" y="-31" text-anchor="middle" textLength="130" lengthAdjust="spacingAndGlyphs" font-family="${FONT}" font-weight="800" font-size="40" fill="#d81b4f">FUORI!</text></g></g></g>`
  const places: [number, number][] = [[0, -90], [5.2, -90], [6, DOOR], [8.5, DOOR], [9.7, DOOR - 260], [LASTS, DOOR - 260]]
  const walk = { step: 0.11, begin: `${at(5.2)};${at(8.5)}`, end: `${at(6)};${at(9.7)}` }
  return `<g transform="translate(-90 ${FEET})">${move(at, 'translate', places.map(([t, x]) => [t, `${x} ${FEET}`]))}${extra({ x: 0, feet: 0, u: 6.4, walk, front, arms })}${word}</g>`
}

function chaos(song: Song, at: At): Chaos {
  const shown = (content: string) => `<g visibility="hidden"><set attributeName="visibility" to="visible" begin="${at(0)}" dur="${LASTS}s"/>${content}</g>`
  return {
    sign: 'CHE CASINO!',
    back: shown(specks(at) + streamers(at) + mirrorBall(at)),
    front: shown(confetti(at) + conga(song, at) + bouncer(at)),
  }
}

export const CLUB: Ambience = { defs: DEFS, chaos }
