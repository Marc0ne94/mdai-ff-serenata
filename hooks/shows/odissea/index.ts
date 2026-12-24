import { defineShow } from '../../engine/script'
import { AUDIO, TIMING } from '../../songs/odissea'
import { LYRE, STAGE } from './stage'
import { TERMINAL } from './terminal'

// The first song of Grecia, on the way home of the poem. He comes back, and she
// was there: a loom beside the singer says from the start that somebody waits; one
// ship goes across the whole stage, slowly, nobody steering it in the end; and the
// fog that came with the sea, over its far end, lifts on the name of the island.
export const ODISSEA = defineShow({
  song: {
    id: 'odissea', title: 'Odissea', place: 'antico', collection: 'odissea', year: -750,
    audio: AUDIO,
    source:
      'Omero, Odissea. In greco, I, 1 e IX, 34; il resto è una parafrasi: il ritorno (I, 5), il mare color del vino (I, 183), il vento (V, 268), ' +
      'le isole, le stelle e le sirene (IX, 22; V, 271; XII, 158-200), Calipso che offre di non morire (V, 208-220), ' +
      'le navi che sanno la strada (VIII, 557-563), Itaca (XIII, 344-354), la tela (II, 104), il cavallo di legno (VIII, 492-515). ' +
      "La nave sola e l'incontro sulla riva sono una nostra lettura, e «cantando per te» è nostro",
    ...TIMING,
  },
  mood: 'quiet',
  isAllThere: true,
  sign: ['ODISSEA'],
  script: {
    window: 'the sea at sunset, then at night, with fog on the horizon',
    piece: "Penelope's loom, its cloth growing by day and undone by night",
    thing: { name: 'a lyre', on: { word: 'musa' }, ...LYRE },
    heart: { name: 'the fog lifts, and she was there all along; he lands, and they look at each other', on: { word: 'itaca' }, settles: 17.6 },
    events: {
      // Troy, left behind: who looks out of it is the one who will be on the ship.
      horse: { on: { word: 'πολύτροπον' }, settles: 3.6, until: { after: 'ritorno' } },
      // The sea pours out of the window, over the stage, and the ship on it.
      sea: { on: { word: 'mare' }, settles: 4 },
    },
    marks: {
      peeks: { word: 'πολλὰ' },
      leaves: { word: 'ritorno' },
      isWine: { word: 'vino' },
      sails: { word: 'vento' },
      isles: { word: 'isole' },
      isNight: { word: 'stelle' },
      sirens: { word: 'sirene' },
      leans: { word: 'cantano' },
      isTied: { word: 'corda' },
      holds: { word: 'tiene' },
      choice: { part: 'break', nth: 1 },
      isFree: { word: 'torno' },
      toYou: { word: 'te', nth: 1 },
      sleeps: { word: 'dormo' },
      silence: { after: 'strada' },
      rises: { word: 'itaca', nth: 1 },
      lands: { word: 'là' },
      weaves: { word: 'tessi' },
      undoes: { word: 'disfi' },
      isDone: { word: 'tela' },
      goesAshore: { word: 'torno', nth: 1 },
      meet: { word: 'te', nth: 2 },
    },
    // «Nothing is sweeter than home», in his own words.
    farewell: { kind: 'line', wait: 1, text: ['οὐδὲν γλύκιον', 'ἧς πατρίδος'], by: 'Omero, Odissea IX, 34', gloss: 'Niente è più dolce di casa' },
    rests: [{ on: { word: 'te', nth: 2 }, until: { after: 'te', nth: 2 }, who: 'bodies' }],
    looks: [
      { on: { word: 'πολύτροπον', shift: 0.8 }, until: { word: 'musa' }, gaze: 'left' },
      { on: { word: 'mare' }, until: { after: 'vino' }, gaze: 'window' },
      { on: { word: 'sirene' }, until: { word: 'tiene' }, gaze: 'left' },
      { on: { word: 'itaca' }, until: { word: 'te', nth: 2 }, gaze: 'right' },
    ],
  },
  stage: STAGE,
  terminal: TERMINAL,
})
