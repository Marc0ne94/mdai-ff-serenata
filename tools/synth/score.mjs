// The score being rendered: the song, the voice style and the sound profile
// named on the command line, read once, and what follows from them for every
// other module: the beat, the form and its sections, when each part of a band
// enters, the chords one after the other. The checks on a song are here too: a
// number wrong or missing would otherwise only be heard, as a silence or a level that
// is off, and nobody would know why. One more is where the metal band looks for the
// bars of a solo (orchestras/metal.mjs).
import path from 'node:path'
import { pathToFileURL } from 'node:url'

import { PROFILES, STYLES } from '../profiles.mjs'
import { SR } from './numbers.mjs'

// ---------- the command line ----------
const [, , SONG_FILE, OUT_WAV, OUT_JSON, VOICE = 'classico', PROFILE_ARG] = process.argv
if (!STYLES.includes(VOICE)) throw new Error(`no voice style ${VOICE}: ${STYLES.join(' or ')}`)
export const SONG = (await import(pathToFileURL(path.resolve(SONG_FILE)).href)).default
// The sound profiles are defined in tools/profiles.mjs; a song picks among them.
if (!SONG.audio || Object.keys(SONG.audio).length === 0) throw new Error('a song declares its sound profiles and voices in `audio`')
for (const name of Object.keys(SONG.audio)) if (!(name in PROFILES)) throw new Error(`no sound profile ${name}: ${Object.keys(PROFILES).join(', ')}`)
const PROFILE = PROFILE_ARG ?? Object.keys(SONG.audio)[0]
if (!(PROFILE in SONG.audio)) throw new Error(`the song is not played in the profile ${PROFILE}`)
if (!(VOICE in (SONG.audio[PROFILE] ?? {}))) throw new Error(`the song is not sung in ${VOICE} in the profile ${PROFILE}`)
export { OUT_JSON, OUT_WAV, PROFILE, VOICE }
export const ADVANCED = VOICE === 'avanzato'
export const { orchestra: ORCHESTRA, lyre: LYRE, mood: MOOD } = PROFILES[PROFILE]

// ---------- the levels ----------
// Of the song's voice (see singing.mjs) and of the whole recording (see master.mjs),
// when it sets them.
const isNumber = x => typeof x === 'number' && Number.isFinite(x)
for (const level of ['voiceRms', 'masterLevel']) {
  if (SONG[level] !== undefined && !isNumber(SONG[level])) throw new Error(`${level} is a number, not ${JSON.stringify(SONG[level])}`)
}

// ---------- the beat ----------
if (!isNumber(SONG.bpm) || SONG.bpm <= 0) throw new Error(`bpm is a number above 0, not ${JSON.stringify(SONG.bpm)}`)
export const BEAT = 60 / SONG.bpm
export const BAR = 4 * BEAT
if (SONG.doubleTime !== undefined && typeof SONG.doubleTime !== 'boolean') throw new Error(`doubleTime is true or false, not ${JSON.stringify(SONG.doubleTime)}`)
if (SONG.doubleTime && !['rave', 'opera'].includes(ORCHESTRA)) throw new Error(`doubleTime: the stage would go twice as fast as the ${ORCHESTRA} orchestra, only the rave and the opera ones follow it`)
// The beat the band plays: the form's, or half of it in double time; and how
// many of them a bar has.
export const PULSE = SONG.doubleTime ? BEAT / 2 : BEAT
export const PULSES = Math.round(BAR / PULSE)

// ---------- the form ----------
const PARTS = ['intro', 'verse', 'break', 'drop', 'outro']
const FORM = SONG.form
if (!Array.isArray(FORM) || FORM.length < 3) throw new Error(`a form is a list of at least an intro, a drop and an outro: ${JSON.stringify(SONG.form)}`)
// Each section with its bars, `from` the first up to `to`, which is the next one's.
export const SECTIONS = []
for (const section of FORM) {
  const [part, bars] = Array.isArray(section) ? section : []
  if (!PARTS.includes(part)) throw new Error(`form: no part ${JSON.stringify(part)} (${PARTS.join(', ')})`)
  if (!Number.isInteger(bars) || bars < 1) throw new Error(`form: ${part} lasts a whole number of bars, not ${JSON.stringify(bars)}`)
  const from = SECTIONS.length ? SECTIONS[SECTIONS.length - 1].to : 0
  SECTIONS.push({ part, from, to: from + bars })
}
if (SECTIONS[0].part !== 'intro' || SECTIONS.slice(1).some(s => s.part === 'intro')) throw new Error('form: an intro starts it, and only there')
if (SECTIONS[SECTIONS.length - 1].part !== 'outro' || SECTIONS.slice(0, -1).some(s => s.part === 'outro')) throw new Error('form: an outro ends it, and only there')
if (!SECTIONS.some(s => s.part === 'drop')) throw new Error('form: at least one drop, the finale')
export const TOTAL_BARS = SECTIONS[SECTIONS.length - 1].to
if (SONG.bars.length !== TOTAL_BARS) throw new Error(`the form has ${TOTAL_BARS} bars, the chords ${SONG.bars.length}`)
export const LAST_BAR = TOTAL_BARS - 1
export const INTRO_BARS = SECTIONS[0].to
export const OUTRO_BAR = SECTIONS[SECTIONS.length - 1].from
export const DROPS = SECTIONS.filter(s => s.part === 'drop')
export const LAST_DROP = DROPS[DROPS.length - 1]
// The bars a crash marks: where each drop starts, and the last bar of the last.
export const CRASH_BARS = [...DROPS.map(s => s.from), LAST_DROP.to - 1]

export const sectionOf = bar => SECTIONS.find(s => bar >= s.from && bar < s.to)
export const partOf = bar => sectionOf(bar)?.part
export const isDrop = bar => partOf(bar) === 'drop'
export const isBreak = bar => partOf(bar) === 'break'
// The last drop is the biggest, in the bands that make it so, when there are more.
export const isBiggestDrop = bar => DROPS.length > 1 && bar >= LAST_DROP.from && bar < LAST_DROP.to
export const isDropAt = t => DROPS.some(s => t >= s.from * BAR && t < s.to * BAR)

// After its last bar a song rings out for a while; how long it lasts, in
// seconds and in samples.
export const TAIL = 3.5
export const DURATION = TOTAL_BARS * BAR + TAIL
export const N = Math.ceil(DURATION * SR)

// ---------- how it builds up ----------
// A song may ask for a progressive build (`build`, bars): when the bass, the
// pad and the drums enter, a heartbeat (kick alone) before the drums, and the
// bar from which the piano plays its full arpeggio (sparser before it). Without
// it the bass enters at bar 2, the pad and the drums at bar 6.
const BUILD = SONG.build ?? {}
export const BASS_BAR = BUILD.bass ?? 2
export const PAD_BAR = BUILD.pad ?? 6
export const DRUMS_BAR = BUILD.drums ?? 6
export const HEARTBEAT_BAR = BUILD.heartbeat ?? DRUMS_BAR
export const PIANO_BAR = BUILD.piano ?? 0
for (const [part, bar] of Object.entries(BUILD)) {
  if (!['bass', 'pad', 'drums', 'heartbeat', 'piano'].includes(part)) throw new Error(`build: no part ${part} (bass, pad, drums, heartbeat, piano)`)
  if (!Number.isInteger(bar) || bar < 0 || bar >= OUTRO_BAR) throw new Error(`build: ${part} enters at a bar from 0 to ${OUTRO_BAR - 1}, before the outro, not ${JSON.stringify(bar)}`)
}
// The bar the drums stop keeping the beat at: the outro has a few strokes of theirs at
// most, but in a dance band, where all go on to the last bar.
export const DRUMS_END_BAR = ORCHESTRA === 'dance' ? LAST_BAR : OUTRO_BAR
if (HEARTBEAT_BAR > DRUMS_BAR) throw new Error(`build: the heartbeat (bar ${HEARTBEAT_BAR}) comes before the drums (bar ${DRUMS_BAR}), not after`)
// The bar a happy band turns hard from (see orchestras/rave.mjs): between the
// intro and the outro, in a song played happy in one of its profiles.
if (SONG.hardFrom !== undefined) {
  const isInside = Number.isInteger(SONG.hardFrom) && SONG.hardFrom >= INTRO_BARS && SONG.hardFrom < OUTRO_BAR
  if (!isInside) throw new Error(`hardFrom is a bar between the intro and the outro, not ${JSON.stringify(SONG.hardFrom)}`)
  if (!Object.keys(SONG.audio).some(name => PROFILES[name].mood === 'happy')) throw new Error('hardFrom turns a happy band hard: the song is played happy in none of its profiles')
}

// ---------- the silence ----------
// A song may stop (`silence`, [from, to], bars): from the start of the first to the
// start of the second nobody sings and nobody plays; the drone alone may go on
// (`keepsDrone`), when the song holds its breath and does not stop. It lies between the
// intro and the outro, and only the ancient orchestra keeps it (see orchestras/antica.mjs).
if (SONG.silence !== undefined) {
  const [from, to] = Array.isArray(SONG.silence) ? SONG.silence : []
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < INTRO_BARS || to > OUTRO_BAR || from >= to) {
    throw new Error(`silence is [from, to], whole bars between the intro and the outro (${INTRO_BARS} to ${OUTRO_BAR}), not ${JSON.stringify(SONG.silence)}`)
  }
  if (ORCHESTRA !== 'antica') throw new Error(`silence: the ${ORCHESTRA} orchestra would play on, only the ancient one keeps it`)
}
export const SILENCE = SONG.silence && { from: SONG.silence[0], to: SONG.silence[1] }
export const isSilent = bar => SILENCE !== undefined && bar >= SILENCE.from && bar < SILENCE.to
// Whether something that starts at a bar and lasts so many runs into it.
const breaksSilence = (bar, bars) => SILENCE !== undefined && bar < SILENCE.to && bar + bars > SILENCE.from

// ---------- the chords ----------
// Each chord by its name: its root in the bass (a midi number) and the intervals over
// it, in semitones. The bands ask for three of them by name, `third`, `fifth` and
// `seventh`: the second, the third and the fourth of the list, whatever they are in a
// chord that is not built by thirds ([0, 7, 12]).
const CHORDS = {}
for (const [name, chord] of Object.entries(SONG.chords)) {
  const [r, iv] = Array.isArray(chord) ? chord : []
  if (!isNumber(r) || !Array.isArray(iv) || iv.length < 3 || !iv.every(isNumber)) {
    throw new Error(`chord ${name} is [bass root, [at least 3 intervals]], all numbers: ${JSON.stringify(chord)}`)
  }
  CHORDS[name] = { r, iv, third: iv[1], fifth: iv[2], seventh: iv[3] }
}
// The chords one after the other: from which second, in which bar, for how many beats.
export const SEGMENTS = SONG.bars.flatMap((bar, i) => {
  let t = i * BAR
  const segments = bar.map(([name, beats]) => {
    if (!(name in CHORDS)) throw new Error(`unknown chord ${name}`)
    const segment = { chord: CHORDS[name], beats, t0: t, bar: i }
    t += beats * BEAT
    return segment
  })
  const beats = segments.reduce((sum, s) => sum + s.beats, 0)
  if (beats !== 4) throw new Error(`a bar has 4 beats, not ${beats}: ${JSON.stringify(bar)}`)
  return segments
})
export const chordAt = t => SEGMENTS.findLast(s => s.t0 <= t + 1e-9).chord
// A chord's tones within an octave from `lo`, low to high: how pads and stabs
// voice it. All of them, or its first three.
const within = (r, iv, lo) =>
  iv
    .map(x => {
      let m = r + x
      while (m < lo) m += 12
      while (m >= lo + 12) m -= 12
      return m
    })
    .sort((a, b) => a - b)
export const voiced = ({ r, iv }, lo) => within(r, iv, lo)
export const triad = ({ r, iv }, lo) => within(r, iv.slice(0, 3), lo)

// ---------- what a song writes for one instrument ----------
// A note of a tune is [midi, beats]; in a tune that may have rests, [null, beats] is one.
const isNote = note => Array.isArray(note) && isNumber(note[0]) && isNumber(note[1]) && note[1] > 0
const isNoteOrRest = note => isNote(note) || (Array.isArray(note) && note[0] === null && isNote([0, note[1]]))
const barsOf = notes => notes.reduce((sum, [, beats]) => sum + beats, 0) / 4

// The ancient orchestra's drone, held under the whole song, and the tunes of its
// reed: alone before the voice and after it (`intro`, `outro`), and as a second
// voice wherever the song wants one, under a line or after it (`answers`, each
// from the start of a `bar`).
export const DRONE = SONG.drone ?? []
if (!DRONE.every(isNumber)) throw new Error(`the drone is a list of midi numbers: ${JSON.stringify(SONG.drone)}`)
export const KEEPS_DRONE = SONG.keepsDrone ?? false
if (KEEPS_DRONE && !(SILENCE && DRONE.length)) throw new Error('keepsDrone holds the drone through a silence: the song lacks one of the two')
export const REED = { intro: SONG.reed?.intro ?? [], outro: SONG.reed?.outro ?? [], answers: SONG.reed?.answers ?? [] }
for (const note of [...REED.intro, ...REED.outro]) if (!isNote(note)) throw new Error(`a reed note is [midi, beats]: ${JSON.stringify(note)}`)
for (const { bar, notes } of REED.answers) {
  if (!Array.isArray(notes) || !notes.some(isNote) || !notes.every(isNoteOrRest)) throw new Error(`a reed answer is made of notes, [midi, beats], and rests, [null, beats]: ${JSON.stringify(notes)}`)
  if (!Number.isInteger(bar) || bar < 0 || bar + barsOf(notes) > TOTAL_BARS) {
    throw new Error(`a reed answer starts at a whole bar and ends inside the song (bars 0 to ${LAST_BAR}), not ${barsOf(notes)} bars from bar ${JSON.stringify(bar)}`)
  }
}
for (const { bar, notes } of [{ bar: 0, notes: REED.intro }, ...REED.answers]) {
  if (breaksSilence(bar, barsOf(notes))) throw new Error(`the reed's tune from bar ${bar} runs into the silence (bars ${SILENCE.from} to ${SILENCE.to})`)
}
// The cornu of the Roman orchestra has no holes and no valves: it plays what
// its tube gives, harmonics 2 to 12 of its lowest note (`cornu.tube`, G1 when
// a song names none) but the eleventh, which falls between two notes. Each is
// played at the pitch of the note nearest it, as a player's lips bring it there.
export const TUBE = SONG.cornu?.tube ?? 31
if (!isNumber(TUBE)) throw new Error(`the cornu's tube is a midi number: ${JSON.stringify(TUBE)}`)
export const NATURAL = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12].map(h => Math.round(TUBE + 12 * Math.log2(h)))
export const CORNU = { intro: SONG.cornu?.intro ?? [], outro: SONG.cornu?.outro ?? [] }
for (const note of [...CORNU.intro, ...CORNU.outro]) {
  if (!isNote(note)) throw new Error(`a cornu note is [midi, beats]: ${JSON.stringify(note)}`)
  if (!NATURAL.includes(note[0])) throw new Error(`the cornu has no note ${note[0]}: its tube gives ${NATURAL.join(', ')}`)
}
// The metal orchestra's lead guitar plays a song's solo (see
// orchestras/metal.mjs): a note is [midi, beats], a rest [null, beats], and a
// third number bends up into the note by that many semitones.
export const SOLO = SONG.solo ?? []
for (const note of SOLO) {
  if (!isNoteOrRest(note) || !(note[2] === undefined || (isNumber(note[2]) && note[2] > 0))) throw new Error(`a solo note is [midi, beats] or [midi, beats, bend]: ${JSON.stringify(note)}`)
}
// The notes of such a tune from the moment `t` on: when each starts and how
// long it lasts, in seconds.
export const timed = (notes, t) =>
  notes.map(([midi, beats, bend]) => {
    const note = { midi, start: t, dur: beats * BEAT, bend }
    t += note.dur
    return note
  })

// ---------- the lines ----------
// What no check here finds: an i held on a high note (above about G4, midi 67) comes
// out thin, and the level that evens the vowels out then lifts its consonant into a
// spike, which in a song without `voiceRms` sinks the whole voice. tools/render.mjs
// says which syllable is the loudest.
export const LINES = SONG.lines
// The letters the classic style sings (see voice.mjs), and those the advanced one does:
// the classic passes over the few it lacks, and a letter in neither is an error.
const IN_CLASSICO = /^[acdefhiklmnopqrstu]+$/
const IN_AVANZATO = /^[abcdefghiklmnopqrstuvz]+$/
// The syllables the classic style sings without one of their letters.
export const lostInClassico = []
// The lines: in order, none over another, between the intro and the outro, none in
// the silence. A line may say in Italian what its Greek or its Latin means (`gloss`),
// and may ask not to be shown before it is sung (`hush`), when it is a surprise: both
// are for the subtitles.
if (!LINES.length) throw new Error('a song has at least a line')
LINES.forEach((line, i) => {
  if (!Number.isInteger(line.bar) || line.bar < INTRO_BARS || line.bar + 2 > OUTRO_BAR) throw new Error(`line ${i + 1} starts at bar ${line.bar}, not between the intro and the outro`)
  if (i > 0 && line.bar < LINES[i - 1].bar + 2) throw new Error(`line ${i + 1} starts at bar ${line.bar}, over line ${i}`)
  if (breaksSilence(line.bar, 2)) throw new Error(`line ${i + 1}, sung from bar ${line.bar} to ${line.bar + 2}, breaks the silence (bars ${SILENCE.from} to ${SILENCE.to})`)
  if (line.gloss !== undefined && (typeof line.gloss !== 'string' || line.gloss === '')) throw new Error(`line ${i + 1}: its gloss is a text, not ${JSON.stringify(line.gloss)}`)
  if (line.hush !== undefined && line.hush !== true) throw new Error(`line ${i + 1}: hush is true, or is not there: ${JSON.stringify(line.hush)}`)
  // A letter and its accent are one character: the terminal gives each a cell.
  for (const text of [line.gloss ?? '', ...line.syl.map(([shown]) => shown)]) {
    if (text !== text.normalize('NFC')) throw new Error(`line ${i + 1}: "${text}" has accents apart from their letters (not NFC)`)
  }
  let beats = 0
  let sung = 0
  for (const [text, sing, midi, length] of line.syl) {
    const lengths = Array.isArray(length) ? length : [length]
    if (!lengths.every(n => isNumber(n) && n > 0)) throw new Error(`line ${i + 1}: "${text}" lasts ${JSON.stringify(length)} beats, not a positive number`)
    beats += lengths.reduce((sum, n) => sum + n, 0)
    if (sing === null) continue
    sung++
    if (!IN_AVANZATO.test(sing)) throw new Error(`line ${i + 1}: "${sing}" (${text}) has a letter no voice can sing`)
    if (!/[aeiou]/.test(sing)) throw new Error(`line ${i + 1}: "${sing}" (${text}) has no vowel to hold the note`)
    if (/[aeiou].*[^aeiouh].*[aeiou]/.test(sing)) throw new Error(`line ${i + 1}: "${sing}" (${text}) has a consonant between two vowels, which the voice would leave out: it is two syllables`)
    const notes = Array.isArray(midi) ? midi : [midi]
    if (!notes.every(isNumber)) throw new Error(`line ${i + 1}: "${text}" has a note that is not a number: ${JSON.stringify(midi)}`)
    if (!IN_CLASSICO.test(sing)) lostInClassico.push(sing)
    if (notes.length !== lengths.length) throw new Error(`line ${i + 1}: "${text}" has ${lengths.length} lengths for its notes`)
  }
  if (beats !== 8) throw new Error(`line ${i + 1} lasts 8 beats, not ${beats}`)
  if (sung === 0) throw new Error(`line ${i + 1} has no sung syllable`)
})
