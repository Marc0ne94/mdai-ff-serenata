// Odissea: the long way home, to someone who waits. It goes in four steps.
// 1. The invocation: the reed over the lyre, then the voice over the drone and a
//    few notes of the lyre. The first verse of the Odyssey in Homer's Greek, and
//    the Muse called again in Italian, which says what the Greek has just asked.
// 2. The sea: the drums come in on the wine-dark sea, the choir on the isles. The
//    sirens sing sweetly, and the rope holds.
// 3. The choice and the sleep: drums and choir rest. He could be spared death,
//    and says no: nothing is sweeter than home. Then he falls asleep, on a ship
//    that knows the way by itself, and for two bars nobody sings and nobody
//    plays: that silence is his sleep.
// 4. The arrival: everyone at once on «Itaca!», the only refrain; then she who
//    waits, with her loom, and the reed again.
// Three lines end at the same door: «a te», «da te», «per te».
//
// Where each thought comes from, in the Odyssey: the Greek and the Muse, I, 1 (the
// way back, I, 5); the wine-dark sea, I, 183 (and V, 132 and 221); the good wind,
// V, 268-269, and the woman he longs for every day, V, 209-210; the isles, IX,
// 22-24; the stars, V, 271-275; the sirens, their sweet voice and the rope, XII,
// 158-200; the life without death Calypso offers and he refuses, V, 208-220 (and
// 135-136); nothing sweeter than home, IX, 34-35; his sleep, XIII, 79-80 and 92, and
// the ships that need no helm, VIII, 557-563; Ithaca, XIII, 344-354; the loom, II,
// 104-105 and XIX, 149-150; the embrace, XXIII, 231-240. The Italian is a
// paraphrase, not a translation, and «cantando per te» is ours, not Homer's.
//
// The Greek keeps the time of its verse, the hexameter: six feet of two beats, a
// long syllable one beat, a short one half; and where the verse takes its breath,
// after «Μοῦσα», a rest as long as a foot. «λύ» is long because the two consonants
// after it close it, so it is sung «lut-ro». The tune follows the accents, which in
// that Greek were of pitch: a syllable with an acute is higher than those beside
// it, and «Μοῦ», with a circumflex, falls from one note to another. The scansion
// is our own.
//
// D dorian (a minor scale with a bright sixth, B natural), over a drone of D
// and A; played by the ancient orchestra (see tools/synth.mjs), its lyre with a
// plectrum or with the fingertips. An original tune in that old spirit.
export default {
  bpm: 72,
  seed: 20261112,
  // The sound profiles it is played in, and the voice styles of each with its audio file (see tools/render.mjs).
  audio: {
    plettro: { classico: 'audio/odissea.m4a', avanzato: 'audio/odissea-avanzato.m4a' },
    dita: { classico: 'audio/odissea-dita.m4a', avanzato: 'audio/odissea-dita-avanzato.m4a' },
  },
  // The voice at the level of the other songs, and the whole song at the level that
  // makes its full bars as loud as theirs (see tools/synth.mjs).
  voiceRms: 0.13,
  masterLevel: -17,
  form: [['intro', 2], ['break', 6], ['verse', 8], ['break', 8], ['drop', 6], ['outro', 2]],
  // The low strings from the Muse called in Italian, the drums from the sea, the choir from the isles.
  build: { bass: 6, drums: 8, pad: 12 },
  // He sleeps.
  silence: [22, 24],
  // Held under the whole song: D and the A above it.
  drone: [38, 45],
  // The reed's own tune, before the voice (bars 0-1) and after it (bars 30-31): [midi, beats].
  reed: {
    intro: [[62, 0.5], [65, 0.5], [69, 1], [71, 0.5], [69, 0.5], [67, 1], [65, 1], [64, 0.5], [62, 0.5], [62, 2]],
    outro: [[74, 1], [72, 0.5], [71, 0.5], [69, 1], [67, 1], [65, 1], [64, 0.5], [65, 0.5], [62, 2]],
  },
  // name: [bass root (MIDI), chord intervals]
  chords: {
    Dm: [38, [0, 3, 7]],
    C: [48, [0, 4, 7]],
    G: [43, [0, 4, 7]],
    F: [41, [0, 4, 7]],
    Am: [45, [0, 3, 7]],
  },
  // One entry per bar: [chord, beats] pairs.
  bars: [
    [['Dm', 4]], [['Dm', 4]],
    [['Dm', 4]], [['Dm', 4]], [['Dm', 4]], [['Am', 4]], [['Dm', 4]], [['Am', 4]],
    [['Dm', 4]], [['C', 4]], [['Dm', 4]], [['G', 4]], [['F', 4]], [['C', 4]], [['F', 4]], [['G', 4]],
    [['Am', 4]], [['F', 4]], [['C', 4]], [['Am', 4]], [['Dm', 4]], [['Am', 2], ['Dm', 2]], [['Dm', 4]], [['Dm', 4]],
    [['Dm', 2], ['C', 2]], [['G', 2], ['Am', 2]], [['F', 4]], [['C', 4]], [['F', 4]], [['Dm', 4]],
    [['C', 4]], [['Dm', 4]],
  ],
  // [display, sung spelling, midi | midi[], beats | beats[]]; a null spelling is a rest
  lines: [
    // The invocation.
    { bar: 2, gloss: "Raccontami l'uomo, Musa,", syl: [
      ['', null, null, 2], ['Ἄν', 'an', 67, 1], ['δρα ', 'dra', 65, 0.5], ['μοι ', 'moi', 62, 0.5],
      ['ἔν', 'en', 69, 1], ['νε', 'ne', 67, 0.5], ['πε, ', 'pe', 65, 0.5], ['Μοῦ', 'mu', [72, 69], [0.5, 0.5]], ['σα,', 'sa', 67, 0.5], ['', null, null, 0.5],
    ] },
    { bar: 4, gloss: "l'uomo dalle molte vie, che tanto…", syl: [
      ['', null, null, 1.5], ['πο', 'po', 65, 0.5], ['λύ', 'lut', 72, 1], ['τρο', 'ro', 69, 0.5], ['πον, ', 'pon', 67, 0.5],
      ['ὃς ', 'hos', 67, 1], ['μά', 'ma', 69, 0.5], ['λα ', 'la', 65, 0.5], ['πολ', 'pol', 62, 1], ['λὰ', 'la', 64, 1],
    ] },
    { bar: 6, syl: [
      ['Mu', 'mu', 74, 1], ['sa, ', 'sa', 72, 1], ['rac', 'ra', 69, 0.5], ['con', 'con', 72, 0.5], ['ta', 'ta', 74, 0.5], ['mi il ', 'mil', 69, 0.5],
      ['lun', 'lun', 72, 0.5], ['go ', 'go', 71, 0.5], ['ri', 'ri', 64, 0.5], ['tor', 'tor', 72, 1], ['no', 'no', 69, 1.5],
    ] },
    // The sea.
    { bar: 8, syl: [
      ['Sul ', 'sul', 62, 0.5], ['ma', 'ma', 65, 0.5], ['re ', 're', 69, 1], ['co', 'co', 67, 0.5], ['lor ', 'lor', 65, 0.5], ['del ', 'del', 64, 1],
      ['vi', 'vi', 64, 1], ['no', 'no', 67, 2], ['', null, null, 1],
    ] },
    { bar: 10, syl: [
      ['il ', 'il', 62, 0.5], ['ven', 'ven', 65, 0.5], ['to ', 'to', 69, 1], ['mi ', 'mi', 65, 0.5], ['por', 'por', 69, 0.5], ['ta ', 'ta', 71, 0.5], ['a ', 'a', 69, 0.5],
      ['te', 'te', [71, 67], [2, 1]], ['', null, null, 1],
    ] },
    { bar: 12, syl: [
      ['i', 'i', 65, 0.5], ['so', 'so', 69, 0.5], ['le, ', 'le', 72, 1], ['stel', 'stel', 72, 0.5], ['le ', 'le', 69, 0.5], ['e ', 'e', 65, 1],
      ['si', 'si', 64, 0.5], ['re', 're', 67, 0.5], ['ne', 'ne', 72, 2], ['', null, null, 1],
    ] },
    // The sirens sway up high; the rope comes down and holds.
    { bar: 14, syl: [
      ['Can', 'can', 72, 1], ['ta', 'ta', 74, 0.5], ['no ', 'no', 72, 0.5], ['dol', 'dol', [74, 72], [0.5, 0.5]], ['ce, e ', 'ce', 71, 0.5], ['la ', 'la', 69, 0.5],
      ['cor', 'cor', 72, 1], ['da ', 'da', 71, 1], ['tie', 'tie', 69, 1], ['ne', 'ne', 67, 0.5], ['', null, null, 0.5],
    ] },
    // The choice, low, almost said; only «te» goes up.
    { bar: 16, syl: [
      ['', null, null, 0.5], ['Po', 'po', 64, 0.5], ['trei ', 'trei', 69, 1], ['non ', 'non', 67, 0.5], ['mo', 'mo', 65, 0.5], ['ri', 'ri', 64, 0.5], ['re. ', 're', 62, 0.5],
      ['Tor', 'tor', 65, 1], ['no ', 'no', 64, 0.5], ['da ', 'da', 62, 0.5], ['te', 'te', [65, 69], [0.5, 1]], ['', null, null, 0.5],
    ] },
    { bar: 18, syl: [
      ['Nien', 'nien', 72, 1], ['te è ', 'te', 71, 0.5], ['più ', 'piu', 69, 0.5], ['dol', 'dol', 74, 1], ['ce ', 'ce', 72, 0.5], ['di ', 'di', 67, 0.5],
      ['ca', 'ca', [72, 71], [1, 1]], ['sa', 'sa', 69, 1], ['', null, null, 1],
    ] },
    // The sleep: a lullaby that goes down step by step to the D of the drone, and out.
    { bar: 20, syl: [
      ['Dor', 'dor', 69, 1], ['mo, e ', 'moe', 67, 0.5], ['la ', 'la', 65, 0.5], ['na', 'na', 67, 1], ['ve ', 've', 65, 1],
      ['sa ', 'sa', 64, 1.5], ['la ', 'la', 62, 0.5], ['stra', 'stra', 64, 1], ['da', 'da', 62, 1],
    ] },
    // The arrival.
    { bar: 24, hush: true, syl: [
      ['I', 'i', 69, 0.5], ['ta', 'ta', 74, 1], ['ca! ', 'ca', 72, 0.5], ['I', 'i', 67, 0.5], ['ta', 'ta', 72, 1], ['ca! ', 'ca', 71, 0.5],
      ['È ', 'e', 71, 0.5], ['là!', 'la', [74, 76], [1.5, 1.5]], ['', null, null, 0.5],
    ] },
    // Up and down, as her shuttle goes.
    { bar: 26, syl: [
      ['Tes', 'tes', 69, 1], ['si e ', 'sie', 72, 1], ['di', 'di', 65, 1], ['sfi ', 'sfi', 67, 0.5], ['la ', 'la', 69, 0.5],
      ['te', 'te', 72, 1], ['la, e ', 'lae', 71, 0.5], ['mi a', 'mia', 67, 0.5], ['spet', 'spet', 72, 1], ['ti', 'ti', 67, 0.5], ['', null, null, 0.5],
    ] },
    { bar: 28, syl: [
      ['e ', 'e', 69, 0.5], ['tor', 'tor', 72, 1], ['no, ', 'no', 69, 0.5], ['can', 'can', 72, 0.5], ['tan', 'tan', 74, 0.5], ['do ', 'do', 72, 1],
      ['per ', 'per', 69, 0.5], ['te', 'te', [65, 62], [1.5, 2]],
    ] },
  ],
}
