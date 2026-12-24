import { FONT, GOLD, MOUTH, ORANGE } from '../kit/colors'
import { pixelArt } from '../kit/pixels'
import { becomes, cut, eased, fade, IN_STEPS, moments, move, sec, short, STAY, toggle } from '../kit/svg'
import { HAND, SINGER } from '../kit/where'
import { isFree } from './asked'
import { handsOver, shelfWalks, toTheShelf } from './farewell'
import { member } from './players'
import { cycle, refrains, round, tuned } from './tuned'

// The singer, in front: mouth, arms, the thing that comes to his free hand on
// its word, and a note for every line he sings.

const { x: X, feet: FEET, u: U } = SINGER
const TOP = FEET - 8 * U
// His free hand (HAND), in his own cells.
const IN_HAND = `${short((HAND.x - X) / U + 4)} ${short((HAND.y - TOP) / U)}`

// How far his mouth opens over the whole song, 0 to 1.
function mouthTrack() {
  const { song } = tuned()
  const points: [number, number][] = [[0, 0]]
  for (const line of song.lines) {
    for (const syl of line.syls) {
      points.push(
        [syl.start, 0],
        [syl.start + 0.07, 0.3 + 0.7 * syl.open],
        [Math.max(syl.start + 0.08, syl.end - 0.12), 0.2 + 0.5 * syl.open],
        [syl.end - 0.03, 0],
      )
    }
  }
  points.push([song.duration, 0])
  let last = -1
  return points.map(([t, open]) => {
    const time = Math.max(t, last + 0.01)
    last = time
    return [time, open] as const
  })
}

// It sings, and smiles when the song is over.
function mouth() {
  const { song, smiles } = tuned()
  // The mouth stays as it is until the next point: one that does not change it is left out.
  const track = mouthTrack()
    .map(([t, open]) => [t, short(open * 1.3, 1)] as const)
    .filter(([, open], i, all) => open !== all[i - 1]?.[1] || i === all.length - 1)
  const keyTimes = track.map(([t], i) => (i === track.length - 1 ? '1' : short(t / song.duration, 4))).join(';')
  return (
    `<rect x="3" y="3" width="2" height="0" fill="${MOUTH}">` +
    `<animate attributeName="height" values="${track.map(([, open]) => open).join(';')}" keyTimes="${keyTimes}" dur="${sec(song.duration)}"${IN_STEPS}${STAY}/></rect>` +
    cut('M2.5 3h.5v.5h2v-.5h.5v.5h-.5v.5h-2v-.5h-.5z', MOUTH, ' opacity="0"', becomes('opacity', 1, smiles))
  )
}

// His arms go up and down in turn as he sings; over his head while the band
// dances, if it does; and at the end the empty one waves goodbye.
function arm(x: number, isEmpty: boolean) {
  const { song, bassAt, closes, pulse, dance, goodbye } = tuned()
  // At rest an arm is 2 high, and on row 2: from there to another height, or row.
  const inTurn = (to: number) => (isEmpty ? `2;${to}` : `${to};2`)
  const raised = (attribute: string, to: number) => (dance ? cycle(attribute, inTurn(to), 2 * song.beat, refrains(), 'singer') : '')
  const waves = isEmpty ? toggle('y', '-2;-.5', goodbye, 0.5, song.duration) + toggle('height', '4;2.5', goodbye, 0.5, song.duration) : ''
  return (
    `<rect x="${x}" y="2" width="2" height="2" fill="${ORANGE}">${cycle('y', inTurn(1), 2 * pulse, [[bassAt, closes]], 'singer')}` +
    `${raised('y', -2)}${raised('height', 4)}${waves}</rect>`
  )
}

// What he holds: it opens up in his hand on its word, and he puts it on the
// shelf when the show ends there.
function held() {
  const { song, thing, bassAt, closes, pulse, dance, isShelved, farewell } = tuned()
  const raised = dance ? round('translate', '0 -2;0 0', 2 * song.beat, refrains(), 'singer', IN_STEPS) : ''
  const gone = isShelved ? becomes('opacity', 0, handsOver(farewell)) : ''
  return (
    `<g>${gone}${round('translate', '0 -1;0 0', 2 * pulse, [[bassAt, closes]], 'singer', IN_STEPS)}<g>${raised}` +
    `<g transform="translate(${IN_HAND})"><g id="thing" transform="scale(0)">${move('scale', `0;${short(HAND.u / U)}`, thing.at, 0.5, STAY + eased('.2 .8 .3 1'))}${pixelArt(thing)}</g></g></g></g>`
  )
}

function microphone() {
  const x = X - 2.6 * U
  return (
    `<line x1="${x}" y1="${TOP + 3.8 * U}" x2="${x - 4}" y2="${FEET}" stroke="#4a4a57" stroke-width="3"/><ellipse cx="${x - 4}" cy="${FEET}" rx="9" ry="2.5" fill="#2b2b33"/>` +
    `<rect x="${x - 3}" y="${TOP + 2.7 * U}" width="7" height="12" rx="3" fill="#2b2b33"/><rect x="${x - 2}" y="${TOP + 2.7 * U + 1}" width="5" height="5" rx="2" fill="#8d8d9a"/>`
  )
}

// A note rises from above his head as each line starts, to one side and to the
// other in turn; none while the image the show is about comes and settles.
function notes() {
  const asked = tuned()
  const starts = asked.song.lines.map(line => line.start).filter(t => isFree(t, asked))
  return ([['♪', 26], ['♫', -26]] as const)
    .map(([glyph, drift], i) => {
      const begin = moments(...starts.filter((_, n) => n % 2 === i))
      const rises = begin && move('translate', `${X - 4} ${TOP - 4};${X - 4 + drift} ${TOP - 48}`, begin, 2) + fade('0;1;0', begin, 2, '')
      return begin ? `<text font-family="${FONT}" font-size="16" fill="${GOLD}" opacity="0">${glyph}${rises}</text>` : ''
    })
    .join('')
}

export function singer() {
  const { place, bassAt, closes, isShelved, farewell } = tuned()
  const one = member({
    seat: 1,
    blink: 0,
    arms: arm(-2, true) + arm(8, false),
    face: mouth(),
    front: held(),
    plays: [bassAt, closes],
    walks: isShelved ? shelfWalks(farewell) : [],
  })
  return (isShelved ? `<g>${toTheShelf(farewell)}${one}</g>` : one) + (place.isAncient ? '' : microphone() + notes())
}
