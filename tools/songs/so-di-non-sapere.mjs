// So di non sapere: a man looks for someone wiser than himself, and finds only a
// question. It is a story with no refrain: each line goes on from the one before.
// 1. The oracle and the wise man: the reed over the lyre, then the voice. Someone
//    asks at Delphi, the god says «Nessuno», and the low strings come in with him.
//    Socrates cannot make it out, and goes looking for a man who knows.
// 2. The dark: the lyre keeps to two strokes a bar, and he talks to himself: what he
//    has found, in Italian and then in Plato's Greek. Its last note is left hanging,
//    and for two bars there is only the drone: nobody answers.
// 3. The asking: he starts again with one word, said twice, and climbs to «domande»,
//    the highest note he sings, the choir no more than a breath behind him.
// 4. The title, here and nowhere else, and softly: no drums, and the lyre up high.
//    Everyone plays only on what comes after it, a gift, and the reed closes.
//
// Where each thought comes from, in Plato's Apology of Socrates: the question at
// Delphi and its answer, 21a (Chaerephon, a friend, asks it, and it is the Pythia who
// answers, for the god); «Che cosa mi dice?» and «Sapiente non sono», 21b; the man
// whom many think wise, himself most of all, 21c; «Io non so, e non credo di sapere»,
// and the Greek, which is Plato's own, word for word, 21d; the asking, 21b-22e, and
// that he is still at it, 23b; «senza domande, la vita non è vita», 38a, where the
// life not worth living is the one without examination: «domande» is our word for
// it; the wisdom that is only this, 21d. The title is the well-known later summary
// of that passage, not Plato's words (Cicero already has it: Academica, I, 16). The
// Italian is a paraphrase, not a translation, and «per te» is ours, not Plato's.
//
// The Greek is prose, so there is no verse to keep. But its long and short
// syllables pair off by themselves, always one of each: six pairs, a beat each, the
// long one twice the short. It is the step of the iamb, the verse Aristotle calls the
// closest to speech (Poetics, 4), turned round where the words want the long one
// first. «μαι» is short because a vowel comes after it.
// The tune follows the accents, which in that Greek were of pitch: a syllable with
// an acute is higher than those beside it, and «οἶ», with a circumflex, falls from
// one note to another. The scansion is our own.
//
// E phrygian (a minor scale whose second note, F, leans on the E below it), over a
// drone of E and B. Four notes hold the song together, E F G A: a tetrachord, what
// the Greeks built their scales on. The reed opens with them; the chords climb them
// under the question and the answer, and come down them under the title; the Greek
// has no others, and stops on the F, one step from home. The voice comes to rest on
// the E, with its own chord under it, in three lines only: «Sapiente non sono», the
// title, «per te». «dio» stops on that E too, but over A, which leaves it open; it has
// the turn, E F E, that the reed closes both its tunes with. Played by the ancient
// orchestra (see tools/synth.mjs), its lyre with a plectrum or with the fingertips.
// An original tune in that old spirit.

// The Greek syllables, in beats.
const SHORT = 1 / 3
const LONG = 2 / 3

export default {
  bpm: 76,
  seed: 20261115,
  // The sound profiles it is played in, and the voice styles of each with its audio file (see tools/render.mjs).
  audio: {
    plettro: { classico: 'audio/so-di-non-sapere.m4a', avanzato: 'audio/so-di-non-sapere-avanzato.m4a' },
    dita: { classico: 'audio/so-di-non-sapere-dita.m4a', avanzato: 'audio/so-di-non-sapere-dita-avanzato.m4a' },
  },
  // The voice at the level of the other songs, and the whole song at the level
  // of their verses in every profile (see tools/synth.mjs).
  voiceRms: 0.13,
  masterLevel: -17,
  form: [['intro', 2], ['verse', 8], ['break', 6], ['verse', 4], ['drop', 4], ['outro', 2]],
  // The low strings from the god's answer, the choir from «senza domande», the drums
  // for the last line alone.
  build: { bass: 4, pad: 18, drums: 22 },
  // Nobody answers him: the drone, and nothing else.
  silence: [14, 16],
  keepsDrone: true,
  // Held under the whole song: E and the B above it.
  drone: [40, 47],
  // The reed's own tune, before the voice (bars 0-1) and after it (bars 24-25): [midi, beats].
  reed: {
    intro: [[64, 0.5], [65, 0.5], [67, 1], [69, 0.5], [67, 0.5], [65, 1], [64, 1], [65, 0.5], [64, 0.5], [64, 2]],
    outro: [[72, 1], [71, 0.5], [69, 0.5], [67, 1], [65, 1], [64, 1.5], [65, 0.5], [64, 2]],
  },
  // name: [bass root (MIDI), chord intervals]
  chords: {
    Em: [40, [0, 3, 7]],
    F: [41, [0, 4, 7]],
    G: [43, [0, 4, 7]],
    Am: [45, [0, 3, 7]],
    Dm: [38, [0, 3, 7]],
    // Only under the man who is sure he knows.
    C: [48, [0, 4, 7]],
    // For the title, up high and without a third, so neither major nor minor: only
    // the voice says which. The first two stand on their fifth, and float.
    'A5/E': [52, [0, -7, 5]],
    'G5/D': [50, [0, -7, 5]],
    F5: [53, [0, -5, 7]],
    E5: [52, [0, -5, 7]],
  },
  // One entry per bar: [chord, beats] pairs.
  bars: [
    [['Em', 4]], [['F', 2], ['Em', 2]],
    [['Em', 4]], [['F', 4]], [['G', 4]], [['Am', 4]], [['Dm', 4]], [['F', 2], ['Em', 2]], [['F', 2], ['G', 2]], [['C', 2], ['G', 2]],
    [['Dm', 4]], [['F', 2], ['Em', 2]], [['Em', 4]], [['F', 4]], [['Em', 4]], [['Em', 4]],
    [['F', 4]], [['G', 4]], [['Am', 4]], [['Dm', 4]],
    [['A5/E', 2], ['G5/D', 2]], [['F5', 2], ['E5', 2]], [['Dm', 2], ['F', 2]], [['Em', 4]],
    [['F', 4]], [['Em', 4]],
  ],
  // [display, sung spelling, midi | midi[], beats | beats[]]; a null spelling is a rest
  lines: [
    // The oracle.
    { bar: 2, syl: [
      ['Chie', 'chie', 67, 1], ['se', 'se', 64, 0.5], ['ro a ', 'rua', 67, 0.5], ['Del', 'del', 71, 1], ['fi: ', 'fi', 67, 1],
      ['chi ', 'chi', 65, 0.5], ['è ', 'e', 69, 0.5], ['più ', 'piu', 72, 0.5], ['sag', 'sa', 71, 1], ['gio?', 'gio', 69, 1], ['', null, null, 0.5],
    ] },
    // One word, and a breath in which the lyre gives its high D back; then the story again.
    { bar: 4, syl: [
      ['Nes', 'ne', 71, 0.5], ['su', 'su', 74, 1], ['no, ', 'no', 71, 0.5], ['', null, null, 0.5], ['ri', 'ri', 64, 0.5], ['spo', 'spo', 71, 0.5], ['se il ', 'seil', 69, 0.5],
      ['di', 'di', [64, 65], [1.5, 0.5]], ['o.', 'o', 64, 1], ['', null, null, 1],
    ] },
    // A quick question, a breath, and a slow answer that comes down the four notes, home.
    { bar: 6, syl: [
      ['', null, null, 0.5], ['Che ', 'che', 64, 0.5], ['co', 'co', 72, 0.5], ['sa ', 'sa', 69, 0.25], ['mi ', 'mi', 67, 0.25],
      ['di', 'di', 65, 0.5], ['ce? ', 'ce', 69, 0.5], ['', null, null, 0.5], ['Sa', 'sa', 67, 0.5],
      ['pien', 'pien', 69, 1], ['te ', 'te', 67, 0.5], ['non ', 'non', 65, 0.5], ['so', 'so', 64, 1], ['no.', 'no', 64, 0.5], ['', null, null, 0.5],
    ] },
    // The search climbs a step at each accent. Then two men sing of knowing on the
    // same tune, but for one note: the one who believes he knows goes a step higher.
    { bar: 8, syl: [
      ['Cer', 'cer', 69, 1], ['co un ', 'coun', 65, 0.5], ['sa', 'sa', 67, 0.5], ['pien', 'pien', 71, 1], ['te, ', 'te', 67, 0.5], ['che ', 'che', 69, 0.5],
      ['cre', 'cre', 72, 0.5], ['de ', 'de', 69, 0.5], ['di ', 'di', 67, 0.5], ['sa', 'sa', 71, 0.5], ['pe', 'pe', 74, 1], ['re:', 're', 71, 0.5], ['', null, null, 0.5],
    ] },
    // The dark: the lyre alone for a beat, and he speaks after it. The chord comes home
    // under «sapere», and he does not.
    { bar: 10, syl: [
      ['', null, null, 1], ['Io ', 'io', 65, 0.5], ['non ', 'non', 69, 0.5], ['so, ', 'so', 72, 1], ['e ', 'e', 69, 0.5], ['non ', 'non', 69, 0.5],
      ['cre', 'cre', 72, 0.5], ['do ', 'do', 69, 0.5], ['di ', 'di', 67, 0.5], ['sa', 'sa', 71, 0.5], ['pe', 'pe', 72, 1], ['re.', 're', 71, 1],
    ] },
    { bar: 12, gloss: 'Quello che non so, nemmeno credo di saperlo.', syl: [
      ['', null, null, 1], ['ἃ ', 'a', 64, SHORT], ['μὴ ', 'me', 65, LONG],
      ['οἶ', 'oi', [67, 65], [SHORT, SHORT]], ['δα ', 'da', 64, SHORT], ['οὐ', 'u', 65, LONG], ['δὲ ', 'de', 67, SHORT],
      ['οἴ', 'oi', 69, LONG], ['ο', 'o', 67, SHORT], ['μαι ', 'mai', 65, SHORT], ['εἰ', 'ei', 64, LONG],
      ['δέ', 'de', 67, SHORT], ['ναι', 'nai', 65, LONG + 0.5], ['', null, null, 0.5],
    ] },
    // The asking goes up a third and back: twice, then from a step higher, then
    // from one more, on «domande».
    { bar: 16, hush: true, syl: [
      ['Do', 'do', 69, 0.5], ['man', 'man', 72, 1], ['do, ', 'do', 69, 0.5], ['do', 'do', 69, 0.5], ['man', 'man', 72, 1], ['do, ', 'do', 69, 0.5],
      ['e ', 'e', 71, 0.5], ['cer', 'cer', 74, 1], ['co an', 'coan', 71, 0.5], ['co', 'co', 67, 1], ['ra:', 'ra', 71, 0.5], ['', null, null, 0.5],
    ] },
    // Without questions, life falls to the lowest note he has.
    { bar: 18, syl: [
      ['sen', 'sen', 69, 1], ['za ', 'tsa', 71, 0.5], ['do', 'do', 72, 0.5], ['man', 'man', 76, 1], ['de, ', 'de', 72, 0.5], ['la ', 'la', 69, 0.5],
      ['vi', 'vi', 65, 0.5], ['ta ', 'ta', 67, 0.5], ['non ', 'non', 69, 0.5], ['è ', 'e', 67, 0.5], ['vi', 'vi', 65, 1], ['ta.', 'ta', 62, 0.5], ['', null, null, 0.5],
    ] },
    // The title: first on the tune of «credo di sapere», note for note and beat for
    // beat, then home; and a short breath before everyone comes in.
    { bar: 20, syl: [
      ['So ', 'so', 72, 0.5], ['di ', 'di', 69, 0.5], ['non ', 'non', 67, 0.5], ['sa', 'sa', 71, 0.5], ['pe', 'pe', 72, 1], ['re! ', 're', 71, 1],
      ['So ', 'so', 72, 0.5], ['di ', 'di', 69, 0.5], ['non ', 'non', 69, 0.5], ['sa', 'sa', 72, 0.5], ['pe', 'pe', 71, 1], ['re!', 're', 64, 0.75], ['', null, null, 0.25],
    ] },
    { bar: 22, syl: [
      ['È ', 'e', 69, 0.5], ['la ', 'la', 69, 0.5], ['mia ', 'mia', 72, 0.5], ['sag', 'sa', 72, 0.5], ['gez', 'ge', 69, 1], ['za, ', 'tsa', 65, 0.5], ['per ', 'per', 67, 0.5],
      ['te.', 'te', [71, 64], [1.5, 2.5]],
    ] },
  ],
}
