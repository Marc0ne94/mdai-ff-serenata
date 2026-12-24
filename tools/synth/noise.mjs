// The song's noise: one generator, from the song's seed, for everything that is
// not a pure wave. The voice draws from it first, then each instrument in the
// order its band plays them, a number after the other: whatever draws one more
// changes every sound after it, so nothing draws while the modules load, and
// what is added to a band goes after what is there, or only in the songs that
// ask for it, if the recordings of the others are to stay as they are.
import { mulberry32 } from './numbers.mjs'
import { SONG } from './score.mjs'

// The next number, from 0 to 1.
export const rand = mulberry32(SONG.seed)
// White noise: a sample of it, from -1 to 1.
export const noise = () => rand() * 2 - 1

// Noise with its lows taken out, each sample less the one before it: a breath, the
// wires of a snare. Every sound has one of its own, and asks it for each sample.
export function thinNoise() {
  let before = 0
  return () => {
    const w = noise()
    const s = w - before
    before = w
    return s
  }
}
// The same done twice, which leaves only what sizzles: hats and jingles.
export function sizzle() {
  const thin = thinNoise()
  let before = 0
  return () => {
    const d = thin()
    const s = d - before
    before = d
    return s
  }
}
