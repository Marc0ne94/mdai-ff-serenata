// What makes a band hardcore, as the rave band and the opera's second band share
// it: the kick, a bus for all the rest, the pump that ducks that bus under each
// kick, the voice coming back on it, and the roll that quickens into a drop.
import { addStereo, left, right, send } from '../mix.mjs'
import { noise } from '../noise.mjs'
import { SR, clamp, lowPass, mtof, panOf } from '../numbers.mjs'
import { BAR, N, PULSE, chordAt } from '../score.mjs'
import { voc } from '../singing.mjs'

// What ducks under the kick: every part but the kick and the dry voice.
const busL = new Float32Array(N)
const busR = new Float32Array(N)
const busSend = new Float32Array(N)
// One sample of a sound, its left and its right, `wet` how much of it goes to the reverb.
export function toBus(n, l, r, wet) {
  if (n < 0 || n >= N) return
  busL[n] += l
  busR[n] += r
  busSend[n] += ((l + r) / 2) * wet
}

// When each kick falls, for the pump.
const kicks = []
// The kick (the cassa): a sine swept down from six times its tail, which is tuned
// to the chord's root in the octave around 60 Hz, and a click of noise, driven into
// a square (a little lopsided, for grit: `dc` takes out what that leaves on one side)
// until it says POM, harder with a higher `drive`; its fizz softened, its tail cut
// after `ring` seconds, before the next one; muffled by a low-pass at `cutoff` Hz,
// when it is set.
export function kick(t0, gain, ring, drive, cutoff = 0) {
  kicks.push(t0)
  let tail = mtof(chordAt(t0).r)
  while (tail > 60 * Math.SQRT2) tail /= 2
  while (tail < 60 / Math.SQRT2) tail *= 2
  const start = Math.round(t0 * SR)
  const len = Math.round((ring + 0.12) * SR)
  const soft = lowPass(5000)
  const muffle = cutoff ? lowPass(cutoff) : 0
  let ph = 0
  let last = 0
  let dc = 0
  let s = 0
  let l1 = 0
  let l2 = 0
  for (let n = 0; n < len; n++) {
    const t = n / SR
    ph += (2 * Math.PI * tail * (1 + 5 * Math.exp(-t * 30))) / SR
    const body = Math.sin(ph) * (0.4 + 0.6 * Math.exp(-t * 6)) + noise() * Math.exp(-t * 350) * 0.5
    const x = Math.tanh(body * drive + 0.25) - Math.tanh(0.25)
    dc = x - last + 0.998 * dc
    last = x
    s += soft * (dc - s)
    let y = s
    if (muffle) {
      l1 += muffle * (y - l1)
      l2 += muffle * (l1 - l2)
      y = l2
    }
    const env = clamp(t / 0.001) * (t < ring ? 1 : Math.exp(-(t - ring) / 0.03))
    addStereo(start + n, y * env * gain, 0, 0.03)
  }
}

// A roll in the bar that starts at `t0`, from the moment `from` on: two strokes to
// each beat the band plays, then four, then eight; `hit(t, p)` strikes it at the
// second `t`, `p` of the way through the bar.
export function quicken(t0, from, hit) {
  for (let t = from; t < t0 + BAR - 1e-6; ) {
    const p = (t - t0) / BAR
    hit(t, p)
    t += PULSE / (p < 0.5 ? 2 : p < 0.75 ? 4 : 8)
  }
}

// The voice again, a dotted eighth later on the left and twice that on the right,
// each at its level: on the bus, so that it ducks too.
export function echoOnBus(first, second, wet) {
  const delay = Math.round(0.75 * PULSE * SR)
  const [al, ar] = panOf(-0.7)
  const [bl, br] = panOf(0.7)
  for (let n = delay; n < N; n++) {
    const a = voc[n - delay] * first
    const b = n >= 2 * delay ? voc[n - 2 * delay] * second : 0
    toBus(n, a * al + b * bl, a * ar + b * br, wet)
  }
}

// The pump: the bus joins the mix, dipping under each kick and back before the
// next, by `depthAt(t)`, from 0 to 1. It comes last, when every kick and all
// that goes on the bus has been played.
export function pump(depthAt) {
  kicks.sort((a, b) => a - b)
  let last = -1
  for (let n = 0; n < N; n++) {
    const t = n / SR
    while (last + 1 < kicks.length && kicks[last + 1] <= t) last++
    const since = last >= 0 ? t - kicks[last] : Infinity
    const duck = 1 - depthAt(t) * clamp(since / 0.003) * Math.exp(-since / 0.075)
    left[n] += busL[n] * duck
    right[n] += busR[n] * duck
    send[n] += busSend[n] * duck
  }
}
