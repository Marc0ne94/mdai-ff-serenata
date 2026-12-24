import { defineShow } from '../../engine/script'
import { AUDIO, TIMING } from '../../songs/so-di-non-sapere'
import { LAMP, STAGE } from './stage'
import { TERMINAL } from './terminal'

// An old man sits by a lamp that is out, and looks at Delphi, far away in the window.
// The lamp burns for the one who believes he knows; then he blows on it, and in the dark,
// while nobody plays, its smoke bends into a question, the wick still red under it. The
// man, the lamp and the smoke are the song's own: it is of Diogenes, not of Socrates,
// that they tell he went about with a lantern, looking for somebody.
export const SO_DI_NON_SAPERE = defineShow({
  song: {
    id: 'so-di-non-sapere', title: 'So di non sapere', place: 'antico', collection: 'odissea', year: -399,
    audio: AUDIO,
    source:
      'Platone, Apologia di Socrate. In greco, 21d e 38a; il resto è una parafrasi: la domanda a Delfi e la risposta (21a), ' +
      '«Che cosa mi dice?» e «Sapiente non sono» (21b), chi crede di sapere (21c), il domandare (21b–23b), ' +
      'la vita senza esame (38a: «domande» e «per te» sono nostri). Il titolo è la sintesi tradizionale, non le parole di Platone. ' +
      'Il vecchio, la lucerna e il suo fumo sono una nostra lettura',
    ...TIMING,
  },
  mood: 'quiet',
  isAllThere: true,
  sign: ['SO DI NON SAPERE'],
  script: {
    window: 'Delphi as he remembers it: a small temple at night, between two cliffs',
    piece: 'an old man on a stone, barefoot, by a lamp that is out',
    thing: { name: 'the same lamp, lit again', on: { word: 'cerco', nth: 1 }, ...LAMP },
    heart: { name: 'he blows the lamp out, and in the dark its smoke becomes a question', on: { word: 'so' }, settles: 17.4 },
    events: {
      // It burns for a man who believes he knows.
      lampLit: { on: { word: 'crede' }, settles: 1.9, until: { word: 'credo' } },
    },
    marks: {
      delphi: { word: 'delfi' },
      god: { word: 'dio' },
      shrugs: { word: 'sapiente' },
      sees: { word: 'crede' },
      leans: { word: 'io' },
      follows: { word: 'ἃ' },
      hush: { after: 'εἰδέναι' },
      asks: { word: 'domando' },
      given: { word: 'cerco', nth: 1 },
      bows: { word: 'domande' },
      toYou: { word: 'per' },
    },
    farewell: {
      kind: 'line', wait: 1.6,
      text: ['ὁ δὲ ἀνεξέταστος βίος', 'οὐ βιωτὸς ἀνθρώπῳ'], by: 'Platone, Apologia 38a', gloss: 'Una vita senza esame, per un uomo, non è da vivere.',
    },
    rests: [{ on: { word: 'so' }, until: { word: 'cerco', nth: 1 }, who: 'bodies' }],
    looks: [
      { on: { word: 'delfi' }, until: { after: 'dio' }, gaze: 'window' },
      { on: { word: 'crede' }, until: { word: 'cerco', nth: 1 }, gaze: 'piece' },
    ],
    // The lamp takes the light over, so that with it goes all there is. Half of it is back
    // once he has the lamp in his hand, and the title is sung by that; the rest comes with
    // the drums, the only time that everybody plays.
    light: [
      { on: { word: 'crede' }, level: 0.4, over: 1.6, who: 'all' },
      { on: { word: 'so' }, level: 0, over: 1.4, who: 'all' },
      { on: { word: 'cerco', nth: 1 }, level: 0.5, over: 4, who: 'all' },
      { on: { word: 'è', nth: 2 }, level: 1, over: 3, who: 'all' },
    ],
  },
  stage: STAGE,
  terminal: TERMINAL,
})
