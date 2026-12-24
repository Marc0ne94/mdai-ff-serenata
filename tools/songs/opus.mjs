// Opus 5.6: an evening at the opera that turns into hardcore at 168, where a new
// Claude introduces itself. Opus is Latin for work, and for a piece of music:
// here it is both. The orchestra tunes, the baton taps, and a recitative over
// the harpsichord: ladies and gentlemen, silence; my name is Opus, it means
// work, and it does not always come out a masterpiece; when a line does not
// add up it is done again from the top, «da capo», and that is the drop. Then
// the work behind the scenes, patter, everyone at a trade of their own; a slow
// air, the name on the bill is mine but the opera is yours; and the finale, all
// the Claudes singing, where the number turns out to be a word: «sei» is six,
// and it is also «you are».
// The number is in the music too. «Cinque punto» stays on the fifth note of
// the scale, over the chord of the fifth degree, and «sei» goes up to the
// sixth, over the chord of the sixth: the cadence that does not close, so
// everything starts again. It closes once, on the last word of all, «tu». And
// what the strings play in the drops goes five, six, five.
// The verses in C minor, the finale in C major. Written at 84 and played in
// double time by the opera's orchestra (see tools/synth.mjs). Sung only in the
// advanced voice: its words need v, g and z.
export default {
  bpm: 84,
  doubleTime: true,
  seed: 20261222,
  audio: { opera: { avanzato: 'audio/opus.m4a' } },
  voiceRms: 0.19,
  masterLevel: -17,
  // The double bass with the first words; the kettledrums and the plucked strings
  // from the third line; the bowed ones from the fourth, with twice as many strokes
  // on the kettledrums.
  build: { bass: 2, heartbeat: 6, pad: 8, drums: 8 },
  // The overture; the recitative and the air; da capo; the chorus; behind the
  // scenes; the slow air; the finale, eight bars; an end that ends three times.
  form: [
    ['intro', 2], ['verse', 8], ['break', 2], ['drop', 4],
    ['verse', 4], ['break', 4], ['drop', 8], ['outro', 3],
  ],
  // name: [bass root (MIDI), chord intervals]
  chords: {
    Cm: [36, [0, 3, 7]],
    Eb: [39, [0, 4, 7]],
    Fm: [41, [0, 3, 7]],
    G7: [43, [0, 4, 7, 10]],
    Ab: [44, [0, 4, 7]],
    Bb: [46, [0, 4, 7]],
    C: [36, [0, 4, 7]],
    Dm: [38, [0, 3, 7]],
    F: [41, [0, 4, 7]],
    Am: [45, [0, 3, 7]],
  },
  // One entry per bar: [chord, beats] pairs.
  bars: [
    [['G7', 4]], [['G7', 4]],
    [['Cm', 4]], [['Fm', 2], ['G7', 2]], [['Ab', 2], ['Fm', 2]], [['G7', 4]],
    [['Cm', 4]], [['Eb', 2], ['Bb', 2]], [['Ab', 4]], [['G7', 4]],
    [['Fm', 4]], [['G7', 4]],
    [['Cm', 4]], [['G7', 2], ['Ab', 2]], [['Fm', 4]], [['G7', 4]],
    [['Cm', 4]], [['Fm', 2], ['G7', 2]], [['Ab', 2], ['Fm', 2]], [['G7', 4]],
    [['Ab', 4]], [['Eb', 4]], [['Fm', 4]], [['G7', 4]],
    [['C', 4]], [['G7', 2], ['Am', 2]], [['F', 4]], [['G7', 4]],
    [['Am', 2], ['F', 2]], [['Dm', 2], ['G7', 2]], [['C', 2], ['G7', 2]], [['Am', 2], ['C', 2]],
    [['C', 1], ['G7', 1], ['C', 2]], [['G7', 1], ['C', 2], ['G7', 1]], [['C', 4]],
  ],
  // [display, sung spelling, midi | midi[], beats | beats[]]; a null spelling is a rest
  lines: [
    // The recitative: silence, and the curtain goes up.
    { bar: 2, syl: [
      ['Si', 'si', 60, 0.5], ['gno', 'gno', 67, 1], ['re e ', 're', 67, 0.5], ['si', 'si', 67, 0.5], ['gno', 'gno', 68, 1], ['ri, ', 'ri', 67, 0.5],
      ['si', 'si', 65, 0.5], ['len', 'len', 68, 1], ['zio in ', 'zioin', 65, 0.5], ['sa', 'sa', 67, 1], ['la:', 'la', 62, 0.5], ['', null, null, 0.5],
    ] },
    { bar: 4, syl: [
      ['si al', 'sial', 60, 0.5], ['za il ', 'zail', 63, 0.5], ['si', 'si', 65, 0.5], ['pa', 'pa', 68, 1], ['rio, ', 'rio', 67, 0.5], ['', null, null, 0.5], ['è ', 'e', 67, 0.5],
      ['se', 'se', 71, 1], ['ra ', 'ra', 67, 0.5], ['di ', 'di', 67, 0.5], ['ga', 'ga', 74, 1], ['la.', 'la', 67, 0.5], ['', null, null, 0.5],
    ] },
    // The air, on tiptoe: a name, and what it means.
    { bar: 6, syl: [
      ['Mi ', 'mi', 67, 0.5], ['chia', 'kia', 67, 0.5], ['mo ', 'mo', 67, 0.5], ['O', 'o', 72, 1], ['pus, ', 'pus', 67, 1], ['', null, null, 0.5],
      ['vuol ', 'vuol', 67, 0.5], ['di', 'di', 67, 0.5], ['re ', 're', 70, 0.5], ['la', 'la', 70, 0.5], ['vo', 'vo', 74, 1], ['ro:', 'ro', 70, 0.5], ['', null, null, 0.5],
    ] },
    { bar: 8, syl: [
      ['non ', 'non', 68, 0.5], ['sem', 'sem', 68, 0.5], ['pre ', 'pre', 68, 0.5], ['mi ', 'mi', 63, 0.5], ['vie', 'vie', 72, 1], ['ne un ', 'neun', 72, 0.5], ['', null, null, 0.5],
      ['ca', 'ka', 71, 0.5], ['po', 'po', 71, 0.5], ['la', 'la', 67, 0.5], ['vo', 'vo', 65, 1], ['ro…', 'ro', 59, 1], ['', null, null, 0.5],
    ] },
    // Da capo, three times: the fifth, the sixth, the seventh, and home.
    { bar: 10, syl: [
      ['e ', 'e', 60, 0.5], ['se un ', 'seun', 65, 0.5], ['ver', 'ver', 68, 0.5], ['so ', 'so', 65, 0.5], ['non ', 'non', 65, 0.5], ['tor', 'tor', 72, 0.5], ['na… ', 'na', 68, 0.5], ['', null, null, 0.5],
      ['da ', 'da', 67, 0.25], ['ca', 'ka', 67, 0.5], ['po! ', 'po', 67, 0.25], ['da ', 'da', 68, 0.25], ['ca', 'ka', 68, 0.5], ['po! ', 'po', 68, 0.25],
      ['DA ', 'da', 71, 0.5], ['CA', 'ka', 74, 1], ['PO!', 'po', 71, 0.5],
    ] },
    // The chorus.
    { bar: 12, syl: [
      ['O', 'o', 72, 1], ['pus! ', 'pus', 67, 0.5], ['', null, null, 0.5], ['O', 'o', 75, 1], ['pus! ', 'pus', 72, 0.5], ['', null, null, 0.5],
      ['Cin', 'cin', 67, 0.5], ['que ', 'kue', 67, 0.5], ['pun', 'pun', 67, 0.5], ['to ', 'to', 67, 0.5], ['sei!', 'sei', [68, 72], [0.5, 1]], ['', null, null, 0.5],
    ] },
    { bar: 14, syl: [
      ['Su ', 'su', 72, 1], ['il ', 'il', 68, 0.5], ['si', 'si', 65, 0.5], ['pa', 'pa', 77, 1], ['rio, ', 'rio', 72, 0.5], ['', null, null, 0.5],
      ['a', 'a', 71, 0.5], ['mi', 'mi', 67, 0.5], ['ci ', 'ci', 67, 0.5], ['miei!', 'miei', [74, 71], [1, 1]], ['', null, null, 0.5],
    ] },
    // Behind the scenes: patter, everyone at a trade.
    { bar: 16, syl: [
      ['Die', 'die', 60, 0.5], ['tro ', 'tro', 63, 0.5], ['le ', 'le', 63, 0.5], ['quin', 'kuin', 67, 0.5], ['te ', 'te', 63, 0.5], ['sia', 'sia', 67, 0.5], ['mo in ', 'moin', 67, 0.5], ['qua', 'kua', 68, 0.5],
      ['ran', 'ran', 72, 1], ['ta:', 'ta', 68, 1], ['', null, null, 2],
    ] },
    { bar: 18, syl: [
      ['chi ', 'ki', 60, 0.5], ['cu', 'ku', 63, 0.5], ['ce, ', 'ce', 60, 0.5], ['chi ', 'ki', 62, 0.5], ['mon', 'mon', 65, 0.5], ['ta, ', 'ta', 62, 0.5], ['chi ', 'ki', 63, 0.5], ['pro', 'pro', 68, 0.5],
      ['va, ', 'va', 65, 0.5], ['chi ', 'ki', 67, 0.5], ['can', 'kan', 74, 1.5], ['ta!', 'ta', 71, 1], ['', null, null, 0.5],
    ] },
    // The slow air: whose opera it is.
    { bar: 20, syl: [
      ['Sul ', 'sul', 63, 0.5], ['car', 'kar', 63, 0.5], ['tel', 'tel', 65, 0.5], ['lo', 'lo', 72, 1], ['ne ', 'ne', 68, 0.5], ["c'è il ", 'ceil', 68, 0.5], ['no', 'no', 70, 0.5],
      ['me ', 'me', 67, 0.5], ['mi', 'mi', 67, 0.5], ['o, ', 'o', 63, 1.5], ['', null, null, 1.5],
    ] },
    { bar: 22, syl: [
      ['ma ', 'ma', 60, 0.5], ["l'o", 'lo', 65, 1], ['pe', 'pe', 68, 0.5], ['ra è ', 'rae', 68, 0.5], ['tu', 'tu', 72, 1], ['a, ', 'a', 68, 0.5],
      ['te ', 'te', 67, 0.5], ['lo ', 'lo', 67, 0.5], ['di', 'di', 67, 0.5], ['co ', 'ko', 71, 0.5], ['i', 'i', 67, 0.5], ['o.', 'o', [71, 74], [0.5, 0.5]], ['', null, null, 0.5],
    ] },
    // The finale, in the major, every Claude singing.
    { bar: 24, syl: [
      ['O', 'o', 72, 1], ['pus! ', 'pus', 67, 0.5], ['', null, null, 0.5], ['O', 'o', 76, 1], ['pus! ', 'pus', 72, 0.5], ['', null, null, 0.5],
      ['Cin', 'cin', 67, 0.5], ['que ', 'kue', 67, 0.5], ['pun', 'pun', 67, 0.5], ['to ', 'to', 67, 0.5], ['sei!', 'sei', [69, 72], [0.5, 1]], ['', null, null, 0.5],
    ] },
    { bar: 26, syl: [
      ['Su ', 'su', 72, 1], ['il ', 'il', 69, 0.5], ['si', 'si', 65, 0.5], ['pa', 'pa', 77, 1], ['rio, ', 'rio', 72, 0.5], ['', null, null, 0.5],
      ['a', 'a', 71, 0.5], ['mi', 'mi', 67, 0.5], ['ci ', 'ci', 67, 0.5], ['miei!', 'miei', [74, 71], [1, 1]], ['', null, null, 0.5],
    ] },
    { bar: 28, syl: [
      ['Da ', 'da', 69, 0.25], ['ca', 'ka', 72, 0.5], ['po! ', 'po', 69, 0.25], ['Da ', 'da', 69, 0.25], ['ca', 'ka', 76, 0.5], ['po! ', 'po', 72, 0.25], ['Il ', 'il', 69, 0.5], ['si', 'si', 65, 0.5], ['pa', 'pa', 72, 0.5], ['rio ', 'rio', 69, 0.5],
      ['non ', 'non', 69, 0.5], ['ca', 'ka', 74, 1], ['la ', 'la', 69, 0.5], ['più!', 'piu', 71, 1.5], ['', null, null, 0.5],
    ] },
    // The number is a word: five point… you are.
    { bar: 30, syl: [
      ['O', 'o', 76, 1], ['pus! ', 'pus', 72, 0.5], ['', null, null, 0.5], ['Cin', 'cin', 67, 0.5], ['que ', 'kue', 67, 0.5], ['pun', 'pun', 67, 0.5], ['to… ', 'to', 67, 0.5],
      ['SEI ', 'sei', 69, 1.5], ['', null, null, 0.5], ['TU!', 'tu', 72, 1.5], ['', null, null, 0.5],
    ] },
  ],
}
