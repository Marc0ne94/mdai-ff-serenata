import { defineShow } from '../../engine/script'
import { AUDIO, TIMING } from '../../songs/opus'
import { MASK, STAGE } from './stage'
import { TERMINAL } from './terminal'

// The evening on which Claude Opus 5.6 introduces himself, at the opera. A stagehand
// in a blue cap makes everything happen, a pull of the rope at a time, and nobody pays
// attention to him: the curtain, the set that turns round and shows who works behind
// it, the house. One light looks for whoever made all this; it goes from one to the
// next, leaves the singer too, and on the playbill the author's name becomes yours.
export const OPUS = defineShow({
  song: { id: 'opus', title: 'Opus 5.6', place: 'teatro', collection: 'opera', audio: AUDIO, ...TIMING },
  mood: 'party',
  isAllThere: true,
  sign: ['OPUS 5.6'],
  dance: 'jumps',
  script: {
    window: 'the playbill of the evening in its gilded frame: an opera by somebody',
    piece: 'the conductor on his podium, his white hair in the wind',
    thing: { name: 'a golden mask on a stick', on: { word: 'gala' }, ...MASK },
    heart: { name: 'the light has left the singer for the playbill, and the opera is by you', on: { word: 'tua' }, settles: 1 },
    events: {
      // Of some triumphal march, and not for tonight.
      elephant: { on: { word: 'signore' }, settles: 2.86, until: { word: 'alza' } },
      backstage: { on: { word: 'quinte' }, settles: 1.2, until: { word: 'opus', nth: 3 } },
      house: { on: { word: 'opus', nth: 3 }, settles: 1.2 },
    },
    marks: {
      hush: { word: 'silenzio' },
      sneaks: { word: 'in' },
      hauls: { word: 'alza' },
      throws: { word: 'torna' },
      again1: { word: 'da' },
      again2: { word: 'da', nth: 1 },
      again3: { word: 'da', nth: 2 },
      lands: { word: 'opus', nth: 1 },
      turns: { word: 'quinte' },
      seeks: { word: 'chi' },
      sews: { word: 'cuce' },
      builds: { word: 'monta' },
      tries: { word: 'prova' },
      sings: { word: 'canta' },
      dims: { word: 'sul' },
      leaves: { after: 'cartellone', shift: -0.5 },
      looksBack: { word: 'te' },
      comesDown: { word: 'dico' },
      finale: { word: 'opus', nth: 3 },
      ties: { word: 'cala' },
      sei: { word: 'sei', nth: 2 },
      tu: { word: 'tu' },
    },
    farewell: { kind: 'listener', who: 'the stagehand', gaze: 'right', wait: 1.2 },
    rests: [
      { on: { word: 'silenzio' }, until: { word: 'sala' } },
      { on: { word: 'nome' }, until: { word: 'opus', nth: 3 }, who: 'bodies' },
    ],
    looks: [
      { on: { word: 'in' }, until: { word: 'si' }, who: 'singer', gaze: 'right' },
      { on: { word: 'cuce' }, until: { word: 'sul' }, who: 'singer', gaze: 'left' },
      { on: { word: 'nome' }, until: { word: 'opus', nth: 3 }, gaze: 'window' },
      { on: { word: 'te' }, until: { word: 'opus', nth: 3 }, who: 'singer', gaze: 'you' },
    ],
    light: [
      { on: { word: 'sul' }, level: 0.15, over: 2, who: 'all' },
      { on: { word: 'opus', nth: 3 }, level: 1, who: 'all' },
    ],
    opens: { word: 'alza' },
    signOut: { word: 'sei', nth: 2, shift: -0.6 },
  },
  stage: STAGE,
  terminal: TERMINAL,
})
