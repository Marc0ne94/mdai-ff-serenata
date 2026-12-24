import { defineShow } from '../../engine/script'
import { AUDIO, TIMING } from '../../songs/carpe-diem'
import { CUP, DUSK, STAGE } from './stage'
import { TERMINAL } from './terminal'

// One morning in a house of Pompeii, in 79 AD: the sun on the floor, a small one on the
// sill who eats his grapes, an ode a hundred years old. Halfway through a word hours are
// gone. Who sings does not know how that day ends, and who watches does. The cloud is as
// Pliny tells it; that they sang Horace there, and where sun and mountain stand, are ours.
export const CARPE_DIEM = defineShow({
  song: {
    id: 'carpe-diem', title: 'Carpe diem', place: 'roma', collection: 'roma', year: -23, audio: AUDIO,
    source:
      'Orazio, Odi I, 11. In latino, i vv. 7-8: «dum loquimur, fugerit invida aetas: carpe diem»; ' +
      "il resto è una parafrasi: non chiedere quale fine (vv. 1-2), i numeri di Babilonia (vv. 2-3), l'ultimo inverno o uno fra tanti (v. 4), " +
      'il mare sugli scogli (vv. 5-6), il vino e la speranza (vv. 6-7), il tempo già fuggito (vv. 7-8), il giorno e il domani (v. 8). ' +
      'La nube è quella di Plinio il Giovane, Epistole VI, 16; la casa di Pompei dove si canta è una nostra invenzione',
    ...TIMING,
  },
  mood: 'quiet',
  isAllThere: true,
  sign: ['CARPE DIEM'],
  script: {
    window: 'the winter sea against the rocks, painted on the wall',
    piece: 'a sundial of marble',
    thing: { name: 'a bronze cup of wine', on: { word: 'vino' }, ...CUP },
    heart: { name: 'the sun leaps ahead by hours: its light goes across the floor in one breath', on: { word: 'fuggito' }, settles: 1.3 },
    events: {
      umbrellaPine: { on: { word: 'domani', nth: 1 }, settles: 11 },
    },
    marks: {
      picks: { word: 'cogli' },
      seaStirs: { word: 'questo' },
      seaRests: { after: 'scogli' },
      hushes: { word: 'mentre' },
      returns: { word: 'carpe', nth: 1 },
      dims: { part: 'outro' },
    },
    farewell: { kind: 'line', text: ['quam minimum', 'credula postero'], by: 'Orazio, Odi I, XI', gloss: 'Credi il meno possibile al domani.', wait: DUSK },
    // Everybody still before the hours go, and as long as he says it in Latin.
    rests: [{ on: { word: 'mentre' }, until: { word: 'carpe', nth: 1 } }],
    looks: [
      { on: { word: 'questo' }, until: { after: 'scogli' }, gaze: 'window' },
      { on: { word: 'mentre' }, until: { word: 'carpe', nth: 1 }, gaze: 'you' },
    ],
    // Nothing shines on him from above: the light of this house is the day's, as long as
    // there is one (see `stage.ts`), and then that of its two lamps.
    light: [{ on: { part: 'intro' }, who: 'singer', level: 0 }],
  },
  stage: STAGE,
  terminal: TERMINAL,
})
