// The song sung: when each syllable starts and ends and on which notes, the
// pitch at each moment of it, and the whole vocal track at the level the song
// asks for. Not to be changed either: see voice.mjs.
import { SR, VSR, clamp, mtof, smoothstep } from './numbers.mjs'
import { BAR, BEAT, DURATION, LINES, N, SONG, timed } from './score.mjs'
import { heldVowel, singSyllable, warmUp } from './voice.mjs'

// ---------- the syllables in time ----------
// Every syllable sung: its notes, when it starts and ends, and when its sound
// stops, a little before, so that the next one is heard to begin.
export const syllables = []
// The same by line, as the stage follows them (see timing.mjs): `open` is how
// wide the singer's mouth is.
export const lines = []
for (const line of LINES) {
  let cursor = line.bar * BAR
  const syls = []
  line.syl.forEach(([text, sing, midi, beats], i) => {
    const mids = Array.isArray(midi) ? midi : [midi]
    const bts = Array.isArray(beats) ? beats : [beats]
    const start = cursor
    const end = start + bts.reduce((s, x) => s + x, 0) * BEAT
    cursor = end
    if (sing === null) return
    const next = line.syl[i + 1]
    const gap = !next || next[1] === null ? 0.12 : 0.03
    syllables.push({ sing, notes: timed(mids.map((m, j) => [m, bts[j]]), start), start, end, soundEnd: end - gap })
    const open = { a: 1, e: 0.75, o: 0.75, i: 0.5, u: 0.5 }[heldVowel(sing)]
    syls.push({ text, start: +start.toFixed(3), end: +end.toFixed(3), open })
  })
  lines.push({ start: syls[0].start, end: syls[syls.length - 1].end, syls })
}
// The melody as it is heard: every note sung, for as long as the voice holds it.
export const melody = syllables.flatMap(({ notes, soundEnd }) => notes.map(({ midi, start, dur }) => ({ midi, start, dur: Math.min(dur, soundEnd - start) })))

// ---------- the pitch ----------
// At the second `tAbs` of the song, in Hz: gliding into each note, from the one
// before when the voice does not stop between them (`prevF`), swaying on the long
// ones by up to 30 cents, hundredths of a semitone, and wandering by 4 always.
function pitchAt(syl, tAbs, prevF) {
  let idx = 0
  for (let i = 0; i < syl.notes.length; i++) if (tAbs >= syl.notes[i].start) idx = i
  const note = syl.notes[idx]
  const target = mtof(note.midi)
  const from = idx > 0 ? mtof(syl.notes[idx - 1].midi) : prevF ?? target
  const dt = tAbs - note.start
  let f = from * Math.pow(target / from, smoothstep(clamp(dt / 0.07)))
  const depth = 30 * clamp((dt - 0.22) / 0.35)
  f *= Math.pow(2, (depth * Math.sin(2 * Math.PI * 5.3 * tAbs) + 4 * Math.sin(2 * Math.PI * 2.7 * tAbs)) / 1200)
  return f
}

// ---------- the vocal track ----------
// The voice alone, at the recording's sample rate: silent until it is sung.
export const voc = new Float32Array(N)

// Sings the whole song into `voc`, and gives each syllable's loudest sample, to
// find one that sets the voice's level alone.
export function sing() {
  warmUp()
  const vocal = new Float32Array(Math.ceil(DURATION * VSR) + VSR)
  const peaks = []
  let prevF = null
  let prevEnd = -1
  for (const syl of syllables) {
    const glide = syl.start - prevEnd < 0.15 ? prevF : null
    const { samples, level } = singSyllable(syl.sing, syl.soundEnd - syl.start, t => pitchAt(syl, syl.start + t, glide))
    const base = Math.round(syl.start * VSR)
    let top = 0
    for (let i = 0; i < samples.length; i++) {
      vocal[base + i] += samples[i] * level
      top = Math.max(top, Math.abs(samples[i] * level))
    }
    peaks.push({ sing: syl.sing, at: +syl.start.toFixed(2), peak: +top.toFixed(2) })
    prevF = mtof(syl.notes[syl.notes.length - 1].midi)
    prevEnd = syl.soundEnd
  }
  setLevel(vocal)
  upsample(vocal)
  return peaks
}

// The level of the whole voice: its loudest moment at 0.6; or, when the song asks for
// it, a set average under its lines (`voiceRms`, as the voiceByLine check measures it),
// so that one spike does not set the whole voice, and every style of the song sings
// equally loud: styles compare by sound and not by level.
function setLevel(vocal) {
  let peak = 0
  for (const s of vocal) peak = Math.max(peak, Math.abs(s))
  for (let i = 0; i < vocal.length; i++) vocal[i] *= 0.6 / peak
  if (SONG.voiceRms) {
    let sum = 0
    for (const line of lines) {
      let ss = 0
      const from = Math.round(line.start * VSR)
      const to = Math.round(line.end * VSR)
      for (let i = from; i < to; i++) ss += vocal[i] ** 2
      sum += Math.sqrt(ss / Math.max(1, to - from))
    }
    const scale = SONG.voiceRms / (sum / lines.length)
    for (let i = 0; i < vocal.length; i++) vocal[i] *= scale
  }
}

// From the voice's sample rate to the recording's, along a curve through the
// samples (Catmull-Rom).
function upsample(vocal) {
  for (let n = 0; n < N; n++) {
    const x = (n * VSR) / SR
    const i = Math.floor(x)
    const t = x - i
    const p0 = vocal[i - 1] ?? 0
    const p1 = vocal[i]
    const p2 = vocal[i + 1]
    const p3 = vocal[i + 2]
    voc[n] = p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)))
  }
}
