// What keeps time in the opera's orchestra: the kettledrums, the side drum, the
// plates, the baton and the cannon; and of its second band the bass and the
// hats (its kick is in instruments/hardcore.mjs).
import { toBus } from '../../instruments/hardcore.mjs'
import { noise, rand, thinNoise } from '../../noise.mjs'
import { SR, clamp, lowPass, mtof, panOf, sawAt } from '../../numbers.mjs'

// A kettledrum: the partials of a skin over a copper bowl, [ratio, level, decay], the
// sooner gone the higher their decay, sliding down as it settles, and the felt of the
// stick; `short` times quicker to die.
const SKIN = [[1, 1, 3.4], [1.5, 0.6, 4.6], [1.99, 0.35, 6.5], [2.44, 0.2, 9], [2.9, 0.12, 12]]
export function kettledrum(t0, midi, gain, short = 1) {
  const start = Math.round(t0 * SR)
  const f0 = mtof(midi)
  const phases = new Float64Array(SKIN.length)
  const felt = lowPass(900)
  let soft = 0
  const [gl, gr] = panOf(0.15)
  for (let n = 0; n < (1.1 / short) * SR; n++) {
    const t = n / SR
    const f = f0 * (1 + 0.06 * Math.exp(-t * 28))
    soft += felt * (noise() - soft)
    let s = soft * 2 * Math.exp(-t * 90)
    SKIN.forEach(([ratio, level, decay], i) => {
      phases[i] += (2 * Math.PI * f * ratio) / SR
      s += level * Math.sin(phases[i]) * Math.exp(-t * decay * short)
    })
    s *= gain * clamp(t / 0.002) * clamp((1.1 / short - t) / 0.05)
    toBus(start + n, s * gl, s * gr, 0.3)
  }
}
// A kettledrum is tuned: a chord's root in the octave it has, C to B (midi 36 to 47).
export const kettleOf = r => (r < 36 ? r + 12 : r > 47 ? r - 12 : r)
// Two sticks on it from `t0` to `t1`, from a whisper to a thunder.
export function thunder(t0, t1, midi, gain, from = 0.12) {
  const strokes = Math.round((t1 - t0) * 15)
  for (let k = 0; k < strokes; k++) {
    const u = k / strokes
    kettledrum(t0 + (k / strokes) * (t1 - t0) + rand() * 0.008, midi, gain * (from + (1 - from) * u * u), 2.2)
  }
}

// Noise with its lows taken out, down to about a third in `decay` seconds: short for a
// hat, long for the plates clashed; `swell` seconds it takes to come up.
export function hiss(t0, gain, decay, pan, wet, swell = 0) {
  const start = Math.round(t0 * SR)
  const [gl, gr] = panOf(pan)
  const thin = thinNoise()
  let before = 0
  for (let n = 0; n < (swell + decay * 6) * SR; n++) {
    const t = n / SR
    const d1 = thin()
    const d2 = d1 - before
    before = d1
    const ring = decay > 0.3 ? 0.8 + 0.2 * Math.sin(2 * Math.PI * 3.1 * t) : 1
    const env = t < swell ? (t / swell) ** 3 : Math.exp(-(t - swell) / decay) * clamp(t / 0.001)
    const s = (decay > 0.3 ? d1 * 0.8 + d2 * 0.3 : d2) * env * ring * gain
    toBus(start + n, s * gl, s * gr, wet)
  }
}
// The plates clashed, one on each side.
export function clash(t0, gain) {
  hiss(t0, gain, 0.75, -0.35, 0.4)
  hiss(t0 + 0.006, gain * 0.8, 0.6, 0.4, 0.4)
}
// The side drum: its skin and its wires.
export function snare(t0, gain) {
  const start = Math.round(t0 * SR)
  const [gl, gr] = panOf(-0.12)
  const wires = thinNoise()
  for (let n = 0; n < 0.15 * SR; n++) {
    const t = n / SR
    const s = (wires() * 0.55 * Math.exp(-t * 32) + Math.sin(2 * Math.PI * 210 * t) * 0.35 * Math.exp(-t * 40)) * gain
    toBus(start + n, s * gl, s * gr, 0.35)
  }
}
// The baton, tapped on the wood of its stand.
export function tapped(t0, gain) {
  const start = Math.round(t0 * SR)
  for (let n = 0; n < 0.12 * SR; n++) {
    const t = n / SR
    const s = Math.sin(2 * Math.PI * 1480 * t) * Math.exp(-t * 85) + 0.6 * Math.sin(2 * Math.PI * 2310 * t) * Math.exp(-t * 110) + noise() * 0.6 * Math.exp(-t * 500)
    toBus(start + n, s * gain * 0.75, s * gain * 0.65, 0.5)
  }
}
// The cannon, out in the square: a thud that sinks, and its smoke.
export function cannon(t0, gain) {
  const start = Math.round(t0 * SR)
  let ph = 0
  let y1 = 0
  let y2 = 0
  for (let n = 0; n < 1.5 * SR; n++) {
    const t = n / SR
    ph += (2 * Math.PI * (31 + 65 * Math.exp(-t * 14))) / SR
    const a = lowPass(180 + 1500 * Math.exp(-t * 9))
    y1 += a * (noise() - y1)
    y2 += a * (y1 - y2)
    const s = (Math.sin(ph) * 0.8 * Math.exp(-t * 3.2) + y2 * 2.6 * Math.exp(-t * 3)) * gain * clamp(t / 0.002)
    toBus(start + n, s, s, 0.5)
  }
}

// The bass between the kicks: a saw and its octave, darkened, short.
export function bass(t0, midi, gain) {
  const start = Math.round(t0 * SR)
  const a = lowPass(850)
  const steps = [mtof(midi) / SR, mtof(midi + 12) / SR]
  const phases = [0, 0.3]
  let y1 = 0
  let y2 = 0
  for (let n = 0; n < 0.2 * SR; n++) {
    const t = n / SR
    let x = 0
    steps.forEach((dt, i) => {
      phases[i] += dt
      if (phases[i] >= 1) phases[i] -= 1
      x += sawAt(phases[i], dt) * (i ? 0.4 : 1)
    })
    y1 += a * (x - y1)
    y2 += a * (y1 - y2)
    const s = y2 * clamp(t / 0.003) * Math.exp(-t / 0.09) * gain
    toBus(start + n, s * 0.7, s * 0.7, 0.05)
  }
}
