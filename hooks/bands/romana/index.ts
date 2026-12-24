import type { Band } from '../../engine/contract'
import { bassPlayer, member, twoHands, WILD } from '../../engine/players'
import { joined, refrains, round, tuned } from '../../engine/tuned'
import { BRONZE, DARK_WOOD, ORANGE, WOOD } from '../../kit/colors'
import { box, IN_STEPS } from '../../kit/svg'
import { KEYS } from '../../kit/where'
import { amphora, tympanist } from '../antica'
import { PLAYERS } from './terminal'

// The Roman band: the great horn, the tympanum, the water organ. The drum and
// the amphora are the ancient band's.

// The cornu, the great round horn: a hoop of bronze around the player, over
// its head and down to its feet, the bell opening forward above the shoulder.
// It sounds in the intro, in the refrains and in the outro (see
// tools/synth/orchestras/romana.mjs), and its bell swells then, on the beat.
function cornicen() {
  const { song, bandEnd, pulse } = tuned()
  const blow = round('scale', '1.3;1', pulse, joined([[0, song.sections[0]!.end], ...refrains(), [song.outroAt, bandEnd]]), 'hands', IN_STEPS)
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
  const x = KEYS.x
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
  return member({ seat: 3, blink: 3.2, arms: '', moves: WILD }) + organ
}

export const ROMANA: Band = { bass: cornicen, drums: tympanist, keys: organist, corner: amphora, terminal: PLAYERS }
