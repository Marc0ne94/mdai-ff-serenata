// The metal orchestra: rock and heavy metal. Two rhythm guitars, one on each
// side, playing the same part a hair apart (double tracking). Each string is
// plucked, and the chord goes through an amp: the lows thinned before the
// drive, clipped soft twice, the mids scooped, and the highs a speaker cabinet
// does not give cut, so that they leave room for the voice. In the verses they
// chug palm-muted (the hand on the strings by the bridge: short, dark notes) in
// a gallop, an eighth and two sixteenths a beat, striking each new chord open;
// in the drops open chords on every eighth, and in the last drop, when there
// are more, an octave up besides. The bass doubles their roots an octave
// down. The drums: a kick with the click of its beater, a snare in a big room,
// toms, hats, a ride and crashes; the kick on every sixteenth in the drops.
// A lead guitar plays the song's solo (`solo`) in the verse bars after the
// first drop that no line covers: a held string, gliding from note to note,
// swaying on the long ones and bent up into a note when the solo asks, through
// the amp driven harder and echoing on the other side. The voice comes back
// off a wall, a moment later, left and right.
// Its arrangement on the form: the riff in the intro, on the left guitar alone
// for its first bar; from there to the drums bar the stop, a chord a bar left
// to ring, hit with the kick and a crash, and the toms rolling into the
// drums; the bass from the bass bar; in the breaks the chords ring while the
// floor tom keeps the beat, and the last bar of a break into a drop ends in
// eighths that grow, under a snare roll; a crash where each drop starts and
// every four bars in it, where the drums come in and at the start of each verse,
// and with a kick at the start of each break; a snare fill at the end of a verse
// that runs into something else; in the outro a hit ringing two beats and the toms
// rolling into the last one, which rings out.
import { keptEachTurn } from '../instruments/plucked.mjs'
import { addStereo, echoVoice } from '../mix.mjs'
import { noise, rand } from '../noise.mjs'
import { SR, clamp, mtof, smoothstep } from '../numbers.mjs'
import { BAR, BASS_BAR, BEAT, DROPS, DRUMS_BAR, INTRO_BARS, LAST_BAR, LINES, OUTRO_BAR, SEGMENTS, SOLO, TOTAL_BARS, isBiggestDrop, isBreak, isDrop, partOf, sectionOf, timed } from '../score.mjs'

// How loud each plays, set so that the band sits against the voice as the
// rave band does (see bandByLine in tools/synth.mjs).
const GUITAR = 0.16
const BASS = 0.36
const KICK = 0.45
const SNARE = 0.4
const TOM = 0.4
const HAT = 0.06
const RIDE = 0.035
const CRASH = 0.08
const LEAD = 0.22
// How many times louder the guitars play in the intro, with no drums and no voice yet.
const RIFF_ALONE = 2.2

// ---------- strings through an amp ----------
// A filter (one of the usual biquads, from the Audio EQ Cookbook), one sample at a
// time: a low-pass or a high-pass at `f` Hz, or a peak of `db` around it; `q` is how
// narrow.
function biquad(type, f, q, db = 0) {
  const w = (2 * Math.PI * f) / SR
  const cos = Math.cos(w)
  const alpha = Math.sin(w) / (2 * q)
  const A = Math.pow(10, db / 40)
  const [b0, b1, b2, a0, a1, a2] =
    type === 'lp'
      ? [(1 - cos) / 2, 1 - cos, (1 - cos) / 2, 1 + alpha, -2 * cos, 1 - alpha]
      : type === 'hp'
        ? [(1 + cos) / 2, -(1 + cos), (1 + cos) / 2, 1 + alpha, -2 * cos, 1 - alpha]
        : [1 + alpha * A, -2 * cos, 1 - alpha * A, 1 + alpha / A, -2 * cos, 1 - alpha / A]
  let x1 = 0
  let x2 = 0
  let y1 = 0
  let y2 = 0
  return x => {
    const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0
    x2 = x1
    x1 = x
    y2 = y1
    y1 = y
    return y
  }
}
// A string plucked, `len` samples of it (Karplus-Strong): a burst of noise,
// softened by `dark` (0 to 1) as a pick nearer the neck would, running round a
// loop one period long, a whole number of samples, averaged at each turn so its
// highs die first, and gone in `ring` seconds.
function string(midi, len, ring, dark) {
  const f = mtof(midi)
  const period = Math.max(2, Math.round(SR / f - 0.5))
  const kept = keptEachTurn(f, ring)
  const line = new Float32Array(period)
  let soft = 0
  let mean = 0
  for (let i = 0; i < period; i++) {
    soft += (1 - dark) * (noise() - soft)
    line[i] = soft
    mean += soft / period
  }
  for (let i = 0; i < period; i++) line[i] -= mean
  const out = new Float32Array(len)
  for (let n = 0, i = 0; n < len; n++) {
    const next = i + 1 === period ? 0 : i + 1
    out[n] = line[i]
    line[i] = kept * 0.5 * (line[i] + line[next])
    i = next
  }
  return out
}
// The amp and its cabinet, on a strike's samples in place; palm-muted, darker
// before the drive.
function amp(x, drive, mute) {
  const thin = biquad('hp', mute ? 60 : 110, 0.7)
  const tone = biquad('lp', mute ? 2000 : 4500, 0.7)
  const scoop = biquad('peak', 650, 0.9, -6)
  const cone = biquad('lp', 3800, 0.9)
  const cabinet = biquad('lp', 5500, 0.7)
  const floor = biquad('hp', 70, 0.7)
  for (let n = 0; n < x.length; n++) {
    const driven = Math.tanh(2.2 * Math.tanh(tone(thin(x[n])) * drive)) * 0.8
    x[n] = floor(cabinet(cone(scoop(driven))))
  }
}
// One strike of a rhythm guitar on a chord's strings: open, ringing until
// the hand stops them; palm-muted, short and dark.
function strike(t0, midis, dur, gain, pan, mute) {
  const release = mute ? 0.01 : 0.04
  const len = Math.round((dur + 6 * release) * SR)
  const x = new Float32Array(len)
  for (const midi of midis) {
    const s = string(midi, len, mute ? 0.25 : 3, mute ? 0.55 : 0.1)
    for (let n = 0; n < len; n++) x[n] += s[n]
  }
  amp(x, mute ? 5 : 8, mute)
  const start = Math.round(t0 * SR)
  const stop = Math.round(dur * SR)
  for (let n = 0; n < len; n++) {
    let env = clamp(n / (0.0008 * SR))
    if (n > stop) env *= Math.exp(-(n - stop) / SR / release)
    addStereo(start + n, x[n] * env * gain, pan, 0.12)
  }
}
// Both guitars, the right a hair after the left; or the left alone.
function guitars(t0, midis, dur, gain, mute, both = true) {
  strike(t0, midis, dur, gain, -0.75, mute)
  if (both) strike(t0 + 0.004 + rand() * 0.008, midis, dur, gain, 0.75, mute)
}
// The bass: a thicker string, picked, a little driven, its highs cut.
function bass(t0, midi, dur, gain) {
  const len = Math.round((dur + 0.08) * SR)
  const s = string(midi, len, 1.5, 0.5)
  const lows = biquad('lp', 1500, 0.7)
  const rumble = biquad('hp', 35, 0.7)
  const start = Math.round(t0 * SR)
  const stop = Math.round(dur * SR)
  for (let n = 0; n < len; n++) {
    let y = Math.tanh(2.5 * lows(rumble(s[n])))
    if (n > stop) y *= Math.exp(-(n - stop) / SR / 0.015)
    addStereo(start + n, y * gain, 0, 0.02)
  }
}
// The lead guitar plays a tune from `t0`, a rest in it a silence.
function lead(t0, tune, gain) {
  const all = timed(tune, t0)
  const notes = all.filter(note => note.midi !== null)
  const last = all[all.length - 1]
  const start = Math.round(t0 * SR)
  const len = Math.round((last.start + last.dur - t0 + 0.6) * SR)
  const x = new Float32Array(len)
  let ph = 0
  let f = 0
  notes.forEach((note, k) => {
    const next = notes[k + 1]
    const legato = next !== undefined && Math.abs(next.start - (note.start + note.dur)) < 1e-6
    const from = Math.round((note.start - t0) * SR)
    const to = Math.round((note.start + note.dur - t0) * SR)
    const until = Math.min(len, to + (legato ? 0 : Math.round(0.08 * SR)))
    const target = mtof(note.midi)
    const prev = k === 0 ? target : f
    for (let n = from; n < until; n++) {
      const t = (n - from) / SR
      let pitch = note.bend ? mtof(note.midi - note.bend * (1 - smoothstep(clamp(t / 0.18)))) : prev * Math.pow(target / prev, smoothstep(clamp(t / 0.02)))
      if (note.dur > 0.4) pitch *= Math.pow(2, (28 * clamp((t - 0.2) / 0.2) * Math.sin(2 * Math.PI * 5.5 * t)) / 1200)
      f = pitch
      ph += f / SR
      ph -= Math.floor(ph)
      let env = clamp(t / 0.003) * (0.75 + 0.25 * Math.exp(-t * 12))
      if (n >= to) env *= Math.exp(-(n - to) / SR / 0.015)
      x[n] += ((2 * ph - 1) * 0.7 + (ph < 0.5 ? 0.3 : -0.3)) * env
    }
  })
  amp(x, 12, false)
  for (let n = 0; n < len; n++) addStereo(start + n, x[n] * gain, 0.2, 0.35)
  // The echo, three sixteenths later and fading, on the other side.
  const delay = Math.round(0.75 * BEAT * SR)
  const echo = new Float32Array(len + 4 * delay)
  for (let n = delay; n < echo.length; n++) echo[n] = (n - delay < len ? x[n - delay] : 0) + 0.35 * echo[n - delay]
  for (let n = 0; n < echo.length; n++) addStereo(start + n, echo[n] * gain * 0.3, -0.5, 0.4)
}

// ---------- the drums ----------
// The kick: a sine falling to its thud, and the click of the beater.
function kick(t0, gain) {
  const start = Math.round(t0 * SR)
  const beater = biquad('hp', 3000, 0.7)
  let ph = 0
  for (let n = 0; n < 0.3 * SR; n++) {
    const t = n / SR
    ph += (2 * Math.PI * (50 + 120 * Math.exp(-t * 40))) / SR
    const s = Math.sin(ph) * Math.exp(-t * 10) + beater(noise()) * 0.8 * Math.exp(-t * 250)
    addStereo(start + n, Math.tanh(s * 1.5) * gain * clamp((0.3 - t) / 0.02), 0, 0.04)
  }
}
// The snare: its drum's two tones, and the wires' hiss, in a big room.
function snare(t0, gain) {
  const start = Math.round(t0 * SR)
  const wires = biquad('hp', 1200, 0.7)
  const soft = biquad('lp', 6000, 0.7)
  for (let n = 0; n < 0.35 * SR; n++) {
    const t = n / SR
    const body = (Math.sin(2 * Math.PI * 185 * t) * 0.6 + Math.sin(2 * Math.PI * 330 * t) * 0.3) * Math.exp(-t * 25)
    const hiss = soft(wires(noise())) * 0.9 * Math.exp(-t * 14)
    addStereo(start + n, Math.tanh((body + hiss) * 1.3) * gain, 0.05, 0.45)
  }
}
// A tom: a sine falling a little to its pitch, and the stick.
function tom(t0, f, gain, pan) {
  const start = Math.round(t0 * SR)
  let ph = 0
  for (let n = 0; n < 0.4 * SR; n++) {
    const t = n / SR
    ph += (2 * Math.PI * f * (1 + 0.5 * Math.exp(-t * 30))) / SR
    const s = Math.sin(ph) * Math.exp(-t * 9) + noise() * 0.15 * Math.exp(-t * 60)
    addStereo(start + n, s * gain, pan, 0.3)
  }
}
// The toms rolling down from `t0` for two beats, a sixteenth each.
function roll(t0) {
  for (let k = 0; k < 8; k++) {
    const u = k / 7
    tom(t0 + (k * BEAT) / 4, 200 * Math.pow(80 / 200, Math.floor(u * 3.99) / 3), TOM * (0.7 + 0.3 * u), 0.5 - u)
  }
}
// Metal: six square waves at clashing pitches and a hiss, its lows taken
// out; short for a hat, longer for the ride, longest for a crash.
const CLASH = [205.3, 304.4, 369.6, 522.7, 540, 800]
function cymbal(t0, gain, decay, pan, from, wet) {
  const start = Math.round(t0 * SR)
  const high = biquad('hp', from, 0.7)
  const higher = biquad('hp', from, 0.7)
  const phases = CLASH.map(() => rand())
  for (let n = 0; n < decay * 6 * SR; n++) {
    let m = 0
    for (let k = 0; k < CLASH.length; k++) {
      phases[k] += (CLASH[k] * 3.1) / SR
      phases[k] -= Math.floor(phases[k])
      m += phases[k] < 0.5 ? 1 : -1
    }
    const s = higher(high(m * 0.12 + noise() * 0.5))
    addStereo(start + n, s * Math.exp(-n / SR / decay) * gain, pan, wet)
  }
}
const hat = (t, gain) => cymbal(t, gain, 0.03, 0.3, 8000, 0.08)
const ride = (t, gain) => cymbal(t, gain, 0.45, -0.35, 5000, 0.2)
const crash = (t, gain, pan) => cymbal(t, gain, 1.3, pan, 3500, 0.35)

// ---------- the arrangement ----------
// The stop: from the intro to the drums bar.
const stopAt = bar => bar >= INTRO_BARS && bar < DRUMS_BAR
// The last bar of a break that runs into a drop.
const buildsAt = bar => isBreak(bar) && isDrop(bar + 1)

export function metalBand() {
  const soloBars = barsOfTheSolo()
  let previous = null
  for (const segment of SEGMENTS) {
    playGuitars(segment, segment.chord !== previous)
    previous = segment.chord
  }
  for (let bar = INTRO_BARS; bar < TOTAL_BARS; bar++) playDrums(bar, soloBars.includes(bar))
  if (SOLO.length) lead(soloBars[0] * BAR, SOLO, LEAD)
  echoVoice(Math.round(0.11 * SR), 0.1, Math.round(0.13 * SR), 0.08)
}

// The solo's bars, one run of them long enough for it: the verse bars after the
// first drop where no line is sung.
function barsOfTheSolo() {
  const sung = bar => LINES.some(line => bar >= line.bar && bar < line.bar + 2)
  const bars = []
  for (let bar = DROPS[0].to; bar < OUTRO_BAR; bar++) if (partOf(bar) === 'verse' && !sung(bar)) bars.push(bar)
  if (SOLO.length) {
    if (bars.length === 0) throw new Error('the song has a solo and no bars for it: verse bars after the first drop where no line is sung')
    if (bars.some((bar, i) => i > 0 && bar !== bars[i - 1] + 1)) throw new Error(`the solo's bars are one run, not ${bars.join(', ')}`)
    const beats = SOLO.reduce((sum, [, n]) => sum + n, 0)
    if (beats > 4 * bars.length) throw new Error(`the solo lasts ${beats} beats, its bars ${4 * bars.length}`)
  }
  return bars
}

// The strings of a chord struck open: its root, its fifth, the octave.
const openOn = r => [r, r + 7, r + 12]

// The guitars and the bass on a chord; `changed` when the one before was another.
function playGuitars(segment, changed) {
  const { bar } = segment
  if (bar >= OUTRO_BAR) strikeTheOutro(segment)
  else if (stopAt(bar) || isBreak(bar)) letChordRing(segment)
  else if (isDrop(bar)) strikeEighths(segment)
  else gallop(segment, changed)
}

// One hit a bar, two beats long; the last one rings out.
function strikeTheOutro({ chord: { r }, t0, bar }) {
  if (t0 !== bar * BAR) return
  const last = bar === LAST_BAR
  guitars(t0, openOn(r), last ? BAR + 1.2 : 2 * BEAT, GUITAR, false)
  bass(t0, r - 12, last ? BAR + 1 : 2 * BEAT, BASS)
}
// In the stop and in the breaks: the chord rings; in the bar into a drop, for two
// beats only, and then the eighths that grow.
function letChordRing({ chord: { r }, beats, t0, bar }) {
  const ring = buildsAt(bar) ? Math.min(beats, 2) : beats
  guitars(t0, openOn(r), ring * BEAT - 0.03, GUITAR, false)
  if (bar >= BASS_BAR) bass(t0, r - 12, ring * BEAT - 0.03, BASS)
  for (let b = ring; b < beats; b += 0.5) {
    const u = (b - ring) / Math.max(0.5, beats - ring - 0.5)
    guitars(t0 + b * BEAT, openOn(r), 0.4 * BEAT, GUITAR * (0.6 + 0.4 * u), false)
    bass(t0 + b * BEAT, r - 12, 0.4 * BEAT, BASS)
  }
}
// In the drops: open chords on every eighth, in the biggest an octave up besides.
function strikeEighths({ chord: { r }, beats, t0, bar }) {
  for (let b = 0; b < beats; b += 0.5) {
    const on = b % 1 === 0
    guitars(t0 + b * BEAT, openOn(r), 0.45 * BEAT, GUITAR * (on ? 1 : 0.8), false)
    bass(t0 + b * BEAT, r - 12, 0.45 * BEAT, BASS * (on ? 1 : 0.85))
    if (on && isBiggestDrop(bar)) strike(t0 + b * BEAT, openOn(r + 12), 0.9 * BEAT, GUITAR * 0.45, 0, false)
  }
}
// The riff, in the intro, the verses and under the solo: its hits on each beat, and on
// the half beat that may be left at the end of a chord, [beat, beats long].
const GALLOP = { beat: [[0, 0.45], [0.5, 0.22], [0.75, 0.22]], half: [[0, 0.22], [0.25, 0.22]] }
function gallop({ chord: { r }, beats, t0, bar }, changed) {
  for (let b = 0; b < beats; b++) {
    const hits = beats - b >= 1 ? GALLOP.beat : GALLOP.half
    hits.forEach(([at, length], k) => {
      const t = t0 + (b + at) * BEAT
      const opened = changed && b === 0 && k === 0
      const level = GUITAR * (bar < INTRO_BARS ? RIFF_ALONE : 1) * (opened ? 1 : k === 0 ? 0.95 : 0.85)
      guitars(t, opened ? openOn(r) : [r, r + 7], length * BEAT, level, !opened, bar > 0)
      if (bar >= BASS_BAR) bass(t, r - 12, length * BEAT, BASS * (k === 0 ? 1 : 0.85))
    })
  }
}

// The drums in a bar; `isSolo` when the lead guitar plays over it.
function playDrums(bar, isSolo) {
  if (bar >= OUTRO_BAR) drumTheOutro(bar)
  else if (stopAt(bar)) drumTheStop(bar)
  else if (isBreak(bar)) drumABreak(bar)
  else if (isDrop(bar)) drumADrop(bar)
  else drumAVerse(bar, isSolo)
}
// When a beat of a bar falls, from 0.
const timeOf = (bar, beat) => bar * BAR + beat * BEAT

function drumTheOutro(bar) {
  const t0 = timeOf(bar, 0)
  kick(t0, KICK)
  if (bar === LAST_BAR) {
    crash(t0, CRASH, -0.4)
    crash(t0 + 0.01, CRASH, 0.4)
    return
  }
  snare(t0, SNARE)
  crash(t0, CRASH, 0.4)
  roll(timeOf(bar, 2))
}
function drumTheStop(bar) {
  kick(timeOf(bar, 0), KICK)
  crash(timeOf(bar, 0), CRASH, 0.4)
  if (bar === DRUMS_BAR - 1) roll(timeOf(bar, 2))
}
function drumABreak(bar) {
  if (bar === sectionOf(bar).from) {
    kick(timeOf(bar, 0), KICK)
    crash(timeOf(bar, 0), CRASH, -0.4)
  }
  for (let b = 0; b < 4; b++) tom(timeOf(bar, b), 80, TOM * 0.6, -0.3)
  if (buildsAt(bar)) for (let k = 0; k < 16; k++) snare(timeOf(bar, k / 4), SNARE * (0.3 + 0.7 * (k / 15)))
}
function drumADrop(bar) {
  const into = bar - sectionOf(bar).from
  if (into % 4 === 0) crash(timeOf(bar, 0), CRASH, into % 8 ? 0.4 : -0.4)
  for (let k = 0; k < 16; k++) kick(timeOf(bar, k / 4), KICK * (k % 4 === 0 ? 0.9 : 0.6))
  snare(timeOf(bar, 1), SNARE)
  snare(timeOf(bar, 3), SNARE)
  for (let b = 0; b < 4; b++) ride(timeOf(bar, b), RIDE)
}
// The hat keeps time in a verse, the ride under the solo.
function drumAVerse(bar, isSolo) {
  if (bar === sectionOf(bar).from || bar === DRUMS_BAR) crash(timeOf(bar, 0), CRASH * 0.8, -0.4)
  kick(timeOf(bar, 0), KICK)
  kick(timeOf(bar, 2), KICK)
  kick(timeOf(bar, 2.5), KICK * 0.8)
  snare(timeOf(bar, 1), SNARE)
  if (isSolo) for (let b = 0; b < 4; b++) ride(timeOf(bar, b), RIDE)
  else for (let k = 0; k < 8; k++) hat(timeOf(bar, k / 2), HAT * (k % 2 ? 0.7 : 1))
  // A fill, when the next bar is not one of a verse.
  if (partOf(bar + 1) === 'verse') snare(timeOf(bar, 3), SNARE)
  else for (let k = 0; k < 4; k++) snare(timeOf(bar, 3 + k / 4), SNARE * (0.55 + 0.15 * k))
}
