// Carpe diem: Horace to Leuconoe, Odes I, 11. Do not ask how much is left: while you
// are saying it, it has already gone. It goes in four steps.
// 1. The horn, then what not to ask: the end the gods will give to me and to you, the
//    numbers of Babylon; better to take what comes. And the refrain: pluck the day.
// 2. The winter, the last or one of many, that tires the sea out on the rocks; and
//    what to do meanwhile: strain the wine, cut the hope short.
// 3. The band stops while he says that time runs: in Italian, and then in his own
//    Latin, the same sentence two thousand years before, lower, over one bare chord of
//    the organ that does not move. The next words of his verse are «carpe diem»: what
//    comes next is the refrain.
// 4. The refrain, then «carpe diem» alone, twice, from the highest note of the song
//    down to its G. Then the horn again, its tune in longer notes; and when it stops,
//    one last chord of the cithara and the organ, which stays when that too has died
//    away.
// On the stage it is an ordinary day in Pompeii, and those who sing do not know how it
// ends: the music does not tell, and stays bright to the last chord.
//
// Where each thought comes from, in the ode: what not to ask, vv. 1-2; the numbers of
// Babylon and what comes, vv. 2-3; the last winter or one of many, v. 4; the sea on
// the rocks, vv. 5-6; the wine and the hope, vv. 6-7; the time that has fled, vv. 7-8,
// in Italian and in Latin; the day and tomorrow, v. 8. The Italian is a paraphrase,
// not a translation, and the images are all his: «questo», this winter, is his «nunc»,
// the one out there now. We leave out the name of Leuconoe, Jupiter who gives the
// winters, the call to be wise, the name of the sea (the Tyrrhenian), and that time is
// envious, which the Latin alone says.
//
// The Latin keeps the time of its verse, the greater asclepiad: a long syllable one
// beat, a short one half. What is sung is the end of a line, two choriambs and the
// last foot, and the first foot of the next: – ˘ ˘ – | – ˘ ˘ – | ˘ ˘ || – –. «Rit» is short
// because its t goes over to the next word, so it is sung «fu-ge-ri-tin-vi-da»; and a
// line ends after «invida», so its last vowel and the first of «aetas» stay apart. The
// verse asks for nine beats and here there are eight: the first choriamb, «dum
// loquimur», goes by in two, as talk does, and leans on its accent; from «fugerit» on
// the measure is exact, but for the quarter of a beat that the last syllable leaves to
// the breath before the refrain. Each accent is higher than the syllables beside it:
// fúgerit, ínvida and aétas on the strong beats, lóquimur a little before its beat and
// held over it, as «chiedere» and «ultimo» are in the verses. Read as in Italian
// schools: «ae» is an e, the g of «fugerit» is that of «giorno». The scansion is our
// own.
// Its tune is that of the Italian just sung: «dum loquimur» rises onto its accent as
// «parliamo» does, a fifth lower; «fugerit» has the three notes of «tempo è già», and
// «aetas» ends on the two of «fuggito»; what is between them is for «invida», the word
// the Italian leaves out. Its two halves answer each other: «fugerit» stops in the
// air, on E, and «aetas» does the same a step lower and comes to rest, with the dotted
// step of «loquimur».
//
// On the white keys throughout: the verses around E (phrygian, its second a half step
// up, an old colour), the refrain on G with F below it (mixolydian). That low seventh
// is the horn's doing: the cornu has only the harmonics of its tube, a G, and the
// seventh of them is an F; so the refrain turns on F and G, the two notes the horn
// holds under it. In the break the bass goes down by thirds, C, A, F, D, and there it
// stops, until the G of the refrain. Played by the Roman orchestra (see
// tools/synth.mjs).
// Sung only in the advanced voice: its words need b, g, v and z (Babilonia, giorno,
// vino, speranza).
export default {
  bpm: 84,
  seed: 20261111,
  audio: { romana: { avanzato: 'audio/carpe-diem.m4a' } },
  // The voice at the level of the other songs, and the whole song at the level
  // of their verses (see tools/synth.mjs).
  voiceRms: 0.13,
  masterLevel: -17,
  form: [['intro', 2], ['verse', 8], ['drop', 4], ['verse', 6], ['break', 4], ['drop', 6], ['outro', 4]],
  // The cornu's own tune, before the voice (bars 0-1) and after it (bars 30-32; the
  // last bar is left to the organ and one chord of the cithara): [midi, beats], natural
  // notes of a tube in G only (G3, D4, F4, G4, A4).
  cornu: {
    intro: [[55, 1], [62, 0.5], [62, 0.5], [67, 2], [65, 1.5], [62, 0.5], [67, 2]],
    outro: [[65, 3], [69, 1], [65, 2], [62, 2], [67, 3]],
  },
  // name: [bass root (MIDI), chord intervals]
  chords: {
    Em: [40, [0, 3, 7]],
    F: [41, [0, 4, 7]],
    G: [43, [0, 4, 7]],
    Am: [45, [0, 3, 7]],
    C: [48, [0, 4, 7]],
    Dm: [38, [0, 3, 7]],
    // D and its fifth, with no third: neither sad nor glad. Under the Latin, and once
    // more in the end, under the horn's F and D, the notes of «fuggito».
    D5: [38, [0, 7, 12]],
  },
  // One entry per bar: [chord, beats] pairs.
  bars: [
    [['G', 4]], [['F', 2], ['G', 2]],
    [['Em', 4]], [['F', 4]], [['Em', 4]], [['Dm', 4]], [['C', 4]], [['G', 4]], [['Am', 4]], [['Dm', 2], ['F', 2]],
    [['G', 4]], [['F', 4]], [['C', 4]], [['F', 2], ['G', 2]],
    [['Em', 4]], [['F', 4]], [['C', 4]], [['G', 4]], [['Am', 4]], [['Dm', 4]],
    [['C', 4]], [['Am', 2], ['F', 2]], [['D5', 4]], [['D5', 4]],
    [['G', 4]], [['F', 4]], [['C', 4]], [['F', 2], ['G', 2]], [['C', 2], ['F', 2]], [['G', 4]],
    [['F', 4]], [['D5', 4]], [['G', 4]], [['G', 4]],
  ],
  // [display, sung spelling, midi | midi[], beats | beats[]]; a null spelling is a rest
  lines: [
    // Tu ne quaesieris, scire nefas, quem mihi, quem tibi finem di dederint.
    { bar: 2, syl: [
      ['Non ', 'non', 64, 0.5], ['chie', 'chie', 67, 1], ['de', 'de', 69, 0.5], ['re, ', 're', 71, 1], ['non ', 'non', 71, 0.5], ['è ', 'e', 72, 0.5],
      ['da', 'da', 72, 1], ['to ', 'to', 69, 0.5], ['sa', 'sa', 67, 0.5], ['pe', 'pe', 69, 1], ['re', 're', 65, 0.5], ['', null, null, 0.5],
    ] },
    { bar: 4, syl: [
      ['che ', 'che', 64, 0.5], ['fi', 'fi', 67, 1], ['ne a ', 'nea', 69, 0.5], ['me, ', 'me', 71, 1], ['a ', 'a', 71, 0.5], ['te ', 'te', 72, 1],
      ['da', 'da', 69, 0.5], ['ran', 'ran', 67, 0.5], ['no ', 'no', 65, 0.25], ['gli ', 'gli', 65, 0.25], ['dèi; ', 'dei', 62, 1.5], ['', null, null, 0.5],
    ] },
    // Nec Babylonios temptaris numeros. Ut melius, quidquid erit, pati.
    { bar: 6, syl: [
      ['né ', 'ne', 67, 0.5], ['ten', 'ten', 67, 0.5], ['ta', 'ta', 72, 1], ['re i ', 'rei', 71, 0.5], ['nu', 'nu', 72, 1], ['me', 'me', 69, 0.5], ['ri ', 'ri', 67, 0.5],
      ['di ', 'di', 67, 0.5], ['Ba', 'ba', 71, 0.5], ['bi', 'bi', 71, 0.5], ['lo', 'lo', 74, 1], ['nia: ', 'nia', 71, 0.5], ['', null, null, 0.5],
    ] },
    { bar: 8, syl: [
      ['me', 'me', 69, 1], ['glio ac', 'glioa', 69, 0.5], ['cet', 'cet', 71, 0.5], ['ta', 'ta', 72, 1], ['re ', 're', 69, 1],
      ['quel ', 'quel', 62, 0.5], ['che ', 'che', 65, 0.5], ['sa', 'sa', 67, 1], ['rà. ', 'ra', [69, 72], [1, 1]],
    ] },
    // Carpe diem, quam minimum credula postero.
    { bar: 10, syl: [
      ['Car', 'car', 67, 1.5], ['pe ', 'pe', 67, 0.5], ['di', 'di', 71, 0.5], ['em! ', 'em', 74, 1.5],
      ['Co', 'co', 72, 1.5], ['gli il ', 'glil', 69, 0.5], ['gior', 'gior', 72, 1], ['no, ', 'no', 69, 0.5], ['', null, null, 0.5],
    ] },
    { bar: 12, syl: [
      ['e ', 'e', 67, 0.25], ['al ', 'al', 67, 0.25], ['do', 'do', 69, 0.5], ['ma', 'ma', 72, 1], ['ni ', 'ni', 69, 0.5], ['cre', 'cre', 72, 1], ['di il ', 'dil', 67, 0.5],
      ['me', 'me', 69, 1], ['no ', 'no', 69, 0.5], ['che ', 'che', 72, 0.5], ['puoi! ', 'puoi', 74, 1.5], ['', null, null, 0.5],
    ] },
    // The winter: three lines that end on the same falling third, each a step higher.
    // Seu pluris hiemes seu tribuit Iuppiter ultimam.
    { bar: 14, syl: [
      ['Sia ', 'sia', 64, 0.5], ["l'ul", 'lul', 67, 1], ['ti', 'ti', 69, 0.5], ['mo in', 'moin', 71, 0.5], ['ver', 'ver', 71, 1], ['no o ', 'no', 72, 0.5],
      ['u', 'u', 72, 1], ['no ', 'no', 69, 0.5], ['fra ', 'fra', 67, 0.5], ['tan', 'tan', 69, 1], ['ti, ', 'ti', 65, 0.5], ['', null, null, 0.5],
    ] },
    // Quae nunc oppositis debilitat pumicibus mare Tyrrhenum. Every word falls back from
    // its accent, wave after wave; the highest and longest is the sea. The colon closes
    // the winter: who is to strain the wine, in the next line, is you.
    { bar: 16, syl: [
      ['que', 'que', 67, 1], ['sto ', 'sto', 64, 0.5], ['che ', 'che', 67, 0.5], ['stan', 'stan', 72, 0.5], ['ca il ', 'cail', 69, 0.5], ['ma', 'ma', 74, 1.5],
      ['re ', 're', 72, 0.5], ['su', 'su', 71, 0.5], ['gli ', 'gli', 69, 0.5], ['sco', 'sco', 71, 1], ['gli: ', 'gli', 67, 0.5], ['', null, null, 0.5],
    ] },
    // Sapias, vina liques, et spatio brevi spem longam reseces. The line is cut short,
    // as the hope it sings.
    { bar: 18, syl: [
      ['fil', 'fil', 69, 1], ['tra il ', 'trail', 71, 0.5], ['vi', 'vi', 67, 1], ['no, ', 'no', 64, 0.5], ['e ', 'e', 64, 0.25], ['ac', 'a', 64, 0.25], ['cor', 'cor', 65, 1],
      ['cia ', 'cia', 67, 0.5], ['la ', 'la', 69, 0.5], ['spe', 'spe', 69, 0.5], ['ran', 'ran', 72, 1], ['za. ', 'za', 69, 0.5], ['', null, null, 0.5],
    ] },
    // The break: what the Latin after it says.
    { bar: 20, syl: [
      ['Men', 'men', 67, 1], ['tre ', 'tre', 67, 0.5], ['par', 'par', 69, 0.5], ['lia', 'lia', 72, 1], ['mo il ', 'moil', 67, 1],
      ['tem', 'tem', 69, 0.5], ['po è ', 'poe', 67, 0.5], ['già ', 'gia', 64, 0.5], ['fug', 'fu', 65, 0.5], ['gi', 'gi', 65, 1], ['to… ', 'to', 62, 0.5], ['', null, null, 0.5],
    ] },
    { bar: 22, gloss: 'Mentre parliamo, il tempo invidioso sarà già fuggito.', syl: [
      ['Dum ', 'dum', 62, 0.5], ['lo', 'lo', 65, 0.75], ['qui', 'qui', 64, 0.25], ['mur, ', 'mur', 62, 0.5], ['fu', 'fu', 69, 1], ['ge', 'ge', 67, 0.5], ['rit ', 'ri', 64, 0.5],
      ['in', 'tin', 65, 1], ['vi', 'vi', 64, 0.5], ['da ', 'da', 62, 0.5], ['ae', 'e', [67, 65], [0.75, 0.25]], ['tas:', 'tas', 62, 0.75], ['', null, null, 0.25],
    ] },
    // The refrain again.
    { bar: 24, syl: [
      ['Car', 'car', 67, 1.5], ['pe ', 'pe', 67, 0.5], ['di', 'di', 71, 0.5], ['em! ', 'em', 74, 1.5],
      ['Co', 'co', 72, 1.5], ['gli il ', 'glil', 69, 0.5], ['gior', 'gior', 72, 1], ['no, ', 'no', 69, 0.5], ['', null, null, 0.5],
    ] },
    { bar: 26, syl: [
      ['e ', 'e', 67, 0.25], ['al ', 'al', 67, 0.25], ['do', 'do', 69, 0.5], ['ma', 'ma', 72, 1], ['ni ', 'ni', 69, 0.5], ['cre', 'cre', 72, 1], ['di il ', 'dil', 67, 0.5],
      ['me', 'me', 69, 1], ['no ', 'no', 69, 0.5], ['che ', 'che', 72, 0.5], ['puoi! ', 'puoi', 74, 1.5], ['', null, null, 0.5],
    ] },
    // His two words alone, from the highest note of the song down to its G.
    { bar: 28, syl: [
      ['Car', 'car', 76, 1.5], ['pe ', 'pe', 76, 0.5], ['di', 'di', 74, 0.5], ['em! ', 'em', 72, 1.5],
      ['Car', 'car', 74, 1.5], ['pe ', 'pe', 74, 0.5], ['di', 'di', 71, 0.5], ['em!', 'em', 67, 1.5],
    ] },
  ],
}
