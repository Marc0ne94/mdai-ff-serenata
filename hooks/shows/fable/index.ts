import { defineShow } from '../../engine/script'
import { AUDIO, TIMING } from '../../songs/fable'
import { STAGE, WAND } from './stage'
import { TERMINAL } from './terminal'

// The song for the day Claude Fable 5.2 came out: a fable told on a little theatre
// of paper, to somebody very small who sits in front and listens. A prompt comes out
// of the wood, all alone, and asks for help; five point two comes, and he leaps into
// the book, that opens on him: from then on he is of paper too, and the fable is his.
export const FABLE = defineShow({
  song: { id: 'fable', title: 'Fable 5.2', place: 'rave', collection: 'carica', audio: AUDIO, ...TIMING },
  mood: 'party',
  sign: ['FABLE 5.2', 'FELICI E CONTENTI'],
  dance: 'steps',
  // Nobody walks in but the prompt.
  isAllThere: true,
  script: {
    window: 'a sky of paper with a card hung in it: 5.1, in gray, and on its back 5.2, in gold',
    piece: 'a big book of fables on a lectern, shut',
    thing: { name: 'a magic wand', on: { word: 'colpo' }, ...WAND },
    heart: {
      name: 'a lonely prompt leaps into the book, that opens wide on him; a hill stands up from its pages, and on top there he is, a figure of paper, happy',
      on: { word: 'adesso' },
      settles: 1.8,
    },
    events: {
      // He lights up among the trees, and comes as far as the book.
      prompt: { on: { word: 'prompt' }, settles: 3.1, until: { word: 'adesso', shift: 1.1 } },
      castle: { on: { word: 'vissero', nth: 1 }, settles: 1 },
      // The word every fable ends with; and who does not agree.
      theEnd: { on: { word: 'contenti' }, settles: 1.4, until: { word: 'fable', nth: 3 } },
      dragon: { on: { word: 'finisce' }, settles: 3, until: { word: 'fable', nth: 3 } },
    },
    marks: {
      comesIn: { word: 'prompt' },
      asks: { word: 'aiuto' },
      waits: { word: 'poi' },
      blows: { word: 'vento' },
      isHere: { word: 'qui' },
      // Two steps back, a breath, and off.
      stepsBack: { word: 'tutti' },
      crouches: { word: 'in' },
      runs: { word: 'pista', shift: 0.3 },
      hop1: { word: 'salta' },
      hop2: { word: 'salta', nth: 1 },
      hop3: { word: 'salta', nth: 2 },
      isOver: { word: 'contenti' },
      isScared: { word: 'finisce' },
      burns: { word: 'qui', nth: 1 },
    },
    // «Again?», as soon as they have taken their bow; and all eyes go to the book, that
    // turns its page.
    farewell: { kind: 'listener', who: 'the little one who has listened to it all', gaze: 'right', wait: 4 },
    rests: [{ on: { word: 'tutti' }, until: { part: 'drop' }, who: 'bodies' }],
    looks: [
      { on: { word: 'aiuto' }, until: { after: 'storie' }, who: 'singer', gaze: 'piece' },
      { on: { word: 'qui' }, until: { word: 'tutti' }, gaze: 'window' },
      { on: { word: 'tutti' }, until: { part: 'drop' }, gaze: 'piece' },
      { on: { word: 'finisce' }, until: { part: 'drop', nth: 1 }, gaze: 'right' },
      { on: { after: 'due', nth: 4, shift: 5.9 }, until: { after: 'due', nth: 4, shift: 7.2 }, gaze: 'piece' },
    ],
    // He is the only light in the wood; then the book is, and no other is needed.
    light: [
      { on: { word: 'prompt' }, level: 0.2, over: 1.2 },
      { on: { word: 'adesso', shift: 0.9 }, level: 0, over: 0.9 },
    ],
  },
  stage: STAGE,
  terminal: TERMINAL,
})
