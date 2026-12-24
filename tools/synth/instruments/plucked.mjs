// A plucked string, as the lyre, the cithara, the opera's plucked strings and the metal
// band's guitars share it, all of it or a part; what plucks each, and the wood it
// stands on, is its own.
import { SR } from '../numbers.mjs'

// Takes their mean out of the first `count` samples, a string's first period: it is
// not heard as a note, and the loop would carry it for as long as the string rings.
// The opera's strings and the guitars do it by hand, with numbers rounded otherwise:
// from here their recordings would come out a hair different.
export function centre(y, count) {
  let mean = 0
  for (let n = 0; n < count && n < y.length; n++) mean += y[n]
  mean /= count
  for (let n = 0; n < count && n < y.length; n++) y[n] -= mean
}

// How much of a string at `f` Hz is kept at each turn of its loop, for it to be gone,
// a thousandth of what it was, in `ring` seconds.
export const keptEachTurn = (f, ring) => Math.pow(0.001, 1 / (f * ring))

// Lets a string at `f` Hz ring (Karplus-Strong): its first period, already in
// `y`, circles a loop one period long, softened two points at a time at each turn, so
// its highs die first, and is gone in `ring` seconds. The softening takes half a
// sample of the loop's time.
export function letRing(y, f, ring) {
  const period = SR / f
  const delay = period - 0.5
  const kept = keptEachTurn(f, ring)
  for (let n = Math.ceil(period); n < y.length; n++) {
    const x = n - delay
    const i = Math.floor(x)
    const fr = x - i
    const at = y[i] * (1 - fr) + y[i + 1] * fr
    const before = (y[i - 1] ?? 0) * (1 - fr) + y[i] * fr
    y[n] = kept * 0.5 * (at + before)
  }
}
