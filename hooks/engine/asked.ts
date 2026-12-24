import type { Pixels } from '../kit/pixels'
import { isSung, partsOf } from '../kit/time'
import type { Dance, Light, Looks, Rests, Section, Show, Song } from './contract'
import { timelineOf } from './script'

// What a show asks of the band and of the place, and when everybody plays: the
// stage and the terminal both go by what comes out of here.

export type Asked = {
  song: Song
  mood: 'quiet' | 'party'
  dance: Dance | undefined
  // The verse nobody sings, when it is the bassist's.
  hasSolo: boolean
  // Nobody walks in: the bassist is at his place from the start.
  isAllThere: boolean
  thing: Pixels & { at: number }
  // The image the show is about.
  heart: { from: number; settled: number }
  // When the show takes its leave, and whether the singer walks to the shelf for it.
  farewell: number
  isShelved: boolean
  rests: Rests
  looks: Looks
  // Of the place and of the side beams; of the singer's own; of the sign.
  light: Light
  spot: Light
  glow: Light
  // When the place opens, for a show that has it open; when the sign goes out.
  opens: number | undefined
  signOut: number
}

export function askedOf(show: Show): Asked {
  const { song, mood, dance, hasSolo = false, isAllThere = false, script } = show
  const { thing, heart, farewell, rests, looks, light, spot, glow, opens, signOut } = timelineOf(show)
  return {
    song, mood, dance, hasSolo, isAllThere, thing: { ...script.thing, at: thing }, heart,
    farewell, isShelved: script.farewell.kind === 'shelf', rests, looks, light, spot, glow, opens, signOut,
  }
}

// Every hour of the band that both stages go by, in seconds of the song.
export type Hours = {
  // When each part plays, as tools/synth arranges a song: the keys, the bass, the drums,
  // which most bands leave out of the closing bars; and when they have all stopped.
  keysAt: number
  bassAt: number
  drumsAt: number
  drumsEnd: number
  bandEnd: number
  // When the last section is over.
  end: number
  // The beat the band plays, all song long: in double time, twice as fast as the song's.
  pulse: number
  solo: Section | undefined
  // The singer's own light goes up before his first word, or as the bass comes in.
  spotAt: number
  // In the closing bars: he stops keeping time, and the last sign comes up; he smiles; they
  // all bow, once the band has stopped playing and he is back from the shelf, and are up
  // again; he waves goodbye.
  closes: number
  smiles: number
  bow: number
  bowed: number
  goodbye: number
}

export function hoursOf({ song, hasSolo, farewell, isShelved }: Asked): Hours {
  const { bar, bassAt, drumsAt, drumsEnd, outroAt, pulse, sections, lines } = song
  const end = sections.at(-1)!.end
  const bandEnd = end - bar
  const bow = Math.max(isShelved ? farewell + 2.8 : 0, bandEnd + 0.2)
  return {
    keysAt: 0.2,
    bassAt,
    drumsAt,
    drumsEnd,
    bandEnd,
    end,
    pulse,
    solo: hasSolo ? partsOf(song, 'verse').find(verse => !isSung(song, verse)) : undefined,
    spotAt: Math.min(bassAt, lines[0]?.start ?? bassAt) - 0.8,
    closes: outroAt + 1,
    smiles: outroAt + 2,
    bow,
    bowed: bow + 1.5,
    goodbye: isShelved ? bow + 2.8 : bandEnd + 4.5,
  }
}

// Whether the singer's notes may rise: not while the image the show is about comes and
// settles, nor shortly before and after.
export const isFree = (t: number, { heart: { from, settled } }: Asked) => t < from - 2 || t > settled + 2
