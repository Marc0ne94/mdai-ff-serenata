import type { Song } from './engine/contract'
import { closingOf as closing } from './engine/script'
import { perform } from './engine/stage'
import { placeOf } from './places'
import { before, showOf } from './shows'

// The stage, as the plugin and the radio ask for it: they import from here, so
// these names and their shapes stay as they are. What is drawn is in engine/,
// bands/, places/ and shows/.
export { badge, STAGE } from './engine/stage'

export const band = (runId: number, song: Song) => perform(runId, showOf(song), placeOf(song), before(song).map(show => show.script.thing))

// What the sentence its show ends with says, and when, for the subtitles.
export const closingOf = (song: Song) => closing(showOf(song))
