// The engine of the "serenata" mod's songs: renders a song file of tools/songs
// with a voice built from scratch with formant synthesis (no system voice),
// played by a band of its orchestra. Writes the audio and the timing the stage
// follows.
//
// A song's form is a run of sections (`form`, [part, bars]): an intro, verses,
// breaks (the band drops back), drops (the finale, or each chorus at full
// band) and an outro; its lines, two bars each, are sung anywhere between the
// intro and the outro. The stage follows the sections (`Timing` in
// hooks/engine/contract.ts). The first songs share one form of 16 bars: intro
// (bars 0-1), verse 2-9, drop 10-13, outro 14-15, and six lines from bar 2, one
// every two bars; the bass enters at bar 2, the drums and the pad at bar 6, as in
// any song that does not say otherwise (`build`).
//
// What a song chooses besides: its tempo, chords, melody and words, and the
// seed of its noise. It may also:
// - build up its own way (`build`: when bass, pad and drums enter);
// - stop for some bars, in which nobody sings and nobody plays (`silence`, with
//   the ancient orchestra), or the drone alone does (`keepsDrone`);
// - be played in double time (`doubleTime`, with the rave and the opera
//   orchestra): its form written at its tempo, the band playing at twice it, as a
//   rave does (90 written, 180 played);
// - played happy, turn hard from a bar on (`hardFrom`);
// - have its voice at a set level (`voiceRms`, where 1 is full scale), and the
//   whole recording too (`masterLevel`, in dBFS), so that songs, voice styles and
//   sound profiles compare by sound and not by level;
// - write a part of its own for an instrument: the drone and the reed of the
//   ancient orchestra (`drone`; `reed`, before the voice, after it, and as a
//   second voice with it), the horn of the Roman one (`cornu`), the lead guitar
//   of the metal one (`solo`);
// - tell the subtitles more of a line than its words: what it means, when it is
//   in Greek or in Latin (`gloss`), or not to show it before it is sung (`hush`).
//
// The voice comes in styles: `classico`, the first voice, which sings the
// letters it knows and skips b, g, v and z; `avanzato`, the same voice that
// also sings those. Every style follows the same notes, so the timing is one.
// The band plays in a sound profile (see tools/profiles.mjs): an orchestra and
// how its instruments are played. A song declares the profiles and voice styles
// it is rendered in, each with its audio file, in `audio`.
//
// Where each thing is, in tools/synth:
//   score.mjs     the song on the command line, its form and build, the checks on it
//   numbers.mjs   the small maths, waves and filters of all the others
//   noise.mjs     the song's noise, and why the order of its draws matters
//   voice.mjs     a syllable, from its spelling to its samples
//   singing.mjs   the syllables in time, their pitch, the whole vocal track
//   mix.mjs       left, right and reverb, and how a sound gets into them
//   master.mjs    the level of the recording, its fades, the wav file
//   timing.mjs    the timing the stage follows
//   instruments/  what more than one orchestra plays
//   orchestras/   one file each: its instruments, and at its head what each of
//                 them plays in every section of the form
//
// Usage: node synth.mjs <song.mjs> <out.wav> <out.json> [voice] [profile]
// tools/render.mjs runs it for every profile and style a song declares.
import fs from 'node:fs'

import { master } from './synth/master.mjs'
import { addReverb, addVoice, left, levelByLine, right } from './synth/mix.mjs'
import { anticaBand } from './synth/orchestras/antica.mjs'
import { danceBand } from './synth/orchestras/dance.mjs'
import { metalBand } from './synth/orchestras/metal.mjs'
import { operaBand } from './synth/orchestras/opera.mjs'
import { popBand } from './synth/orchestras/pop.mjs'
import { raveBand } from './synth/orchestras/rave.mjs'
import { romanaBand } from './synth/orchestras/romana.mjs'
import { ADVANCED, DURATION, ORCHESTRA, OUT_JSON, OUT_WAV, PROFILE, VOICE, lostInClassico } from './synth/score.mjs'
import { sing, syllables, voc } from './synth/singing.mjs'
import { timing } from './synth/timing.mjs'

// The band that plays each orchestra of tools/profiles.mjs.
const BANDS = {
  pop: popBand,
  antica: anticaBand,
  romana: romanaBand,
  dance: danceBand,
  rave: raveBand,
  metal: metalBand,
  opera: operaBand,
}

// The score is read and checked as its module loads. Everything that sounds is
// made here, in this order: each step works on what the one before it left, and
// the voice and the band draw from one noise.
const peaks = sing()
BANDS[ORCHESTRA]()
const bandByLine = levelByLine(n => (left[n] + right[n]) / 2)
addVoice()
addReverb()
const { wav, nonFinite } = master()
fs.writeFileSync(OUT_WAV, wav)
fs.writeFileSync(OUT_JSON, JSON.stringify(timing, null, 2))

// What to check after a render: the syllables the classic voice does not sing
// whole, samples that are not numbers, the syllables that stick out, and how
// loud the voice is under each line against the band before the voice joins it,
// to compare across songs.
console.log(JSON.stringify({
  voice: VOICE,
  profile: PROFILE,
  lostInClassico: ADVANCED ? [] : lostInClassico,
  seconds: +DURATION.toFixed(1),
  syllables: syllables.length,
  nonFinite,
  loudestSyllables: peaks.sort((a, b) => b.peak - a.peak).slice(0, 4),
  voiceByLine: levelByLine(n => voc[n]),
  bandByLine,
}))
