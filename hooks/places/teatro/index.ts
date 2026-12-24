import { OPERA } from '../../bands/opera'
import type { Place, RoomCast } from '../../engine/contract'
import { shining } from '../../engine/lights'
import { BRASS, GOLD, PLAYBILL } from '../../kit/colors'
import { named, signed, wall } from '../../kit/room'
import { across, blocks, clip, cut, downward, drawn, glow, HEART, outward, put, ROUND, short, STAY, through, throughout, within } from '../../kit/svg'
import { aside, CENTER, FLOOR, HEIGHT, WIDTH } from '../../kit/where'
import { ROOM } from './terminal'
import { ARCH } from './where'

// An opera house on a gala night, for the album Opera prima, seen from its stalls:
// the arch in gold with its curtain, an empty box at each side, the footlights, the
// chandelier; and the Claudes in powdered wigs. The evening belongs to the show: all
// the house does by itself is to raise its curtain, once, when it is told to.

// Its gilding and the shade of that; its velvet, the ridge of a fold and the hollow; and
// the wine round the letters of its sign.
const HOUSE = { gold: BRASS, oldGold: '#8a5a1c', velvet: '#8a1426', ridge: '#b01c34', hollow: '#4a0a18', wine: '#5a0a1a' } as const

// ---------- the house ----------

// The front of a box: drapes tied back at both sides, a velvet parapet between
// two gilded rails, garlands and rosettes on it.
const BOX_FRONT =
  cut('M2 58H21Q20 82 8 94L15 106H2zM110 58H91Q92 82 104 94L97 106H110z', HOUSE.velvet) +
  drawn('M12 60Q12 80 5 92M100 60Q100 80 107 92', HOUSE.hollow, 2.4) + drawn('M1 94H12M100 94H111', HOUSE.gold, 3.6) +
  cut('M0 104H112V148H0z', '#6d1020') + drawn('M0 106H112M0 147H112', HOUSE.gold, 5) +
  drawn(`M4 114q${'13 26 26 0 '.repeat(4)}M30 114v15M56 114v15M82 114v15`, HOUSE.gold, 2.6) + drawn('M4 114H109', GOLD, 8, `${ROUND} stroke-dasharray="0 26"`)

// A footlight is a gilded shell, and the light that goes up from it.
const SHELL = cut('M11 50C9 38 37 38 35 50z', HOUSE.gold) + drawn('M23 50V42M17 50L15 44M29 50L31 44', HOUSE.oldGold, 1.6)
const along = (id: string, art: string) => `<pattern id="${id}" width="46" height="50" patternUnits="userSpaceOnUse" x="194" y="174">${art}</pattern>`

const HOUSE_DEFS = `${downward('teatroWall', [[0, '#16060c'], [1, '#3a0f1c']])}
${downward('teatroFloor', [[0, '#5a3420'], [1, '#2a150f']])}
${downward('teatroBeamGold', [[0, '#ffd98a', 0.55], [1, '#ffd98a', 0]])}
${downward('teatroBeamRose', [[0, '#ff8fa0', 0.55], [1, '#ff8fa0', 0]])}
${glow('teatroCandle', '#ffc06a', 0.6)}
${along('teatroGlow', '<ellipse cx="23" cy="48" rx="23" ry="40" fill="url(#teatroCandle)"/>')}${along('teatroShell', SHELL)}
<g id="teatroFront">${BOX_FRONT}</g>`

// The boxes at both sides of the arch, a warm light in them and nobody there: the
// royal one under a crown and the band's heart, and one under the show's window.
function boxes() {
  const canopy =
    cut(`M1 62C3 42 30 38 55 30C80 38 107 42 109 62q${'-9 11-18 0'.repeat(6)}z`, HOUSE.velvet, ` stroke="${HOUSE.gold}" stroke-width="2"`) + drawn('M50 33L19 62M60 33L91 62', HOUSE.hollow, 2) +
    `<g fill="${GOLD}" stroke="${HOUSE.oldGold}"><path d="M36 32H74V48Q74 60 55 67Q36 60 36 48z"/><path d="M44 31L42 21 49 26 55 19 61 26 68 21 66 31z"/></g>` +
    put(41, 36, cut(HEART, '#d81b4f'), 4)
  return (
    cut(`M0 0H114V178H0zM954 0H${WIDTH}V178H954z`, HOUSE.hollow) + drawn(`M0 89H114M954 89H${WIDTH}`, '#360611', 178, ' stroke-dasharray="4 12"') +
    cut('M4 56H108V106H4zM970 92H1076V138H970z', '#22080f') + shining('<g fill="url(#teatroCandle)"><ellipse cx="55" cy="92" rx="58" ry="38"/><ellipse cx="1022" cy="124" rx="56" ry="32"/></g>') +
    `<use href="#teatroFront"/><use href="#teatroFront" x="967" y="30"/>${canopy}`
  )
}

function room({ window }: RoomCast) {
  let boards = ''
  for (let i = -3; i <= 3; i++) boards += `M${CENTER + i * 130} ${FLOOR}l${i * 150} 74`
  const edge = (fill: string) => cut(`M194 174H930V${HEIGHT}H194z`, `url(#${fill})`)
  return (
    wall('url(#teatroWall)') + drawn('M130 75H950', '#000', 150, ' stroke-dasharray="10 34" opacity="0.22"') +
    cut(`M0 ${FLOOR}H${WIDTH}V${HEIGHT}H0z`, 'url(#teatroFloor)') + drawn(boards, '#25130b', 1.4) +
    // The edge of the stage, with the footlights along it.
    cut(`M0 217H${WIDTH}V${HEIGHT}H0z`, '#1b0b09') + drawn(`M0 217H${WIDTH}`, HOUSE.oldGold, 1.6) + shining(edge('teatroGlow')) + edge('teatroShell') +
    boxes() + aside(window) +
    named('#ffe9c4', 17, '')
  )
}

// ---------- the curtain ----------

// Red velvet with gold sewn along its foot, and the pleats that darken both, in wine:
// each hollow and each ridge, how far along it is and how deep; then back again.
const PLEATS = [[0, 0.73], [0.15, 0], [0.38, 0.73], [0.52, 0], [0.82, 0.73], [1, 0]] as const

const CURTAIN_DEFS = `${clip('teatroInside', `M${ARCH.left} 0H${ARCH.right}V${HEIGHT}H${ARCH.left}z`)}
${across('teatroGilt', [[0, '#6b4212'], [0.3, '#fff0b8'], [0.55, HOUSE.gold], [1, '#6b4212']])}
${across('teatroPleats', PLEATS.map(([at, deep]) => [at, '#2c0010', deep]), ' gradientUnits="userSpaceOnUse" x1="112" x2="186" spreadMethod="reflect"')}
${outward('teatroFootlights', [[0, '#ffb46a', 0.3], [0.45, '#ffb46a', 0], [1, '#000', 0.53]], ' cy=".8" r=".75"')}
${downward('teatroUnder', [[0, '#000', 0.6], [1, '#000', 0]])}
${downward('teatroRelief', [[0, '#f08a7c'], [0.35, '#b9263c'], [1, HOUSE.hollow]])}
<pattern id="teatroHem" x="112" y="118" width="44" height="50" patternUnits="userSpaceOnUse"><g fill="none" stroke="${HOUSE.gold}" stroke-width="2">
<path d="M0 1h44M0 8q5.5 0 11 6t11 6 11-6 11-6"/><path d="M0 35.5q5.5 0 11-2.5t11-2.5 11 2.5 11 2.5" stroke-width="13" stroke-dasharray="2.4 .8"/>
<g stroke="${GOLD}" stroke-width="3"><path d="M0 28.5q5.5 0 11-2.5t11-2.5 11 2.5 11 2.5"/><path d="M0 14h0M22 14h0M44 14h0" stroke-width="6" stroke-linecap="round"/></g></g></pattern>
<pattern id="teatroSwags" x="59.25" width="105.5" height="30" patternUnits="userSpaceOnUse">
${cut('M-5-9V16Q26 16 52.75 5 79 16 110 16V-9z', 'url(#teatroRelief)', ` stroke="${HOUSE.gold}" stroke-width="5" stroke-dasharray="1.8 .7"`)}
${drawn('M0 11Q26 11 52.75 2 79 11 106 11M0 5Q26 5 52.75 0 79 5 106 5', HOUSE.hollow, 2)}
${cut('M50 0h5.5v8l3 13h-11.5l3-13z', GOLD, ` stroke="${HOUSE.oldGold}"`)}</pattern>`

// The arch: a gilded column at each side, and along the top a pelmet in swags,
// with a tassel between them and the band's heart in the middle.
const PROSCENIUM =
  `<path id="teatroPillar" d="M105 0h14v160h-14zM102 18h20v6h-20zM102 156h20v16h-20z" fill="url(#teatroGilt)"/><use href="#teatroPillar" x="844"/>` +
  `${blocks('url(#teatroSwags)', [104, 0, 860, 26])}<circle cx="534" cy="8" r="11" fill="url(#teatroGilt)"/><use href="#heart" x="534" y="2" fill="${HOUSE.velvet}"/>`

// The cloth: its shadow on the floor, the velvet, the gold, the pleats, and the
// footlights on them all.
const CLOTH =
  blocks('url(#teatroUnder)', [104, 152, 860, 24]) + blocks(HOUSE.ridge, [104, 0, 860, 152]) + blocks('url(#teatroHem)', [104, 118, 860, 44]) +
  blocks('url(#teatroPleats)', [104, 0, 860, 158]) + blocks('url(#teatroFootlights)', [104, 0, 860, 158])

// It hangs still until it is time, and goes up behind the pelmet in four long pulls,
// a beat each; then it stays there. A show that never has it open finds it up.
const PULLS = [0, -34, -74, -114, -148] as const
function curtain({ tempo, opens }: RoomCast) {
  if (opens === undefined) return PROSCENIUM
  const pulls = PULLS.map((up, i) => [opens + i * tempo.beat, `0 ${up}`] as const)
  return `${within('teatroInside', `<g>${through('translate', pulls, STAY + throughout('.45 0 .4 1', pulls))}${CLOTH}</g>`)}${PROSCENIUM}`
}

// ---------- the chandelier ----------

// Its candles: how far from its middle, how far down.
const CANDLES = [[-43, 34], [-29, 39], [-14, 42], [0, 43], [14, 42], [29, 39], [43, 34]] as const
const eachCandle = (draw: (x: number, y: number) => string) => CANDLES.map(([x, y]) => draw(x, y)).join('')

const LAMP_DEFS =
  glow('teatroHalo', '#ffd98a', 0.65) +
  `<path id="teatroFlames" d="${eachCandle((x, y) => `M${x} ${y - 18}q6 8 0 10q-6-2 0-10z`)}"/>`

// It hangs over the stalls, before the curtain, all in gold: its stem and its arms, the
// crown, the candles in their cups; its crystals, in strings from the crown to the cups
// and from cup to cup, and a drop under each. Its candles are lit all evening.
function chandelier() {
  const garland = CANDLES.map(([x, y], i) => {
    const [before] = CANDLES[i - 1] ?? [0]
    return i ? `Q${short((before + x) / 2, 0)} 55 ${x} ${y + 3}` : `M${x} ${y + 3}`
  })
  return (
    `<g transform="translate(372)" stroke-linecap="round">${shining('<circle cy="34" r="66" fill="url(#teatroHalo)"/>')}${drawn('M0 0V8', HOUSE.gold, 3, ' stroke-dasharray="3 5"')}` +
    drawn(`M0 4V50${eachCandle((x, y) => (x ? `M0 49Q${x} 55 ${x} ${y}` : ''))}`, HOUSE.gold, 3) +
    cut('M-9 9L-7 2-3 5 0 0 3 5 7 2 9 9z', GOLD) + drawn('M0 24h0M0 49h0', GOLD, 9) +
    drawn(eachCandle((x, y) => `M${x} ${y - 2}v-6`), '#fff4dc', 3.6) + drawn(eachCandle((x, y) => `M${x - 3} ${y}h6`), GOLD, 3) +
    drawn(`${eachCandle((x, y) => `M${short(x / 9, 0)} 9Q${short(x * 0.4, 0)} ${y - 8} ${x} ${y}`)}${garland.join('')}`, '#eef8ff', 2.4, ` stroke-dasharray="0 3.5"`) +
    cut(`${eachCandle((x, y) => (x ? `M${x} ${y + 2}l3 5-3 6-3-6z` : ''))}M0 51l4 4-4 6-4-6z`, '#fff', ' stroke="#8be"') +
    `${shining('<use href="#teatroFlames" stroke="#ffb14a" stroke-width="9" opacity=".35"/><use href="#teatroFlames" fill="#fff6cf" stroke="#ff9d2e"/>')}</g>`
  )
}

// ---------- the wig ----------

// A powdered wig, in a Claude's own cells: three rolls high over the forehead, two
// curls at each side, a hint of shade in all of them; and a white bow at the neck.
const WIG =
  `<g stroke-linecap="round" stroke="#f4f1ea" stroke-width="1.8"><path d="M-.5 1h0M-.7 2.7h0M8.5 1h0M8.7 2.7h0M1-.3h6M.7-1.8h6.6M2-3h4M3 5.4h0M5 5.4h0"/>` +
  `<path d="M-.5 1h0M-.7 2.8h0M8.5 1h0M8.7 2.8h0M1 .1h2M5 .1h2M2.5-1.4h3M3-2.7h2M4 5.2v.4" stroke="#e9e4ee" stroke-width=".5"/></g>`

export const TEATRO: Place = {
  defs: `<defs>${HOUSE_DEFS}${CURTAIN_DEFS}${LAMP_DEFS}</defs>`,
  room,
  beams: ['teatroBeamGold', 'teatroBeamRose'],
  // In the gilded letters of an opera house.
  sign: signed(31, GOLD, `${PLAYBILL} letter-spacing="3" stroke="${HOUSE.wine}" stroke-width="5" paint-order="stroke"`),
  // A side table in gilded wood; the drummer's platform in velvet, edged in gold.
  shelf: { fill: HOUSE.oldGold, edge: HOUSE.gold },
  riser: { fill: '#5a1222', edge: HOUSE.gold },
  hat: WIG,
  // It lifts now from an ear and now from the other.
  flaps: '0;0;0;-8 0 3;0;0;0;8 8 3;0',
  band: OPERA,
  inside: 'teatroInside',
  curtain,
  front: chandelier,
  terminal: ROOM,
}
