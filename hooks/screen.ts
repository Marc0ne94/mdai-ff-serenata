import type { Show, Song } from './engine/contract'
import { placeOf } from './places'
import { before, showOf } from './shows'
import type { Frame } from './terminal/frame'
import { frameAt as draw } from './terminal/frame'
import { played } from './terminal/show'
import type { Staging } from './terminal/stage'
import type { Fit } from './terminal/view'

// The band in a terminal: the stage in square pixels, two to a cell (a half
// block in two colours), under it the words as they are sung and the song
// itself as a bar. A frame is a pure function of the song, the second and the
// room it has: nothing here keeps time, nothing runs. register.tsx repaints it.
// It is drawn in terminal/, that is told what is whose: only this file knows the
// place, the band and the show of a song, and hands them over.

export { mouthAt } from './terminal/claudes'
export type { Frame } from './terminal/frame'
export { encode, textOf } from './terminal/frame'
export type { Fit } from './terminal/view'
export { fit, rowsOf } from './terminal/view'

function stagingOf(show: Show): Staging {
  const { terminal: room, isAncient = false, band } = placeOf(show.song)
  return {
    ...played(show),
    room,
    isAncient,
    players: band.terminal,
    earlier: before(show.song).map(({ terminal }) => terminal.thing),
  }
}

// Every second of a song has the same staging, which is found once.
const STAGINGS = new WeakMap<Song, Staging>()
export function frameAt(song: Song, second: number, size: Fit): Frame {
  let staging = STAGINGS.get(song)
  if (!staging) STAGINGS.set(song, (staging = stagingOf(showOf(song))))
  return draw(second, size, staging)
}
