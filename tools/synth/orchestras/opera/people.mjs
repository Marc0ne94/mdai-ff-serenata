// The people of the opera: the choir, the Claudes who sing along with the
// singer's own voice made again, and the house, which claps and shouts.
import { singer } from '../../instruments/choir.mjs'
import { toBus } from '../../instruments/hardcore.mjs'
import { noise, rand } from '../../noise.mjs'
import { SR, VSR, clamp, mtof, panOf, resonate, resonator, smoothstep } from '../../numbers.mjs'
import { N } from '../../score.mjs'
import { singSyllable } from '../../voice.mjs'

// A chord sung "ah", two singers to each note, one on each side.
export function choir(t0, t1, midis, gain) {
  const start = Math.round(t0 * SR)
  const end = Math.min(N, Math.round((t1 + 1) * SR))
  for (const midi of midis) {
    for (const cents of [-6, 6]) {
      const ah = singer(mtof(midi) * Math.pow(2, cents / 1200), 9, 4.7)
      const [gl, gr] = panOf(cents < 0 ? -0.6 : 0.6)
      for (let n = start; n < end; n++) {
        const t = (n - start) / SR
        const s = ah(t) * (smoothstep(clamp(t / 0.35)) * (n / SR > t1 ? Math.exp(-(n / SR - t1) / 0.2) : 1) * gain)
        toBus(n, s * gl, s * gr, 0.65)
      }
    }
  }
}

// Words in the singer's own voice (see voice.mjs), at any pitch: each
// [spelling, length in seconds, the pitch at a moment of it, in Hz].
export function voices(t0, words, gain, pan, wet) {
  const [gl, gr] = panOf(pan)
  let at = t0
  for (const [sing, dur, pitch] of words) {
    const { samples, level } = singSyllable(sing, dur, pitch)
    const loud = gain * level
    const start = Math.round(at * SR)
    for (let n = 0; n < dur * SR; n++) {
      const x = (n * VSR) / SR
      const i = Math.floor(x)
      const s = (samples[i] * (1 - x + i) + (samples[i + 1] ?? 0) * (x - i)) * loud
      toBus(start + n, s * gl, s * gr, wet)
    }
    at += dur
  }
}
// A shout from the boxes, falling as shouts do: each word [spelling, length,
// semitones over `midi`].
export const shout = (t0, words, midi, gain, pan) =>
  voices(t0, words.map(([sing, dur, up]) => [sing, dur, t => mtof(midi + up) * Math.pow(2, (-3 * clamp(t / dur)) / 12)]), gain, pan, 0.6)

// The house: `hands` people, each clapping at a pace of their own, from `t0`,
// more and more of them over `rise` seconds, to `t1`.
export function applause(t0, t1, hands, rise, gain) {
  for (let k = 0; k < hands; k++) {
    const [pace, far, pan] = [0.19 + rand() * 0.12, 0.3 + 0.7 * rand(), rand() * 1.8 - 0.9]
    const f = 1200 + rand() * 1800
    const [gl, gr] = panOf(pan)
    const until = t1 - rand() * rise * 0.6
    for (let t = t0 + rand() * rise; t < until; t += pace * (0.92 + rand() * 0.16)) {
      const start = Math.round(t * SR)
      const loud = gain * far * (0.7 + 0.3 * rand())
      const palms = resonator(f, 700)
      for (let n = 0; n < 0.035 * SR; n++) {
        const s = resonate(palms, noise()) * Math.exp(-n / (0.007 * SR)) * loud
        toBus(start + n, s * gl, s * gr, 0.5)
      }
    }
  }
}
