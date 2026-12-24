// The rave orchestra: hardcore techno. The kick (the cassa) on every beat the
// band plays, driven until it says POM (see instruments/hardcore.mjs); an acid
// line (a saw through a resonant four-pole filter, with accents and slides); rave
// stabs and a soft pad; open hats off the beat, claps on the backbeat; a snare
// roll and a noise riser at the end of each break, where the kick drops out;
// and in the drops the hoover, five detuned pulses swooping up into each chord.
// Everything but the kick and the voice ducks under each kick (the pump), and the
// voice comes back a dotted eighth later on the left, and again on the right.
// Its arrangement on the form: the kick from the song's heartbeat bar, muffled
// until the drums come in and opening up on the way to them, out in the
// breaks; the acid line from the bass bar; stabs and claps from the pad bar;
// hats from the drums bar; the pad in the intro and the breaks; the hoover in
// the drops and the outro; a crash where the drums join the kick, where each drop
// starts and on the last bar; in the outro no kick but a last one on that bar.
// When there is more than one drop the last is the biggest: the kick driven
// harder and rolling every second bar, the pump deeper, hats and claps louder,
// the hoover doubled an octave up.
// Played happy (happy hardcore, the `happy` profile): the kick rounder, a
// bass bouncing off the beat instead of the acid line, a bright piano instead
// of the stabs, a supersaw (seven detuned saws) instead of the hoover. A
// song played happy may turn hard from a bar on (`hardFrom`): from there the
// acid line instead of the bouncing bass, the kick driven and ringing as the
// rave band's, and in the last drop the hoover over the supersaw; the piano
// stays.
import { echoOnBus, kick, pump, quicken, toBus } from '../instruments/hardcore.mjs'
import { noise, rand, sizzle, thinNoise } from '../noise.mjs'
import { SR, clamp, darkSaw, lowPass, mtof, panOf, resonate, resonator, retune, sawAt } from '../numbers.mjs'
import {
  BAR, BASS_BAR, BEAT, DROPS, DRUMS_BAR, HEARTBEAT_BAR, INTRO_BARS, LAST_BAR, LAST_DROP, MOOD, N, OUTRO_BAR, PAD_BAR, PULSE, PULSES, SECTIONS, SEGMENTS, SONG, TAIL,
  chordAt, isBiggestDrop, isBreak, isDrop, isDropAt, sectionOf, voiced,
} from '../score.mjs'

const HAPPY = MOOD === 'happy'
// Whether the band plays hard at a bar: the rave band always, the happy one from
// the song's `hardFrom`.
const isHard = bar => !HAPPY || (SONG.hardFrom !== undefined && bar >= SONG.hardFrom)
// How hard the kick is driven at a bar: more in the biggest drop, and where the band
// plays hard.
const driveAt = bar => (isBiggestDrop(bar) ? (isHard(bar) ? 9 : 5) : isHard(bar) ? 6 : 3.5)
// The step of the acid line and of the stabs: half of the band's beat.
const STEP = PULSE / 2

// ---------- the drums ----------
// A hat: only what sizzles in noise, down to about a third in `decay` seconds.
function hat(t0, gain, decay, pan = 0.25) {
  const start = Math.round(t0 * SR)
  const [gl, gr] = panOf(pan)
  const hiss = sizzle()
  for (let n = 0; n < decay * 6 * SR; n++) {
    const s = hiss() * Math.exp(-n / SR / decay) * gain
    toBus(start + n, s * gl, s * gr, 0.1)
  }
}
// A clap: three quick bursts of noise and a tail, around 1.3 kHz.
function clap(t0, gain) {
  const start = Math.round(t0 * SR)
  const res = resonator(1300, 1100)
  const [gl, gr] = panOf(-0.1)
  for (let n = 0; n < 0.3 * SR; n++) {
    const t = n / SR
    let env = 0
    for (const at of [0, 0.01, 0.021]) if (t >= at) env = Math.max(env, Math.exp(-(t - at) / 0.005))
    if (t >= 0.021) env = Math.max(env, 0.55 * Math.exp(-(t - 0.021) / 0.065))
    const s = resonate(res, noise()) * env * gain
    toBus(start + n, s * gl, s * gr, 0.35)
  }
}
// The snare of the rolls: its wires, and its skin at `tone` Hz.
function snare(t0, gain, tone) {
  const start = Math.round(t0 * SR)
  const [gl, gr] = panOf(0.05)
  const wires = thinNoise()
  for (let n = 0; n < 0.16 * SR; n++) {
    const t = n / SR
    const s = (wires() * 0.55 * Math.exp(-t * 28) + Math.sin(2 * Math.PI * tone * t) * 0.4 * Math.exp(-t * 35)) * gain
    toBus(start + n, s * gl, s * gr, 0.4)
  }
}
// A crash: noise with its lows taken out.
function crash(t0, gain) {
  const start = Math.round(t0 * SR)
  const [gl, gr] = panOf(-0.3)
  const hiss = thinNoise()
  for (let n = 0; n < 2.5 * SR; n++) {
    const t = n / SR
    const s = hiss() * Math.exp(-t * 1.8) * gain * clamp(t / 0.005)
    toBus(start + n, s * gl, s * gr, 0.4)
  }
}
// The riser: noise through a band that sweeps from 400 Hz to 10 kHz, swelling.
function riser(t0, t1, gain) {
  const start = Math.round(t0 * SR)
  const end = Math.min(N, Math.round(t1 * SR))
  const res = resonator(400, 200)
  for (let n = start; n < end; n++) {
    const p = (n - start) / (end - start)
    const f = 400 * Math.pow(25, p)
    const s = resonate(retune(res, f, 0.5 * f), noise()) * p * p * Math.sqrt(f / 400) * gain
    const [gl, gr] = panOf(0.4 * Math.sin(6 * Math.PI * p))
    toBus(n, s * gl, s * gr, 0.5)
  }
}

// ---------- the chords ----------
// A chord of detuned saws, struck short (or left to ring for `decay`).
function stab(t0, midis, gain, decay = 0.1) {
  const start = Math.round(t0 * SR)
  const len = Math.round((decay * 4 + 0.05) * SR)
  for (const midi of midis) {
    for (const cents of [-12, 0, 12]) {
      const saw = darkSaw(mtof(midi) * Math.pow(2, cents / 1200), 3000, rand())
      const [gl, gr] = panOf(cents / 24)
      for (let n = 0; n < len; n++) {
        const t = n / SR
        const s = saw() * clamp(t / 0.002) * Math.exp(-t / decay) * gain
        toBus(start + n, s * gl, s * gr, 0.35)
      }
    }
  }
}
// The chord held soft: detuned saws, darkened, fading in.
function pad(t0, t1, midis, gain) {
  const start = Math.round(t0 * SR)
  const end = Math.min(N, Math.round((t1 + 1) * SR))
  for (const midi of midis) {
    for (const cents of [-9, 0, 9]) {
      const saw = darkSaw(mtof(midi) * Math.pow(2, cents / 1200), 1400, rand())
      const [gl, gr] = panOf(cents / 12)
      for (let n = start; n < end; n++) {
        const t = n / SR
        const s = saw() * clamp((t - t0) / 0.6) * (t > t1 ? Math.exp(-(t - t1) / 0.3) : 1) * gain
        toBus(n, s * gl, s * gr, 0.6)
      }
    }
  }
}
// The hoover: five detuned pulses (the width of each wandering, which makes
// it growl) and a saw an octave below, swooping up a fifth into the note.
function hoover(t0, dur, midi, gain) {
  const start = Math.round(t0 * SR)
  const len = Math.round((dur + 0.4) * SR)
  const a = lowPass(2600)
  const voices = [-0.22, -0.09, 0, 0.09, 0.22].map((detune, i) => ({ detune, ph: rand(), wob: rand() * 6, pan: panOf((i - 2) * 0.3) }))
  let sub = 0
  let l1 = 0
  let l2 = 0
  let r1 = 0
  let r2 = 0
  for (let n = 0; n < len; n++) {
    const t = n / SR
    const bend = -7 * Math.exp(-t / 0.08) + 0.1 * Math.sin(2 * Math.PI * 5 * t) * clamp((t - 0.3) / 0.4)
    let sl = 0
    let sr = 0
    for (const v of voices) {
      v.ph += mtof(midi + bend + v.detune) / SR
      if (v.ph >= 1) v.ph -= 1
      const width = 0.5 + 0.3 * Math.sin(2 * Math.PI * 0.9 * t + v.wob)
      const s = v.ph < width ? 1 : -1
      sl += s * v.pan[0]
      sr += s * v.pan[1]
    }
    sub += mtof(midi - 12 + bend) / SR
    if (sub >= 1) sub -= 1
    sl += (2 * sub - 1) * 0.8
    sr += (2 * sub - 1) * 0.8
    l1 += a * (sl - l1)
    l2 += a * (l1 - l2)
    r1 += a * (sr - r1)
    r2 += a * (r1 - r2)
    const env = clamp(t / 0.006) * (t > dur ? Math.exp(-(t - dur) / 0.1) : 1) * (gain / 5)
    toBus(start + n, l2 * env, r2 * env, 0.35)
  }
}

// ---------- the acid line ----------
// The filter's resting cutoff at a moment of a line that starts at a bar, in Hz:
// opening through each verse, opening wide through each break, set for the drops (a
// little wider in the last) and closing in the outro.
function acidCutoff(t, fromBar) {
  const b = t / BAR
  const section = sectionOf(b)
  const p = (b - Math.max(section.from, fromBar)) / (section.to - Math.max(section.from, fromBar))
  if (section.part === 'break') return 600 * Math.pow(7, p)
  if (section.part === 'drop') return section === LAST_DROP ? 800 : 650
  if (section.part === 'outro') return 650 * Math.pow(0.35, b - section.from)
  return 200 * Math.pow(4.5, p)
}
// The filter: four low-passes one after the other, what comes out of the last taken off
// what goes in, `resonance` times: near 4 it whistles by itself.
function fourPoles() {
  let y1 = 0
  let y2 = 0
  let y3 = 0
  let y4 = 0
  return (x, g, resonance) => {
    y1 += g * (Math.tanh(x - resonance * Math.tanh(y4)) - y1)
    y2 += g * (y1 - y2)
    y3 += g * (y2 - y3)
    y4 += g * (y3 - y4)
    return y4
  }
}
// One voice from a bar to another, a step after the other: R root, O octave, F
// fifth, T third, S seventh (the fifth an octave up when the chord has none);
// ! an accent, ~ a slide into the next step, . a rest.
const ACID = ['R!', 'R', 'O~', 'R', 'F', 'R!', 'O', '.', 'R!', 'O~', 'T', 'R', 'F!', 'O', 'S~', 'R']
function acid(fromBar, toBar) {
  const t0 = fromBar * BAR
  const t1 = toBar * BAR
  const [gl, gr] = panOf(-0.15)
  const filter = fourPoles()
  // How fast the pitch glides to the next note, and the level opens and closes: most of
  // the way in 35, 2 and 10 ms.
  const glide = 1 - Math.exp(-1 / (0.035 * SR))
  const attack = 1 - Math.exp(-1 / (0.002 * SR))
  const release = 1 - Math.exp(-1 / (0.01 * SR))
  let index = -1
  let ph = 0
  let f = 110
  let target = 110
  let gate = false
  let accent = false
  let slideOut = false
  let amp = 0
  let fenv = 0
  const end = Math.min(N, Math.round((t1 + 0.2) * SR))
  for (let n = Math.round(t0 * SR); n < end; n++) {
    const t = n / SR
    const k = Math.floor((t - t0) / STEP)
    if (k !== index && t < t1) {
      index = k
      const token = ACID[k % ACID.length]
      if (token === '.') {
        gate = false
        slideOut = false
      } else {
        const { r, third, fifth, seventh } = chordAt(t)
        target = mtof(r + { R: 0, O: 12, F: fifth, T: third, S: seventh ?? 19 }[token[0]])
        const slideIn = gate && slideOut
        if (!slideIn) {
          f = target
          fenv = 1
        }
        accent = token.includes('!')
        slideOut = token.includes('~')
        gate = true
      }
    }
    if (t >= t1) gate = false
    f += (target - f) * glide
    // A note sounds for six tenths of its step, unless it slides into the next.
    const open = gate && (slideOut || t - t0 - index * STEP < 0.6 * STEP)
    amp += ((open ? (accent ? 1 : 0.75) : 0) - amp) * (open ? attack : release)
    // Each note struck opens the filter, which closes again at once: wider and quicker
    // on an accent, wider in the drops.
    fenv *= Math.exp(-1 / ((accent ? 0.09 : 0.16) * SR))
    const drop = isDropAt(t)
    const fc = Math.min(7000, acidCutoff(t, fromBar) * (1 + (drop ? 5 : 2.5) * fenv * (accent ? 1.6 : 1)))
    const g = Math.min(0.6, lowPass(fc))
    const resonance = drop ? (t >= LAST_DROP.from * BAR ? 3.55 : 3.4) : 3.1
    const dt = f / SR
    ph += dt
    if (ph >= 1) ph -= 1
    const s = Math.tanh(filter(sawAt(ph, dt), g, resonance) * 2.2) * amp * 0.16
    toBus(n, s * gl, s * gr, 0.15)
  }
}

// ---------- the happy band's own ----------
// The happy piano: a struck string, its harmonics a little stretched and each
// dying faster than the one below, bright and short.
function piano(t0, midi, gain, ring = 0.5) {
  const f = mtof(midi)
  const start = Math.round(t0 * SR)
  const len = Math.round((ring + 0.1) * SR)
  const H = Math.min(10, Math.floor(9000 / f))
  const [gl, gr] = panOf(clamp((midi - 66) / 24, -0.5, 0.5))
  const buf = new Float32Array(len)
  for (let h = 1; h <= H; h++) {
    const w = (2 * Math.PI * f * h * Math.sqrt(1 + 0.0004 * h * h)) / SR
    const a = Math.pow(h, -1.1) * (1 + 0.3 * Math.sin(h * 1.7))
    const decay = 2 + 0.6 * h + f / 500
    for (let n = 0; n < len; n++) buf[n] += a * Math.exp((-decay * n) / SR) * Math.min(1, n / (0.002 * SR)) * Math.sin(w * n)
  }
  for (let n = 0; n < len; n++) {
    const x = buf[n] * gain * clamp((len - n) / (0.03 * SR))
    toBus(start + n, x * gl, x * gr, 0.3)
  }
}
// The supersaw: seven saws a little apart, spread across, brightly filtered.
function supersaw(t0, dur, midis, gain) {
  const start = Math.round(t0 * SR)
  const len = Math.round((dur + 0.4) * SR)
  for (const midi of midis) {
    ;[-0.3, -0.18, -0.06, 0, 0.06, 0.18, 0.3].forEach((detune, i) => {
      const saw = darkSaw(mtof(midi + detune), 5500, rand())
      const [gl, gr] = panOf((i - 3) * 0.25)
      for (let n = 0; n < len; n++) {
        const t = n / SR
        const x = saw() * clamp(t / 0.01) * (t > dur ? Math.exp(-(t - dur) / 0.12) : 1) * (gain / 7)
        toBus(start + n, x * gl, x * gr, 0.35)
      }
    })
  }
}
// The happy bass: a short saw on every off-beat, the chord's root, darkened.
function bounce(t0, midi, gain) {
  const start = Math.round(t0 * SR)
  const saw = darkSaw(mtof(midi), 900, 0)
  for (let n = 0; n < 0.16 * SR; n++) {
    const t = n / SR
    const x = saw() * clamp(t / 0.002) * Math.exp(-t / 0.08) * gain
    toBus(start + n, x * 0.7, x * 0.7, 0.05)
  }
}

// ---------- the arrangement ----------
export function raveBand() {
  for (let bar = HEARTBEAT_BAR; bar < OUTRO_BAR; bar++) playKick(bar)
  // One last kick on the last bar, left to ring.
  kick(LAST_BAR * BAR, 0.55, 0.6, driveAt(LAST_BAR))
  for (let bar = DRUMS_BAR; bar < OUTRO_BAR; bar++) playHatsAndClaps(bar)
  if (DRUMS_BAR > HEARTBEAT_BAR) crash(DRUMS_BAR * BAR, 0.08)
  for (const drop of DROPS) crash(drop.from * BAR, 0.14)
  crash(LAST_BAR * BAR, 0.1)
  // The end of each break: a snare roll in its last bar, rising; a riser from
  // the middle of the bar before.
  for (const { part, to } of SECTIONS) {
    if (part !== 'break') continue
    const from = (to - 1) * BAR
    quicken(from, from, (t, p) => snare(t, 0.08 + 0.22 * p, 180 + 220 * p))
    riser(from - BAR / 2, from + BAR, 0.05)
  }
  for (const segment of SEGMENTS) playHeldChords(segment)
  for (let bar = PAD_BAR; bar < LAST_BAR; bar++) playStabs(bar)
  playLastChord()
  playBass()
  echoOnBus(0.22, 0.1, 0.4)
  pump(t => (isBiggestDrop(Math.floor(t / BAR)) ? 0.7 : 0.55))
}

// The kick: muffled from the heartbeat bar, opening on the way to the drums;
// out in the breaks; in the biggest drop driven harder, and rolling at the end
// of every second bar, the last two beats in halves (POM-POM-POM-POM).
function playKick(bar) {
  if (isBreak(bar)) return
  const biggest = isBiggestDrop(bar)
  const rolls = biggest && (bar - LAST_DROP.from) % 2 === 1
  for (let i = 0; i < PULSES; i++) {
    const t = bar * BAR + i * PULSE
    if (rolls && i >= PULSES - 2) {
      kick(t, 0.56, 0.06, driveAt(bar))
      kick(t + PULSE / 2, 0.56, 0.06, driveAt(bar))
      continue
    }
    const p = bar < DRUMS_BAR ? (t - HEARTBEAT_BAR * BAR) / ((DRUMS_BAR - HEARTBEAT_BAR) * BAR) : 1
    kick(t, biggest ? 0.58 : 0.5, isHard(bar) ? 0.2 : 0.17, driveAt(bar), p < 1 ? 160 * Math.pow(40, p * p) : 0)
  }
}

// Hats off the beat from the drums bar, quicker closed ones in the drops;
// claps on the backbeat from the pad bar.
function playHatsAndClaps(bar) {
  if (isBreak(bar)) return
  const drop = isDrop(bar)
  const biggest = isBiggestDrop(bar)
  for (let i = 0; i < PULSES; i++) {
    const t = bar * BAR + i * PULSE
    hat(t + PULSE / 2, drop ? 0.09 : 0.07, 0.06)
    if (drop) {
      hat(t + PULSE / 4, biggest ? 0.045 : 0.03, 0.015, -0.25)
      hat(t + (3 * PULSE) / 4, biggest ? 0.045 : 0.03, 0.015, -0.25)
    }
    if (bar >= PAD_BAR && i % 2 === 1) clap(t, biggest ? 0.25 : drop ? 0.2 : 0.16)
  }
}

// The pad in the intro and in the breaks; in the drops and the outro the
// hoover, or the happy band's supersaw, and over it, in its biggest drop once it
// has turned hard, the hoover too.
function playHeldChords({ chord, beats, t0, bar }) {
  if (bar < INTRO_BARS || isBreak(bar)) pad(t0, t0 + beats * BEAT, voiced(chord, 60), isBreak(bar) ? 0.05 : 0.02)
  if ((!isDrop(bar) && bar < OUTRO_BAR) || bar === LAST_BAR) return
  const biggest = isBiggestDrop(bar)
  if (HAPPY) supersaw(t0, beats * BEAT - 0.02, voiced(chord, 64), biggest ? 0.06 : 0.045)
  if (!HAPPY || (isHard(bar) && biggest)) {
    hoover(t0, beats * BEAT - 0.02, chord.r + 12, 0.07)
    if (biggest) hoover(t0, beats * BEAT - 0.02, chord.r + 24, 0.05)
  }
}

// Stabs from the pad bar, in threes and twos (3 + 3 + 2 steps), but in the
// breaks; the happy band's are its piano.
function playStabs(bar) {
  if (isBreak(bar)) return
  for (const s of [0, 3, 6, 8, 11, 14]) {
    const t = bar * BAR + s * STEP
    if (t >= (bar + 1) * BAR - 1e-6) continue
    const loud = isDrop(bar) || bar >= OUTRO_BAR
    if (HAPPY) for (const m of voiced(chordAt(t), 60)) piano(t, m, loud ? 0.07 : 0.055)
    else stab(t, voiced(chordAt(t), 60), loud ? 0.05 : 0.04)
  }
}

function playLastChord() {
  const t0 = LAST_BAR * BAR
  const chord = chordAt(t0)
  const dur = BAR + TAIL - 1.2
  if (HAPPY) {
    for (const m of [...voiced(chord, 60), chord.r + 24]) piano(t0, m, 0.08, 2.5)
    supersaw(t0, dur, voiced(chord, 64), 0.05)
    if (isHard(LAST_BAR)) hoover(t0, dur, chord.r + 12, 0.06)
  } else {
    stab(t0, voiced(chord, 60), 0.05, 0.6)
    hoover(t0, dur, chord.r + 12, 0.07)
  }
}

// The acid line from the bass bar to the last; the happy band's bass off every
// beat it plays, but in the breaks, up to the bar it turns hard, if it does, and
// the acid line from there.
function playBass() {
  const acidFrom = HAPPY ? Math.max(BASS_BAR, SONG.hardFrom ?? LAST_BAR) : BASS_BAR
  for (let bar = BASS_BAR; bar < Math.min(LAST_BAR, acidFrom); bar++) {
    if (isBreak(bar)) continue
    for (let i = 0; i < PULSES; i++) {
      const t = bar * BAR + i * PULSE + PULSE / 2
      bounce(t, chordAt(t).r, isDrop(bar) ? 0.2 : 0.16)
    }
  }
  if (acidFrom < LAST_BAR) acid(acidFrom, LAST_BAR)
}
