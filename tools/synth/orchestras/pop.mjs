// The pop orchestra: piano, pad, bass, drums, a soft lead that doubles the
// voice, and bells.
// Its arrangement on the form: the piano from the first bar, its chords broken
// in eighths from the piano bar and sparser before it, the last one rolled and
// left to ring; the pad from the pad bar to the outro; the bass from the bass
// bar, busier once the drums are in; the drums from the drums bar to the outro,
// after a heartbeat when the song asks for one, with hats and a third kick in
// the drops; a crash where each drop starts and on the last bar of the last;
// the lead wherever the voice sings, and in the drops the bells over it. A break
// is played as a verse.
import { addStereo } from '../mix.mjs'
import { rand, sizzle, thinNoise } from '../noise.mjs'
import { SR, clamp, darkSaw, mtof } from '../numbers.mjs'
import { BAR, BASS_BAR, BEAT, CRASH_BARS, DRUMS_BAR, HEARTBEAT_BAR, INTRO_BARS, LAST_BAR, N, OUTRO_BAR, PAD_BAR, PIANO_BAR, SEGMENTS, TAIL, isDrop, isDropAt } from '../score.mjs'
import { melody } from '../singing.mjs'

// ---------- the instruments ----------
// The piano: a struck string, its harmonics a little stretched and each dying faster
// than the one below, all of them damped as the key comes up, after `dur` seconds.
function piano(t0, midi, dur, vel) {
  const f = mtof(midi)
  const start = Math.round(t0 * SR)
  const len = Math.round((dur + 1.4) * SR)
  const pan = clamp((midi - 62) / 28, -0.6, 0.6)
  const H = Math.min(12, Math.floor(10000 / f))
  const buf = new Float32Array(len)
  for (let h = 1; h <= H; h++) {
    const fh = f * h * Math.sqrt(1 + 0.00035 * h * h)
    const a = vel * Math.pow(h, -1.2) * (1 + 0.35 * Math.sin(h * 1.7))
    const decay = 0.8 + 0.4 * h + f / 600
    const w = (2 * Math.PI * fh) / SR
    for (let n = 0; n < len; n++) {
      const t = n / SR
      let env = Math.exp(-decay * t) * Math.min(1, t / 0.004)
      if (t > dur) env *= Math.exp(-(t - dur) / 0.2)
      buf[n] += a * env * Math.sin(w * n)
    }
  }
  for (let n = 0; n < len; n++) addStereo(start + n, buf[n] * 0.5, pan, 0.35)
}

// The pad: the chord held soft, three saws a few cents apart on each note, darkened,
// fading in.
function pad(t0, t1, midis, gain) {
  const start = Math.round(t0 * SR)
  const end = Math.round((t1 + 1.2) * SR)
  for (const midi of midis) {
    ;[-8, 0, 8].forEach((cents, i) => {
      const saw = darkSaw(mtof(midi) * Math.pow(2, cents / 1200), 1600, rand())
      const pan = (i - 1) * 0.7
      for (let n = start; n < end && n < N; n++) {
        const t = (n - start) / SR
        const env = clamp(t / 0.9) * (n / SR > t1 ? Math.exp(-(n / SR - t1) / 0.5) : 1)
        addStereo(n, saw() * env * gain, pan, 0.6)
      }
    })
  }
}

// The bass: a sine and the two harmonics over it.
function bass(t0, midi, dur, gain) {
  const f = mtof(midi)
  const start = Math.round(t0 * SR)
  const len = Math.round((dur + 0.3) * SR)
  for (let n = 0; n < len; n++) {
    const t = n / SR
    let env = clamp(t / 0.01) * (0.6 + 0.4 * Math.exp(-t * 3))
    if (t > dur) env *= Math.exp(-(t - dur) / 0.08)
    const s = Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(4 * Math.PI * f * t) + 0.12 * Math.sin(6 * Math.PI * f * t)
    addStereo(start + n, s * env * gain * 0.8, 0, 0.05)
  }
}

// The drums: a sine falling to its thud; a snare, its wires and its skin; a hat, only
// what sizzles in noise; a crash, noise with its lows taken out.
function kick(t0, gain) {
  const start = Math.round(t0 * SR)
  let ph = 0
  for (let n = 0; n < 0.45 * SR; n++) {
    const t = n / SR
    ph += (2 * Math.PI * (48 + 95 * Math.exp(-t * 28))) / SR
    addStereo(start + n, Math.sin(ph) * Math.exp(-t * 7) * gain, 0, 0.05)
  }
}
function snare(t0, gain) {
  const start = Math.round(t0 * SR)
  const wires = thinNoise()
  for (let n = 0; n < 0.4 * SR; n++) {
    const t = n / SR
    const s = wires() * 0.5 * Math.exp(-t * 16) + Math.sin(2 * Math.PI * 185 * t) * 0.35 * Math.exp(-t * 22)
    addStereo(start + n, s * gain, 0.05, 0.45)
  }
}
function hat(t0, gain) {
  const start = Math.round(t0 * SR)
  const hiss = sizzle()
  for (let n = 0; n < 0.08 * SR; n++) {
    const t = n / SR
    addStereo(start + n, hiss() * Math.exp(-t * 55) * gain, 0.3, 0.1)
  }
}
function crash(t0, gain) {
  const start = Math.round(t0 * SR)
  const hiss = thinNoise()
  for (let n = 0; n < 2.5 * SR; n++) {
    const t = n / SR
    addStereo(start + n, hiss() * Math.exp(-t * 1.8) * gain * clamp(t / 0.005), -0.3, 0.4)
  }
}

// The lead: a triangle wave, soft under the voice.
function lead(t0, midi, dur) {
  const f = mtof(midi)
  const start = Math.round(t0 * SR)
  for (let n = 0; n < dur * SR + 0.1 * SR; n++) {
    const t = n / SR
    const ph = (f * t) % 1
    const tri = 4 * Math.abs(ph - 0.5) - 1
    let env = clamp(t / 0.04)
    if (t > dur) env *= Math.exp(-(t - dur) / 0.04)
    addStereo(start + n, tri * env * 0.03, 0, 0.5)
  }
}
// A bell: an octave over its note, and a tone out of tune with it that dies first.
function bell(t0, midi) {
  const f = mtof(midi)
  const start = Math.round(t0 * SR)
  for (let n = 0; n < 1.5 * SR; n++) {
    const t = n / SR
    const s = Math.sin(2 * Math.PI * 2 * f * t) + 0.3 * Math.sin(2 * Math.PI * 5.4 * f * t) * Math.exp(-t * 6)
    addStereo(start + n, s * Math.exp(-t * 2.5) * 0.035, 0.4, 0.6)
  }
}

// ---------- the arrangement ----------
export function popBand() {
  for (const segment of SEGMENTS) playPiano(segment)
  for (const { chord: { r, third, fifth, seventh }, beats, t0, bar } of SEGMENTS) {
    if (bar < PAD_BAR || bar >= OUTRO_BAR) continue
    pad(t0, t0 + beats * BEAT, [r + 12, r + 12 + third, r + 12 + fifth, r + 12 + (seventh ?? 12)], isDrop(bar) ? 0.05 : 0.03)
  }
  for (const segment of SEGMENTS) playBass(segment)
  for (let bar = HEARTBEAT_BAR; bar < OUTRO_BAR; bar++) playDrums(bar)
  CRASH_BARS.forEach((bar, i) => crash(bar * BAR, i === CRASH_BARS.length - 1 ? 0.08 : 0.12))
  for (const { midi, start, dur } of melody) {
    lead(start, midi, dur)
    if (isDropAt(start)) bell(start, midi)
  }
}

function playPiano({ chord: { r, third, fifth, seventh }, beats, t0, bar }) {
  const lo = r + 12
  if (bar < PIANO_BAR) {
    // Before the full arpeggio: the root and a broken chord, three notes a
    // bar in the intro, a quarter-note climb after, growing louder bar by bar.
    const vel = 0.3 + 0.25 * (bar / PIANO_BAR)
    const climb = [lo, lo + fifth, lo + 12, lo + 12 + third]
    const beatsOf = bar < INTRO_BARS ? [0, 2, 3] : [0, 1, 2, 3]
    piano(t0, r, beats * BEAT * 0.95, vel * 0.8)
    beatsOf.forEach((b, i) => { if (b < beats) piano(t0 + b * BEAT, climb[i], BEAT * 1.8, vel * (i === 0 ? 1 : 0.85)) })
    return
  }
  if (bar === LAST_BAR) {
    // The final chord, rolled and left to ring.
    ;[r, lo, lo + fifth, lo + 12, lo + 12 + third, lo + 12 + fifth, lo + 24].forEach((m, i) => piano(t0 + i * 0.06, m, BAR + TAIL - 1, 0.55))
    return
  }
  const vel = bar < INTRO_BARS ? 0.45 : isDrop(bar) ? 0.7 : bar >= OUTRO_BAR ? 0.5 : 0.55
  const pattern = [lo, lo + fifth, lo + 12, lo + 12 + third, lo + 12 + (seventh ?? fifth), lo + 12 + third, lo + 12, lo + fifth]
  for (let i = 0; i < beats * 2; i++) piano(t0 + (i * BEAT) / 2, pattern[i % 8], BEAT * 1.6, vel * (i === 0 ? 1 : 0.75))
  piano(t0, r, beats * BEAT * 0.95, vel * 0.8)
}

function playBass({ chord: { r }, beats, t0, bar }) {
  if (bar < BASS_BAR) return
  if (bar === LAST_BAR) bass(t0, r, BAR + 1.5, 0.22)
  else if (bar >= DRUMS_BAR && bar < OUTRO_BAR && beats === 4) {
    bass(t0, r, BEAT * 1.9, 0.22)
    bass(t0 + 2 * BEAT, r, BEAT * 1.4, 0.2)
    bass(t0 + 3.5 * BEAT, r + 12, BEAT * 0.45, 0.12)
  } else bass(t0, r, beats * BEAT * 0.95, 0.2)
}

function playDrums(bar) {
  const t0 = bar * BAR
  const isFinale = isDrop(bar)
  if (bar < DRUMS_BAR) {
    // A heartbeat: a kick and its softer echo on every beat, nothing else.
    for (let b = 0; b < 4; b++) { kick(t0 + b * BEAT, 0.3); kick(t0 + b * BEAT + 0.2, 0.17) }
    return
  }
  kick(t0, 0.5)
  kick(t0 + 2 * BEAT, 0.42)
  if (isFinale) kick(t0 + 2.5 * BEAT, 0.3)
  snare(t0 + BEAT, isFinale ? 0.32 : 0.22)
  snare(t0 + 3 * BEAT, isFinale ? 0.32 : 0.22)
  if (isFinale) for (let i = 0; i < 8; i++) hat(t0 + (i * BEAT) / 2, i % 2 ? 0.05 : 0.08)
}
