// The ancient orchestra: a plucked lyre, with a plectrum or with the fingertips
// as the sound profile says; a reed, the aulos, which has a tune of its own
// before the voice and after it, doubles the voice softly in between, and may be a
// second voice where a song wants one (`reed`: intro, outro, answers); frame drums
// (a deep doum, a dry tek, a jingle); a choir singing "ah"; and a drone held under
// it all (`drone`, midi numbers).
// Its arrangement on the form: the drone from start to end, swelling once the
// voice comes in; the lyre from the first bar, with a low pluck on the root under
// it from where the bass enters (`build`; bar 2 in a song that does not say); the
// choir from where the pad does and the drums from where they do (bar 6), up to
// the outro, both fuller in the drops; with them, a roll of the jingle where a drop
// starts and on the last bar of the last. In a break choir and drums rest, and the lyre
// keeps to the first and the third beat. In a song's silence nobody plays:
// strings and choir ring out, the drone dies away, and is back as it ends, unless the
// song keeps it (`keepsDrone`).
import { singer } from '../instruments/choir.mjs'
import { centre, keptEachTurn, letRing } from '../instruments/plucked.mjs'
import { addStereo } from '../mix.mjs'
import { noise, sizzle, thinNoise } from '../noise.mjs'
import { SR, clamp, lowPass, mtof, resonate, resonator, smoothstep } from '../numbers.mjs'
import { BAR, BASS_BAR, BEAT, CRASH_BARS, DRONE, DRUMS_BAR, DURATION, INTRO_BARS, KEEPS_DRONE, LAST_BAR, LYRE, N, OUTRO_BAR, PAD_BAR, REED, SEGMENTS, SILENCE, TAIL, isBreak, isDrop, isSilent, timed } from '../score.mjs'
import { melody } from '../singing.mjs'

// ---------- the instruments ----------
// The lyre plucked with a plectrum: a burst of noise circling the string's
// loop; bright, as the lyre was first made.
function lyrePlettro(t0, midi, gain, pan, ring = 2.4) {
  const f = mtof(midi)
  const len = Math.round(ring * SR)
  const y = new Float32Array(len)
  const burst = Math.ceil(SR / f)
  let prev = 0
  for (let n = 0; n < burst && n < len; n++) {
    prev = prev * 0.45 + noise() * 0.55
    y[n] = prev
  }
  letRing(y, f, ring)
  const start = Math.round(t0 * SR)
  for (let n = 0; n < len; n++) addStereo(start + n, y[n] * gain * clamp((len - n) / (0.05 * SR)), pan, 0.4)
}

// The lyre's gut string plucked by a fingertip: the string pulled into a
// triangle (a quarter of the way along) with a breath of noise, a loop that
// softens it three points at a time so its highs die early, then the wooden
// body: two low resonances and a gentle cut of what is left high.
function lyreDita(t0, midi, gain, pan, ring = 2.4) {
  const f = mtof(midi)
  const period = SR / f
  const len = Math.round(ring * SR)
  const y = new Float32Array(len)
  const burst = Math.ceil(period)
  for (let n = 0; n < burst && n < len; n++) {
    const x = n / period
    const tri = x < 0.25 ? x / 0.25 : (1 - x) / 0.75
    y[n] = tri + noise() * 0.06
  }
  centre(y, burst)
  const kept = keptEachTurn(f, ring)
  const at = x => {
    const i = Math.floor(x)
    const fr = x - i
    return (y[i] ?? 0) * (1 - fr) + y[i + 1] * fr
  }
  for (let n = burst; n < len; n++) {
    const x = n - period
    y[n] = kept * (0.25 * at(x - 1) + 0.5 * at(x) + 0.25 * at(x + 1))
  }
  const cut = lowPass(2600)
  const body = [resonator(230, 60), resonator(480, 60)]
  let low = 0
  const start = Math.round(t0 * SR)
  for (let n = 0; n < len; n++) {
    low += cut * (y[n] - low)
    let wood = 0
    for (const res of body) wood += resonate(res, low)
    const s = low * 0.8 + wood * 0.6
    const env = clamp(n / (0.004 * SR)) * clamp((len - n) / (0.05 * SR))
    addStereo(start + n, s * gain * env, pan, 0.4)
  }
}

const lyre = LYRE === 'dita' ? lyreDita : lyrePlettro

// The reed: its odd harmonics louder than the even ones, a nasal peak, breath, and a
// vibrato of `sway` turns a second.
function reed(t0, midi, dur, gain, pan = 0.15, sway = 5.2) {
  const f0 = mtof(midi)
  const start = Math.round(t0 * SR)
  const len = Math.round((dur + 0.15) * SR)
  const H = Math.min(16, Math.floor(7000 / f0))
  const amps = []
  for (let h = 1; h <= H; h++) {
    const nasal = 1 + 1.6 * Math.exp(-(((h * f0 - 1400) / 500) ** 2))
    amps.push(((h % 2 ? 1 : 0.45) / Math.pow(h, 0.9)) * nasal)
  }
  const phases = new Float64Array(H + 1)
  const breath = thinNoise()
  for (let n = 0; n < len; n++) {
    const t = n / SR
    const vib = Math.pow(2, (16 * clamp((t - 0.25) / 0.3) * Math.sin(2 * Math.PI * sway * t)) / 1200)
    const f = f0 * vib
    let s = 0
    for (let h = 1; h <= H; h++) {
      phases[h] += (2 * Math.PI * h * f) / SR
      s += Math.sin(phases[h]) * amps[h - 1]
    }
    let env = smoothstep(clamp(t / 0.06))
    if (t > dur) env *= Math.exp(-(t - dur) / 0.06)
    addStereo(start + n, (s * 0.25 + breath() * 0.04) * env * gain, pan, 0.45)
  }
}

// The frame drum: the doum, its skin struck in the middle, low, settling as it sounds;
// the tek, struck at the rim, a slap and a high tone; the jingle of its small plates.
function doum(t0, gain) {
  const start = Math.round(t0 * SR)
  let ph = 0
  for (let n = 0; n < 0.6 * SR; n++) {
    const t = n / SR
    ph += (2 * Math.PI * (58 + 40 * Math.exp(-t * 18))) / SR
    addStereo(start + n, Math.sin(ph) * Math.exp(-t * 6) * gain, 0, 0.12)
  }
}
function tek(t0, gain) {
  const start = Math.round(t0 * SR)
  const slap = thinNoise()
  for (let n = 0; n < 0.12 * SR; n++) {
    const t = n / SR
    const s = slap() * 0.5 * Math.exp(-t * 45) + Math.sin(2 * Math.PI * 620 * t) * 0.35 * Math.exp(-t * 30)
    addStereo(start + n, s * gain, 0.2, 0.3)
  }
}
function jingle(t0, gain) {
  const start = Math.round(t0 * SR)
  const hiss = sizzle()
  for (let n = 0; n < 0.18 * SR; n++) {
    const t = n / SR
    const shimmer = 0.6 + 0.4 * Math.sin(2 * Math.PI * 38 * t)
    addStereo(start + n, hiss() * Math.exp(-t * 22) * shimmer * gain, -0.25, 0.2)
  }
}

// A chord sung "ah", two singers to each note, one on each side.
function choir(t0, t1, midis, gain) {
  const start = Math.round(t0 * SR)
  const end = Math.round((t1 + 0.8) * SR)
  for (const midi of midis) {
    for (const cents of [-5, 5]) {
      const ah = singer(mtof(midi) * Math.pow(2, cents / 1200), 8, 4.5)
      for (let n = start; n < end && n < N; n++) {
        const t = (n - start) / SR
        const env = smoothstep(clamp(t / 1.2)) * (n / SR > t1 ? Math.exp(-(n / SR - t1) / 0.5) : 1)
        addStereo(n, ah(t) * env * gain, cents < 0 ? -0.5 : 0.5, 0.65)
      }
    }
  }
}

// How much of the drone is left around a song's silence: it dies away over the
// first 1.2 seconds, slowly enough to be heard going, and is whole again a tenth of
// a second after the end, soon enough to be there with the first note.
const droneLeft = t => (SILENCE && !KEEPS_DRONE ? 1 - smoothstep(clamp((t - SILENCE.from * BAR) / 1.2)) + smoothstep(clamp((t - SILENCE.to * BAR) / 0.1)) : 1)
// One note of the drone, a sine and three harmonics, from the first second to the last.
function drone(midi) {
  const f = mtof(midi)
  const fadeFrom = DURATION - 2.5
  for (let n = 0; n < N; n++) {
    const t = n / SR
    const swell = 0.4 + 0.6 * smoothstep(clamp((t - INTRO_BARS * BAR + 1) / 3))
    const fade = t > fadeFrom ? Math.max(0, 1 - (t - fadeFrom) / 2.5) : 1
    const s = Math.sin(2 * Math.PI * f * t) + 0.5 * Math.sin(4 * Math.PI * f * t) + 0.25 * Math.sin(6 * Math.PI * f * t) + 0.12 * Math.sin(8 * Math.PI * f * t)
    addStereo(n, s * 0.035 * swell * fade * clamp(t / 1.5) * droneLeft(t), 0, 0.3)
  }
}

// ---------- the arrangement ----------
export function anticaBand() {
  const isResting = bar => isBreak(bar) || isSilent(bar)
  for (const midi of DRONE) drone(midi)
  for (const segment of SEGMENTS) if (!isSilent(segment.bar)) playLyre(segment)
  for (const { chord: { r, third, fifth }, beats, t0, bar } of SEGMENTS) {
    if (bar < PAD_BAR || bar >= OUTRO_BAR || isResting(bar)) continue
    choir(t0, t0 + beats * BEAT, [r + 12, r + 12 + third, r + 12 + fifth], isDrop(bar) ? 0.012 : 0.008)
  }
  for (let bar = DRUMS_BAR; bar < OUTRO_BAR; bar++) if (!isResting(bar)) playDrums(bar)
  // Where each drop starts, and on the last bar of the last: a roll of the jingle, once
  // the drums are in. It brings no doum of its own: two at once would set the song's peak.
  for (const bar of CRASH_BARS) if (bar >= DRUMS_BAR && !isSilent(bar)) for (let i = 0; i < 6; i++) jingle(bar * BAR + i * 0.05, 0.06)
  for (const { midi, start, dur } of [...timed(REED.intro, 0), ...timed(REED.outro, OUTRO_BAR * BAR)]) reed(start, midi, dur * 0.92, 0.35)
  for (const { midi, start, dur } of melody) reed(start, midi, dur, 0.035, -0.1)
  // The second voice: another player, on the other side of the singer from the one
  // that doubles the melody, swaying slower than both, so it is heard as somebody
  // else; softer than the reed alone, since the voice may be singing over it.
  for (const { bar, notes } of REED.answers) {
    for (const { midi, start, dur } of timed(notes, bar * BAR)) if (midi !== null) reed(start, midi, dur * 0.92, 0.25, 0.4, 4.6)
  }
}

// The chord broken in eighths, over its root; in a break the root alone where the
// chord comes in, and its fifth two beats later; the last one rolled and left to ring.
function playLyre({ chord: { r, third, fifth }, beats, t0, bar }) {
  const lo = r + 12
  if (bar === LAST_BAR) {
    ;[r, lo, lo + fifth, lo + 12, lo + 12 + third, lo + 12 + fifth, lo + 24].forEach((m, i) => lyre(t0 + i * 0.09, m, 0.5, (i - 3) * 0.12, BAR + TAIL - 0.5))
    return
  }
  const vel = bar < INTRO_BARS ? 0.45 : isDrop(bar) ? 0.6 : bar >= OUTRO_BAR ? 0.5 : 0.48
  const pluck = (i, m) => lyre(t0 + (i * BEAT) / 2, m, vel * (i === 0 ? 1 : 0.7), clamp((m - 62) / 24, -0.5, 0.5))
  if (isBreak(bar)) {
    pluck(0, lo)
    if (beats > 2) pluck(4, lo + fifth)
  } else {
    const pattern = [lo, lo + fifth, lo + 12, lo + 12 + third, lo + 12 + fifth, lo + 12 + third, lo + 12, lo + fifth]
    for (let i = 0; i < beats * 2; i++) pluck(i, pattern[i % 8])
  }
  if (bar >= BASS_BAR) lyre(t0, r, vel * 0.9, 0, 2.8)
}

// Doum and tek, busier in the drops, with a jingle.
function playDrums(bar) {
  const t0 = bar * BAR
  doum(t0, 0.4)
  tek(t0 + BEAT, 0.25)
  tek(t0 + 1.5 * BEAT, 0.18)
  doum(t0 + 2 * BEAT, 0.32)
  tek(t0 + 3 * BEAT, 0.25)
  if (isDrop(bar)) {
    doum(t0 + 2.5 * BEAT, 0.22)
    tek(t0 + 3.5 * BEAT, 0.2)
    for (let i = 0; i < 8; i++) jingle(t0 + (i * BEAT) / 2, i % 2 ? 0.04 : 0.07)
  }
}
