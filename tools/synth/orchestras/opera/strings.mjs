// The strings of the opera's orchestra. Bowed, a few saws some cents apart on
// each note, each with a vibrato of its own, darkened by the wood: held,
// trembling, or bounced short (spiccato). Plucked, they are the pizzicato, the
// harp and the harpsichord.
import { toBus } from '../../instruments/hardcore.mjs'
import { letRing } from '../../instruments/plucked.mjs'
import { noise, rand } from '../../noise.mjs'
import { SR, clamp, lowPass, mtof, panOf, resonate, resonator, sawAt, smoothstep } from '../../numbers.mjs'

// A section of strings on one note, `dur` long: the bows, two or more, a few
// cents apart across `width` of the stage. `attack` and `release`, in seconds,
// make it held or bounced; `cut` is how bright; `tremble` strokes a second;
// `slide` semitones it climbs by its end; `swell` how loud it starts, of what
// it ends at.
export function bowed(t0, dur, midi, gain, pan, { attack = 0.12, release = 0.18, cut = 2400, tremble = 0, slide = 0, swell = 1, bows = 4, width = 0.5 }) {
  const start = Math.round(t0 * SR)
  const len = Math.round((dur + 5 * release) * SR)
  const a = lowPass(cut)
  const loud = gain / Math.sqrt(bows)
  for (let b = 0; b < bows; b++) {
    const apart = (2 * b) / (bows - 1) - 1
    const f0 = mtof(midi) * Math.pow(2, (apart * 9 + (rand() - 0.5) * 4) / 1200)
    const [gl, gr] = panOf(pan + apart * width)
    const [wob, rate] = [rand() * 6, 5 + rand()]
    let ph = rand()
    let y1 = 0
    let y2 = 0
    for (let n = 0; n < len; n++) {
      const t = n / SR
      const u = Math.min(1, t / dur)
      const vib = 0.0035 * Math.sin(2 * Math.PI * rate * t + wob) * clamp((t - 0.12) / 0.3)
      const dt = (f0 * (1 + vib) * (slide ? Math.pow(2, (slide * u) / 12) : 1)) / SR
      ph += dt
      if (ph >= 1) ph -= 1
      y1 += a * (sawAt(ph, dt) - y1)
      y2 += a * (y1 - y2)
      let env = smoothstep(clamp(t / attack)) * (t > dur ? Math.exp(-(t - dur) / release) : 1) * (swell + (1 - swell) * u * u)
      if (tremble) env *= 0.35 + 0.65 * Math.abs(Math.sin(Math.PI * tremble * t + wob))
      const s = (y2 * 0.75 + (y1 - y2) * 0.5) * env * loud
      toBus(start + n, s * gl, s * gr, 0.45)
    }
  }
}
// Bounced off the string, short, with the bite of the bow.
export function bounced(t0, midi, gain, pan, cut) {
  bowed(t0, 0.035, midi, gain, pan, { attack: 0.004, release: 0.045, cut, bows: 3, width: 0.35 })
}

// A string plucked: a burst of noise, softened by `dark` (0 to 1), left to ring
// for `ring` seconds; its wood hums under it.
export function plucked(t0, midi, gain, pan, { ring, dark = 0.5, wood = 0.8, wet = 0.4 }) {
  const f = mtof(midi)
  const len = Math.round((ring + 0.05) * SR)
  const y = new Float32Array(len)
  const burst = Math.ceil(SR / f)
  let soft = 0
  let mean = 0
  for (let n = 0; n < burst && n < len; n++) {
    soft += (1 - dark) * (noise() - soft)
    y[n] = soft
    mean += soft / burst
  }
  for (let n = 0; n < burst && n < len; n++) y[n] -= mean
  letRing(y, f, ring)
  const body = resonator(260, 90)
  const start = Math.round(t0 * SR)
  const [gl, gr] = panOf(pan)
  for (let n = 0; n < len; n++) {
    const s = (y[n] + resonate(body, y[n]) * wood) * gain * clamp(n / (0.0015 * SR)) * clamp((len - n) / (0.04 * SR))
    toBus(start + n, s * gl, s * gr, wet)
  }
}
// The harpsichord: two bright strings to a key, the second an octave up; a
// chord is rolled, low to high.
export function harpsichord(t0, midis, gain) {
  midis.forEach((midi, i) => {
    const t = t0 + i * 0.028
    const pan = clamp((midi - 62) / 40, -0.35, 0.35)
    plucked(t, midi, gain, pan, { ring: 1.5, dark: 0.05, wood: 0.3, wet: 0.3 })
    plucked(t + 0.004, midi + 12, gain * 0.5, pan, { ring: 1, dark: 0.05, wood: 0, wet: 0.3 })
  })
}
