// A choir singing "ah", as the ancient orchestra and the opera share it; how it
// swells, how loud it is and where it stands is each one's own.
import { rand } from '../noise.mjs'
import { SR } from '../numbers.mjs'

// The vowel "ah" as a choir sings it: where its four resonances are and how wide each
// is, in Hz, and how loud.
const AH = { F: [750, 1150, 2600, 3300], B: [90, 110, 140, 180], G: [1, 0.55, 0.25, 0.15] }

// One singer at `f0` Hz, swaying by `depth` cents `rate` times a second: gives
// its sample at the second `t`, asked one sample after the other.
export function singer(f0, depth, rate) {
  const H = Math.floor(4500 / f0)
  const amps = []
  for (let h = 1; h <= H; h++) {
    let a = 0
    for (let k = 0; k < 4; k++) a += AH.G[k] / (1 + ((h * f0 - AH.F[k]) / AH.B[k]) ** 2)
    amps.push(a / Math.pow(h, 0.3))
  }
  const phases = new Float64Array(H + 1)
  const wob = rand() * 6
  return t => {
    const f = f0 * Math.pow(2, (depth * Math.sin(2 * Math.PI * rate * t + wob)) / 1200)
    let s = 0
    for (let h = 1; h <= H; h++) {
      phases[h] += (2 * Math.PI * h * f) / SR
      s += Math.sin(phases[h]) * amps[h - 1]
    }
    return s
  }
}
