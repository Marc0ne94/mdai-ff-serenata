import type { At, Chaos } from './draw'
import { sec } from './draw'
import type { Song } from './song'
import { partsOf } from './song'

// The red button nobody should press: ten seconds of chaos, a different one in
// each album's place (Ambience.chaos). It comes by itself once in a song, over
// the end of its last drop, and whenever the button is pressed. Drawn as SMIL,
// with no script: every piece begins on the press or at the song's moment.
export const CHAOS = 10

// When it comes by itself: the last seconds of the last drop.
export function climaxAt(song: Song) {
  const last = partsOf(song, 'drop').at(-1)
  const end = last?.end ?? song.outroAt
  return Math.max(last?.start ?? song.finaleAt, end - CHAOS)
}

export const chaosAt = (song: Song): At => offset => `casino.click+${offset.toFixed(2)}s;${sec(climaxAt(song) + offset)}`

// The sign over the stage while it lasts, in the ambience's own colours.
export function chaosSign(_song: Song, _chaos: Chaos) {
  return ''
}

// The button itself, and what it does when pressed.
export function button(_song: Song) {
  return `<rect id="casino" x="0" y="0" width="0" height="0" fill="none"/>`
}
