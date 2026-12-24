// The opera orchestra: a night at the opera that turns hard. Its instruments are
// in the folder of its name: strings bowed and plucked, brass, kettledrums, a
// choir, the house. From the first drop to the outro, but in the breaks, there is a
// second band: a hardcore kick on every beat the band plays, a bass off it, open hats,
// and all the rest ducking under each kick (see instruments/hardcore.mjs).
// What the strings play in the drops is a figure on each chord: its fifth, the
// note above, the fifth, the root, then the same and the third: five, six, five.
// In the drops the Claudes sing the chorus with the singer: its own voice made
// again at other pitches, an octave below, and in the last drop on the chord's
// other notes and in unison besides.
// Its arrangement on the form: the intro is the orchestra tuning to an A, three
// taps of the baton, silence, a roll of the kettledrums. The verse before the
// heartbeat bar is a recitative, the harpsichord rolling each chord over the
// double bass (from the bass bar); from there the strings plucked in eighths,
// the kettledrums on the beat; from the pad bar the figure in the bows, softly,
// growing. A verse after a drop keeps the kick, rounder, and the brass answers in
// the bars' empty ends. In the breaks the kick is out: a short one is strings
// trembling up to the drop, struck with the voice in its last bar; a longer one
// (from three bars) is a slow air, harp and held strings, the choir under it, and
// only a roll at its end. In the last drop, when there are more, the brass doubles
// the tune, a cannon fires on each bar and the figure goes an octave up besides.
// The outro ends more than once: every chord of it is struck by all, short, the
// last one held; and the house claps, a few hands at the first silence, more at
// the next, all of them at the end, somebody shouting for more.
import { echoOnBus, kick, pump, quicken } from '../instruments/hardcore.mjs'
import { rand } from '../noise.mjs'
import { clamp, mtof } from '../numbers.mjs'
import {
  BAR, BASS_BAR, BEAT, DROPS, DRUMS_BAR, DURATION, HEARTBEAT_BAR, INTRO_BARS, LAST_BAR, OUTRO_BAR, PAD_BAR, PULSE, PULSES, SEGMENTS,
  chordAt, isBiggestDrop, isBreak, isDrop, sectionOf, triad,
} from '../score.mjs'
import { syllables } from '../singing.mjs'
import { applause, choir, shout, voices } from './opera/people.mjs'
import { bass, cannon, clash, hiss, kettledrum, kettleOf, snare, tapped, thunder } from './opera/rhythm.mjs'
import { bounced, bowed, harpsichord, plucked } from './opera/strings.mjs'
import { brass, oboe } from './opera/winds.mjs'

// How loud each plays, set so that the band sits against the voice as the
// rave band does (see bandByLine in tools/synth.mjs).
const KICK = 0.5
const BASS = 0.32
const FIGURE = 0.22
const HELD = 0.034
const PLUCK = 0.32
const HARPSICHORD = 0.4
const BRASS = 0.05
const KETTLE = 0.26
const CHOIR = 0.013
const CLAUDES = 0.05
const HAT = 0.075
const CLASH = 0.1

const chordsOf = bar => SEGMENTS.filter(s => s.bar === bar)
// The bar of a syllable, by where it starts.
const barOf = syl => Math.floor(syl.start / BAR + 1e-6)

export function operaBand() {
  for (const syl of syllables) if (isDrop(barOf(syl))) singAlong(syl)
  tuneUp()
  for (let bar = INTRO_BARS; bar < OUTRO_BAR; bar++) playBar(bar)
  // The brass on the tune of the biggest drop, an octave under the voice.
  for (const syl of syllables) {
    if (!isBiggestDrop(barOf(syl))) continue
    for (const note of syl.notes) brass(note.start, Math.max(0.08, Math.min(note.dur, syl.soundEnd - note.start) - 0.04), note.midi - 12, BRASS * 0.9, -0.2, 0.9)
  }
  for (const segment of SEGMENTS) if (segment.bar >= OUTRO_BAR) strikeTheEnd(segment)
  playTheHouse()
  echoOnBus(0.16, 0.09, 0.5)
  pump(t => {
    const bar = Math.floor(t / BAR)
    return isBiggestDrop(bar) ? 0.6 : isDrop(bar) ? 0.52 : 0.35
  })
}

// The Claudes on a syllable of the chorus: an octave below, twice, a little late
// and out of tune as a crowd is; in the biggest drop also on the chord's note
// under the tune, on the one over it, and in unison.
function singAlong(syl) {
  const { r, iv } = chordAt(syl.notes[syl.notes.length - 1].start)
  const tones = iv.slice(0, 3).flatMap(x => [0, 12, 24, 36, 48].map(o => r + x + o)).sort((a, b) => a - b)
  const parts = [
    { on: midi => midi - 12, pan: -0.75, loud: 1 },
    { on: midi => midi - 12, pan: 0.75, loud: 1 },
  ]
  if (isBiggestDrop(barOf(syl))) {
    parts.push(
      { on: midi => tones.findLast(m => m < midi - 2) ?? midi - 12, pan: -0.4, loud: 0.8 },
      { on: midi => tones.find(m => m > midi + 2) ?? midi + 12, pan: 0.45, loud: 0.8 },
      { on: midi => midi, pan: 0, loud: 0.8 },
    )
  }
  const dur = syl.soundEnd - syl.start
  parts.forEach(({ on, pan, loud }, k) => {
    const [late, cents] = [0.006 + rand() * 0.02, (rand() - 0.5) * 24]
    const pitch = t => {
      const note = syl.notes.findLast(x => syl.start + t >= x.start)
      return mtof(on(note.midi)) * Math.pow(2, (cents + 14 * Math.sin(2 * Math.PI * (5 + k * 0.2) * t + k)) / 1200)
    }
    voices(syl.start + late, [[syl.sing, dur, pitch]], CLAUDES * loud, pan, 0.5)
  })
}

// ---------- before the voice ----------
// The orchestra tunes: one oboe gives the A, the strings find it, each from its
// own side, then their other strings, and little runs; it all dies away as the
// baton is raised: three taps, silence, and the kettledrums.
function tuneUp() {
  const stop = 1.25 * BAR
  oboe(0.1, stop)
  const strings = [[69, -0.5], [57, 0.4], [69, -0.1], [76, -0.7], [62, 0.15], [50, 0.7], [45, 0.6], [55, -0.3], [38, 0.5], [43, 0.8]]
  strings.forEach(([midi, pan], i) => {
    let t = 0.55 + i * 0.16
    // Each comes to its note from a little off it, two or three strokes of the bow.
    for (let k = 0; t < stop - 0.5; k++) {
      const dur = 0.45 + rand() * 0.6
      const off = (k === 0 ? 1 : 0.35) * (rand() - 0.5) * 1.2
      bowed(t, Math.min(dur, stop - 0.3 - t), midi + off, 0.13 * clamp((stop - t) / 1.2), pan, { attack: 0.08, release: 0.12, cut: 2000, slide: -off, bows: 2, width: 0.1 })
      t += dur * 0.95
    }
  })
  // Somebody warms up on a run of the song itself.
  ;[67, 68, 67, 72, 67, 68, 67, 63].forEach((midi, i) => bounced(1.75 + i * 0.13, midi + 12, 0.1, -0.55, 3600))
  ;[60, 64, 67, 72, 76].forEach((midi, i) => plucked(2.5 + i * 0.09, midi, 0.12, 0.75, { ring: 0.8 }))
  for (const beat of [5.5, 5.75, 6]) tapped(beat * BEAT, 0.34)
  const roll = 6.6 * BEAT
  thunder(roll, INTRO_BARS * BAR, kettleOf(chordAt(0).r), KETTLE * 0.9, 0.35)
  hiss(roll, 0.05, 0.25, 0.2, 0.5, INTRO_BARS * BAR - roll)
}

// ---------- the form ----------
function playBar(bar) {
  if (isBreak(bar)) {
    if (isSlow(bar)) playSlowAir(bar)
    else playTrembling(bar)
    if (bar === sectionOf(bar).to - 1) riseToTheDrop(bar)
  } else if (isDrop(bar)) {
    playFigure(bar)
    playSecondBand(bar)
    strikeChords(bar)
  } else if (bar < HEARTBEAT_BAR) playRecitative(bar)
  else {
    playPizzicato(bar)
    if (isAfterDrop(bar)) answerOnBrass(bar)
    else playKettledrums(bar)
    playDoubleBass(bar)
    playFigure(bar)
    if (isAfterDrop(bar)) playSecondBand(bar)
  }
}
// A verse after a drop keeps the second band; a break longer than two bars is a slow air.
const isAfterDrop = bar => !isDrop(bar) && bar > DROPS[0].from
const isSlow = bar => sectionOf(bar).to - sectionOf(bar).from > 2

// The harpsichord rolls each chord, over the double bass held.
function playRecitative(bar) {
  for (const { chord, beats, t0 } of chordsOf(bar)) {
    harpsichord(t0, [chord.r + 12, ...triad(chord, 58), triad(chord, 58)[0] + 12], HARPSICHORD)
    if (bar < BASS_BAR) continue
    bowed(t0, beats * BEAT - 0.1, chord.r, HELD * 4, 0.35, { cut: 900, width: 0.15 })
    bowed(t0, beats * BEAT - 0.1, chord.r + 12, HELD * 2.2, 0.2, { cut: 1300, width: 0.2 })
  }
}

// How far into its section a bar is, from 0.
const intoSection = bar => (bar - sectionOf(bar).from) / (sectionOf(bar).to - sectionOf(bar).from)

// The slow air: the harp climbs and comes back, the strings hold, the choir under them.
function playSlowAir(bar) {
  const u = intoSection(bar)
  for (const { chord, beats, t0 } of chordsOf(bar)) {
    const [a, b, c] = triad(chord, 58)
    const way = [a - 12, b - 12, c - 12, a, b, c, a + 12, b + 12, c + 12, b + 12, a + 12, c, b, a, c - 12, b - 12]
    for (let k = 0; k < beats * 4; k++) {
      const m = way[k % 16]
      plucked(t0 + (k * BEAT) / 4, m, PLUCK * 0.62 * (k % 4 ? 0.8 : 1), clamp((m - 64) / 24, -0.6, 0.6), { ring: 1.6, dark: 0.35, wood: 0.5, wet: 0.6 })
    }
    for (const m of triad(chord, 55)) bowed(t0, beats * BEAT - 0.05, m, HELD * (0.7 + 0.5 * u), clamp((m - 60) / 14, -0.7, 0.7), { attack: 0.35, release: 0.3, cut: 1700 })
    bowed(t0, beats * BEAT - 0.05, chord.r, HELD * 1.5, 0.3, { attack: 0.25, cut: 800 })
    choir(t0, t0 + beats * BEAT, triad(chord, 60), CHOIR * (0.45 + 0.5 * u))
  }
}
// A short break: every string trembling, louder and louder.
function playTrembling(bar) {
  const u = intoSection(bar)
  for (const { chord, beats, t0 } of chordsOf(bar)) {
    for (const m of [...triad(chord, 62), triad(chord, 62)[0] + 12]) {
      bowed(t0, beats * BEAT - 0.02, m, HELD * (0.8 + 0.8 * u), clamp((m - 68) / 12, -0.7, 0.7), { attack: 0.05, release: 0.06, cut: 2600, tremble: 13, swell: 0.5 })
    }
    bowed(t0, beats * BEAT - 0.02, chord.r, HELD * 2, 0.3, { cut: 900, tremble: 13, swell: 0.5 })
  }
}
// Up to the drop, in the last bar of a break: the kettledrums, the side drum
// quicker and quicker, a string climbing an octave; and, in a short one, all of
// them on the words that are struck.
function riseToTheDrop(bar) {
  const t0 = bar * BAR
  const chord = chordAt(t0)
  const kettle = kettleOf(chord.r)
  thunder(t0, t0 + BAR - 0.02, kettle, KETTLE * 0.95)
  quicken(t0, t0 + (isSlow(bar) ? BAR / 2 : 0), (t, p) => snare(t, 0.07 + 0.2 * p))
  for (const [up, pan] of [[0, -0.6], [12, 0.6]]) {
    bowed(t0 + BEAT, BAR - BEAT - 0.03, chord.r + 24 + up, HELD * 1.5, pan, { attack: 0.3, release: 0.02, cut: 3400, tremble: 15, slide: 12, swell: 0.15 })
  }
  hiss(t0 + BAR / 2, 0.075, 0.12, 0, 0.5, BAR / 2 - 0.01)
  if (isSlow(bar)) return
  for (const beat of [0, 1, 2]) {
    for (const m of triad(chord, 55)) brass(t0 + beat * BEAT, 0.16, m, BRASS * (0.6 + 0.2 * beat), 0.3, 0.6 + 0.2 * beat)
    kettledrum(t0 + beat * BEAT, kettle, KETTLE * (0.6 + 0.2 * beat))
  }
}

// The strings plucked in eighths: root, chord, fifth, chord.
function playPizzicato(bar) {
  for (const { chord, beats, t0 } of chordsOf(bar)) {
    for (let k = 0; k < beats * 2; k++) {
      const t = t0 + (k * BEAT) / 2
      const low = k % 4 === 0 ? chord.r + 12 : chord.r + chord.fifth
      if (k % 2 === 0) plucked(t, low, PLUCK * 1.25, 0.3, { ring: 0.5, dark: 0.6 })
      else for (const m of triad(chord, 60)) plucked(t + rand() * 0.006, m, PLUCK * 0.55, clamp((m - 66) / 10, -0.6, 0.6), { ring: 0.35, dark: 0.45 })
    }
  }
}
// The double bass under them, holding each chord's root.
function playDoubleBass(bar) {
  if (bar < BASS_BAR) return
  for (const { chord, beats, t0 } of chordsOf(bar)) bowed(t0, beats * BEAT - 0.08, chord.r, HELD * 1.8, 0.3, { attack: 0.05, cut: 1000, width: 0.15 })
}
// In a verse after a drop the brass answers in the bar's last eighths, where
// nobody sings.
function answerOnBrass(bar) {
  for (const k of [5, 6, 7]) {
    const t = bar * BAR + (k * BEAT) / 2
    if (syllables.some(s => t >= s.start - 0.01 && t < s.end - 0.01)) continue
    for (const m of triad(chordAt(t), 67)) brass(t, 0.09, m, BRASS * 0.75, 0.35, 0.8)
  }
}
// The kettledrums on the beat from the heartbeat bar, twice as many from the
// drums bar, louder and louder up to the break.
function playKettledrums(bar) {
  const grow = (bar - HEARTBEAT_BAR + 1) / (sectionOf(bar).to - HEARTBEAT_BAR)
  const strokes = bar >= DRUMS_BAR ? 8 : 4
  for (let k = 0; k < strokes; k++) {
    const t = bar * BAR + (k * BAR) / strokes
    kettledrum(t, kettleOf(chordAt(t).r), KETTLE * (0.35 + 0.5 * grow) * (k % 2 ? 0.7 : 1), 1.5)
  }
}

// The figure on a chord, step by step: its fifth, the note above it, the fifth,
// and the root over them; then the same, and the third under them.
const figure = ({ r, third, fifth }, section) => {
  let five = 60 + ((r + fifth) % 12)
  while (five < 65) five += 12
  const under = midi => five - ((five - (midi % 12)) % 12 || 12)
  const six = above(five, section)
  return [five, six, five, under(r) + 12, five, six, five, under(r + third)]
}
// The note above another in the scale of a section: the nearest its chords have.
const scales = new Map()
const above = (midi, section) => {
  if (!scales.has(section)) scales.set(section, new Set(SEGMENTS.filter(s => s.bar >= section.from && s.bar < section.to).flatMap(({ chord: { r, iv } }) => iv.map(x => (r + x) % 12))))
  return midi + ([1, 2].find(k => scales.get(section).has((midi + k) % 12)) ?? 2)
}
// The figure, from the pad bar: softly in a verse, growing; in the drops with
// the whole section, two octaves of it, and three in the biggest.
function playFigure(bar) {
  if (bar < PAD_BAR) return
  const section = sectionOf(bar)
  const drop = isDrop(bar)
  const grow = drop ? 1 : isAfterDrop(bar) ? 0.45 : 0.25 + (0.4 * (bar - PAD_BAR + 1)) / (section.to - PAD_BAR)
  const chords = chordsOf(bar)
  const step = PULSE / 2
  for (let k = 0; k < 2 * PULSES; k++) {
    const t = bar * BAR + k * step
    const { chord, t0 } = chords.findLast(s => s.t0 <= t + 1e-9)
    const into = Math.round((t - t0) / step)
    const midi = figure(chord, section)[into % 8]
    const loud = FIGURE * grow * (into % 4 === 0 ? 1.15 : 0.9)
    bounced(t, midi, loud, -0.35, drop ? 5200 : 3200)
    if (!drop) continue
    bounced(t, midi + 12, loud * 0.75, -0.6, 6500)
    bounced(t, midi - 12, loud * 0.8, 0.45, 3600)
    if (isBiggestDrop(bar) && into % 2 === 0) bounced(t, midi + 24, loud * 0.35, -0.2, 8000)
  }
}

// The second band: the kick on every beat, rounder in a verse, driven harder
// in the biggest drop and rolling at the end of every second bar; the bass off
// it; the hats; the side drum on the backbeat.
function playSecondBand(bar) {
  const { from, to } = sectionOf(bar)
  const drop = isDrop(bar)
  const biggest = isBiggestDrop(bar)
  const rolls = biggest && (bar - from) % 2 === 1 && bar < to - 1
  for (let i = 0; i < PULSES; i++) {
    const t = bar * BAR + i * PULSE
    if (rolls && i >= PULSES - 2) {
      kick(t, KICK * 1.1, 0.07, 9)
      kick(t + PULSE / 2, KICK * 1.1, 0.07, 9)
      continue
    }
    kick(t, KICK * (biggest ? 1.12 : drop ? 1 : 0.8), drop ? 0.2 : 0.14, biggest ? 9 : drop ? 6.5 : 3)
    bass(t + PULSE / 2, chordAt(t + PULSE / 2).r, BASS * (drop ? 1 : 0.8))
    hiss(t + PULSE / 2, HAT * (drop ? 1 : 0.6), 0.05, 0.25, 0.1)
    if (drop) for (const q of [0.25, 0.75]) hiss(t + q * PULSE, HAT * (biggest ? 0.5 : 0.35), 0.014, -0.3, 0.1)
    if (i % 2 === 1) snare(t, drop ? 0.2 : 0.11)
  }
}
// In a drop the brass strikes each chord, short and long, over the strings held,
// with a kettledrum and the choir; the plates where it starts, and in the
// biggest every four bars, with the cannon on each.
function strikeChords(bar) {
  const biggest = isBiggestDrop(bar)
  const into = bar - sectionOf(bar).from
  for (const { chord, beats, t0 } of chordsOf(bar)) {
    for (const m of triad(chord, 53)) {
      brass(t0, 0.2, m, BRASS * 1.1, 0.4)
      brass(t0 + 1.5 * PULSE, beats * BEAT - 1.5 * PULSE - 0.06, m, BRASS * 0.8, 0.4, 0.8)
    }
    for (const m of triad(chord, 67)) bowed(t0, beats * BEAT - 0.04, m, HELD * (biggest ? 1.5 : 1.2), clamp((m - 72) / 12, -0.7, 0.7), { attack: 0.04, cut: 3600 })
    kettledrum(t0, kettleOf(chord.r), KETTLE * 0.7)
    choir(t0, t0 + beats * BEAT - 0.08, triad(chord, biggest ? 64 : 60), CHOIR * (biggest ? 1.5 : 1))
  }
  if (biggest) cannon(bar * BAR, 0.8)
  if (into === 0 || (biggest && into % 4 === 0)) clash(bar * BAR, CLASH)
}

// ---------- the end, more than once ----------
// All of them at once on every chord of the outro: on the last bar's with the kick,
// the cannon and a roll, on the others twice as hard, to be as loud as those.
function strikeTheEnd({ chord, beats, t0, bar }) {
  const last = bar === LAST_BAR
  const dur = last ? BAR + 0.6 : Math.min(beats * BEAT - 0.1, 0.42)
  const hard = last ? 1 : 2
  const release = last ? 0.3 : 0.09
  const top = triad(chord, 67)
  const kettle = kettleOf(chord.r)
  for (const m of [...triad(chord, 48), ...triad(chord, 60)]) brass(t0, dur, m, BRASS * 0.95 * hard, 0.35)
  for (const m of [...top, top[0] + 12]) bowed(t0, dur, m, HELD * 1.9 * hard, clamp((m - 74) / 12, -0.7, 0.7), { attack: 0.01, release, cut: 4200, tremble: last ? 14 : 0 })
  for (const m of [chord.r, chord.r + 12]) bowed(t0, dur, m, HELD * 2.4 * hard, 0.3, { attack: 0.01, release, cut: 1300 })
  choir(t0, t0 + dur, [...triad(chord, 60), top[0] + 12], CHOIR * 1.3)
  kettledrum(t0, kettle, KETTLE * 1.2 * hard)
  clash(t0, CLASH)
  if (!last) return
  thunder(t0 + 0.1, t0 + dur, kettle, KETTLE * 0.6, 0.5)
  kick(t0, KICK, 0.5, 5)
  cannon(t0, 0.3)
}

// The house claps where all of them stop, before the last chord: each silence is
// taken for the end, the first by a few, who are heard one by one, the next by
// more; and then all of it, shouting for more.
function playTheHouse() {
  const silences = SEGMENTS.filter(s => s.bar >= OUTRO_BAR && s.bar < LAST_BAR && s.beats >= 2).map(s => s.t0 + 0.75 * BEAT)
  silences.forEach((t, i) => applause(t, t + 1.1 * BEAT, 14 + 20 * i, 0.3, i ? 0.65 : 1.3))
  if (silences.length) shout(silences[0] + 0.12, [['bra', 0.16, 0], ['vo', 0.3, 2]], 60, 0.07, 0.7)
  const end = SEGMENTS[SEGMENTS.length - 1].t0 + 0.9
  applause(end, DURATION, 90, 1.6, 0.75)
  for (const [late, words, midi, pan] of [
    [0.7, [['bra', 0.18, 0], ['vi', 0.4, 3]], 57, -0.8], [1.5, [['bis', 0.4, 0]], 64, 0.75], [2.1, [['bis', 0.4, 0]], 67, 0.6],
    [2.6, [['bra', 0.18, 0], ['vo', 0.45, 2]], 55, -0.5], [3.2, [['bis', 0.45, 0]], 62, -0.85], [3.9, [['bra', 0.18, 0], ['vi', 0.4, 3]], 62, 0.4],
  ]) shout(end + late, words, midi, 0.17, pan)
}
