// Un altro me stesso: the end of loneliness, in Aristotle's words on friendship. A
// song for two voices, the singer's and a reed's: the reed is the friend, and
// nobody hears it before he comes. It goes in four steps.
// 1. Alone: the lyre tries the tune by itself, then the voice sings it, dry, over the
//    lyre and the drone. Both times it is left open, and the lyre falls alone: nobody
//    answers.
// 2. The meeting, at bar 6: the last string of the lyre's fall does not die, the reed is
//    holding its note. Then the same tune, and somebody else in it: the reed plays the
//    first note, the one that had said «Senza», and the voice joins it on «L'amico»; the
//    low strings enter with him. «vivere» had gone down on three notes: while the voice
//    is silent the reed plays the same three, and goes up. And where nobody had
//    answered, after «bene», now there is «mio».
// 3. The time it takes: two bars of the reed alone, then the voice, which has learnt
//    the end of its phrase. The drums walk, and each word goes down a third, like a
//    foot put down. The reed climbs to a high D and holds it while the salt is eaten;
//    on «insieme» the voice leaps up to that same D. So far the two had answered each
//    other; from there on they move as one. Then drums and choir rest, and the thought
//    is said softly in Greek: a third apart, the two meet on one note, on «αὐτός», and
//    go on crossed, each to the note the other had come from.
// 4. Everyone at once on the refrain. Then «amico», «amico» and «sei tu» have the same
//    figure: the accent on the same C, and a fall. The first two stop a step above home,
//    there is a breath, and «tu» gets there: no other line of the voice ends on F over
//    its own chord. On that «tu» the two change places again, the voice down to the
//    reed's note and the reed up to the voice's. Then the tune of the beginning, whole,
//    with nobody singing: it takes two reeds to play it.
//
// Where each thought comes from, in the Nicomachean Ethics: without friends nobody
// would choose to live, though he had every other good, VIII 1, 1155a; the friend is
// another self, and wishes his friend's good for his friend's sake, IX 4, 1166a; to
// know each other takes time and the habit of being together, and first, as the
// proverb he quotes has it, the salt must be eaten together, VIII 3, 1156b; to live
// together is to share words and thought, IX 9, 1170b. The Italian is a paraphrase,
// not a translation; «piano piano» is ours, and so is the last line: who the friend is,
// Aristotle does not say.
//
// The Greek is his, word for word: IX 4, 1166a, where the sentence begins «ἔστι γὰρ»,
// "for … is". It is prose and has no feet, so the tune follows its accents, which in
// that Greek were of pitch: the three acutes, «φί», «ἄλ» and «τός», fall on the strong
// beats, are held, and are higher than the syllables beside them; the other four last
// half a beat each. It is said slowly, within three notes, as a definition is. The
// reading is our own.
//
// F major, over a drone of F and C; a B natural in one line only, «Stare insieme», where
// the choir comes in. Played by the ancient orchestra (see tools/synth.mjs), its lyre
// with a plectrum or with the fingertips. An original tune.

// What the friend plays under the tune, with the voice from bar 6 and with the other
// reed from bar 24: [midi, beats], null a rest. Its second bar ends on the notes of
// «vivere», F A D, the D an octave higher.
const FRIEND = [
  [69, 1.5], [72, 0.5], [69, 0.5], [67, 0.5], [65, 0.5], [62, 0.5],
  [65, 1], [62, 1], [65, 0.75], [69, 0.25], [74, 1.5], [null, 0.5],
  [65, 1], [62, 1], [67, 0.5], [69, 0.5],
]

export default {
  bpm: 80,
  seed: 20261116,
  // The sound profiles it is played in, and the voice styles of each with its audio file (see tools/render.mjs).
  audio: {
    plettro: { classico: 'audio/un-altro-me-stesso.m4a', avanzato: 'audio/un-altro-me-stesso-avanzato.m4a' },
    dita: { classico: 'audio/un-altro-me-stesso-dita.m4a', avanzato: 'audio/un-altro-me-stesso-dita-avanzato.m4a' },
  },
  // The voice at the level of the other songs, and the whole song at the level
  // of their verses in every profile (see tools/synth.mjs).
  voiceRms: 0.13,
  masterLevel: -17,
  form: [['intro', 2], ['verse', 16], ['break', 2], ['drop', 4], ['outro', 4]],
  // The low strings from the meeting, the drums from «Un amico si conosce», the choir from «Stare insieme».
  build: { bass: 6, drums: 12, pad: 16 },
  // Held under the whole song: F and the C above it.
  drone: [41, 48],
  reed: {
    // The tune of bars 2-5, whole, ending on the note of «tu».
    outro: [
      [69, 0.5], [72, 0.5], [65, 0.375], [67, 0.375], [69, 0.25], [72, 1], [69, 0.5], [65, 0.5],
      [69, 1.5], [69, 0.5], [65, 0.75], [69, 0.25], [62, 1],
      [70, 0.5], [74, 0.5], [72, 0.5], [70, 0.5], [65, 0.5], [67, 0.5], [72, 0.5], [72, 0.5],
      [74, 1], [72, 1], [65, 2],
    ],
    // The friend, from the meeting on.
    answers: [
      // An upbeat, on the note of the lyre's last string; then under the voice: it moves when
      // the voice holds, and at the end takes up its last note.
      { bar: 5, notes: [[null, 3.5], [67, 0.5], ...FRIEND, [65, 1], [64, 1], [65, 1.5], [69, 0.5]] },
      // Alone: down the octave it had climbed at the meeting.
      { bar: 10, notes: [[74, 1.5], [72, 0.5], [69, 2], [70, 0.5], [67, 0.5], [69, 0.5], [65, 0.5], [67, 1], [64, 1], [62, 1]] },
      // Up while the voice goes down, and one note held as the salt is eaten. On «insieme» the
      // voice takes it, and the reed goes a third below; from «Stare insieme» on, a sixth.
      { bar: 13, notes: [[null, 2], [70, 1], [72, 1], [74, 4], [70, 1], [67, 1], [65, 1], [62, 1]] },
      { bar: 16, notes: [[62, 1], [59, 1], [62, 1], [59, 0.5], [60, 0.5], [64, 1], [60, 0.5], [57, 0.5], [58, 1], [55, 1]] },
      // In the Greek: there first, a third above the voice, then on its note.
      { bar: 18, notes: [[null, 1], [69, 1], [70, 1.5], [69, 0.5], [72, 1], [70, 1], [69, 2]] },
      // In the refrain: below the voice; the second time it climbs while the voice holds «al», and goes on above it.
      { bar: 20, notes: [[67, 0.25], [70, 1.25], [69, 0.5], [67, 0.5], [64, 1.5], [65, 0.5], [69, 0.5], [77, 2], [72, 1]] },
      // In the breath after «amico», its last two notes again.
      { bar: 22, notes: [[null, 2], [72, 0.5], [67, 0.5], [64, 1], [65, 2], [72, 2]] },
      // With the other reed, ending on the note of «mio».
      { bar: 24, notes: [...FRIEND, [70, 1], [69, 3]] },
    ],
  },
  // name: [bass root (MIDI), chord intervals]
  chords: {
    F: [41, [0, 4, 7]],
    Bb: [46, [0, 4, 7]],
    C: [48, [0, 4, 7]],
    C7: [48, [0, 4, 7, 10]],
    Dm: [38, [0, 3, 7]],
    Gm: [43, [0, 3, 7]],
    G: [43, [0, 4, 7]],
    // Not chords but single strings, each with the name of its note, for the lyre alone in the
    // intro: it plucks a chord from its root up, and one of half a beat is over after the root.
    a3: [45, [0, 4, 7]],
    c4: [48, [0, 4, 7]],
    f4: [53, [0, 4, 7]],
    g4: [55, [0, 4, 7]],
    a4: [57, [0, 4, 7]],
    c5: [60, [0, 4, 7]],
    d5: [62, [0, 4, 7]],
    e5: [64, [0, 4, 7]],
    g5: [67, [0, 4, 7]],
  },
  // One entry per bar: [chord, beats] pairs.
  bars: [
    // The lyre alone: how the tune begins, its first two notes an octave down; how it is left
    // open, D and C, a low string after each; and the fall that comes back after «bene».
    [['a3', 0.5], ['c4', 0.5], ['f4', 0.5], ['g4', 0.5], ['a4', 0.5], ['c5', 0.5], ['a4', 0.5], ['f4', 0.5]],
    [['d5', 0.5], ['c4', 0.5], ['c5', 0.5], ['g4', 0.5], ['g5', 0.5], ['e5', 0.5], ['c5', 0.5], ['g4', 0.5]],
    [['F', 4]], [['Dm', 4]], [['Bb', 4]], [['C', 4]],
    [['F', 4]], [['Dm', 4]], [['Bb', 4]], [['C', 2], ['F', 2]],
    [['Dm', 4]], [['Gm', 2], ['C', 2]],
    [['Dm', 4]], [['Gm', 2], ['C', 2]], [['Bb', 4]], [['Gm', 2], ['Dm', 2]], [['G', 4]], [['C', 4]],
    [['Dm', 2], ['Gm', 2]], [['C7', 2], ['F', 2]],
    [['Gm', 2], ['C', 2]], [['F', 2], ['Dm', 2]], [['Bb', 2], ['C7', 2]], [['F', 4]],
    [['F', 4]], [['Dm', 4]], [['Bb', 4]], [['F', 4]],
  ],
  // [display, sung spelling, midi | midi[], beats | beats[]]; a null spelling is a rest
  lines: [
    // Alone.
    { bar: 2, syl: [
      ['Sen', 'sen', 69, 0.5], ['za a', 'za', 72, 0.5], ['mi', 'mi', 65, 0.375], ['ci ', 'ci', 67, 0.375], ['nes', 'ne', 69, 0.25], ['su', 'su', 72, 1], ['no ', 'no', 69, 0.5], ['vor', 'vor', 65, 0.5],
      ['reb', 're', 69, 1.5], ['be ', 'be', 69, 0.5], ['vi', 'vi', 65, 0.75], ['ve', 've', 69, 0.25], ['re,', 're', 62, 0.5], ['', null, null, 0.5],
    ] },
    { bar: 4, syl: [
      ['an', 'an', 70, 0.5], ['che ', 'che', 74, 0.25], ['a', 'a', 74, 0.25], ['ven', 'ven', 72, 0.5], ['do ', 'do', 70, 0.5], ['o', 'o', 65, 0.5], ['gni ', 'gni', 67, 0.5], ['al', 'al', 72, 0.5], ['tro ', 'tro', 72, 0.5],
      ['be', 'be', 74, 1], ['ne.', 'ne', 72, 1], ['', null, null, 2],
    ] },
    // The meeting: nothing tells of him before he is there.
    { bar: 6, hush: true, syl: [
      ['', null, null, 0.5], ["L'a", 'la', 72, 0.5], ['mi', 'mi', 65, 0.375], ['co ', 'co', 67, 0.375], ['è un ', 'eun', 69, 0.25], ['al', 'al', 72, 1], ['tro ', 'tro', 69, 0.5], ['me ', 'me', 65, 0.5],
      ['stes', 'ste', 69, 1], ['so:', 'so', 69, 1], ['', null, null, 2],
    ] },
    { bar: 8, syl: [
      ['vuo', 'vuo', 70, 0.5], ['le il ', 'leil', 74, 0.5], ['mi', 'mi', 72, 0.5], ['o ', 'o', 70, 0.5], ['be', 'be', 65, 0.5], ['ne, ', 'ne', 67, 0.5], ['per ', 'per', 72, 0.5], ['a', 'a', 72, 0.5],
      ['mor ', 'mor', [74, 72], [1, 1]], ['mi', 'mi', 69, 1], ['o.', 'o', 69, 0.5], ['', null, null, 0.5],
    ] },
    // The time it takes: every word goes down a third.
    { bar: 12, syl: [
      ['', null, null, 1], ['Un ', 'un', 64, 0.5], ['a', 'a', 65, 0.5], ['mi', 'mi', 69, 0.5], ['co ', 'co', 65, 0.5], ['si ', 'si', 67, 0.5], ['co', 'co', 69, 0.5],
      ['no', 'no', 70, 0.5], ['sce ', 'sce', 67, 0.5], ['pia', 'pia', 69, 0.5], ['no ', 'no', 65, 0.5], ['pia', 'pia', 67, 1], ['no:', 'no', 64, 0.75], ['', null, null, 0.25],
    ] },
    { bar: 14, syl: [
      ['pri', 'pri', 65, 0.5], ['ma ', 'ma', 62, 0.5], ['si ', 'si', 65, 0.5], ['con', 'con', 67, 0.5], ['su', 'su', 70, 1], ['ma in', 'main', 67, 1],
      ['sie', 'sie', 74, 1], ['me il ', 'meil', 70, 1], ['sa', 'sa', 69, 1], ['le.', 'le', 65, 0.5], ['', null, null, 0.5],
    ] },
    { bar: 16, syl: [
      ['Sta', 'sta', 71, 1], ['re in', 'rein', 67, 1], ['sie', 'sie', 71, 1], ['me è ', 'mee', 67, 0.5], ['par', 'par', 69, 0.5],
      ['la', 'la', 72, 1], ['re e ', 'ree', 69, 0.5], ['pen', 'pen', 65, 0.5], ['sa', 'sa', 67, 1], ['re.', 're', 64, 0.5], ['', null, null, 0.5],
    ] },
    { bar: 18, gloss: "L'amico è un altro sé stesso.", syl: [
      ['', null, null, 1.5], ['ὁ ', 'o', 65, 0.5], ['φί', 'fi', 67, 1.5], ['λος ', 'los', 65, 0.5],
      ['ἄλ', 'al', 69, 1], ['λος ', 'los', 67, 0.5], ['αὐ', 'au', 67, 0.5], ['τός', 'tos', 69, 1.5], ['', null, null, 0.5],
    ] },
    // Together. «Un» gives way at once, so that what is heard is the accent, «al»: long the
    // first time, on the beat the second.
    { bar: 20, syl: [
      ['Un ', 'un', 70, 0.25], ['al', 'al', 74, 0.75], ['tro ', 'tro', 74, 0.5], ['me ', 'me', 72, 0.5], ['stes', 'ste', 72, 1], ['so! ', 'so', 67, 0.75],
      ['Un ', 'un', 69, 0.25], ['al', 'al', 72, 1], ['tro ', 'tro', 72, 0.5], ['me ', 'me', 74, 0.5], ['stes', 'ste', 74, 1], ['so!', 'so', 69, 1],
    ] },
    { bar: 22, syl: [
      ['E ', 'e', 70, 0.5], ['quel', 'quel', 74, 0.25], ["l'a", 'la', 74, 0.25], ['mi', 'mi', 72, 0.5], ['co, ', 'co', 67, 0.5], ['', null, null, 0.5], ['a', 'a', 70, 0.5], ['mi', 'mi', 72, 0.5], ['co, ', 'co', 67, 0.5],
      ['', null, null, 0.5], ['sei ', 'sei', 69, 0.5], ['tu.', 'tu', [72, 65], [1, 2]],
    ] },
  ],
}
