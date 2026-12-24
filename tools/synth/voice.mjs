// The voice: formant synthesis, from the spelling of a syllable to its samples.
// Each sound is a set of five resonances (formants) the voice passes through;
// consonants add bursts and hiss of filtered noise, or a brief murmur.
//
// This voice is as its author wants it: not to be changed, here or in singing.mjs, nor a
// change proposed, unless they ask for it in so many words. A new voice is one more
// style (STYLES in ../profiles.mjs) with its own sounds here, used only in that style,
// as those with a + are.
import { noise } from './noise.mjs'
import { VSR, clamp, mulberry32, smoothstep } from './numbers.mjs'
import { ADVANCED } from './score.mjs'

// ---------- the sounds ----------
// `F`: where the five resonances are, and `B`, how wide each is, in Hz; a fricative has
// those of the vowel beside it, a stop gets its own from its `locus` (see `plan`).
// `dur`, `closure` and `burst`: how long the sound or its parts last, in seconds.
// `av`: how much voice is in it, 1 in a held vowel; `voiceBar`, how much is heard behind
// a stop while it is closed. `an`: how much hiss, 1 as loud as a held "a", and it is noise
// around `nf` Hz, `nb` Hz wide. `tap`: the r is a beat of the tongue.
const VOWELS = {
  a: { F: [800, 1200, 2500, 3500, 4500], B: [80, 90, 120, 150, 200] },
  e: { F: [450, 1900, 2550, 3500, 4500], B: [70, 100, 120, 150, 200] },
  i: { F: [300, 2300, 3000, 3700, 4500], B: [60, 100, 120, 150, 200] },
  o: { F: [500, 900, 2500, 3500, 4500], B: [70, 80, 120, 150, 200] },
  u: { F: [330, 700, 2400, 3500, 4500], B: [60, 80, 120, 150, 200] },
}
// A name with a + is the advanced style's own, apart so the classic style never meets it.
const SONORANTS = {
  m: { dur: 0.07, av: 0.3, F: [250, 1100, 2300, 3300, 4300], B: [100, 300, 300, 300, 300] },
  n: { dur: 0.06, av: 0.3, F: [250, 1700, 2600, 3500, 4500], B: [100, 300, 300, 300, 300] },
  l: { dur: 0.05, av: 0.55, F: [360, 1300, 2700, 3500, 4500], B: [80, 150, 200, 250, 300] },
  r: { dur: 0.05, av: 0.5, F: [450, 1300, 1700, 3500, 4500], B: [80, 150, 200, 250, 300], tap: true },
  'gn+': { dur: 0.08, av: 0.3, F: [250, 2000, 2700, 3500, 4500], B: [100, 300, 300, 300, 300] },
  'gli+': { dur: 0.07, av: 0.5, F: [300, 2000, 2800, 3500, 4500], B: [80, 150, 200, 250, 300] },
}
const FRICATIVES = {
  s: { dur: 0.085, an: 0.45, nf: 6000, nb: 3000 },
  f: { dur: 0.07, an: 0.15, nf: 4500, nb: 5000 },
  'v+': { dur: 0.06, an: 0.12, nf: 4000, nb: 5000, av: 0.35 },
}
const STOPS = {
  p: { closure: 0.045, burst: 0.012, an: 0.3, nf: 1000, nb: 1500, locus: 800 },
  t: { closure: 0.035, burst: 0.015, an: 0.45, nf: 4500, nb: 3000, locus: 1800 },
  d: { closure: 0.03, burst: 0.01, an: 0.25, nf: 3800, nb: 3000, locus: 1700, voiceBar: 0.1 },
  k: { closure: 0.04, burst: 0.02, an: 0.4, nf: 2200, nb: 1500, locus: 2000 },
  C: { closure: 0.03, burst: 0.07, an: 0.4, nf: 3300, nb: 2500, locus: 2000 }, // the c of c'è
  'b+': { closure: 0.04, burst: 0.008, an: 0.15, nf: 900, nb: 1500, locus: 800, voiceBar: 0.15 },
  'g+': { closure: 0.035, burst: 0.015, an: 0.25, nf: 2000, nb: 1500, locus: 2000, voiceBar: 0.12 },
  'G+': { closure: 0.03, burst: 0.06, an: 0.3, nf: 3000, nb: 2500, locus: 2000, voiceBar: 0.12 }, // the g of gelato
  'z+': { closure: 0.03, burst: 0.07, an: 0.35, nf: 6000, nb: 3000, locus: 1800, voiceBar: 0.08 },
}
const isVowel = p => p in VOWELS

// Italian spelling to the sounds above.
function phonemes(s) {
  const out = []
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    const next = s[i + 1]
    if (c === 'h') continue
    if (ADVANCED) {
      if (c === 'g' && next === 'h') { out.push('g+'); i++; continue }
      if (c === 'g' && next === 'n') { out.push('gn+'); i++; continue }
      if (c === 'g' && next === 'l' && s[i + 2] === 'i') { out.push('gli+'); i++; continue }
      if (c === 'g' && (next === 'e' || next === 'i')) { out.push('G+'); continue }
      if (c === 'g' || c === 'b' || c === 'v' || c === 'z') { out.push(`${c}+`); continue }
    }
    if (c === 'c' && next === 'h') { out.push('k'); i++; continue }
    if (c === 'c' && (next === 'e' || next === 'i')) { out.push('C'); continue }
    if (c === 'c' || c === 'q') { out.push('k'); continue }
    out.push(c)
  }
  return out
}

// The vowels of a syllable, and which of them holds the note: a leading i or u
// before another vowel glides into it.
function nucleusOf(ph) {
  const vowels = ph.filter(isVowel)
  const index = vowels.length > 1 && (vowels[0] === 'i' || vowels[0] === 'u') ? 1 : 0
  return { vowels, index }
}
export function heldVowel(sing) {
  const { vowels, index } = nucleusOf(phonemes(sing))
  return vowels[index]
}

// ---------- a syllable in pieces ----------
// The syllable as timed pieces: the consonants before its vowels, a vowel gliding into
// the held one, the held one, those it glides off to, the consonants after.
function plan(ph, Ds) {
  const first = ph.findIndex(isVowel)
  const last = ph.findLastIndex(isVowel)
  const { vowels, index } = nucleusOf(ph)
  const firstVowel = VOWELS[vowels[0]]
  const lastVowel = VOWELS[vowels[vowels.length - 1]]
  // What tells one stop from another is where the second resonance comes from: its
  // own place in the mouth.
  const locusOf = locus => ({
    F: [250, 0.6 * locus + 0.4 * firstVowel.F[1], firstVowel.F[2], firstVowel.F[3], firstVowel.F[4]],
    B: [90, 120, 150, 200, 250],
  })
  // A consonant by a vowel: a sonorant hums, a fricative hisses, a stop closes
  // and bursts; a letter this voice style does not sing is skipped.
  const consonant = (c, vowel) => {
    if (c in STOPS) {
      const s = STOPS[c]
      const L = locusOf(s.locus)
      return [
        { dur: s.closure, F: L.F, B: L.B, av: s.voiceBar ?? 0, an: 0 },
        { dur: s.burst, F: L.F, B: L.B, av: 0, an: s.an, nf: s.nf, nb: s.nb },
      ]
    }
    if (c in FRICATIVES) {
      const s = FRICATIVES[c]
      return [{ dur: s.dur, F: vowel.F, B: vowel.B, av: s.av ?? 0, an: s.an, nf: s.nf, nb: s.nb }]
    }
    if (c in SONORANTS) {
      const s = SONORANTS[c]
      return [{ dur: s.dur, F: s.F, B: s.B, av: s.av, an: 0, tap: s.tap }]
    }
    return []
  }
  const pieces = [
    ...ph.slice(0, first).flatMap(c => consonant(c, firstVowel)),
    ...vowels.map((v, i) => {
      const { F, B } = VOWELS[v]
      if (i < index) return { dur: 0.06, F, B, av: 0.85, an: 0 }
      if (i === index) return { dur: null, F, B, av: 1, an: 0, isNucleus: true }
      return { dur: 0.07, F, B, av: 0.9, an: 0 }
    }),
    ...ph.slice(last + 1).flatMap(c => consonant(c, lastVowel)),
  ]
  // The held vowel takes what the others leave: at least two fifths of the
  // syllable, the others squeezed if they ask for more.
  const fixed = pieces.reduce((sum, p) => sum + (p.dur ?? 0), 0)
  const scale = fixed > 0.6 * Ds ? (0.6 * Ds) / fixed : 1
  let t = 0
  return pieces.map(p => {
    const dur = p.dur === null ? Ds - fixed * scale : p.dur * scale
    const seg = { ...p, t0: t, t1: t + dur }
    t += dur
    return seg
  })
}

// ---------- from pieces to samples ----------
// A resonance of the voice, at its own sample rate: how much of what comes in
// and of the last two samples goes into the next.
function coeffs(F, B) {
  const T = 1 / VSR
  const c = -Math.exp(-2 * Math.PI * B * T)
  const b = 2 * Math.exp(-Math.PI * B * T) * Math.cos(2 * Math.PI * F * T)
  return [1 - b - c, b, c]
}
// One sample `x` through the resonance `cf`, `last` the two that came out before.
function through(cf, last, x) {
  const [a, b, c] = cf
  const y = a * x + b * last[0] + c * last[1]
  last[1] = last[0]
  last[0] = y
  return y
}

// What brings noise through each resonance to the same loudness.
const noiseGains = new Map()
function noiseNorm(nf, nb) {
  const key = `${nf}/${nb}`
  if (!noiseGains.has(key)) {
    const cf = coeffs(nf, nb)
    const last = [0, 0]
    const r = mulberry32(1)
    let ss = 0
    for (let i = 0; i < 8000; i++) {
      const y = through(cf, last, r() * 2 - 1)
      ss += y * y
    }
    noiseGains.set(key, 1 / Math.sqrt(ss / 8000))
  }
  return noiseGains.get(key)
}

// How loud a held "a" comes out of its resonances: the hiss of the consonants is
// set against it. The voice sings one before the song to find it (`warmUp`),
// which draws from the song's noise, so it has to come before anything else that sounds.
let VREF = 1
export function warmUp() {
  const { F, B } = VOWELS.a
  const probe = synthSyllable([{ t0: 0, t1: 0.5, F, B, av: 1, an: 0 }], 0.5, () => 330)
  let ss = 0
  for (let i = 2000; i < 9000; i++) ss += probe[i] ** 2
  VREF = Math.sqrt(ss / 7000)
}

// The samples of a syllable's pieces, sung for `Ds` seconds: each piece passes into the
// next over 35 ms. The resonances and the pitch move every CTRL samples, not at each one.
const CTRL = 32
function synthSyllable(segs, Ds, pitch) {
  const n = Math.ceil(Ds * VSR)
  const out = new Float32Array(n)
  const state = Array.from({ length: 5 }, () => [0, 0])
  const phases = new Float64Array(64)
  const smooth = 1 - Math.exp(-1 / (0.006 * VSR))
  let k = 0
  let cf = []
  let nfc = null
  const hissed = [0, 0]
  let av = 0
  let an = 0
  let avS = 0
  let anS = 0
  let gainNoise = 0
  let f0 = 220
  for (let i = 0; i < n; i++) {
    const t = i / VSR
    if (i % CTRL === 0) {
      while (k < segs.length - 1 && t >= segs[k].t1) k++
      const s = segs[k]
      const p = segs[k - 1]
      const w = p ? smoothstep(clamp((t - s.t0) / 0.035)) : 1
      cf = s.F.map((f, j) => coeffs(p ? p.F[j] * (1 - w) + f * w : f, p ? p.B[j] * (1 - w) + s.B[j] * w : s.B[j]))
      av = s.av
      if (s.tap) av *= 1 - 0.85 * Math.exp(-(((t - (s.t0 + s.t1) / 2) / 0.008) ** 2))
      an = s.an
      if (s.an > 0) {
        nfc = coeffs(s.nf, s.nb)
        gainNoise = noiseNorm(s.nf, s.nb)
      }
      f0 = pitch(t)
    }
    avS += (av - avS) * smooth
    anS += (an - anS) * smooth
    // The voice itself: a saw, as many harmonics as fit under 9 kHz, and a little breath.
    const H = Math.min(63, Math.floor(9000 / f0))
    let src = 0
    for (let h = 1; h < 64; h++) {
      phases[h] += (2 * Math.PI * h * f0) / VSR
      if (h <= H) src += Math.sin(phases[h]) / h
    }
    let x = (src + noise() * 0.02) * avS
    for (let j = 0; j < 5; j++) x = through(cf[j], state[j], x)
    // The hiss of a consonant, beside it.
    if (nfc) x += through(nfc, hissed, noise()) * gainNoise * anS * VREF
    out[i] = x * clamp(t / 0.015) * clamp((Ds - t) / 0.04)
  }
  return out
}

// A syllable sung for `Ds` seconds, `pitch(t)` its pitch in Hz at each moment of
// it: its samples, at VSR, and the level that makes its held vowel as loud as
// every other, its consonants in proportion.
export function singSyllable(sing, Ds, pitch) {
  const segs = plan(phonemes(sing), Ds)
  const samples = synthSyllable(segs, Ds, pitch)
  const nucleus = segs.find(s => s.isNucleus)
  let ss = 0
  let count = 0
  for (let i = Math.round(nucleus.t0 * VSR); i < Math.round(nucleus.t1 * VSR) && i < samples.length; i++) {
    ss += samples[i] ** 2
    count++
  }
  return { samples, level: Math.min(4, 1 / (Math.sqrt(ss / Math.max(1, count)) + 1e-9)) }
}
