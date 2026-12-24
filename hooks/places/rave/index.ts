import { POP } from '../../bands/pop'
import type { Place, RoomCast } from '../../engine/contract'
import { shining } from '../../engine/lights'
import { apartFrom, cycle, refrains, round, tuned } from '../../engine/tuned'
import { CYAN, GREEN, MAGENTA } from '../../kit/colors'
import { floor, named, neonSign, wall } from '../../kit/room'
import { box, cut, downward, glow, put } from '../../kit/svg'
import { aside, CENTER, FLOOR, HEIGHT, WIDTH } from '../../kit/where'
import { ROOM } from './terminal'

// A warehouse at night, for the album Carica: a truss of lamps along the top, a
// strip of light low on the wall, neon lines along the floor, and at both edges a
// few Claudes seen from behind, a glow stick each. What fills the refrains is the
// song's to bring. All that moves here goes on the beat and starts on a bar, so
// that when a song asks for everything to stop it all stops at once. Nothing
// flashes: at a rave's 180 beats a minute a flash on every beat would be three a
// second, the limit for people sensitive to flashing light.

const YELLOW = '#ffe14d'
const COLORS = [GREEN, MAGENTA, CYAN]
const STEEL = '#34323f'

// A Claude's back in the dark of the room: of those in front, and of those behind
// them; the stage lights only the top of it.
const NEAR = '#97513f'
const FAR = '#6b392d'
// What they wear, seen from behind: headphones, a crest, a cap turned round, horns.
const HATS = [
  `<path d="M-4.8 1h1.4v2.8h-1.4zM3.4 1h1.4v2.8h-1.4zM-4 -0.9h8v1h-8z" fill="${CYAN}"/>`,
  `<path d="M-1 -2.2h2v5h-2z" fill="${MAGENTA}"/>`,
  `<path d="M-4.2 -1h8.4v2.4h-8.4zM-2.4 1.4h4.8v1h-4.8z" fill="${GREEN}"/>`,
  `<path d="M-3.6 0l0.4 -2.4 1.6 2.4zM3.6 0l-0.4 -2.4 -1.6 2.4z" fill="${YELLOW}"/>`,
]

// They are drawn in a Claude's cells, the middle of the top of the head at 0 0.
const DEFS = `<defs>
${downward('raveWall', [[0, '#05040a'], [1, '#140a22']])}
${downward('raveFloor', [[0, '#1a0d2c'], [1, '#07040e']])}
${downward('raveBeamGreen', [[0, GREEN, 0.45], [1, GREEN, 0]])}
${downward('raveBeamMagenta', [[0, MAGENTA, 0.45], [1, MAGENTA, 0]])}
${glow('raveHaze', '#c9b8ff', 0.13)}
<g id="raveFan"><path d="M-4 0h8v6h-8zM-4 6h1v2h-1zM-2 6h1v2h-1zM1 6h1v2h-1zM3 6h1v2h-1zM-7.2 -2.6h1.6v4.6h1.6v1.6h-3.2zM7.2 -2.6h-1.6v4.6h-1.6v1.6h3.2z"/>
<path d="M-4 0h8v0.7h-8zM-7.2 -2.6h1.6v0.7h-1.6zM5.6 -2.6h1.6v0.7h-1.6z" fill="#f0a883"/></g>
${HATS.map((hat, i) => `<g id="raveFan${i}"><use href="#raveFan"/>${hat}</g>`).join('\n')}
<g id="raveStick"><path d="M6.6 -2.4l0.9 -3.6" stroke-width="2.4" stroke-linecap="round" opacity="0.3"/><path d="M6.6 -2.4l0.9 -3.6" stroke-width="0.9" stroke-linecap="round"/></g>
</defs>`

// The `turn`th of four lights, a beat each: up on its own and `low` on the others', while
// the kick plays.
const chasing = (turn: number, low: number) => {
  const { drumsAt, drumsEnd, pulse } = tuned()
  const values = [0, 1, 2, 3].map(i => (i === turn ? 1 : low)).join(';')
  return cycle('fill-opacity', values, 4 * pulse, [[drumsAt, drumsEnd]], 'place')
}

function truss() {
  const [from, to] = [120, WIDTH - 130]
  let braces = ''
  for (let x = from, i = 0; x <= to; x += 10, i++) braces += `${x},${i % 2 ? 16 : 7} `
  let hoods = ''
  let lamps = ''
  for (let turn = 0; turn < 4; turn++) {
    let lit = ''
    for (let i = turn; from + 20 + i * 80 < to; i += 4) {
      const x = from + 20 + i * 80
      hoods += `M${x - 4} 17h8v6h-8z`
      lit += box(x - 3, 21, 6, 2.5, COLORS[i % 3] ?? GREEN)
    }
    lamps += `<g fill-opacity="0.3">${chasing(turn, 0.3)}${lit}</g>`
  }
  const rails = cut(`M${from} 6H${to}v1.5H${from}zM${from} 16H${to}v1.5H${from}z`, STEEL)
  return `${rails}<polyline points="${braces}" fill="none" stroke="${STEEL}"/>${cut(hoods, '#22202c')}${shining(lamps)}`
}

// Low on the wall, a wave of light that runs along it.
function strip() {
  let all = ''
  for (let turn = 0; turn < 4; turn++) {
    const dots = COLORS.map((color, c) => {
      let d = ''
      for (let i = turn; 110 + i * 18 < WIDTH - 100; i += 4) if (i % 3 === c) d += `M${110 + i * 18} 137h3v3h-3z`
      return `<path d="${d}" fill="${color}"/>`
    }).join('')
    all += `<g fill-opacity="0.2">${chasing(turn, 0.2)}${dots}</g>`
  }
  return shining(all)
}

function room({ window }: RoomCast) {
  let panels = ''
  for (let x = 36; x < WIDTH; x += 72) panels += `M${x} 0h1.2v${FLOOR}h-1.2z`
  let lines = ''
  for (const y of [158, 170, 186, 206]) lines += `M0 ${y}H${WIDTH}`
  for (let i = -7; i <= 7; i++) lines += `M${CENTER + i * 36} ${FLOOR}L${CENTER + i * 150} ${HEIGHT}`
  return (
    `${wall('url(#raveWall)')}<path d="${panels}" opacity="0.4"/>${strip()}${aside(window)}${truss()}${named('#d9ffe9')}` +
    floor('url(#raveFloor)', MAGENTA, `<path d="${lines}" stroke="${MAGENTA}" stroke-width="0.8" opacity="0.2"/>`, ' opacity="0.6"') +
    [180, 520, 860].map((x, i) => `<ellipse cx="${x}" cy="${130 + i * 6}" rx="230" ry="34" fill="url(#raveHaze)"/>`).join('')
  )
}

// ---------- the crowd ----------

// Four at the left edge and three at the right, in two rows that jump by turns
// from the first kick: low in the verses, high and twice as often in the
// refrains, still when the show is and when the music is over.
const FANS = [[20, 188, 0], [70, 175, 1], [120, 189, 0], [170, 174, 1], [984, 174, 1], [1030, 188, 0], [1072, 175, 1]] as const

function crowd() {
  const { pulse, drumsAt, drumsEnd } = tuned()
  const parties = refrains()
  const calm = apartFrom(parties, drumsAt, drumsEnd)
  return [1, 0]
    .map(row => {
      const jumps = (high: number) => (row ? `0 0;0 0;0 0;0 ${-high};0 0` : `0 0;0 ${-high};0 0;0 0;0 0`)
      const fans = FANS.map(([x, y, theirs], i) =>
        theirs === row ? put(x, y, `<use href="#raveFan${(i * 3) % 4}"/><use href="#raveStick" stroke="${COLORS[i % 3]}"/>`, row ? 3.5 : 4.2) : '',
      ).join('')
      return `<g fill="${row ? FAR : NEAR}">${round('translate', jumps(3), 4 * pulse, calm, 'place')}${round('translate', jumps(6), 2 * pulse, parties, 'place')}${fans}</g>`
    })
    .join('')
}

// Dark glasses over the eyes, in a Claude's own cells, a glint on each lens.
const SHADES =
  box(0.3, 0.7, 3, 1.5, '#0b0a12') + box(4.7, 0.7, 3, 1.5, '#0b0a12') + box(3.3, 0.9, 1.4, 0.35, '#0b0a12') +
  box(-0.2, 0.9, 0.5, 0.35, '#0b0a12') + box(7.7, 0.9, 0.5, 0.35, '#0b0a12') +
  box(0.6, 0.9, 0.9, 0.35, '#9ffcff') + box(5, 0.9, 0.9, 0.35, '#9ffcff')

export const RAVE: Place = {
  defs: DEFS,
  room,
  beams: ['raveBeamGreen', 'raveBeamMagenta'],
  sign: neonSign('#ffe6fb', MAGENTA),
  hat: SHADES,
  glasses: true,
  shelf: { fill: '#3b3a4a', edge: '#8d8aa8' },
  // A black riser with a neon edge.
  riser: { fill: '#14121c', edge: GREEN },
  band: POP,
  front: crowd,
  terminal: ROOM,
}
