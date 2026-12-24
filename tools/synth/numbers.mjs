// The small maths of the engine: the sample rates, curves, notes to pitches,
// the generator of noise, where a sound stands between left and right, and the
// waves and filters more than one module uses. Nothing here knows the song.

// Samples a second: of the recording, and of the voice, made at half of it.
export const SR = 44100
export const VSR = 22050

export const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x))
export const smoothstep = x => x * x * (3 - 2 * x)
// The pitch of a MIDI note, in Hz.
export const mtof = m => 440 * Math.pow(2, (m - 69) / 12)

// A generator of numbers from 0 to 1 with no order to be heard in them: the
// same seed gives the same ones, so a song rendered again is the same to the bit.
export function mulberry32(a) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// How much of a sound each side gets, left and right, when it stands at `p`
// between them, from -1 to 1.
export function panOf(p) {
  const angle = ((clamp(p, -1, 1) + 1) * Math.PI) / 4
  return [Math.cos(angle), Math.sin(angle)]
}

// A saw at the point `ph` of its turn, moving by `dt` turns a sample, with its
// corners rounded (polyBLEP), so it does not alias.
export function sawAt(ph, dt) {
  let s = 2 * ph - 1
  if (ph < dt) {
    const x = ph / dt
    s -= x + x - x * x - 1
  } else if (ph > 1 - dt) {
    const x = (ph - 1) / dt
    s -= x * x + x + x + 1
  }
  return s
}

// How far a low-pass at `f` Hz moves at each sample towards what comes in:
// `y += lowPass(f) * (x - y)`.
export const lowPass = f => 1 - Math.exp((-2 * Math.PI * f) / SR)

// A saw at `f` Hz darkened, two low-passes at `cut` Hz one after the other: starts at
// the point `ph` of its turn, and gives its next sample at each call.
export function darkSaw(f, cut, ph) {
  const a = lowPass(cut)
  const dt = f / SR
  let y1 = 0
  let y2 = 0
  return () => {
    ph += dt
    if (ph >= 1) ph -= 1
    y1 += a * (2 * ph - 1 - y1)
    y2 += a * (y1 - y2)
    return y2
  }
}

// A low-pass that opens and closes while it sounds, as a horn does the harder it is
// blown (a state-variable filter): gives `x` through it, cut at `f` Hz.
export function openingLowPass() {
  let low = 0
  let band = 0
  return (x, f) => {
    const k = 2 * Math.sin((Math.PI * f) / SR)
    low += k * band
    band += k * (x - low - 0.9 * band)
    return low
  }
}

// A resonance at `f` Hz, `width` Hz wide; the same one moved while it sounds;
// and a sample sent through it.
export const resonator = (f, width) => retune({ g: 0, b1: 0, b2: 0, y1: 0, y2: 0 }, f, width)
export function retune(res, f, width) {
  const r = Math.exp((-Math.PI * width) / SR)
  res.g = 1 - r
  res.b1 = 2 * r * Math.cos((2 * Math.PI * f) / SR)
  res.b2 = -r * r
  return res
}
export function resonate(res, x) {
  const y = res.g * x + res.b1 * res.y1 + res.b2 * res.y2
  res.y2 = res.y1
  res.y1 = y
  return y
}
