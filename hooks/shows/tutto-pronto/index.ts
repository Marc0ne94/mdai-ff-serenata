import { defineShow } from '../../engine/script'
import { AUDIO, TIMING } from '../../songs/tutto-pronto'
import { PILLOW, STAGE } from './stage'
import { TERMINAL } from './terminal'

// A lullaby for somebody who has worked until late. He comes in to sweep the floor,
// chases a ladybird away, and falls asleep on his feet, leaning on the broom. She comes
// back on tiptoe, climbs up the broom and sits on his head, and nobody wakes him.
export const TUTTO_PRONTO = defineShow({
  // The id is not the folder's name: whoever has the plugin has this one saved already.
  song: { id: 'canzone-2', title: 'Tutto pronto', place: 'club', collection: 'band', audio: AUDIO, ...TIMING },
  mood: 'quiet',
  // Nobody walks in but the sweeper.
  isAllThere: true,
  sign: ['TUTTO PRONTO', 'RIPOSA'],
  script: {
    window: 'the board of what is to do and of what is done, a note going over at a time',
    piece: 'a desk, and a short program that writes itself on its only screen',
    thing: { name: 'a pillow', on: { word: 'amico' }, ...PILLOW },
    heart: {
      name: 'the ladybird he had swept away comes back while he sleeps, climbs up his broom and sits on his head, up and down with his breath',
      on: { word: 'canto', shift: -0.3 },
      settles: 3.9,
    },
    events: {
      // He trots in with his broom, and the ladybird after him; and out she goes.
      sweeper: { on: { word: 'codice', shift: -0.3 }, settles: 3.4 },
      // The room dims but for a lamp on him; his eyes shut, and he tips over until the broom
      // holds him.
      dusk: { on: { word: 'ora' }, settles: 2.1 },
    },
    marks: {
      // A note goes from one side of the board to the other at each of these: the
      // board waits while he falls asleep and she comes back.
      note1: { word: 'fatto' },
      note2: { word: 'pulito', shift: 2.6 },
      note3: { word: 'pronto', nth: 1 },
      note4: { word: 'adesso' },
      stops: { word: 'pulito', shift: 0.2 },
      // On the last syllable of it, which comes on the beat.
      sweeps: { word: 'pulito', shift: 1.3 },
      nods: { word: 'ora' },
      sleeps: { word: 'riposa' },
      breathes: { word: 'riposa', shift: 1.3 },
      climbs: { word: 'canto', nth: 1 },
      isUp: { word: 'te' },
      sits: { word: 'sei' },
      isDone: { word: 'fatto', nth: 1 },
    },
    farewell: { kind: 'shelf' },
    // Nobody moves while she is on her way, or he would wake up: only the hands play.
    rests: [{ on: { word: 'e', nth: 1 }, until: { word: 'fatto', nth: 1 }, who: 'bodies' }],
    looks: [
      // The pillow is for him, but he is asleep already.
      { on: { word: 'amico' }, until: { word: 'canto' }, who: 'singer', gaze: 'left' },
      { on: { word: 'canto', shift: -0.3 }, until: { word: 'fatto', nth: 1 }, gaze: 'left' },
      { on: { word: 'per', nth: 1 }, until: { after: 'te', nth: 1 }, who: 'singer', gaze: 'left' },
      // Goodnight is for him too, once the pillow is down.
      { on: { after: 'te', nth: 1, shift: 4.2 }, until: { after: 'te', nth: 1, shift: 8.7 }, gaze: 'left' },
    ],
    light: [{ on: { word: 'riposa' }, level: 0.25, over: 2 }],
  },
  stage: STAGE,
  terminal: TERMINAL,
})
