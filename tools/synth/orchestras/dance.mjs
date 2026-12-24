// The dance orchestra: eurodance, a club in the nineties. The kick on every
// beat, round and short (a sine falling from a click to its thud), and
// everything else set around it: the bass off the beat, and an octave up on
// the last sixteenth in the drops; a clap on the second and fourth beat; an
// open hat between the beats, closed ones on the sixteenths in the drops. An
// organ of drawbars, struck and gone, plays the riff: each chord's root, third,
// fifth, third and root, long, short, long, short, long, with the chord stabbed
// under the long ones. Strings hold the chord in the verses and the breaks,
// ducking under each kick; and the voice comes back three sixteenths later,
// softly, on the left, and again on the right.
// Its arrangement on the form: the kick from the heartbeat bar, the bass from the
// bass bar, claps and hats from the drums bar, all of them out in the breaks, where
// a roll of the snare and a rising hiss lead into the drop; the strings from the
// pad bar, wherever the riff is not; the riff in the intro, the drops and the
// outro, an octave doubled in the last drop; a crash where each drop starts and on
// the last bar of the last; in the outro all go on to the last bar, which is one
// chord left to ring.
import { addStereo, echoVoice } from '../mix.mjs'
import { noise, rand, sizzle, thinNoise } from '../noise.mjs'
import { SR, clamp, darkSaw, mtof, resonate, resonator, retune } from '../numbers.mjs'
import { BAR, BASS_BAR, BEAT, CRASH_BARS, DRUMS_BAR, HEARTBEAT_BAR, INTRO_BARS, LAST_BAR, LAST_DROP, N, OUTRO_BAR, PAD_BAR, SECTIONS, SEGMENTS, TOTAL_BARS, isBreak, isDrop, triad } from '../score.mjs'

// How loud each plays, set so that the band sits against the voice as the
// band of the club does (see bandByLine in tools/synth.mjs).
const KICK = 0.5
const BASS = 0.3
const ORGAN = 0.12
const STRINGS = 0.024
const HAT = 0.05
const CLAP = 0.14

// ---------- the instruments ----------
// The kick: a click of noise and a sine falling to its thud, driven a little.
function kick(t0, gain) {
  const start = Math.round(t0 * SR)
  let ph = 0
  for (let n = 0; n < 0.32 * SR; n++) {
    const t = n / SR
    ph += (2 * Math.PI * (52 + 130 * Math.exp(-t * 38))) / SR
    const s = Math.tanh((Math.sin(ph) * Math.exp(-t * 8.5) + noise() * 0.25 * Math.exp(-t * 400)) * 1.8)
    addStereo(start + n, s * gain * clamp((0.32 - t) / 0.02), 0, 0.03)
  }
}
// The bass: a saw whose highs die first, plucked.
function bass(t0, midi, dur, gain) {
  const f = mtof(midi)
  const start = Math.round(t0 * SR)
  const len = Math.round((dur + 0.06) * SR)
  const H = Math.min(10, Math.floor(3000 / f))
  for (let n = 0; n < len; n++) {
    const t = n / SR
    let env = clamp(t / 0.004)
    if (t > dur) env *= Math.exp(-(t - dur) / 0.012)
    let s = 0
    for (let h = 1; h <= H; h++) s += (Math.sin(2 * Math.PI * f * h * t) / h) * Math.exp(-t * (2 + 5 * (h - 1)))
    addStereo(start + n, s * env * gain, 0, 0.03)
  }
}
// The organ: five drawbars, a click as the key goes down, loud at once and
// then held lower.
const DRAWBARS = [1, 0.7, 0.45, 0.2, 0.1]
function organ(t0, midi, dur, gain, pan) {
  const f = mtof(midi)
  const start = Math.round(t0 * SR)
  const len = Math.round((dur + 0.1) * SR)
  for (let n = 0; n < len; n++) {
    const t = n / SR
    let env = clamp(t / 0.003) * (0.45 + 0.55 * Math.exp(-t * 14))
    if (t > dur) env *= Math.exp(-(t - dur) / 0.02)
    let s = noise() * 0.4 * Math.exp(-t * 700)
    for (let h = 0; h < DRAWBARS.length; h++) s += DRAWBARS[h] * Math.sin(2 * Math.PI * f * (h + 1) * t)
    addStereo(start + n, s * env * gain, pan, 0.3)
  }
}
// The strings: three saws a few cents apart on each note, their highs cut,
// ducking under each kick when there is one.
function strings(t0, t1, midis, gain, ducked) {
  const start = Math.round(t0 * SR)
  const end = Math.min(N, Math.round((t1 + 0.6) * SR))
  for (const midi of midis) {
    ;[-9, 0, 9].forEach((cents, i) => {
      const saw = darkSaw(mtof(midi) * Math.pow(2, cents / 1200), 1400, rand())
      for (let n = start; n < end; n++) {
        const t = (n - start) / SR
        let env = clamp(t / 0.15)
        if (n / SR > t1) env *= Math.exp(-(n / SR - t1) / 0.25)
        const duck = ducked ? 1 - 0.6 * Math.exp(-((n / SR) % BEAT) / 0.1) : 1
        addStereo(n, saw() * env * duck * gain, (i - 1) * 0.7, 0.5)
      }
    })
  }
}
// Noise with its lows taken out, down to about a third in `decay` seconds: a hat
// (short or open), and a crash.
function hiss(t0, gain, decay, pan, wet) {
  const start = Math.round(t0 * SR)
  const sizzling = sizzle()
  for (let n = 0; n < decay * 6 * SR; n++) addStereo(start + n, sizzling() * Math.exp(-n / SR / decay) * gain * clamp(n / (0.002 * SR)), pan, wet)
}
// A clap: three quick bursts of noise and a tail, around 1.2 kHz.
function clap(t0, gain) {
  const start = Math.round(t0 * SR)
  const res = resonator(1200, 1000)
  for (let n = 0; n < 0.28 * SR; n++) {
    const t = n / SR
    let env = 0
    for (const at of [0, 0.011, 0.023]) if (t >= at) env = Math.max(env, Math.exp(-(t - at) / 0.005))
    if (t >= 0.023) env = Math.max(env, 0.5 * Math.exp(-(t - 0.023) / 0.06))
    addStereo(start + n, resonate(res, noise()) * env * gain * 8, -0.1, 0.35)
  }
}
// The snare of the rolls: its wires and its skin.
function snare(t0, gain) {
  const start = Math.round(t0 * SR)
  const wires = thinNoise()
  for (let n = 0; n < 0.14 * SR; n++) {
    const t = n / SR
    const s = wires() * 0.5 * Math.exp(-t * 30) + Math.sin(2 * Math.PI * 190 * t) * 0.4 * Math.exp(-t * 36)
    addStereo(start + n, s * gain, 0.05, 0.4)
  }
}
// A hiss that rises, in pitch and in level, to the moment a drop starts.
function riser(t0, t1, gain) {
  const start = Math.round(t0 * SR)
  const len = Math.round((t1 - t0) * SR)
  const res = resonator(400, 200)
  for (let n = 0; n < len; n++) {
    const u = n / len
    const f = 400 * Math.pow(18, u)
    addStereo(start + n, resonate(retune(res, f, f * 0.5), noise()) * u * u * gain * 6, 0, 0.5)
  }
}

// ---------- the arrangement ----------
const kicked = bar => bar >= HEARTBEAT_BAR && bar < LAST_BAR && !isBreak(bar)
const riffed = bar => bar < INTRO_BARS || isDrop(bar) || bar >= OUTRO_BAR

export function danceBand() {
  for (let bar = 0; bar < TOTAL_BARS; bar++) playDrums(bar)
  SECTIONS.forEach((section, i) => {
    if (section.part !== 'break' || SECTIONS[i + 1].part !== 'drop') return
    const end = section.to * BAR
    for (let k = 0; k < 16; k++) snare(end - ((16 - k) * BEAT) / 4, CLAP * (0.4 + 1.2 * (k / 15)))
    riser(end - Math.min(2, section.to - section.from) * BAR, end, HAT * 3)
  })
  for (const bar of CRASH_BARS) hiss(bar * BAR, HAT * 2.2, 0.5, -0.3, 0.4)
  for (const segment of SEGMENTS) playBass(segment)
  for (const segment of SEGMENTS) playRiff(segment)
  // The strings, wherever the riff is not.
  for (const { chord, beats, t0, bar } of SEGMENTS) {
    if (bar < PAD_BAR || riffed(bar)) continue
    strings(t0, t0 + beats * BEAT, [chord.r + 12, ...triad(chord, 57)], STRINGS * (isBreak(bar) ? 1.4 : 1), kicked(bar))
  }
  // The voice's echoes.
  const later = Math.round(0.75 * BEAT * SR)
  echoVoice(later, 0.2, 2 * later, 0.13)
}

function playDrums(bar) {
  const t0 = bar * BAR
  // The kick a little softer before the drops and between them, so that they land.
  if (kicked(bar)) for (let b = 0; b < 4; b++) kick(t0 + b * BEAT, KICK * (isDrop(bar) || bar >= OUTRO_BAR ? 1 : 0.85))
  if (bar === LAST_BAR) kick(t0, KICK)
  if (bar < DRUMS_BAR || bar === LAST_BAR || isBreak(bar)) return
  clap(t0 + BEAT, CLAP)
  clap(t0 + 3 * BEAT, CLAP)
  for (let b = 0; b < 4; b++) {
    hiss(t0 + (b + 0.5) * BEAT, HAT, 0.07, 0.25, 0.1)
    if (isDrop(bar)) for (const q of [0, 0.25, 0.75]) hiss(t0 + (b + q) * BEAT, HAT * 0.6, 0.015, 0.25, 0.1)
  }
}

function playBass({ chord: { r }, beats, t0, bar }) {
  if (bar < BASS_BAR || isBreak(bar)) return
  if (bar === LAST_BAR) {
    bass(t0, r, BAR, BASS)
    return
  }
  for (let b = 0; b < beats; b++) {
    const t = t0 + b * BEAT
    if (isDrop(bar)) {
      bass(t + BEAT / 2, r, BEAT * 0.22, BASS)
      bass(t + 0.75 * BEAT, r + 12, BEAT * 0.2, BASS * 0.8)
    } else bass(t + BEAT / 2, r, BEAT * 0.4, BASS * 0.8)
  }
}

// The riff and its stabs, [beat, beats long]; the last bar is one chord.
const RIFF = [[0, 1], [1, 0.5], [1.5, 1], [2.5, 0.5], [3, 1]]
function playRiff({ chord, beats, t0, bar }) {
  let root = chord.r
  while (root < 64) root += 12
  const stab = triad(chord, 57)
  if (bar === LAST_BAR) {
    ;[...stab, root].forEach((m, i) => organ(t0, m, BAR + 1, ORGAN * 0.8, (i - 1.5) * 0.4))
    return
  }
  if (!riffed(bar)) return
  const tones = [root, root + chord.third, root + chord.fifth, root + chord.third, root]
  const inLastDrop = bar >= LAST_DROP.from && bar < LAST_DROP.to
  const level = ORGAN * (bar < INTRO_BARS ? 0.7 : 1)
  RIFF.forEach(([at, long], i) => {
    if (at >= beats) return
    const t = t0 + at * BEAT
    organ(t, tones[i], long * BEAT * 0.8, level, 0.3)
    if (inLastDrop) organ(t, tones[i] + 12, long * BEAT * 0.8, level * 0.5, 0.3)
    if (long === 1) stab.forEach((m, k) => organ(t, m, BEAT * 0.35, level * 0.55, -0.4 + k * 0.2))
  })
}
