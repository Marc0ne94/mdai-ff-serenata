// Ogni notte, tutte le notti: the third song of the album SAP. The city falls asleep,
// the last office turns off its light, and down in the machine room, at two,
// HANA starts its shift: a savepoint every five minutes, the backup at three.
// You sleep and do not know that it does not close an eye. The refrain is HANA
// speaking: every night, all the nights, I stay awake for you; I save it all,
// I close the books, and in the morning everything is in its place. In the
// break it whispers: sleep, I will see to it. The last refrain ends on the
// title, for you.
// An original song, its words and its tune its own. A minor for the night,
// opening onto C major in the refrain, at 96; the refrain climbs to «notte»
// and falls back on «notti». The outro sighs through F minor before the last
// C. Sung legato, a double consonant going to the next syllable (no-tte,
// tu-tto), as in HANA di notte. Played by the band: the piano alone with the
// pad, the kick ticking like a clock from the first words, the drums with the
// first refrain.
// Sung only in the advanced voice: its words need g, v and b (ogni, sveglia,
// backup).
export default {
  bpm: 96,
  seed: 20261216,
  audio: { pop: { avanzato: 'audio/ogni-notte.m4a' } },
  // The voice and the whole song at the level of HANA di notte (see tools/synth.mjs).
  voiceRms: 0.13,
  masterLevel: -17,
  // The pad with the piano after two bars, the bass and a ticking kick with the
  // first words, the drums with the first refrain.
  build: { pad: 2, bass: 4, heartbeat: 4, drums: 12 },
  form: [['intro', 4], ['verse', 8], ['drop', 8], ['verse', 8], ['break', 2], ['drop', 8], ['outro', 4]],
  // name: [bass root (MIDI), chord intervals]
  chords: {
    Am: [45, [0, 3, 7]],
    Em: [40, [0, 3, 7]],
    F: [41, [0, 4, 7]],
    Fm: [41, [0, 3, 7]],
    C: [48, [0, 4, 7]],
    G: [43, [0, 4, 7]],
    Dm: [38, [0, 3, 7]],
  },
  // One entry per bar: [chord, beats] pairs.
  bars: [
    // The intro.
    [['Am', 4]], [['Em', 4]], [['F', 4]], [['G', 4]],
    // The first verse.
    [['Am', 4]], [['Em', 4]], [['F', 4]], [['C', 4]], [['Dm', 4]], [['Am', 4]], [['F', 4]], [['G', 4]],
    // The first refrain.
    [['C', 4]], [['G', 4]], [['Am', 4]], [['Em', 4]], [['F', 4]], [['C', 4]], [['F', 2], ['G', 2]], [['C', 4]],
    // The second verse.
    [['Am', 4]], [['Em', 4]], [['F', 4]], [['C', 4]], [['Dm', 4]], [['Am', 4]], [['F', 4]], [['G', 4]],
    // The break.
    [['F', 4]], [['G', 4]],
    // The last refrain.
    [['C', 4]], [['G', 4]], [['Am', 4]], [['Em', 4]], [['F', 4]], [['C', 4]], [['F', 2], ['G', 2]], [['C', 4]],
    // The outro.
    [['F', 4]], [['Fm', 4]], [['C', 4]], [['C', 4]],
  ],
  // [display, sung spelling, midi | midi[], beats | beats[]]; a null spelling is a rest
  lines: [
    // The first verse.
    { bar: 4, syl: [
      ['', null, null, 0.5], ['La ', 'la', 64, 0.5], ['cit', 'ci', 65, 0.5], ['tà ', 'ta', 69, 1], ['si ad', 'sia', 67, 0.5], ['dor', 'dor', 69, 0.5], ['men', 'men', 71, 0.5],
      ['ta ', 'ta', 67, 1], ['pia', 'pia', 71, 1], ['no, ', 'no', 67, 1], ['', null, null, 1],
    ] },
    { bar: 6, syl: [
      ['', null, null, 0.5], ["l'ul", 'lul', 65, 0.5], ['ti', 'ti', 67, 0.5], ['mo uf', 'mou', 69, 0.5], ['fi', 'fi', 67, 0.5], ['cio ', 'cio', 69, 0.5], ['spe', 'spe', 72, 0.5], ['gne ', 'gne', 69, 0.5],
      ['la ', 'la', 67, 0.5], ['lu', 'lu', 64, 0.5], ['ce, ', 'ce', 67, 2], ['', null, null, 1],
    ] },
    { bar: 8, syl: [
      ['ma ', 'ma', 65, 0.5], ['giù ', 'giu', 69, 0.5], ['in ', 'in', 69, 0.5], ['sa', 'sa', 69, 0.5], ['la ', 'la', 67, 0.5], ['mac', 'ma', 65, 0.5], ['chi', 'chi', 65, 0.5], ['ne, ', 'ne', 62, 0.5],
      ['son ', 'son', 64, 0.5], ['le ', 'le', 67, 0.5], ['due, ', 'due', 69, 2], ['', null, null, 1],
    ] },
    { bar: 10, syl: [
      ['e ', 'e', 65, 0.5], ['HA', 'a', 69, 0.5], ['NA ', 'na', 72, 1], ['co', 'co', 72, 0.5], ['min', 'min', 74, 0.5], ['cia il ', 'ciail', 72, 0.5], ['suo ', 'suo', 69, 0.5],
      ['tur', 'tur', 71, 1], ['no.', 'no', 67, 2], ['', null, null, 1],
    ] },
    // The first refrain.
    { bar: 12, syl: [
      ['O', 'o', 72, 1], ['gni ', 'gni', 71, 0.5], ['not', 'no', 74, 1], ['te, ', 'te', 72, 1], ['', null, null, 0.5],
      ['tut', 'tu', 76, 0.5], ['te ', 'te', 74, 0.5], ['le ', 'le', 72, 0.5], ['not', 'no', 71, 1], ['ti, ', 'ti', 67, 1], ['', null, null, 0.5],
    ] },
    { bar: 14, syl: [
      ['', null, null, 0.5], ['io ', 'io', 69, 0.5], ['re', 're', 72, 0.5], ['sto ', 'sto', 72, 0.5], ['sve', 'sve', 76, 1], ['glia ', 'glia', 74, 1],
      ['per ', 'per', 71, 1], ['te, ', 'te', 67, 2], ['', null, null, 1],
    ] },
    { bar: 16, syl: [
      ['sal', 'sal', 69, 0.5], ['vo ', 'vo', 69, 0.5], ['tut', 'tu', 72, 0.5], ['to, ', 'to', 69, 1], ['chiu', 'chiu', 69, 0.5], ['do i ', 'doi', 72, 0.5], ['con', 'con', 72, 0.5],
      ['ti, ', 'ti', 64, 1.5], ['', null, null, 2.5],
    ] },
    { bar: 18, syl: [
      ['e ', 'e', 64, 0.5], ['al ', 'al', 64, 0.5], ['mat', 'ma', 67, 0.5], ['ti', 'ti', 65, 0.5], ['no è ', 'noe', 72, 0.5], ['tut', 'tu', 74, 0.5], ['to a ', 'toa', 72, 0.5], ['po', 'po', 74, 0.5],
      ['sto.', 'sto', 72, 3], ['', null, null, 1],
    ] },
    // The second verse.
    { bar: 20, syl: [
      ['', null, null, 0.5], ['O', 'o', 64, 0.5], ['gni ', 'gni', 65, 0.5], ['cin', 'cin', 67, 1], ['que ', 'que', 65, 0.5], ['mi', 'mi', 67, 0.5], ['nu', 'nu', 69, 1],
      ['ti un ', 'tiun', 67, 0.5], ['save', 'seiv', 71, 1], ['point, ', 'point', 67, 1], ['', null, null, 1],
    ] },
    { bar: 22, syl: [
      ['', null, null, 0.5], ['il ', 'il', 65, 0.5], ['back', 'be', 69, 1], ['up ', 'cap', 67, 0.5], ['che ', 'che', 67, 0.5], ['par', 'par', 72, 1], ['te al', 'teal', 69, 0.5], ['le ', 'le', 67, 0.5],
      ['tre, ', 'tre', 64, 2], ['', null, null, 1],
    ] },
    { bar: 24, syl: [
      ['tu ', 'tu', 65, 1], ['dor', 'dor', 69, 1], ['mi e ', 'mie', 69, 0.5], ['non ', 'non', 67, 0.5], ['lo ', 'lo', 65, 1],
      ['sai ', 'sai', 69, 3], ['', null, null, 1],
    ] },
    { bar: 26, syl: [
      ['che ', 'che', 65, 0.5], ['lei ', 'lei', 69, 0.5], ['non ', 'non', 72, 1], ['chiu', 'chiu', 72, 1], ['de ', 'de', 74, 0.5], ['oc', 'o', 72, 0.5],
      ['chio.', 'chio', 71, 3], ['', null, null, 1],
    ] },
    // The break: HANA whispers.
    { bar: 28, syl: [
      ['Dor', 'dor', 69, 1], ['mi, ', 'mi', 65, 1.5], ['', null, null, 0.5], ['ci ', 'ci', 65, 0.5], ['pen', 'pen', 69, 0.5],
      ['so ', 'so', 67, 1], ['io.', 'io', 71, 2], ['', null, null, 1],
    ] },
    // The last refrain.
    { bar: 30, syl: [
      ['O', 'o', 72, 1], ['gni ', 'gni', 71, 0.5], ['not', 'no', 74, 1], ['te, ', 'te', 72, 1], ['', null, null, 0.5],
      ['tut', 'tu', 76, 0.5], ['te ', 'te', 74, 0.5], ['le ', 'le', 72, 0.5], ['not', 'no', 71, 1], ['ti, ', 'ti', 67, 1], ['', null, null, 0.5],
    ] },
    { bar: 32, syl: [
      ['', null, null, 0.5], ['io ', 'io', 69, 0.5], ['re', 're', 72, 0.5], ['sto ', 'sto', 72, 0.5], ['sve', 'sve', 76, 1], ['glia ', 'glia', 74, 1],
      ['per ', 'per', 71, 1], ['te, ', 'te', 67, 2], ['', null, null, 1],
    ] },
    { bar: 34, syl: [
      ['sal', 'sal', 69, 0.5], ['vo ', 'vo', 69, 0.5], ['tut', 'tu', 72, 0.5], ['to, ', 'to', 69, 1], ['chiu', 'chiu', 69, 0.5], ['do i ', 'doi', 72, 0.5], ['con', 'con', 72, 0.5],
      ['ti, ', 'ti', 64, 1.5], ['', null, null, 2.5],
    ] },
    { bar: 36, syl: [
      ['o', 'o', 69, 0.5], ['gni ', 'gni', 69, 0.5], ['not', 'no', 72, 0.5], ['te, ', 'te', 72, 0.5], ['tut', 'tu', 74, 0.5], ['te ', 'te', 74, 0.5], ['le ', 'le', 74, 0.5], ['not', 'no', 71, 0.5],
      ['ti, ', 'ti', 67, 1], ['per ', 'per', 71, 1], ['te.', 'te', 72, 2],
    ] },
  ],
}
