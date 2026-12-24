import { POP } from '../../bands/pop'
import type { Place, RoomCast } from '../../engine/contract'
import { shining } from '../../engine/lights'
import { going, tuned } from '../../engine/tuned'
import { GOLD, MONO } from '../../kit/colors'
import { random } from '../../kit/random'
import { floor, inscribed, named, neonSign, wall } from '../../kit/room'
import { box, cut, downward, drawn, eased, EVER, fade, move, STAY } from '../../kit/svg'
import { aside, WIDTH } from '../../kit/where'
import { ROOM } from './terminal'
import { DISPLAY, RACK_WIDE, RACKS, ROLLING, ROLLS } from './where'

// A server room at night, for the album HANA: racks along the wall under the tray
// of the cables that feed them, a raised floor, blue and teal light. It only hums:
// its little lights are steady, but for a few that come and go slowly. When a show
// has it open the two racks in the middle roll apart, and what is beyond is seen
// between all of them.

const TEAL = '#2ee6c0'
const BLUE = '#4f8dff'
const [STEEL, DARK] = ['#2a3850', '#111a2b']

const DEFS = `<defs>
${downward('datacenterWall', [[0, '#0c1220'], [1, '#16213a']])}
${downward('datacenterFloor', [[0, '#1e2a40'], [1, '#0e1524']])}
${downward('datacenterBeamTeal', [[0, TEAL, 0.45], [1, TEAL, 0]])}
${downward('datacenterBeamBlue', [[0, BLUE, 0.45], [1, BLUE, 0]])}
<g id="datacenterFrame">${[TEAL, BLUE, GOLD].map((color, i) => drawn(`M${12 + 14 * i} -16q4 8 0 16`, color, 1.4, ' opacity="0.7"')).join('')}
<rect width="${RACK_WIDE}" height="112" rx="2" fill="${DARK}" stroke="${STEEL}" stroke-width="2"/>
<path d="M28 6V105" stroke="#1c2638" stroke-width="48" stroke-dasharray="7 2"/><path d="M16 8V105" stroke="#2c3a52" stroke-width="20" stroke-dasharray="1 8"/></g>
</defs>`

// The lights of a rack, three to a server: most of them steady, a few that come and
// go all together, `slow` seconds a time.
function leds(id: string, seed: number, slow: number) {
  const r = random(seed)
  let breath = ''
  const steady: Record<string, string> = { [TEAL]: '', [BLUE]: '', [GOLD]: '' }
  for (let k = 0; k < 33; k++) {
    const [which, share] = [r(), r()]
    const led = `M${37 + (k % 3) * 5} ${8 + 9 * Math.floor(k / 3)}h3v3h-3z`
    if (which < 0.18) breath += led
    else steady[share < 0.7 ? TEAL : share < 0.86 ? BLUE : GOLD] += led
  }
  const on = Object.entries(steady).map(([color, d]) => cut(d, color, ' opacity="0.8"')).join('')
  const { begin, end } = going([[0, tuned().song.duration]], slow, 'place')
  return `<g id="${id}">${on}${cut(breath, TEAL, '', fade('1;.2;1', begin, slow, ` end="${end}"${EVER}`))}</g>`
}

function room({ window, beyond, opens }: RoomCast) {
  // Two sets of lights, by turns along the wall.
  const racks = RACKS.map((x, i) => {
    const rolls = opens === undefined || !ROLLS[i] ? '' : move('translate', `0 0;${ROLLS[i]} 0`, opens, ROLLING, STAY + eased('.4 0 .2 1'))
    return `<g transform="translate(${x} 38)"><g>${rolls}<use href="#datacenterFrame"/>${shining(`<use href="#datacenterLeds${i % 2 ? 'B' : 'A'}"/>`)}</g></g>`
  }).join('')
  return (
    `<defs>${leds('datacenterLedsA', 7, 3.4)}${leds('datacenterLedsB', 19, 4.3)}</defs>${wall('url(#datacenterWall)')}${beyond}` +
    `<rect y="14" width="${WIDTH}" height="8" fill="#1a2438"/><rect y="21" width="${WIDTH}" height="1.5" fill="${STEEL}"/>${racks}${aside(window)}` +
    named('#bff7ea', 12) +
    // The raised floor: tiles, some of them perforated.
    floor(
      'url(#datacenterFloor)',
      TEAL,
      `<g stroke="${BLUE}" opacity="0.18"><path d="M0 187H${WIDTH}" stroke-width="74" stroke-dasharray=".8 59.2"/><path d="M0 186.4H${WIDTH}" stroke-width=".8"/></g>` +
        `<path d="M42 161.5H${WIDTH}M42 169.5H${WIDTH}M42 177.5H${WIDTH}" stroke="#000" stroke-width="3" stroke-dasharray="3 6 3 6 3 6 3 210" opacity="0.3"/>`,
      ' opacity="0.6"',
    )
  )
}

// A dark display for a sentence, hung from the cables' tray.
function tablet(text: readonly string[], by?: string) {
  const [size, step] = text.length > 2 ? [21, 24] : [24, 28]
  const { x, y, wide, high } = DISPLAY
  return (
    `<path d="M392 20V26M608 20V26" stroke="${STEEL}" stroke-width="4"/>${box(x, y, wide, high, '#070c16', ' rx="3" stroke="#4a5a78" stroke-width="2.5"')}` +
    inscribed(text, by, { font: MONO, fill: '#9ff5e0', size, step, foot: size / 3 + 3, whose: ' font-size="12"' })
  )
}

// An operator's headset, in a Claude's own cells: the band over the head, an
// ear cup on each side, a little microphone on the left.
const HEADSET =
  box(0.6, -0.45, 6.8, 0.4, '#2b2f3a') +
  box(-0.5, 0.6, 0.7, 1.8, '#2b2f3a') + box(-0.35, 0.9, 0.4, 1.2, TEAL) +
  box(7.8, 0.6, 0.7, 1.8, '#2b2f3a') + box(7.95, 0.9, 0.4, 1.2, TEAL) +
  box(-0.3, 2.4, 0.25, 1.2, '#2b2f3a') + box(-0.3, 3.5, 1.4, 0.3, '#2b2f3a')

export const DATACENTER: Place = {
  defs: DEFS,
  room,
  beams: ['datacenterBeamTeal', 'datacenterBeamBlue'],
  sign: neonSign('#d9fff4', '#2ec4a0'),
  tablet,
  hat: HEADSET,
  band: POP,
  // A steel riser, grey-blue, as the racks around it, and a shelf of a lighter one.
  riser: { fill: '#252e3e', edge: '#4a5a78' },
  shelf: { fill: '#4a5a78', edge: '#8a97ad' },
  terminal: ROOM,
}
