import type { Pixels } from '../kit/pixels'
import { pixelArt } from '../kit/pixels'
import { box, comes, during, move, put, through } from '../kit/svg'
import { HAND, onShelf, SHELF } from '../kit/where'
import type { Farewell } from './contract'
import { tuned } from './tuned'

// How a show takes its leave: the thing put on the place's shelf, or a sentence
// on the wall. The third way, somebody who answers, is the show's own drawing.

// The shelf, in front of the drums' riser: one board, where the things of the earlier
// shows played there already are, the last one nearest to the singer.
const { x: LEFT, y: TOP, wide: WIDE } = SHELF

// A thing there is as far as the band, so smaller than in the singer's hand.
const ON_SHELF = 2.4

// He takes two steps to it, puts the thing down, and comes back: the seconds of the
// farewell at which he is there, the thing is down, he starts back and he is back, in
// the terminal too; and how far those steps take him.
export const STEPS_TO = 0.6
export const PUT_DOWN = 1.04
export const STEPS_BACK = 1.5
export const BACK = 2.1
const REACH = 38
// How long the sentence takes to come up on the wall.
export const COMES_UP = 1.4

export const shelfWalks = (at: number): readonly (readonly [number, number])[] => [[at, at + STEPS_TO], [at + STEPS_BACK, at + BACK]]
// When the thing leaves his hand.
export const handsOver = (at: number) => at + STEPS_TO
export const toTheShelf = (at: number) =>
  through('translate', [[at, '0 0'], [at + STEPS_TO, `${REACH} 0`], [at + STEPS_BACK, `${REACH} 0`], [at + BACK, '0 0']])

export function shelf(earlier: readonly Pixels[]) {
  const { place, farewell, thing } = tuned()
  const { fill, edge } = place.shelf
  const standing = [...earlier].reverse().map((one, i) => put(onShelf(i + 1), TOP, pixelArt(one), ON_SHELF))
  const [lets, falls] = [handsOver(farewell), PUT_DOWN - STEPS_TO]
  const left = during(
    `<g transform="translate(${onShelf(0)} ${TOP})">${move('translate', `${HAND.x + REACH} ${HAND.y};${onShelf(0)} ${TOP}`, lets, falls)}` +
      `<g transform="scale(${ON_SHELF})">${move('scale', `${HAND.u};${ON_SHELF}`, lets, falls)}${pixelArt(thing)}</g></g>`,
    lets,
  )
  const board = box(LEFT, TOP, WIDE, 5, fill) + box(LEFT, TOP, WIDE, 1.5, edge) + box(LEFT + 10, TOP + 5, 4, 7, fill) + box(LEFT + WIDE - 14, TOP + 5, 4, 7, fill)
  return `<g shape-rendering="crispEdges">${board}${standing.join('')}${left}</g>`
}

// The sentence, where the sign was: it comes up slowly and stays.
export function sentence({ text, by }: Extract<Farewell, { kind: 'line' }>) {
  const { place, farewell } = tuned()
  return place.tablet ? comes(place.tablet(text, by), farewell, COMES_UP) : ''
}
