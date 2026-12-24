import type { Band } from '../../engine/contract'
import type { Hand } from '../../engine/players'
import { bassPlayer, drumPlayer, member, puffing, pushed, riser, strum, thrown, WILD } from '../../engine/players'
import { apartFrom, round, tuned } from '../../engine/tuned'
import { BRONZE, DARK_WOOD, ORANGE, STRING, WOOD } from '../../kit/colors'
import { box, IN_STEPS, move, n1, put, shadow } from '../../kit/svg'
import { partsOf } from '../../kit/time'
import { CORNER, DRUMMER } from '../../kit/where'
import { PLAYERS } from './terminal'

// The ancient band: kithara, frame drum, double pipe, and an amphora in the corner.

// The kithara, the lyre with a box: held on the left, and plucked as it is heard
// (see tools/synth/orchestras/antica.mjs), from the first bar for one who is there:
// an eighth at a time, and in a break a note every two beats.
function plucking() {
  const { song, walk, keysAt, bassAt, bandEnd, pulse } = tuned()
  const breaks = partsOf(song, 'break').map(({ start, end }) => [start, end] as const)
  const eighths = apartFrom(breaks, walk ? bassAt : keysAt, bandEnd)
  const plucks = (period: number, stretches: readonly (readonly [number, number])[]) => round('translate', '0 0;0 .4', period, stretches, 'hands', IN_STEPS)
  return strum(plucks(pulse / 2, eighths) + plucks(2 * pulse, breaks.filter(([start]) => start >= (walk ? bassAt : 0))))
}

function kitharist() {
  const strings = [-3.6, -2.6, -1.6, -0.6].map(x => box(x, -0.3, 0.12, 4.5, STRING)).join('')
  const kithara =
    box(-4.8, -0.5, 0.5, 4.6, BRONZE) + box(0.3, -0.5, 0.5, 4.6, BRONZE) + box(-5.1, -0.9, 6.2, 0.5, BRONZE) +
    strings + box(-4.8, 4, 5.6, 2.6, WOOD) + box(-4.3, 4.4, 4.6, 1.6, DARK_WOOD)
  return bassPlayer(kithara, plucking(), '-1 3')
}

// The tympanon, the frame drum, beaten by hand on a stone platform, with two
// small jingling drums where the pop band has its cymbals.
export function tympanist() {
  const x = DRUMMER.x
  // They go up in the air where the sticks do, turning, and fall back on their
  // stands; the left one leans in as it goes, clear of the sign, and
  // passes behind his head.
  const jingles = (hand: Hand, cx: number, cy: number, r: number, lean: number) => {
    const bells = [0, 1, 2, 3].map(i => `<circle cx="${n1(Math.cos(i * 1.57 + 0.78) * r)}" cy="${n1(Math.sin(i * 1.57 + 0.78) * r)}" r="1.8" fill="${BRONZE}"/>`).join('')
    return (
      `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${DRUMMER.feet}" stroke="#6b5a70" stroke-width="1.5"/>` +
      put(cx, cy, `<g>${thrown(hand, `0;${lean} -62;0`, '0;720', `<circle r="${r}" fill="#efe0c0" stroke="${WOOD}" stroke-width="2"/>${bells}`)}</g>`)
    )
  }
  // The rosette painted on its skin: each petal goes out on one side and comes back on the other.
  const petal = (turn: number) => {
    const [x, y] = [Math.sin(turn), -Math.cos(turn)]
    const [out, back] = [-2.6, 2.6].map(side => `${n1(4 * x - side * y)} ${n1(4 * y + side * x)}`)
    return `M0 0Q${out} ${n1(8 * x)} ${n1(8 * y)}Q${back} 0 0`
  }
  const petals = [0, 1, 2, 3, 4, 5].map(i => petal(i * 1.047)).join('')
  const drum =
    `<g transform="translate(${x} 116)"><g>${pushed(1.1)}` +
    `<circle r="16" fill="#efe0c0" stroke="${WOOD}" stroke-width="3.5"/><circle r="10" fill="none" stroke="#c98a5a" stroke-width="1"/>` +
    `<path d="${petals}" fill="#c98a5a"/><circle r="2" fill="#efe0c0"/></g></g>`

  return (
    riser() +
    jingles('left', x - 42, 92, 8, 40) +
    jingles('right', x + 44, 86, 9, 0) +
    drumPlayer() + drum
  )
}

// The aulos, the double pipe: one reed in the mouth, two pipes spreading down,
// fingers moving on each.
function auletes() {
  const { keysAt, bandEnd, pulse } = tuned()
  const pipes =
    `<line x1="3.6" y1="3.8" x2="-1.4" y2="9.2" stroke="${BRONZE}" stroke-width="0.5"/>` +
    `<line x1="4.4" y1="3.8" x2="9.4" y2="9.2" stroke="${BRONZE}" stroke-width="0.5"/>` +
    box(3.4, 3.2, 1.2, 0.8, DARK_WOOD)
  const hand = (hx: number, hy: number, values: string) => `<g>${round('translate', values, pulse / 2, [[keysAt, bandEnd]], 'hands', IN_STEPS)}${box(hx, hy, 1.6, 1.2, ORANGE)}</g>`
  const wild = move('rotate', '0 4 3;-14 4 3;14 4 3;0 4 3', 'tapKeys.click', 0.4, ' repeatCount="4"')
  return member({ seat: 3, blink: 3.2, arms: '', front: `<g>${wild}${pipes}${hand(0.6, 6, '0 0;0.3 0')}${hand(5.8, 6, '0.3 0;0 0')}</g>`, swing: '4 3', moves: WILD })
}

// An amphora where the pop band has its amplifier, painted with a band and a meander.
export function amphora() {
  const x = CORNER.x + CORNER.wide / 2
  return puffing(
    `${shadow(x, 214, 18, 3, 0.3)}` +
    `<path d="M ${x - 6} 172 L ${x + 6} 172 L ${x + 5} 178 Q ${x + 18} 186 ${x + 15} 200 Q ${x + 12} 210 ${x + 4} 214 ` +
    `L ${x - 4} 214 Q ${x - 12} 210 ${x - 15} 200 Q ${x - 18} 186 ${x - 5} 178 Z" fill="#b5653a"/>` +
    `<path d="M ${x - 6} 176 Q ${x - 16} 174 ${x - 13} 186" stroke="#8a4a2a" stroke-width="2.4" fill="none"/>` +
    `<path d="M ${x + 6} 176 Q ${x + 16} 174 ${x + 13} 186" stroke="#8a4a2a" stroke-width="2.4" fill="none"/>` +
    `<rect x="${x - 15}" y="190" width="30" height="8" fill="#1a1410"/>` +
    `<path d="M ${x - 13} 196 h 3 v -4 h 3 v 4 h 3 v -4 h 3 v 4 h 3 v -4 h 3 v 4 h 3 v -4 h 3" stroke="#d98a5a" stroke-width="0.8" fill="none"/>` +
    `<rect x="${x - 7}" y="170" width="14" height="3" fill="#8a4a2a"/>`,
    '#c2477a',
  )
}

export const ANTICA: Band = { bass: kitharist, drums: tympanist, keys: auletes, corner: amphora, terminal: PLAYERS }
