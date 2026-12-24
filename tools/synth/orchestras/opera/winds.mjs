// What is blown in the opera's orchestra: the brass, and the oboe the others
// tune to.
import { toBus } from '../../instruments/hardcore.mjs'
import { rand } from '../../noise.mjs'
import { SR, clamp, mtof, openingLowPass, panOf, sawAt, smoothstep } from '../../numbers.mjs'

// The brass: two horns a hair apart, a saw through a filter that opens as the
// note swells, wider the harder it is blown (`blow`, 0 to 1).
export function brass(t0, dur, midi, gain, pan, blow = 1) {
  const start = Math.round(t0 * SR)
  const len = Math.round((dur + 0.25) * SR)
  for (const side of [-1, 1]) {
    const f0 = mtof(midi) * Math.pow(2, (side * 5) / 1200)
    const [gl, gr] = panOf(pan + side * 0.25)
    let ph = rand()
    const bell = openingLowPass()
    for (let n = 0; n < len; n++) {
      const t = n / SR
      let env = smoothstep(clamp(t / 0.03)) * (0.75 + 0.25 * Math.exp(-t * 7))
      if (t > dur) env *= Math.exp(-(t - dur) / 0.05)
      const dt = (f0 * Math.pow(2, (-45 * Math.exp(-t / 0.025) + 9 * Math.sin(2 * Math.PI * 5.2 * t) * clamp((t - 0.25) / 0.4)) / 1200)) / SR
      ph += dt
      if (ph >= 1) ph -= 1
      const s = bell(sawAt(ph, dt), Math.min(7000, f0 * (1.5 + 7 * blow * env * env))) * env * gain
      toBus(start + n, s * gl, s * gr, 0.4)
    }
  }
}

// The oboe's A, held from `t0` until `t1`, where it has died away.
export function oboe(t0, t1) {
  const start = Math.round(t0 * SR)
  const phases = new Float64Array(12)
  const [gl, gr] = panOf(0.1)
  for (let n = 0; n < (t1 - t0) * SR; n++) {
    const t = n / SR
    const f = mtof(69) * (1 + 0.002 * Math.sin(2 * Math.PI * 5 * t) * clamp((t - 0.4) / 0.5))
    let s = 0
    for (let h = 1; h <= 11; h++) {
      phases[h] += (2 * Math.PI * h * f) / SR
      s += (Math.sin(phases[h]) / Math.pow(h, 0.8)) * (1 + 1.6 * Math.exp(-(((h * f - 1300) / 500) ** 2)))
    }
    s *= 0.08 * smoothstep(clamp(t / 0.12)) * clamp((t1 - t0 - t) / 0.9)
    toBus(start + n, s * gl, s * gr, 0.5)
  }
}
