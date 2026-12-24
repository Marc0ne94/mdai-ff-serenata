// The timing the stage follows, in seconds from the start of the audio: the
// beat, the sections, the lines and their syllables.
import { BAR, BASS_BAR, BEAT, DRUMS_END_BAR, DURATION, HEARTBEAT_BAR, LINES, OUTRO_BAR, PULSE, SECTIONS, SILENCE } from './score.mjs'
import { lines } from './singing.mjs'

const ms = t => +t.toFixed(3)

export const timing = {
  beat: +BEAT.toFixed(5),
  // The beat the band plays: half of it in double time.
  pulse: +PULSE.toFixed(5),
  bar: +BAR.toFixed(5),
  duration: ms(DURATION),
  outroAt: ms(OUTRO_BAR * BAR),
  // When the bass and the drums (or the heartbeat before them) enter, and when the drums
  // stop keeping the beat.
  bassAt: ms(BASS_BAR * BAR),
  drumsAt: ms(HEARTBEAT_BAR * BAR),
  drumsEnd: ms(DRUMS_END_BAR * BAR),
  sections: SECTIONS.map(({ part, from, to }) => ({ part, start: ms(from * BAR), end: ms(to * BAR) })),
  // Where nobody sings and nobody plays: only for a song that has such a moment.
  ...(SILENCE ? { silence: { from: ms(SILENCE.from * BAR), to: ms(SILENCE.to * BAR) } } : {}),
  // Each with what the song tells the subtitles besides its words; what it does
  // not say is undefined, which JSON leaves out.
  lines: lines.map((line, i) => ({ ...line, gloss: LINES[i].gloss, hush: LINES[i].hush })),
}
