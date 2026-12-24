// Dipende da me: what happens to me I do not choose; how I take it, I do. It is a
// rondo: the refrain comes back three times, the same notes, as long and as loud, like
// someone who stays on his feet while the weather around him gets worse; the verses
// in between are the weather. It goes in five steps.
// 1. Fair weather: the reed alone, then the voice, almost still. Some things are up to
//    me, others are not, and that is fine. The drums come in with the refrain.
// 2. The wind gets up. It is not his to choose; the thought is, and the sail. The
//    chords change twice as often, the lyre leaps up from each low A like a wave, and
//    the reed blows its first gust. The refrain.
// 3. The storm: the choir comes in, a chord on every beat, and the voice leaps up from
//    its low E and falls back on it. What frightens me is not things, it is what I
//    think of them; the part was chosen by somebody else, playing it well is up to me.
//    «Quello tocca a me» already has, but for its first syllable, the rhythm of «Dipende
//    da me».
// 4. The eye of the storm: drums, choir and low strings rest. The first two lines again,
//    in the Greek they come from, over their same four chords; then two bars with no
//    voice, where the lyre climbs back by itself.
// 5. The refrain, not a note changed, and under it the harmony opens into C major: the
//    wind is what it was, he takes it another way. Then he leaves the wind to the wind.
// The reed is that wind. Its gusts are the first notes of its own tune in a hurry, each
// higher than the one before; in the eye it is silent; over his last word a gust of the
// storm comes back slowly, and it is only a tune; then the reed is alone.
//
// Where each thought comes from, in the Manual of Epictetus (the Enchiridion): some
// things are up to us and others are not, 1, 1, which is the first two lines, the
// refrain and the Greek; up to us is first of all what we think, 1, 1 again («scelgo il
// pensiero»); people are not troubled by things but by their judgments about things, 5,
// where the example is the fear of death; you are an actor in a play, somebody else
// chooses the part, and yours is to act it well, 17. «E va bene così» is the song's,
// close to 8: want things to happen as they do happen. The wind and the sail are an
// image of the song's too; his Discourses have one near it, I, 1, 16: when the weather
// keeps us from sailing we sit and look out for which wind blows, but the steward of
// the winds is Aeolus, not us; and «lascio il vento al vento» is near I, 1, 17: make
// the best of what is up to us, and take the rest as it is. The Italian is a
// paraphrase, not a translation.
//
// The Greek leaves out the words it opens with, «τῶν ὄντων», «of the things that are».
// It is prose, so it has no verse to keep: it keeps its syllables, three short ones to a
// beat and a long one twice a short one (∪∪–∪∪–– and ∪∪–∪––, the last one held for a whole
// beat). The lyre opens each half alone, for a breath as long as a long syllable, so that
// «μέν» and «δὲ» come on a beat and the lyre's next note falls with a syllable. A final
// nu goes with the vowel after it: «me-nes-ti-ne-fe-min». The tune follows the accents,
// which in that Greek were of pitch: «μέν», with an acute, is higher than the syllable
// before it, and «μῖν», with a circumflex, falls from one note to another. The halves
// start alike; the first ends on the G and B of «da me» in the first line, since «ἐφ’
// ἡμῖν» is «up to us», and the second goes down and rests on E. The scansion is our own.
//
// A minor, over a drone of A and E. Under the verses the harmony walks down A, G, F and
// E, two tones and a semitone, the tetrachord Greek scales were made of: a step a bar,
// then one every two beats, then one a beat; in the eye the steps are slow again and
// can be counted, and F and G lead to C major. The refrain does not walk: it stands on
// A minor twice, and the last time on C major. Played by the ancient orchestra (see
// tools/synth.mjs), its lyre with a plectrum or with the fingertips. An original tune.

// The refrain, said once here, so that it cannot change: [display, sung spelling,
// midi | midi[], beats | beats[]], as in `lines` below. The drum has the beat to itself:
// «di» and «il», which bear no stress, come just after it, short, and lean on the next.
const REFRAIN = [
  ['', null, null, 0.25], ['Di', 'di', 67, 0.25], ['pen', 'pen', 72, 0.5], ['de ', 'de', 72, 0.5], ['da ', 'da', 71, 0.5], ['me! ', 'me', 74, 1.5], ['', null, null, 0.5],
  ['', null, null, 0.25], ['Il ', 'il', 67, 0.25], ['re', 're', [72, 76], [0.5, 0.5]], ['sto ', 'sto', 74, 0.5], ['no!', 'no', [72, 69], [1.5, 0.5]],
]

// The syllables of the Greek, in beats: a third, and what it leaves of one. The third is
// rounded, so that the lengths of the line still add up to 8 exactly.
const SHORT = Math.fround(1 / 3)
const LONG = 1 - SHORT

export default {
  bpm: 80,
  seed: 20261113,
  // The sound profiles it is played in, and the voice styles of each with its audio file (see tools/render.mjs).
  audio: {
    plettro: { classico: 'audio/dipende-da-me.m4a', avanzato: 'audio/dipende-da-me-avanzato.m4a' },
    dita: { classico: 'audio/dipende-da-me-dita.m4a', avanzato: 'audio/dipende-da-me-dita-avanzato.m4a' },
  },
  // The voice at the level of the other songs, in both styles, and the whole song
  // at the level of their verses in every profile (see tools/synth.mjs).
  voiceRms: 0.13,
  masterLevel: -17,
  form: [['intro', 2], ['verse', 4], ['drop', 2], ['verse', 4], ['drop', 2], ['verse', 8], ['break', 4], ['drop', 4], ['outro', 2]],
  // The low strings from the second line, the drums from the first refrain, the choir from the storm.
  build: { bass: 4, drums: 6, pad: 14 },
  // Held under the whole song: A and the E above it.
  drone: [45, 52],
  // [midi, beats]; a null note is a rest.
  reed: {
    // Its own tune, before the voice (bars 0-1) and after it (bars 30-31).
    intro: [[69, 0.5], [72, 0.5], [71, 0.5], [69, 0.5], [64, 1], [65, 0.5], [64, 0.5], [62, 0.5], [64, 0.5], [65, 0.5], [67, 0.5], [64, 2]],
    outro: [[74, 1], [72, 0.5], [71, 0.5], [67, 1], [69, 0.5], [71, 0.5], [72, 1.5], [67, 0.5], [72, 2]],
    // The gusts, where the voice breathes: after «io», «paura», «cose» and «me» (the
    // last two go on into the next bar, until he speaks again); then the slow one, over
    // the last «vento», which leads into the outro.
    answers: [
      { bar: 9, notes: [[null, 2.5], [71, 0.25], [74, 0.25], [72, 0.25], [71, 0.25], [68, 0.5]] },
      { bar: 15, notes: [[null, 2], [72, 0.25], [76, 0.25], [74, 0.25], [72, 0.25], [71, 0.5], [68, 0.5]] },
      { bar: 17, notes: [[null, 2], [76, 0.25], [79, 0.25], [77, 0.25], [76, 0.25], [74, 0.25], [77, 0.25], [76, 0.25], [74, 0.25], [72, 0.5]] },
      { bar: 19, notes: [[null, 2], [71, 0.25], [74, 0.25], [72, 0.25], [71, 0.25], [76, 0.25], [80, 0.25], [77, 0.25], [76, 0.25], [81, 0.5]] },
      { bar: 29, notes: [[null, 1], [76, 1], [79, 0.5], [77, 0.5], [76, 1]] },
    ],
  },
  // name: [bass root (MIDI), chord intervals]
  chords: {
    Am: [45, [0, 3, 7]],
    G: [43, [0, 4, 7]],
    F: [41, [0, 4, 7]],
    E: [40, [0, 4, 7]],
    C: [48, [0, 4, 7]],
    // The same steps an octave up, for when they come too fast to ring one by one on the
    // low strings (only the A stays down there), and for the eye of the storm.
    highAm: [57, [0, 3, 7]],
    highG: [55, [0, 4, 7]],
    highF: [53, [0, 4, 7]],
    highE: [52, [0, 4, 7]],
  },
  // One entry per bar: [chord, beats] pairs.
  bars: [
    [['Am', 4]], [['Am', 4]],
    [['Am', 4]], [['G', 4]], [['F', 4]], [['E', 4]],
    [['Am', 2], ['G', 2]], [['C', 2], ['Am', 2]],
    [['Am', 2], ['highG', 2]], [['highF', 2], ['highE', 2]], [['Am', 2], ['highG', 2]], [['highF', 2], ['highE', 2]],
    [['Am', 2], ['G', 2]], [['C', 2], ['Am', 2]],
    [['Am', 1], ['highG', 1], ['highF', 1], ['highE', 1]], [['Am', 1], ['highG', 1], ['highF', 1], ['highE', 1]],
    [['Am', 1], ['highG', 1], ['highF', 1], ['highE', 1]], [['Am', 1], ['highG', 1], ['highF', 1], ['highE', 1]],
    [['Am', 2], ['G', 1], ['F', 1]], [['E', 2], ['E', 2]], [['F', 2], ['G', 2]], [['Am', 2], ['E', 2]],
    [['highAm', 2], ['highG', 2]], [['highF', 2], ['highE', 2]], [['highF', 4]], [['highG', 4]],
    [['C', 2], ['G', 2]], [['Am', 2], ['F', 2]], [['F', 4]], [['C', 4]],
    [['G', 4]], [['C', 4]],
  ],
  // [display, sung spelling, midi | midi[], beats | beats[]]; a null spelling is a rest
  lines: [
    // Fair weather, almost said on one note. The lyre has the first beat of both lines, so
    // that their stresses come on the strong ones; they start in the same rhythm, and the
    // first goes up to «me», the second comes down and rests.
    { bar: 2, syl: [
      ['', null, null, 1], ['Cer', 'cer', 64, 0.5], ['te ', 'te', 64, 0.5], ['co', 'co', 69, 1], ['se ', 'se', 67, 0.5], ['di', 'di', 64, 0.5],
      ['pen', 'pen', 65, 0.5], ['do', 'do', 64, 0.5], ['no ', 'no', 62, 0.5], ['da ', 'da', 67, 0.5], ['me,', 'me', [71, 67], [1.5, 0.5]],
    ] },
    { bar: 4, syl: [
      ['', null, null, 1], ['al', 'al', 72, 0.5], ['tre ', 'tre', 72, 0.5], ['no, ', 'no', 69, 1], ['e ', 'e', 65, 0.5], ['va ', 'va', 69, 0.5],
      ['be', 'be', 71, 1], ['ne ', 'ne', 69, 0.5], ['co', 'co', 68, 0.5], ['sì.', 'si', 64, 1.5], ['', null, null, 0.5],
    ] },
    { bar: 6, syl: REFRAIN },
    // The wind, and what he makes of it: «scelgo io» comes down with the chords, G, F, E;
    // «scelgo il pensiero» goes up to the D of «me!», and «vela» turns on the notes of the
    // gust just heard.
    { bar: 8, syl: [
      ['', null, null, 0.5], ['Il ', 'il', 64, 0.5], ['ven', 'ven', [69, 72], [0.25, 0.5]], ['to ', 'to', 72, 0.25], ['non ', 'non', 71, 0.5], ['lo ', 'lo', 69, 0.5], ['scel', 'scel', 67, 0.75], ['go ', 'go', 69, 0.25],
      ['i', 'i', [67, 65], [0.5, 1.5]], ['o,', 'o', 64, 1], ['', null, null, 1],
    ] },
    { bar: 10, syl: [
      ['scel', 'scel', 69, 1], ['go il ', 'goil', 72, 0.5], ['pen', 'pen', 72, 0.5], ['sie', 'sie', 74, 1], ['ro, ', 'ro', 67, 0.5], ['', null, null, 0.5],
      ['scel', 'scel', 72, 1], ['go ', 'go', 69, 0.5], ['la ', 'la', 64, 0.5], ['ve', 've', [71, 74, 72], [0.5, 0.25, 0.25]], ['la.', 'la', 71, 0.5], ['', null, null, 0.5],
    ] },
    { bar: 12, syl: REFRAIN },
    // The storm. The fear climbs a step at a time, G, A, B, C, over chords that go down,
    // and near the top it no longer falls all the way back; the thought behind it comes
    // down the same way, D, C, B, A.
    { bar: 14, syl: [
      ['', null, null, 0.5], ['Non ', 'non', 64, 0.5], ['so', 'so', 67, 0.5], ['no ', 'no', 64, 0.25], ['le ', 'le', 64, 0.25], ['co', 'co', 69, 0.5], ['se ', 'se', 64, 0.25], ['a ', 'a', 64, 0.25], ['far', 'far', 71, 0.5], ['mi ', 'mi', 68, 0.25], ['pa', 'pa', 71, 0.25],
      ['u', 'u', 72, 1], ['ra,', 'ra', 71, 0.5], ['', null, null, 2.5],
    ] },
    { bar: 16, syl: [
      ['', null, null, 0.5], ['ma ', 'ma', 64, 0.5], ['quel', 'quel', 74, 0.5], ['lo ', 'lo', 64, 0.25], ['che ', 'che', 64, 0.25], ['pen', 'pen', 72, 0.75], ['so ', 'so', 64, 0.25], ['del', 'del', 71, 0.5], ['le ', 'le', 64, 0.5],
      ['co', 'co', 69, 1], ['se.', 'se', 67, 0.5], ['', null, null, 2.5],
    ] },
    // The part falls on him from an octave up, and «me» sinks a third; when it is his to
    // play, the harmony turns and climbs, and «me» rises the same third.
    { bar: 18, syl: [
      ['', null, null, 0.5], ['La ', 'la', 64, 0.5], ['par', 'par', 76, 0.5], ['te ', 'te', 72, 0.25], ["l'ha ", 'la', 72, 0.25], ['scel', 'scel', 74, 0.5], ['ta un ', 'taun', 71, 0.5], ['al', 'al', 72, 0.5], ['tro ', 'tro', 69, 0.25], ['per ', 'per', 69, 0.25],
      ['me,', 'me', [71, 68], [1, 1]], ['', null, null, 2],
    ] },
    { bar: 20, syl: [
      ['', null, null, 0.5], ['re', 're', 64, 0.25], ['ci', 'ci', 64, 0.25], ['tar', 'tar', 69, 0.5], ['la ', 'la', 72, 0.5], ['be', 'be', 74, 1], ['ne, ', 'ne', 71, 0.5], ['', null, null, 0.5],
      ['quel', 'quel', 69, 0.5], ['lo ', 'lo', 64, 0.5], ['toc', 'to', 69, 0.5], ['ca a ', 'ca', 68, 0.5], ['me.', 'me', 71, 1.5], ['', null, null, 0.5],
    ] },
    // The eye of the storm.
    { bar: 22, gloss: 'Alcune cose dipendono da noi, altre no.', syl: [
      ['', null, null, LONG], ['τὰ ', 'ta', 64, SHORT], ['μέν ', 'me', 69, SHORT], ['ἐσ', 'nes', 69, LONG], ['τιν ', 'ti', 67, SHORT], ['ἐ', 'ne', 64, SHORT], ['φ’ ἡ', 'fe', 67, LONG], ['μῖν, ', 'min', [71, 67], [SHORT, LONG - SHORT]],
      ['', null, null, LONG], ['τὰ ', 'ta', 64, SHORT], ['δὲ ', 'de', 69, SHORT], ['οὐ', 'u', 69, LONG], ['κ ἐ', 'ke', 67, SHORT], ['φ’ ἡ', 'fe', 64, LONG], ['μῖν', 'min', [65, 64], [SHORT, LONG]],
    ] },
    { bar: 26, hush: true, syl: REFRAIN },
    // He takes a breath and lets go: once more the leap of «Dipende», from G up to C, and
    // then down the chord, to the low C.
    { bar: 28, syl: [
      ['', null, null, 0.25], ['e ', 'e', 69, 0.25], ['la', 'la', 72, 1], ['scio il ', 'scioil', 69, 0.5], ['ven', 'ven', 72, 1], ['to ', 'to', 69, 0.5], ['al ', 'al', 67, 0.5],
      ['ven', 'ven', [72, 67, 64], [1, 0.5, 0.5]], ['to.', 'to', 60, 2],
    ] },
  ],
}
